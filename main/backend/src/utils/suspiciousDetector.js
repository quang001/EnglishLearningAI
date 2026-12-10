import { compactText } from './securityRedaction.js';

const rules = [
  { reason: 'Possible XSS payload', score: 45, pattern: /<\s*script|javascript:|onerror\s*=|onload\s*=/i },
  { reason: 'Possible path traversal', score: 35, pattern: /\.\.\/|\.\.\\|%2e%2e/i },
  { reason: 'Possible command injection', score: 50, pattern: /(;|\||&&|\$\()\s*(curl|wget|powershell|cmd\.exe|bash|sh)\b/i },
  { reason: 'Possible SQL-like injection', score: 35, pattern: /\b(union\s+select|select\s+.+\s+from|drop\s+table|sleep\s*\(|benchmark\s*\()/i },
  { reason: 'Possible NoSQL injection', score: 45, pattern: /"\$(ne|gt|gte|lt|lte|regex|where)"|\$(ne|gt|gte|lt|lte|regex|where)\b/i },
  { reason: 'Prototype pollution attempt', score: 50, pattern: /__proto__|constructor\.prototype|prototype\[/i },
  { reason: 'Suspicious scanner user-agent', score: 35, pattern: /\b(sqlmap|nikto|acunetix|nessus|masscan|nmap|wpscan)\b/i }
];

export function detectSuspiciousRequest(req, statusCode, durationMs) {
  const target = `${req.method} ${req.originalUrl}`;
  const bodyText = compactText({ query: req.query, body: req.body, params: req.params });
  const userAgent = String(req.headers['user-agent'] || '');
  const haystack = `${target}\n${bodyText}\n${userAgent}`;
  const matches = rules.filter((rule) => rule.pattern.test(haystack));
  let riskScore = matches.reduce((total, rule) => total + rule.score, 0);

  if (statusCode === 401 || statusCode === 403) riskScore += 10;
  if (statusCode === 429) riskScore += 30;
  if (durationMs > 10000) riskScore += 10;
  if (String(req.originalUrl || '').length > 600) riskScore += 20;

  return {
    riskScore: Math.min(riskScore, 100),
    reasons: matches.map((rule) => rule.reason)
  };
}
