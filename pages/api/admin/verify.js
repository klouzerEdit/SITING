import { logSecurity } from '../../../server/securityStore.js';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

function isAllowedOrigin(req) {
  const allowed = (process.env.ORDER_ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && !allowed.length) return false;
  if (!allowed.length) return true;

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (!origin && !referer) return false;

  const candidates = [];
  if (origin) candidates.push(origin);
  if (referer) candidates.push(referer);

  for (const c of candidates) {
    try {
      const url = new URL(c);
      const normalized = `${url.protocol}//${url.host}`;
      if (allowed.includes(normalized)) return true;
    } catch {
      // ignore
    }
  }
  return false;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    if (req.method === 'OPTIONS') {
      res.setHeader('Allow', 'POST, OPTIONS');
      return res.status(204).end();
    }
    return res
      .status(405)
      .json({ ok: false, error: 'method_not_allowed', message: 'Метод не поддерживается.' });
  }

  if (!isAllowedOrigin(req)) {
    const ip = getClientIp(req);
    logSecurity('admin_verify_forbidden', ip, {
      origin: req.headers.origin || null,
    });
    return res.status(403).json({ ok: false, message: 'Запрос отклонён.' });
  }

  if (!ADMIN_PASSWORD || typeof ADMIN_PASSWORD !== 'string') {
    return res
      .status(503)
      .json({ ok: false, message: 'Админ-панель не настроена.' });
  }

  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';

  return res.json({ ok: password === ADMIN_PASSWORD });
}

