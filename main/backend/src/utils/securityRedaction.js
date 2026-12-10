const sensitiveKeyPattern = /(password|pass|token|secret|authorization|cookie|jwt|api[-_]?key|refresh)/i;

export function redactValue(value, depth = 0) {
  if (depth > 5) return '[MaxDepth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.length > 500 ? `${value.slice(0, 500)}...[truncated]` : value;
  if (typeof value !== 'object') return value;

  if (Array.isArray(value)) {
    return value.slice(0, 30).map((item) => redactValue(item, depth + 1));
  }

  return Object.fromEntries(
    Object.entries(value)
      .slice(0, 80)
      .map(([key, item]) => [key, sensitiveKeyPattern.test(key) ? '[REDACTED]' : redactValue(item, depth + 1)])
  );
}

export function compactText(value) {
  return JSON.stringify(redactValue(value || {})).slice(0, 4000);
}
