import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { ReviewCard } from '../models/ReviewCard.js';
import { SpeakingSession } from '../models/SpeakingSession.js';
import { WritingSubmission } from '../models/WritingSubmission.js';
import { calculateReviewStreak } from './learningMetricsService.js';

const periodAliases = {
  today: 'daily',
  day: 'daily',
  daily: 'daily',
  week: 'weekly',
  weekly: 'weekly',
  month: 'monthly',
  monthly: 'monthly'
};

const xpWeights = {
  learnedWord: 15,
  reviewedWord: 10,
  speakingMinute: 8,
  writingSubmission: 50
};

function pad(value) {
  return String(value).padStart(2, '0');
}

function startOfUtcDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function getIsoWeek(date) {
  const cursor = startOfUtcDay(date);
  const day = cursor.getUTCDay() || 7;
  cursor.setUTCDate(cursor.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(cursor.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((cursor - yearStart) / 86400000 + 1) / 7);
  return { year: cursor.getUTCFullYear(), week };
}

export function normalizeRankingPeriod(value = 'weekly') {
  return periodAliases[String(value || '').toLowerCase()] || 'weekly';
}

export function getRankingWindow(periodInput = 'weekly', date = new Date()) {
  const period = normalizeRankingPeriod(periodInput);

  if (period === 'daily') {
    const start = startOfUtcDay(date);
    return {
      period,
      periodKey: `${start.getUTCFullYear()}-${pad(start.getUTCMonth() + 1)}-${pad(start.getUTCDate())}`,
      start,
      end: addDays(start, 1)
    };
  }

  if (period === 'monthly') {
    const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
    return {
      period,
      periodKey: `${start.getUTCFullYear()}-${pad(start.getUTCMonth() + 1)}`,
      start,
      end: new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
    };
  }

  const start = startOfUtcDay(date);
  const day = start.getUTCDay() || 7;
  start.setUTCDate(start.getUTCDate() - day + 1);
  const { year, week } = getIsoWeek(start);

  return {
    period,
    periodKey: `${year}-W${pad(week)}`,
    start,
    end: addDays(start, 7)
  };
}

function parseLimit(value) {
  const limit = Number(value || 20);
  if (!Number.isFinite(limit)) return 20;
  return Math.max(1, Math.min(100, Math.round(limit)));
}

async function resolvePeriodKey(period, periodKey) {
  if (periodKey) return String(periodKey).trim();

  const latest = await LeaderboardEntry.findOne({ period }).sort({ periodKey: -1, updatedAt: -1 }).select('periodKey').lean();
  return latest?.periodKey || getRankingWindow(period).periodKey;
}

function serializeEntry(entry, index, userId = null) {
  const entryUserId = entry.user?._id?.toString?.() || entry.user?.toString?.() || '';
  const currentUserId = userId?.toString?.() || '';

  return {
    _id: entry._id,
    id: entry._id,
    rank: entry.rank || index + 1,
    xp: entry.xp || 0,
    streakDays: entry.streakDays || 0,
    learnedWords: entry.learnedWords || 0,
    reviewedWords: entry.reviewedWords || 0,
    speakingMinutes: entry.speakingMinutes || 0,
    writingSubmissions: entry.writingSubmissions || 0,
    period: entry.period,
    periodKey: entry.periodKey,
    lastCalculatedAt: entry.lastCalculatedAt || null,
    user: entry.user || null,
    me: Boolean(currentUserId && entryUserId === currentUserId)
  };
}

export async function getLeaderboardEntries(periodInput, options = {}) {
  const period = normalizeRankingPeriod(periodInput);
  const periodKey = await resolvePeriodKey(period, options.periodKey);
  const limit = parseLimit(options.limit);
  const entries = await LeaderboardEntry.find({ period, periodKey })
    .populate('user', 'name email username role avatarUrl coverUrl avatarColor level goal createdAt')
    .sort({ rank: 1, xp: -1, updatedAt: 1 })
    .limit(limit)
    .lean();

  const ranking = entries.map((entry, index) => serializeEntry(entry, index, options.userId));
  return { period, periodKey, entries: ranking, ranking };
}

export async function getUserRankingEntry(userId, periodInput, options = {}) {
  const period = normalizeRankingPeriod(periodInput);
  const periodKey = await resolvePeriodKey(period, options.periodKey);
  const entry = await LeaderboardEntry.findOne({ user: userId, period, periodKey })
    .populate('user', 'name email username role avatarUrl coverUrl avatarColor level goal createdAt')
    .lean();

  return {
    period,
    periodKey,
    entry: entry ? serializeEntry(entry, Math.max(0, (entry.rank || 1) - 1), userId) : null
  };
}

async function collectRankingMetrics(userId, periodInput) {
  const window = getRankingWindow(periodInput);
  const [cards, speakingSessions, writingSubmissions] = await Promise.all([
    ReviewCard.find({ user: userId }).select('history createdAt').lean(),
    SpeakingSession.find({
      user: userId,
      updatedAt: { $gte: window.start, $lt: window.end }
    })
      .select('metrics')
      .lean(),
    WritingSubmission.find({
      user: userId,
      createdAt: { $gte: window.start, $lt: window.end }
    })
      .select('_id')
      .lean()
  ]);

  const reviewedWords = cards.reduce((total, card) => {
    const reviews = (card.history || []).filter((item) => {
      const reviewedAt = item.reviewedAt ? new Date(item.reviewedAt) : null;
      return reviewedAt && reviewedAt >= window.start && reviewedAt < window.end;
    });
    return total + reviews.length;
  }, 0);

  const learnedWords = cards.filter((card) => {
    const createdAt = card.createdAt ? new Date(card.createdAt) : null;
    return createdAt && createdAt >= window.start && createdAt < window.end;
  }).length;

  const speakingMinutes = speakingSessions.reduce(
    (total, session) => total + Math.round((session.metrics?.durationSec || 0) / 60),
    0
  );
  const writingCount = writingSubmissions.length;
  const xp =
    learnedWords * xpWeights.learnedWord +
    reviewedWords * xpWeights.reviewedWord +
    speakingMinutes * xpWeights.speakingMinute +
    writingCount * xpWeights.writingSubmission;

  return {
    ...window,
    xp,
    learnedWords,
    reviewedWords,
    speakingMinutes,
    writingSubmissions: writingCount,
    streakDays: calculateReviewStreak(cards)
  };
}

export async function recalculateRanks(periodInput, periodKeyInput) {
  const period = normalizeRankingPeriod(periodInput);
  const periodKey = periodKeyInput || getRankingWindow(period).periodKey;
  const entries = await LeaderboardEntry.find({ period, periodKey }).sort({ xp: -1, updatedAt: 1 }).select('_id').lean();

  if (!entries.length) return [];

  await LeaderboardEntry.bulkWrite(
    entries.map((entry, index) => ({
      updateOne: {
        filter: { _id: entry._id },
        update: { $set: { rank: index + 1 } }
      }
    }))
  );

  return entries.map((entry, index) => ({ id: entry._id, rank: index + 1 }));
}

export async function syncUserRankingEntry(userId, periodInput = 'weekly') {
  const metrics = await collectRankingMetrics(userId, periodInput);
  const entry = await LeaderboardEntry.findOneAndUpdate(
    {
      user: userId,
      period: metrics.period,
      periodKey: metrics.periodKey
    },
    {
      user: userId,
      period: metrics.period,
      periodKey: metrics.periodKey,
      xp: metrics.xp,
      streakDays: metrics.streakDays,
      learnedWords: metrics.learnedWords,
      reviewedWords: metrics.reviewedWords,
      speakingMinutes: metrics.speakingMinutes,
      writingSubmissions: metrics.writingSubmissions,
      lastCalculatedAt: new Date()
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );

  await recalculateRanks(metrics.period, metrics.periodKey);
  await entry.populate('user', 'name email username role avatarUrl coverUrl avatarColor level goal createdAt');
  const freshEntry = await LeaderboardEntry.findById(entry._id)
    .populate('user', 'name email username role avatarUrl coverUrl avatarColor level goal createdAt')
    .lean();

  return {
    period: metrics.period,
    periodKey: metrics.periodKey,
    entry: serializeEntry(freshEntry, Math.max(0, (freshEntry.rank || 1) - 1), userId)
  };
}
