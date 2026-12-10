import { User } from '../../../../main/backend/src/models/User.js';
import { escapeRegExp, getPagination, makePagination } from '../utils/pagination.js';

const roles = ['student', 'teacher', 'admin'];
const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const avatarColors = ['emerald', 'amber', 'violet', 'zinc'];
const statuses = ['active', 'locked', 'deleted'];
const activeStatusQuery = { $or: [{ status: 'active' }, { status: { $exists: false } }] };

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username: user.username || '',
    role: user.role,
    status: user.status || 'active',
    lockedAt: user.lockedAt,
    lockedReason: user.lockedReason || '',
    deletedAt: user.deletedAt,
    avatarColor: user.avatarColor,
    bio: user.bio || '',
    level: user.level,
    goal: user.goal || '',
    preferences: user.preferences,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

async function assertAdminCanLoseAccess(target, actor, actionLabel) {
  if (String(target._id) === String(actor._id)) {
    const error = new Error(`You cannot ${actionLabel} your own admin account`);
    error.statusCode = 400;
    throw error;
  }

  if (target.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin', ...activeStatusQuery });
    if (adminCount <= 1) {
      const error = new Error('At least one active admin account is required');
      error.statusCode = 409;
      throw error;
    }
  }
}

export async function listUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query, { limit: 20, maxLimit: 100 });
    const query = {};

    if (req.query.role && roles.includes(req.query.role)) {
      query.role = req.query.role;
    }

    if (req.query.status && statuses.includes(req.query.status)) {
      if (req.query.status === 'active') {
        query.$and = [activeStatusQuery];
      } else {
        query.status = req.query.status;
      }
    } else if (req.query.includeDeleted !== 'true') {
      query.status = { $ne: 'deleted' };
    }

    if (req.query.q) {
      const term = new RegExp(escapeRegExp(req.query.q), 'i');
      query.$or = [{ name: term }, { email: term }, { username: term }];
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-passwordHash -refreshTokens'),
      User.countDocuments(query)
    ]);

    res.json({
      users: users.map(serializeUser),
      pagination: makePagination({ page, limit, total })
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const target = await User.findById(req.params.id);

    if (!target) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const updates = {};
    if (target.status === 'deleted') {
      const error = new Error('Deleted users cannot be updated');
      error.statusCode = 409;
      throw error;
    }

    const { name, role, level, goal, avatarColor, status, lockedReason = '' } = req.body;

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim().slice(0, 80);
    }

    if (typeof role === 'string' && role !== target.role) {
      if (!roles.includes(role)) {
        const error = new Error('Invalid role');
        error.statusCode = 400;
        throw error;
      }

      if (String(target._id) === String(req.user._id) && role !== 'admin') {
        const error = new Error('You cannot remove your own admin role');
        error.statusCode = 400;
        throw error;
      }

      if (target.role === 'admin' && role !== 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin', ...activeStatusQuery });
        if (adminCount <= 1) {
          const error = new Error('At least one admin account is required');
          error.statusCode = 409;
          throw error;
        }
      }

      updates.role = role;
    }

    if (typeof level === 'string' && levels.includes(level)) {
      updates.level = level;
    }

    if (typeof goal === 'string') {
      updates.goal = goal.trim().slice(0, 160);
    }

    if (typeof avatarColor === 'string' && avatarColors.includes(avatarColor)) {
      updates.avatarColor = avatarColor;
    }

    if (typeof status === 'string' && statuses.includes(status) && status !== target.status) {
      if (status === 'deleted') {
        const error = new Error('Use DELETE /users/:id to delete an account');
        error.statusCode = 400;
        throw error;
      }

      if (status === 'locked') {
        await assertAdminCanLoseAccess(target, req.user, 'lock');
        updates.status = 'locked';
        updates.lockedAt = new Date();
        updates.lockedReason = String(lockedReason || 'Tài khoản bị khóa bởi quản trị viên.').trim().slice(0, 500);
        updates.refreshTokens = [];
      }

      if (status === 'active') {
        updates.status = 'active';
        updates.lockedAt = null;
        updates.lockedReason = '';
      }
    }

    const user = await User.findByIdAndUpdate(target._id, updates, {
      new: true,
      runValidators: true
    }).select('-passwordHash -refreshTokens');

    res.json({ user: serializeUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const target = await User.findById(req.params.id);

    if (!target || target.status === 'deleted') {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    await assertAdminCanLoseAccess(target, req.user, 'delete');

    await User.updateOne(
      { _id: target._id },
      {
        $set: {
          name: 'Deleted user',
          email: `deleted-${target._id}@deleted.local`,
          status: 'deleted',
          deletedAt: new Date(),
          lockedAt: null,
          lockedReason: '',
          refreshTokens: [],
          bio: '',
          goal: '',
          avatarUrl: '',
          coverUrl: ''
        },
        $unset: {
          username: ''
        }
      },
      { runValidators: true }
    );

    res.json({ ok: true, deletedId: req.params.id });
  } catch (error) {
    next(error);
  }
}
