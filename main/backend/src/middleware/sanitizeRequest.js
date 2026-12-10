import xss from 'xss';

function sanitizeKey(key) {
  return String(key).replace(/^\$/g, '_').replace(/\./g, '_');
}

function sanitizeValue(value) {
  if (typeof value === 'string') return xss(value.trim());
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (!value || typeof value !== 'object') return value;

  return Object.entries(value).reduce((next, [key, item]) => {
    next[sanitizeKey(key)] = sanitizeValue(item);
    return next;
  }, {});
}

export function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }

  next();
}
