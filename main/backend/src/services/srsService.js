const ratingLabels = {
  forgot: 'Quên',
  hard: 'Khó',
  normal: 'Bình thường',
  easy: 'Dễ'
};

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function applySrsRating(card, rating) {
  const now = new Date();
  let easeFactor = card.easeFactor || 2.5;
  let interval = card.interval || 0;
  let repetitions = card.repetitions || 0;

  if (rating === 'forgot') {
    repetitions = 0;
    interval = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.25);
  }

  if (rating === 'hard') {
    repetitions = Math.max(1, repetitions);
    interval = Math.max(1, Math.round(Math.max(interval, 1) * 1.2));
    easeFactor = Math.max(1.3, easeFactor - 0.1);
  }

  if (rating === 'normal') {
    repetitions += 1;
    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 3;
    } else {
      interval = Math.round(interval * easeFactor);
    }
  }

  if (rating === 'easy') {
    repetitions += 1;
    easeFactor = Math.min(3.2, easeFactor + 0.15);
    interval = repetitions === 1 ? 4 : Math.round(Math.max(interval, 1) * easeFactor * 1.25);
  }

  card.easeFactor = Number(easeFactor.toFixed(2));
  card.interval = Math.max(1, interval);
  card.repetitions = repetitions;
  card.dueAt = addDays(now, card.interval);
  card.lastRating = rating;
  card.history.push({
    rating,
    reviewedAt: now,
    interval: card.interval,
    easeFactor: card.easeFactor
  });

  return card;
}

export function getRatingLabel(rating) {
  return ratingLabels[rating] || rating;
}
