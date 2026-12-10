import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { ReviewCard } from '../models/ReviewCard.js';
import { VocabularySet } from '../models/VocabularySet.js';

function startOfDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function dayKey(date) {
  return startOfDay(date).toISOString().slice(0, 10);
}

export function calculateReviewStreak(cards = []) {
  const reviewedDays = new Set();

  cards.forEach((card) => {
    (card.history || []).forEach((item) => {
      if (item.reviewedAt) reviewedDays.add(dayKey(item.reviewedAt));
    });
  });

  if (!reviewedDays.size) return 0;

  let cursor = startOfDay(new Date());
  let streak = 0;

  while (reviewedDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function calculateWeeklyXp(cards = []) {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  let reviews = 0;

  cards.forEach((card) => {
    (card.history || []).forEach((item) => {
      if (item.reviewedAt && new Date(item.reviewedAt).getTime() >= since) reviews += 1;
    });
  });

  return reviews * 10;
}

export async function getUserLearningSummary(userId) {
  const [cards, setCount, leaderboard] = await Promise.all([
    ReviewCard.find({ user: userId }).populate({
      path: 'vocabulary',
      populate: { path: 'topic', select: 'name nameVi icon' }
    }),
    VocabularySet.countDocuments({ owner: userId }),
    LeaderboardEntry.findOne({ user: userId, period: 'weekly' }).sort({ periodKey: -1 })
  ]);

  const learnedWords = cards.length;
  const dueToday = cards.filter((card) => card.dueAt <= new Date()).length;
  const remembered = cards.filter((card) => ['normal', 'easy'].includes(card.lastRating)).length;
  const accuracy = learnedWords === 0 ? 0 : Math.round((remembered / learnedWords) * 100);
  const weeklyXp = leaderboard?.xp ?? calculateWeeklyXp(cards);

  return {
    learnedWords,
    dueToday,
    accuracy,
    setCount,
    streak: calculateReviewStreak(cards),
    weeklyXp,
    xpWeek: weeklyXp
  };
}
