export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getPagination(query, defaults = {}) {
  const page = Math.max(Number(query.page || defaults.page || 1), 1);
  const rawLimit = Number(query.limit || defaults.limit || 20);
  const limit = Math.min(Math.max(rawLimit || 20, 1), defaults.maxLimit || 100);

  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}

export function makePagination({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    pages: Math.max(Math.ceil(total / limit), 1)
  };
}
