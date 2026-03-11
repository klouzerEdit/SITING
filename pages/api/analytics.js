import { logSecurity } from '../../server/securityStore.js';

const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';

const analyticsEvents = [];
const ANALYTICS_MAX = 5000;

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function normalizeReferrer(ref) {
  if (!ref || ref === '') return 'direct';
  try {
    const u = new URL(ref);
    const host = u.hostname.replace(/^www\./, '');
    if (
      process.env.ORIGIN &&
      host === new URL(process.env.ORIGIN).hostname.replace(/^www\./, '')
    ) {
      return 'internal';
    }
    if (host.includes('google')) return 'google';
    if (host.includes('yandex')) return 'yandex';
    if (host.includes('bing')) return 'bing';
    if (host.includes('facebook') || host.includes('fb.')) return 'facebook';
    if (host.includes('instagram')) return 'instagram';
    if (host.includes('vk.')) return 'vk';
    if (host.includes('t.me') || host.includes('telegram')) return 'telegram';
    return host;
  } catch {
    return 'direct';
  }
}

function handlePost(req, res) {
  const { type, payload = {}, sessionId } = req.body || {};
  const safeType = String(type ?? '').trim().slice(0, 80);
  if (!safeType) {
    return res.status(400).json({ error: 'missing type' });
  }

  const refHeader = req.headers.referer || '';
  const bodyRef = typeof req.body?.referrer === 'string' ? req.body.referrer : '';

  const event = {
    type: safeType,
    payload: typeof payload === 'object' && payload != null ? payload : {},
    sessionId:
      typeof sessionId === 'string'
        ? sessionId.trim().slice(0, 80)
        : null,
    referrer: normalizeReferrer(refHeader || bodyRef),
    path:
      typeof req.body?.path === 'string'
        ? req.body.path.trim().slice(0, 200)
        : null,
    ts: Date.now(),
  };

  analyticsEvents.push(event);
  if (analyticsEvents.length > ANALYTICS_MAX) {
    analyticsEvents.splice(0, analyticsEvents.length - ANALYTICS_MAX);
  }

  return res.json({ ok: true });
}

function handleGet(req, res) {
  if (process.env.NODE_ENV !== 'production') {
    // В dev пропускаем проверку ключа
  } else {
    const ip = getClientIp(req);
    const adminKeyHeader = req.headers['x-admin-key'];
    if (!ADMIN_API_KEY || adminKeyHeader !== ADMIN_API_KEY) {
      logSecurity('admin_api_forbidden', ip, { path: '/api/analytics' });
      return res
        .status(403)
        .json({ error: 'forbidden', message: 'Доступ запрещён.' });
    }
  }

  const since = Number(req.query.since) || 0;
  const events = since
    ? analyticsEvents.filter((e) => e.ts >= since)
    : [...analyticsEvents];

  const pageViews = events.filter((e) => e.type === 'pageview');
  const byPath = {};
  pageViews.forEach((e) => {
    const p = e.payload.path || e.path || '/';
    byPath[p] = (byPath[p] || 0) + 1;
  });

  const bySource = {};
  pageViews.forEach((e) => {
    const s = e.payload.referrer || e.referrer || 'direct';
    bySource[s] = (bySource[s] || 0) + 1;
  });

  const exits = {};
  events
    .filter((e) => e.type === 'exit')
    .forEach((e) => {
      const p = e.payload.fromPath || '/';
      exits[p] = (exits[p] || 0) + 1;
    });

  const sessions = {};
  events.forEach((e) => {
    const sid = e.sessionId || 'unknown';
    if (!sessions[sid]) sessions[sid] = { first: e.ts, last: e.ts };
    sessions[sid].last = e.ts;
  });

  const clicks = events.filter((e) => e.type === 'click');
  const clickByTarget = {};
  clicks.forEach((e) => {
    const key =
      e.payload.label || e.payload.path || e.payload.element || 'unknown';
    clickByTarget[key] = (clickByTarget[key] || 0) + 1;
  });

  const customEvents = events.filter(
    (e) => !['pageview', 'click', 'exit'].includes(e.type),
  );
  const byEventType = {};
  customEvents.forEach((e) => {
    byEventType[e.type] = (byEventType[e.type] || 0) + 1;
  });

  return res.json({
    events: events.length,
    pageViews: byPath,
    sources: bySource,
    exits,
    clicks: clickByTarget,
    customEvents: byEventType,
    sessionsCount: Object.keys(sessions).length,
    recent: events.slice(-100).reverse(),
  });
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    return handlePost(req, res);
  }
  if (req.method === 'GET') {
    return handleGet(req, res);
  }

  res.setHeader('Allow', 'GET, POST');
  return res
    .status(405)
    .json({ error: 'method_not_allowed', message: 'Метод не поддерживается.' });
}

