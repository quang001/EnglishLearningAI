export const ratingConfig = {
  forgot: { label: 'Quên', tone: 'bg-red-50 text-red-700 border-red-200' },
  hard: { label: 'Khó', tone: 'bg-amber-50 text-amber-700 border-amber-200' },
  normal: { label: 'Bình thường', tone: 'bg-sky-50 text-sky-700 border-sky-200' },
  easy: { label: 'Dễ', tone: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
};

export function scheduleNextReview(card, rating) {
  const next = { ...card };
  const ease = next.easeFactor ?? 2.5;
  const interval = next.interval ?? 0;
  const reps = next.repetitions ?? 0;

  if (rating === 'forgot') {
    next.repetitions = 0;
    next.interval = 1;
    next.easeFactor = Math.max(1.3, ease - 0.25);
  }

  if (rating === 'hard') {
    next.repetitions = Math.max(1, reps);
    next.interval = Math.max(1, Math.round(Math.max(interval, 1) * 1.2));
    next.easeFactor = Math.max(1.3, ease - 0.1);
  }

  if (rating === 'normal') {
    next.repetitions = reps + 1;
    next.interval = next.repetitions === 1 ? 1 : next.repetitions === 2 ? 3 : Math.round(interval * ease);
    next.easeFactor = ease;
  }

  if (rating === 'easy') {
    next.repetitions = reps + 1;
    next.easeFactor = Math.min(3.2, ease + 0.15);
    next.interval = next.repetitions === 1 ? 4 : Math.round(Math.max(interval, 1) * next.easeFactor * 1.25);
  }

  next.lastRating = rating;
  next.dueAt = new Date(Date.now() + next.interval * 24 * 60 * 60 * 1000).toISOString();
  return next;
}
