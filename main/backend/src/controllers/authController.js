import { createHash, randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { enqueueEmail } from '../queues/queueService.js';
import { getClientIp } from '../utils/clientIp.js';
import { logUserNotification } from '../utils/notificationLogger.js';

function createAccessToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email, role: user.role || 'student' }, env.jwtAccessSecret, {
    expiresIn: env.accessTokenTtl
  });
}

function createRefreshToken(user, sessionId = '') {
  return jwt.sign(
    {
      sub: user._id.toString(),
      sid: sessionId ? String(sessionId) : '',
      type: 'refresh'
    },
    env.jwtRefreshSecret,
    {
      expiresIn: env.refreshTokenTtl,
      jwtid: randomUUID()
    }
  );
}

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

function hashRefreshToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

function createOneTimeToken() {
  return randomBytes(32).toString('hex');
}

function hashOneTimeToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

function refreshTokenExpiresAt(token) {
  const decoded = jwt.decode(token);
  if (decoded?.exp) return new Date(decoded.exp * 1000);
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

async function createSessionRecord(user, req) {
  if (!isDbReady()) return null;

  return Session.create({
    user: user._id,
    ip: getClientIp(req),
    userAgent: req.headers['user-agent'] || '',
    lastSeenAt: new Date()
  }).catch(() => null);
}

async function persistRefreshToken(user, refreshToken, req, sessionId = null) {
  if (!isDbReady()) return null;

  return RefreshToken.create({
    user: user._id,
    session: sessionId || null,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshTokenExpiresAt(refreshToken),
    createdByIp: getClientIp(req),
    userAgent: req.headers['user-agent'] || ''
  }).catch(() => null);
}

async function rotatePersistedRefreshToken(oldToken, nextToken, sessionId) {
  if (!isDbReady()) return;

  await RefreshToken.updateOne(
    { tokenHash: hashRefreshToken(oldToken), revokedAt: null },
    {
      revokedAt: new Date(),
      replacedByTokenHash: hashRefreshToken(nextToken)
    }
  );

  if (sessionId) {
    await Session.updateOne(
      { _id: sessionId },
      {
        status: 'active',
        lastSeenAt: new Date()
      }
    );
  }
}

async function revokePersistedRefreshToken(refreshToken) {
  if (!isDbReady() || !refreshToken) return;

  const persistedToken = await RefreshToken.findOneAndUpdate(
    { tokenHash: hashRefreshToken(refreshToken) },
    { revokedAt: new Date() },
    { new: true }
  );

  if (persistedToken?.session) {
    await Session.updateOne(
      { _id: persistedToken.session },
      {
        status: 'revoked',
        revokedAt: new Date()
      }
    );
  }
}

async function revokeAllUserSessions(userId) {
  if (!isDbReady()) return;
  await RefreshToken.updateMany({ user: userId, revokedAt: null }, { revokedAt: new Date() });
  await Session.updateMany({ user: userId, status: 'active' }, { status: 'revoked', revokedAt: new Date() });
}

async function findPersistedRefreshToken(userId, refreshToken) {
  if (!isDbReady()) return null;
  return RefreshToken.findOne({ user: userId, tokenHash: hashRefreshToken(refreshToken) });
}

function isRefreshTokenActive(persistedToken) {
  if (!persistedToken) return false;
  return !persistedToken.revokedAt && persistedToken.expiresAt > new Date();
}

function secondsUntil(date) {
  return Math.max(1, Math.ceil((new Date(date).getTime() - Date.now()) / 1000));
}

function createTemporaryLockError(user) {
  const error = new Error(`Too many failed login attempts. Please try again in ${secondsUntil(user.loginLockUntil)} seconds.`);
  error.statusCode = 423;
  error.retryAfterSeconds = secondsUntil(user.loginLockUntil);
  error.lockUntil = user.loginLockUntil;
  return error;
}

async function clearExpiredTemporaryLock(user) {
  if (user.loginLockUntil && new Date(user.loginLockUntil) <= new Date()) {
    user.loginLockUntil = null;
    user.failedLoginAttempts = 0;
    await user.save();
  }
}

async function recordFailedLogin(user) {
  user.failedLoginAttempts = Number(user.failedLoginAttempts || 0) + 1;

  if (user.failedLoginAttempts < env.loginMaxFailedAttempts) {
    const remainingAttempts = Math.max(0, env.loginMaxFailedAttempts - user.failedLoginAttempts);
    await user.save();

    const error = new Error(`Invalid email or password. ${remainingAttempts} attempts remaining.`);
    error.statusCode = 401;
    error.remainingAttempts = remainingAttempts;
    throw error;
  }

  const nextLockLevel = Number(user.loginLockLevel || 0) + 1;
  const lockMinutes = Math.min(120, env.loginLockBaseMinutes * 2 ** Math.max(0, nextLockLevel - 1));
  user.failedLoginAttempts = 0;
  user.loginLockLevel = nextLockLevel;
  user.loginLockUntil = new Date(Date.now() + lockMinutes * 60 * 1000);
  await user.save();

  await logUserNotification({
    user: user._id,
    type: 'security',
    title: 'Account temporarily locked',
    body: `Your account was temporarily locked for ${lockMinutes} minutes after too many failed login attempts.`,
    metadata: {
      event: 'temporary-login-lock',
      lockMinutes,
      lockLevel: nextLockLevel,
      lockUntil: user.loginLockUntil
    }
  }).catch(() => null);

  throw createTemporaryLockError(user);
}

function serializeUser(user) {
  const username = user.username || '';

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username,
    handle: username ? `@${username}` : '',
    role: user.role || 'student',
    status: user.status || 'active',
    lastLoginAt: user.lastLoginAt || null,
    lastSeenAt: user.lastSeenAt || null,
    avatarUrl: user.avatarUrl || '',
    coverUrl: user.coverUrl || '',
    avatarColor: user.avatarColor || 'emerald',
    bio: user.bio || '',
    level: user.level || 'A2',
    goal: user.goal || 'Remember vocabulary longer',
    preferences: user.preferences
  };
}

function normalizeUsername(username) {
  return String(username || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase();
}

function assertImageString(value, field) {
  if (typeof value !== 'string') return;
  if (value.length > 6 * 1024 * 1024) {
    const error = new Error(`${field} is too large`);
    error.statusCode = 413;
    throw error;
  }
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const exists = await User.exists({ email });
    if (exists) {
      const error = new Error('Email already exists');
      error.statusCode = 409;
      throw error;
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ name, email, passwordHash });
    const session = await createSessionRecord(user, req);
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user, session?._id);

    user.refreshTokens.push(refreshToken);
    await user.save();
    await persistRefreshToken(user, refreshToken, req, session?._id);

    res.status(201).json({
      user: serializeUser(user),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.status === 'deleted') {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked') {
      const error = new Error(user.lockedReason || 'This account has been locked');
      error.statusCode = 403;
      throw error;
    }

    await clearExpiredTemporaryLock(user);

    if (user.loginLockUntil && new Date(user.loginLockUntil) > new Date()) {
      throw createTemporaryLockError(user);
    }

    if (!(await user.comparePassword(password))) {
      await recordFailedLogin(user);
    }

    const session = await createSessionRecord(user, req);
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user, session?._id);

    user.failedLoginAttempts = 0;
    user.loginLockLevel = 0;
    user.loginLockUntil = null;
    user.lastLoginAt = new Date();
    user.lastSeenAt = new Date();
    user.refreshTokens.push(refreshToken);
    await user.save();
    await persistRefreshToken(user, refreshToken, req, session?._id);

    res.json({
      user: serializeUser(user),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await User.findById(payload.sub);
    const persistedToken = await findPersistedRefreshToken(payload.sub, refreshToken);
    const legacyTokenAllowed = Boolean(user?.refreshTokens?.some((token) => token === refreshToken));

    if (!user || user.status === 'deleted' || (!legacyTokenAllowed && !persistedToken)) {
      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      throw error;
    }

    if (persistedToken && !isRefreshTokenActive(persistedToken)) {
      await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: refreshToken } });
      const error = new Error('Invalid refresh token');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked') {
      const error = new Error(user.lockedReason || 'This account has been locked');
      error.statusCode = 403;
      throw error;
    }

    await clearExpiredTemporaryLock(user);

    if (user.loginLockUntil && new Date(user.loginLockUntil) > new Date()) {
      throw createTemporaryLockError(user);
    }

    const sessionId = persistedToken?.session || payload.sid || null;
    const accessToken = createAccessToken(user);
    const nextRefreshToken = createRefreshToken(user, sessionId);

    user.refreshTokens = [...(user.refreshTokens || []).filter((token) => token !== refreshToken), nextRefreshToken];
    await user.save();
    await rotatePersistedRefreshToken(refreshToken, nextRefreshToken, sessionId);
    await persistRefreshToken(user, nextRefreshToken, req, sessionId);

    res.json({ accessToken, refreshToken: nextRefreshToken });
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await User.updateOne({ _id: req.user._id }, { $pull: { refreshTokens: refreshToken } });
      await revokePersistedRefreshToken(refreshToken);
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (user && user.status !== 'deleted') {
      const resetToken = createOneTimeToken();
      user.passwordResetTokenHash = hashOneTimeToken(resetToken);
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      const resetUrl = `${env.clientUrl}/reset-password?email=${encodeURIComponent(user.email)}&token=${resetToken}`;
      await enqueueEmail('send-email', {
        to: user.email,
        subject: 'Reset your VocabAI password',
        text: `Open this link to reset your password: ${resetUrl}`,
        html: `<p>Open this link to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
      }).catch(() => null);
    }

    res.json({
      ok: true,
      message: 'If this email exists, a reset link has been sent.'
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, token, password } = req.body;
    const user = await User.findOne({
      email,
      passwordResetTokenHash: hashOneTimeToken(token),
      passwordResetExpiresAt: { $gt: new Date() }
    });

    if (!user || user.status === 'deleted') {
      const error = new Error('Invalid or expired reset token');
      error.statusCode = 400;
      throw error;
    }

    user.passwordHash = await User.hashPassword(password);
    user.passwordResetTokenHash = '';
    user.passwordResetExpiresAt = null;
    user.refreshTokens = [];
    await user.save();
    await revokeAllUserSessions(user._id);

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function sendEmailVerification(req, res, next) {
  try {
    if (req.user.emailVerified) {
      res.json({ ok: true, alreadyVerified: true });
      return;
    }

    const verificationToken = createOneTimeToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await User.updateOne(
      { _id: req.user._id },
      {
        emailVerificationTokenHash: hashOneTimeToken(verificationToken),
        emailVerificationExpiresAt: expiresAt
      }
    );

    const verifyUrl = `${env.clientUrl}/verify-email?email=${encodeURIComponent(req.user.email)}&token=${verificationToken}`;
    await enqueueEmail('send-email', {
      to: req.user.email,
      subject: 'Verify your VocabAI email',
      text: `Open this link to verify your email: ${verifyUrl}`,
      html: `<p>Open this link to verify your email:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`
    }).catch(() => null);

    res.json({ ok: true, expiresAt });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    const { email, token } = req.body;
    const user = await User.findOne({
      email,
      emailVerificationTokenHash: hashOneTimeToken(token),
      emailVerificationExpiresAt: { $gt: new Date() }
    });

    if (!user || user.status === 'deleted') {
      const error = new Error('Invalid or expired verification token');
      error.statusCode = 400;
      throw error;
    }

    user.emailVerified = true;
    user.emailVerifiedAt = new Date();
    user.emailVerificationTokenHash = '';
    user.emailVerificationExpiresAt = null;
    await user.save();

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function getSessions(req, res, next) {
  try {
    const sessions = isDbReady()
      ? await Session.find({ user: req.user._id }).sort({ lastSeenAt: -1 }).limit(20)
      : [];

    res.json({
      sessions: sessions.map((session) => ({
        id: session._id,
        status: session.status,
        ip: session.ip,
        userAgent: session.userAgent,
        lastSeenAt: session.lastSeenAt,
        createdAt: session.createdAt,
        revokedAt: session.revokedAt
      }))
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeSession(req, res, next) {
  try {
    const { sessionId } = req.params;

    if (!isDbReady()) {
      res.json({ ok: true, revoked: false, reason: 'database-not-ready' });
      return;
    }

    const session = await Session.findOneAndUpdate(
      {
        _id: sessionId,
        user: req.user._id
      },
      {
        status: 'revoked',
        revokedAt: new Date()
      },
      { new: true }
    );

    if (!session) {
      const error = new Error('Session not found');
      error.statusCode = 404;
      throw error;
    }

    await RefreshToken.updateMany(
      {
        user: req.user._id,
        session: session._id,
        revokedAt: null
      },
      {
        revokedAt: new Date()
      }
    );

    res.json({ ok: true, sessionId: session._id });
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function heartbeat(req, res, next) {
  try {
    const lastSeenAt = new Date();
    await User.updateOne({ _id: req.user._id }, { lastSeenAt });
    res.json({ ok: true, lastSeenAt });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, email, username, avatarUrl, coverUrl, avatarColor, bio, level, goal, preferences = {} } = req.body;
    const updates = {};

    if (name?.trim()) {
      updates.name = name.trim();
    }

    if (typeof username === 'string' && username.trim()) {
      const nextUsername = normalizeUsername(username);
      if (!/^[a-z0-9_-]{3,32}$/.test(nextUsername)) {
        const error = new Error('Username must be 3-32 characters and contain only letters, numbers, underscores or hyphens');
        error.statusCode = 400;
        throw error;
      }

      const exists = await User.exists({ username: nextUsername, _id: { $ne: req.user._id } });
      if (exists) {
        const error = new Error('Username already exists');
        error.statusCode = 409;
        throw error;
      }

      updates.username = nextUsername;
    }

    if (email?.trim() && email.trim().toLowerCase() !== req.user.email) {
      const exists = await User.exists({ email: email.trim().toLowerCase(), _id: { $ne: req.user._id } });
      if (exists) {
        const error = new Error('Email already exists');
        error.statusCode = 409;
        throw error;
      }
      updates.email = email.trim().toLowerCase();
    }

    if (typeof avatarUrl === 'string') {
      assertImageString(avatarUrl, 'avatarUrl');
      updates.avatarUrl = avatarUrl.trim();
    }

    if (typeof coverUrl === 'string') {
      assertImageString(coverUrl, 'coverUrl');
      updates.coverUrl = coverUrl.trim();
    }

    if (typeof avatarColor === 'string' && avatarColor.trim()) {
      updates.avatarColor = avatarColor.trim();
    }

    if (typeof bio === 'string') {
      updates.bio = bio.trim().slice(0, 240);
    }

    if (typeof level === 'string' && level.trim()) {
      updates.level = level.trim().slice(0, 16);
    }

    if (typeof goal === 'string') {
      updates.goal = goal.trim().slice(0, 160);
    }

    if (preferences && typeof preferences === 'object') {
      updates.preferences = {
        ...req.user.preferences?.toObject?.(),
        ...preferences
      };
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select(
      '-passwordHash -refreshTokens'
    );
    res.json({ user: serializeUser(user) });
  } catch (error) {
    next(error);
  }
}
