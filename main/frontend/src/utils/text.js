const MOJIBAKE_PATTERN = /[ÃÄÂâðŸ]/;

export function cleanText(value) {
  if (value === null || value === undefined) {
    return '';
  }

  const text = String(value);
  if (!MOJIBAKE_PATTERN.test(text)) {
    return text;
  }

  try {
    return decodeURIComponent(escape(text));
  } catch {
    return text;
  }
}
