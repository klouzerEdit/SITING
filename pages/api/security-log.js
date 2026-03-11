import { logSecurity, securityLog } from '../../server/securityStore.js';

const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res
      .status(405)
      .json({ error: 'method_not_allowed', message: 'Метод не поддерживается.' });
  }

  if (process.env.NODE_ENV === 'production') {
    const ip = getClientIp(req);
    const adminKeyHeader = req.headers['x-admin-key'];
    if (!ADMIN_API_KEY || adminKeyHeader !== ADMIN_API_KEY) {
      logSecurity('admin_api_forbidden', ip, { path: '/api/security-log' });
      return res
        .status(403)
        .json({ error: 'forbidden', message: 'Доступ запрещён.' });
    }
  }

  const sinceParam = req.query.since;
  const since = sinceParam ? new Date(String(sinceParam)).getTime() : 0;
  const list = since
    ? securityLog.filter((e) => new Date(e.ts).getTime() >= since)
    : [...securityLog].reverse();

  return res.json({ log: list });
}

