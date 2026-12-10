import { User } from '../models/User.js';
import { getUserLearningSummary } from '../services/learningMetricsService.js';

const PUBLIC_FIELDS = 'name email username role avatarUrl coverUrl avatarColor bio level goal createdAt';

export async function getPublicProfile(req, res, next) {
  try {
    const user = await User.findOne({ _id: req.params.userId, status: { $ne: 'deleted' } }).select(PUBLIC_FIELDS);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    const stats = await getUserLearningSummary(user._id);

    res.json({
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username || '',
        handle: user.username ? `@${user.username}` : '',
        role: user.role || 'student',
        avatarUrl: user.avatarUrl || '',
        coverUrl: user.coverUrl || '',
        avatarColor: user.avatarColor || 'emerald',
        bio: user.bio || '',
        level: user.level || 'A2',
        goal: user.goal || '',
        createdAt: user.createdAt,
        stats
      }
    });
  } catch (error) {
    next(error);
  }
}
