import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../../../../main/backend/src/models/User.js';

function createAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role
    },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenTtl }
  );
}

function createRefreshToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtRefreshSecret, {
    expiresIn: env.refreshTokenTtl
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username: user.username || '',
    role: user.role || 'student',
    status: user.status || 'active',
    avatarColor: user.avatarColor || 'emerald',
    level: user.level || 'A2',
    goal: user.goal || '',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').trim().toLowerCase() });

    if (!user || user.status === 'deleted' || !(await user.comparePassword(password || ''))) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked') {
      const error = new Error(user.lockedReason || 'This account has been locked');
      error.statusCode = 403;
      throw error;
    }

    if (user.role !== 'admin') {
      const error = new Error('This account does not have admin permission');
      error.statusCode = 403;
      throw error;
    }

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    user.refreshTokens = [...(user.refreshTokens || []).slice(-19), refreshToken];
    await user.save();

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

    if (!refreshToken) {
      const error = new Error('Refresh token is required');
      error.statusCode = 400;
      throw error;
    }

    const payload = jwt.verify(refreshToken, env.jwtRefreshSecret);
    const user = await User.findOne({ _id: payload.sub, refreshTokens: refreshToken });

    if (!user || user.status === 'deleted' || user.role !== 'admin') {
      const error = new Error('Invalid admin session');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked') {
      const error = new Error(user.lockedReason || 'This account has been locked');
      error.statusCode = 403;
      throw error;
    }

    res.json({ accessToken: createAccessToken(user) });
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
}

export function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      await User.updateOne({ _id: req.user._id }, { $pull: { refreshTokens: refreshToken } });
    }

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
