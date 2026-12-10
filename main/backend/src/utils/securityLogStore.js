import { appendFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const suspiciousDir = join(backendRoot, 'logs', 'suspicious');
const blockedIpsFile = join(suspiciousDir, 'blocked-ips.json');

async function ensureSuspiciousDir() {
  await mkdir(suspiciousDir, { recursive: true });
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export async function appendSuspiciousLog(entry) {
  await ensureSuspiciousDir();
  const line = `${JSON.stringify({ ...entry, loggedAt: new Date().toISOString() })}\n`;
  await appendFile(join(suspiciousDir, `suspicious-${todayKey()}.log`), line, 'utf8');
}

export async function readSuspiciousLogs(limit = 100) {
  await ensureSuspiciousDir();
  const files = (await readdir(suspiciousDir))
    .filter((name) => /^suspicious-\d{4}-\d{2}-\d{2}\.log$/.test(name))
    .sort()
    .reverse();

  const entries = [];
  for (const file of files) {
    const content = await readFile(join(suspiciousDir, file), 'utf8').catch(() => '');
    const lines = content.trim().split('\n').filter(Boolean).reverse();

    for (const line of lines) {
      try {
        entries.push(JSON.parse(line));
      } catch {
        // Ignore malformed log lines so one bad line does not break the admin API.
      }

      if (entries.length >= limit) return entries;
    }
  }

  return entries;
}

export async function readBlockedIps() {
  await ensureSuspiciousDir();
  const content = await readFile(blockedIpsFile, 'utf8').catch(() => '[]');
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function blockIp(ip, reason = 'Blocked by admin', actor = null) {
  const normalizedIp = String(ip || '').trim();
  if (!normalizedIp) {
    const error = new Error('IP is required');
    error.statusCode = 400;
    throw error;
  }

  const blockedIps = await readBlockedIps();
  const exists = blockedIps.some((item) => item.ip === normalizedIp);
  const nextBlockedIps = exists
    ? blockedIps.map((item) =>
        item.ip === normalizedIp
          ? { ...item, reason, updatedAt: new Date().toISOString(), actor }
          : item
      )
    : [
        ...blockedIps,
        {
          ip: normalizedIp,
          reason,
          actor,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];

  await ensureSuspiciousDir();
  await writeFile(blockedIpsFile, JSON.stringify(nextBlockedIps, null, 2), 'utf8');
  return nextBlockedIps.find((item) => item.ip === normalizedIp);
}
