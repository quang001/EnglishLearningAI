function serializePreferences(user) {
  const preferences = user.preferences || {};

  return {
    dailyNewWords: preferences.dailyNewWords ?? 10,
    dailyReviewWords: preferences.dailyReviewWords ?? 20,
    newWordsPerDay: preferences.dailyNewWords ?? 10,
    reviewWordsPerDay: preferences.dailyReviewWords ?? 20,
    reminderTime: preferences.reminderTime || '20:00',
    interfaceLanguage: preferences.interfaceLanguage || 'vi',
    theme: preferences.theme || 'light',
    notificationsEnabled: preferences.notificationsEnabled ?? true
  };
}

function serializeProfile(user) {
  const username = user.username || '';

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    username,
    handle: username ? `@${username}` : '',
    role: user.role || 'student',
    avatarUrl: user.avatarUrl || '',
    coverUrl: user.coverUrl || '',
    avatarColor: user.avatarColor || 'emerald',
    bio: user.bio || '',
    level: user.level || 'A2',
    goal: user.goal || ''
  };
}

function assertImageString(value, field) {
  if (typeof value !== 'string') return;
  if (value.length > 6 * 1024 * 1024) {
    const error = new Error(`${field} is too large`);
    error.statusCode = 413;
    throw error;
  }
}

export function getSettings(req, res) {
  res.json({
    settings: {
      profile: serializeProfile(req.user),
      learning: serializePreferences(req.user)
    }
  });
}

export async function updateLearningSettings(req, res, next) {
  try {
    const current = req.user.preferences?.toObject?.() || req.user.preferences || {};
    const nextPreferences = { ...current };
    const newWords = req.body.newWordsPerDay ?? req.body.dailyNewWords;
    const reviewWords = req.body.reviewWordsPerDay ?? req.body.dailyReviewWords;

    if (newWords !== undefined) {
      const value = Number(newWords);
      if (!Number.isFinite(value) || value < 1) {
        const error = new Error('newWordsPerDay must be a positive number');
        error.statusCode = 400;
        throw error;
      }
      nextPreferences.dailyNewWords = Math.round(value);
    }

    if (reviewWords !== undefined) {
      const value = Number(reviewWords);
      if (!Number.isFinite(value) || value < 1) {
        const error = new Error('reviewWordsPerDay must be a positive number');
        error.statusCode = 400;
        throw error;
      }
      nextPreferences.dailyReviewWords = Math.round(value);
    }

    if (typeof req.body.reminderTime === 'string') {
      nextPreferences.reminderTime = req.body.reminderTime.trim() || '20:00';
    }

    if (typeof req.body.interfaceLanguage === 'string') {
      const language = req.body.interfaceLanguage.trim() || 'vi';
      if (!['vi', 'en'].includes(language)) {
        const error = new Error('interfaceLanguage must be vi or en');
        error.statusCode = 400;
        throw error;
      }
      nextPreferences.interfaceLanguage = language;
    }

    if (typeof req.body.theme === 'string') {
      const theme = req.body.theme.trim() || 'light';
      if (!['light', 'dark', 'system'].includes(theme)) {
        const error = new Error('theme must be light, dark or system');
        error.statusCode = 400;
        throw error;
      }
      nextPreferences.theme = theme;
    }

    if (typeof req.body.notificationsEnabled === 'boolean') {
      nextPreferences.notificationsEnabled = req.body.notificationsEnabled;
    }

    req.user.preferences = nextPreferences;
    await req.user.save();

    res.json({ learning: serializePreferences(req.user) });
  } catch (error) {
    next(error);
  }
}

export async function updateCoverImage(req, res, next) {
  try {
    const coverUrl = req.body.coverUrl ?? req.body.imageUrl ?? req.body.dataUrl;
    if (typeof coverUrl !== 'string') {
      const error = new Error('coverUrl is required');
      error.statusCode = 400;
      throw error;
    }

    assertImageString(coverUrl, 'coverUrl');
    req.user.coverUrl = coverUrl.trim();
    await req.user.save();

    res.json({
      profile: serializeProfile(req.user),
      coverUrl: req.user.coverUrl,
      persisted: true
    });
  } catch (error) {
    next(error);
  }
}
