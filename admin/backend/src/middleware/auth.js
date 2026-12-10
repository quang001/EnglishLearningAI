import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../../../../main/backend/src/models/User.js';

export async function requireAdminAuth(req, res, next) {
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

    if (user.role !== 'admin') {
      const error = new Error('Admin permission is required');
      error.statusCode = 403;
      throw error;
    }

    req.user = user;
    next();
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
}
