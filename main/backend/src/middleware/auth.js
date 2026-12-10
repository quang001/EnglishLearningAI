import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Role } from '../models/Role.js';
import { User } from '../models/User.js';

const fallbackPermissions = {
  admin: ['*'],
  teacher: ['sets:create', 'sets:update:own', 'community:create', 'writing:manage', 'speaking:manage'],
  student: ['sets:create:own', 'community:create', 'study:read']
};

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (!token) {
      const error = new Error('Authentication token is required');
      error.statusCode = 401;
      throw error;
    }

    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(payload.sub).select('-passwordHash -refreshTokens');

    if (!user || user.status === 'deleted') {
      const error = new Error('User not found');
      error.statusCode = 401;
      throw error;
    }

    if (user.status === 'locked') {
      const error = new Error(user.lockedReason || 'This account has been locked');
      error.statusCode = 403;
      throw error;
    }

    if (user.loginLockUntil && new Date(user.loginLockUntil) > new Date()) {
      const error = new Error('This account is temporarily locked because of failed login attempts');
      error.statusCode = 423;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (!token) {
      next();
      return;
    }

    const payload = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(payload.sub).select('-passwordHash -refreshTokens');

    if (user && user.status === 'active' && (!user.loginLockUntil || new Date(user.loginLockUntil) <= new Date())) {
      req.user = user;
    }

    next();
  } catch {
    next();
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user?._id) {
      const error = new Error('Authentication token is required');
      error.statusCode = 401;
      next(error);
      return;
    }

    if (!roles.includes(req.user.role)) {
      const error = new Error('You do not have permission to access this resource');
      error.statusCode = 403;
      next(error);
      return;
    }

    next();
  };
}

export function requirePermission(permission) {
  return async (req, res, next) => {
    try {
      if (!req.user?._id) {
        const error = new Error('Authentication token is required');
        error.statusCode = 401;
        throw error;
      }

      const roleKey = req.user.role || 'student';
      const role = await Role.findOne({ key: roleKey }).lean().catch(() => null);
      const permissions = role?.permissions?.length ? role.permissions : fallbackPermissions[roleKey] || [];

      if (!permissions.includes('*') && !permissions.includes(permission)) {
        const error = new Error('You do not have permission to access this resource');
        error.statusCode = 403;
        throw error;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
