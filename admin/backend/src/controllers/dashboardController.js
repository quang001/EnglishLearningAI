import mongoose from 'mongoose';
import { AiConversationSession } from '../../../../main/backend/src/models/AiConversationSession.js';
import { CommunityPost } from '../../../../main/backend/src/models/CommunityPost.js';
import { LeaderboardEntry } from '../../../../main/backend/src/models/LeaderboardEntry.js';
import { MemoryPalace } from '../../../../main/backend/src/models/MemoryPalace.js';
import { ReviewCard } from '../../../../main/backend/src/models/ReviewCard.js';
import { SpeakingSession } from '../../../../main/backend/src/models/SpeakingSession.js';
import { Topic } from '../../../../main/backend/src/models/Topic.js';
import { User } from '../../../../main/backend/src/models/User.js';
import { Vocabulary } from '../../../../main/backend/src/models/Vocabulary.js';
import { VocabularySet } from '../../../../main/backend/src/models/VocabularySet.js';
import { WritingSubmission } from '../../../../main/backend/src/models/WritingSubmission.js';

function startOfLocalDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function toMap(rows, fallbackKeys = []) {
  const next = Object.fromEntries(fallbackKeys.map((key) => [key, 0]));
  rows.forEach((row) => {
    next[row._id || 'unknown'] = row.count;
  });
  return next;
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username: user.username || '',
    role: user.role,
    level: user.level,
    createdAt: user.createdAt
  };
}

function serializePost(post) {
  return {
    id: post._id,
    title: post.title,
    type: post.type,
    status: post.status,
    pinned: post.pinned,
    likeCount: post.likeCount,
    commentCount: post.commentCount,
    author: post.author
      ? {
          id: post.author._id,
          name: post.author.name,
          email: post.author.email
        }
      : null,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt
  };
}

export async function getDashboard(req, res, next) {
  try {
    const now = new Date();
    const today = startOfLocalDay(now);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 6);

    const latestMonthlyPeriod = await LeaderboardEntry.findOne({ period: 'monthly' }).sort({ periodKey: -1 }).select('periodKey');

    const [
      totalUsers,
      totalTopics,
      totalWords,
      totalSets,
      totalReviewCards,
      dueReviewCards,
      totalPosts,
      writingSubmissions,
      speakingSessions,
      memoryPalaces,
      conversationSessions,
      newUsersThisWeek,
      roleRows,
      setRows,
      postRows,
      wordRows,
      recentUsers,
      recentPosts,
      topLeaderboard
    ] = await Promise.all([
      User.countDocuments({ status: { $ne: 'deleted' } }),
      Topic.countDocuments(),
      Vocabulary.countDocuments(),
      VocabularySet.countDocuments(),
      ReviewCard.countDocuments(),
      ReviewCard.countDocuments({ dueAt: { $lte: now } }),
      CommunityPost.countDocuments(),
      WritingSubmission.countDocuments(),
      SpeakingSession.countDocuments(),
      MemoryPalace.countDocuments(),
      AiConversationSession.countDocuments(),
      User.countDocuments({ status: { $ne: 'deleted' }, createdAt: { $gte: lastWeek } }),
      User.aggregate([{ $match: { status: { $ne: 'deleted' } } }, { $group: { _id: '$role', count: { $sum: 1 } } }]),
      VocabularySet.aggregate([{ $group: { _id: '$visibility', count: { $sum: 1 } } }]),
      CommunityPost.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Vocabulary.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }]),
      User.find({ status: { $ne: 'deleted' } }).sort({ createdAt: -1 }).limit(6).select('-passwordHash -refreshTokens'),
      CommunityPost.find().sort({ updatedAt: -1 }).limit(6).populate('author', 'name email'),
      LeaderboardEntry.find(latestMonthlyPeriod ? { period: 'monthly', periodKey: latestMonthlyPeriod.periodKey } : { period: 'monthly' })
        .sort({ rank: 1, xp: -1 })
        .limit(8)
        .populate('user', 'name email username avatarColor')
    ]);

    const activity = await Promise.all(
      Array.from({ length: 7 }, async (_, index) => {
        const day = new Date(lastWeek);
        day.setDate(lastWeek.getDate() + index);
        const nextDay = new Date(day);
        nextDay.setDate(day.getDate() + 1);

        const [users, words, posts, writings] = await Promise.all([
          User.countDocuments({ status: { $ne: 'deleted' }, createdAt: { $gte: day, $lt: nextDay } }),
          Vocabulary.countDocuments({ createdAt: { $gte: day, $lt: nextDay } }),
          CommunityPost.countDocuments({ createdAt: { $gte: day, $lt: nextDay } }),
          WritingSubmission.countDocuments({ createdAt: { $gte: day, $lt: nextDay } })
        ]);

        return {
          date: day.toISOString().slice(0, 10),
          users,
          words,
          posts,
          writings
        };
      })
    );

    res.json({
      stats: {
        totalUsers,
        newUsersThisWeek,
        totalTopics,
        totalWords,
        totalSets,
        totalReviewCards,
        dueReviewCards,
        totalPosts,
        writingSubmissions,
        speakingSessions,
        memoryPalaces,
        conversationSessions
      },
      distributions: {
        roles: toMap(roleRows, ['student', 'teacher', 'admin']),
        sets: toMap(setRows, ['system', 'private', 'public']),
        posts: toMap(postRows, ['pending', 'active', 'rejected', 'hidden', 'archived']),
        words: toMap(wordRows, ['system', 'user', 'import'])
      },
      activity,
      recentUsers: recentUsers.map(serializeUser),
      recentPosts: recentPosts.map(serializePost),
      topLeaderboard: topLeaderboard.map((entry) => ({
        id: entry._id,
        rank: entry.rank,
        xp: entry.xp,
        streakDays: entry.streakDays,
        periodKey: entry.periodKey,
        user: entry.user
          ? {
              id: entry.user._id,
              name: entry.user.name,
              email: entry.user.email,
              username: entry.user.username || ''
            }
          : null
      })),
      system: {
        database: mongoose.connection.name,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
}
