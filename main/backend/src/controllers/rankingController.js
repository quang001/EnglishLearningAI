import { deleteCached, getCachedJson, setCachedJson } from '../services/cacheService.js';
import { getLeaderboardEntries, getUserRankingEntry, normalizeRankingPeriod, syncUserRankingEntry } from '../services/rankingService.js';

function readPeriod(req) {
  return normalizeRankingPeriod(req.query.range || req.query.period || req.body?.period || 'weekly');
}

export async function getRanking(req, res, next) {
  try {
    const period = readPeriod(req);
    const cacheKey = `ranking:${period}:${req.query.periodKey || 'current'}:${req.query.limit || 20}:${req.user?._id || 'guest'}`;
    const cached = await getCachedJson(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const result = await getLeaderboardEntries(period, {
      periodKey: req.query.periodKey,
      limit: req.query.limit,
      userId: req.user?._id
    });
    await setCachedJson(cacheKey, result, 60);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyRanking(req, res, next) {
  try {
    const result = await getUserRankingEntry(req.user._id, readPeriod(req), {
      periodKey: req.query.periodKey
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function syncMyRanking(req, res, next) {
  try {
    const period = readPeriod(req);
    const result = await syncUserRankingEntry(req.user._id, period);
    await deleteCached(`ranking:${period}:*`);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
