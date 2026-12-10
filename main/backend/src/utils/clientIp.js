function stripPort(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (text.startsWith('::ffff:')) return text.slice(7);
  if (text === '::1') return '127.0.0.1';
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(text)) return text.split(':')[0];
  return text;
}

export function getClientIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  const forwardedIp = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;
  const firstForwardedIp = forwardedIp?.split(',')?.[0];
  return stripPort(firstForwardedIp || req.ip || req.socket?.remoteAddress || 'unknown');
}
