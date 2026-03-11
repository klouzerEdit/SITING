import { logSecurity } from '../../server/securityStore.js';

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const ORDER_ALLOWED_ORIGINS = (process.env.ORDER_ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function shouldSendAlert(key, windowMs = 10 * 60 * 1000) {
  if (!global.__klz_alertDedup) {
    global.__klz_alertDedup = new Map();
  }
  const map = global.__klz_alertDedup;
  const now = Date.now();
  const last = map.get(key) || 0;
  if (now - last < windowMs) return false;
  map.set(key, now);
  return true;
}

function sanitizeTelegramText(value, maxLen = 3500) {
  const s = String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n');
  return s.length > maxLen ? `${s.slice(0, maxLen)}…` : s;
}

function formatPrice(value) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} BYN`;
}

function buildOrderMessage(payload) {
  const now = new Date();
  const dateTime = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'long',
    timeStyle: 'medium',
  }).format(now);

  const productLines =
    Array.isArray(payload.items) && payload.items.length > 0
      ? payload.items.map(
          (item) =>
            `📦 ${item.product.name} x ${item.quantity} — ${formatPrice(
              item.product.price * item.quantity,
            )}`,
        )
      : ['(нет товаров)'];

  return [
    '🛒 НОВЫЙ ЗАКАЗ!',
    '',
    ...productLines,
    `💰 Итого: ${formatPrice(payload.total)}`,
    '',
    `👤 Имя: ${payload.customerName}`,
    `📞 ${payload.contact}`,
    `🏙 ${payload.address}`,
    `💬 Комментарий: ${payload.comment || '—'}`,
    `⏰ Время заказа: ${dateTime}`,
  ].join('\n');
}

async function sendToTelegram(payload) {
  if (!hasTelegramConfig()) return;
  const text = sanitizeTelegramText(buildOrderMessage(payload));
  await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
  });
}

async function sendSecurityAlert({ ip, type, reason, meta = {} }) {
  if (!hasTelegramConfig()) return;
  const key = `${type}:${reason}:${ip}`;
  if (!shouldSendAlert(key)) return;
  const text = sanitizeTelegramText(
    [
      '🛡️ BLOCKED /api/order',
      `⏰ ${new Date().toISOString()}`,
      `🌐 IP: ${ip}`,
      `⚠️ Reason: ${reason}`,
      meta && Object.keys(meta).length
        ? `ℹ️ Meta: ${JSON.stringify(meta).slice(0, 400)}`
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    1200,
  );
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
    });
  } catch {
    // ignore
  }
}

function isPlaceholder(v) {
  const s = String(v || '').trim();
  return (
    s === '' ||
    s === 'REPLACE_ME' ||
    s === 'your_bot_token' ||
    s === 'your_chat_id'
  );
}

function hasTelegramConfig() {
  return !isPlaceholder(TELEGRAM_TOKEN) && !isPlaceholder(TELEGRAM_CHAT_ID);
}

function clampStr(v, max) {
  return String(v ?? '').trim().slice(0, max);
}

function isValidItems(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) return false;
  return items.every((it) => {
    const q = it?.quantity;
    const p = it?.product;
    if (!Number.isInteger(q) || q < 1 || q > 99) return false;
    if (!p || typeof p !== 'object') return false;
    if (typeof p.id !== 'string' || p.id.length > 80) return false;
    if (typeof p.name !== 'string' || p.name.length > 120) return false;
    if (
      typeof p.price !== 'number' ||
      !Number.isFinite(p.price) ||
      p.price < 0 ||
      p.price > 100000
    )
      return false;
    return true;
  });
}

function isAllowedOrderOrigin(req) {
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && !ORDER_ALLOWED_ORIGINS.length) {
    return false;
  }
  if (!ORDER_ALLOWED_ORIGINS.length) return true;

  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (!origin && !referer) {
    return false;
  }

  const candidates = [];
  if (origin) candidates.push(origin);
  if (referer) candidates.push(referer);

  for (const c of candidates) {
    try {
      const url = new URL(c);
      const normalized = `${url.protocol}//${url.host}`;
      if (ORDER_ALLOWED_ORIGINS.includes(normalized)) return true;
    } catch {
      // ignore
    }
  }
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    if (req.method === 'OPTIONS') {
      res.setHeader('Allow', 'POST, OPTIONS');
      return res.status(204).end();
    }
    return res
      .status(405)
      .json({ error: 'method_not_allowed', message: 'Метод не поддерживается.' });
  }

  const ip = getClientIp(req);

  const originOk = isAllowedOrderOrigin(req);
  if (!originOk) {
    const missingConfig =
      process.env.NODE_ENV === 'production' && !ORDER_ALLOWED_ORIGINS.length;
    logSecurity('origin_block', ip, {
      origin: req.headers.origin || null,
      missingConfig,
    });
    await sendSecurityAlert({
      ip,
      type: 'origin_block',
      reason: missingConfig ? 'ORDER_ALLOWED_ORIGINS_not_set' : 'invalid_origin',
    });
    return res.status(403).json({
      error: 'forbidden',
      message: missingConfig
        ? 'Сервер не настроен для приёма заказов. Обратитесь к администратору.'
        : 'Запрос отклонён.',
    });
  }

  const { order, hp, website, consent } = req.body || {};

  const honeypotFilled = [hp, website].some(
    (v) => v != null && String(v).trim() !== '',
  );
  if (honeypotFilled) {
    logSecurity('honeypot', ip, {});
    await sendSecurityAlert({
      ip,
      type: 'honeypot',
      reason: 'honeypot_filled',
    });
    return res.status(400).json({
      error: 'bad_request',
      message: 'Ошибка отправки. Попробуйте ещё раз.',
    });
  }

  if (!order) {
    logSecurity('bad_request', ip, { reason: 'missing_order' });
    await sendSecurityAlert({
      ip,
      type: 'bad_request',
      reason: 'missing_fields',
    });
    return res.status(400).json({
      error: 'bad_request',
      message: 'Нужны данные заказа.',
    });
  }

  if (consent !== true) {
    logSecurity('no_consent', ip, {});
    await sendSecurityAlert({
      ip,
      type: 'no_consent',
      reason: 'no_consent',
    });
    return res.status(400).json({
      error: 'consent',
      message: 'Необходимо согласие на обработку персональных данных.',
    });
  }

  const { customerName, contact, address, comment, total, items } = order;
  const safeCustomerName = clampStr(customerName, 80);
  const safeContact = clampStr(contact, 120);
  const safeAddress = clampStr(address, 200);
  const safeComment = clampStr(comment, 500);

  if (
    !safeCustomerName ||
    safeCustomerName.length < 2 ||
    !safeContact ||
    safeContact.length < 3 ||
    !safeAddress ||
    safeAddress.length < 5 ||
    typeof total !== 'number' ||
    !Number.isFinite(total) ||
    total < 0 ||
    total > 100000 ||
    !isValidItems(items)
  ) {
    logSecurity('validation', ip, {});
    await sendSecurityAlert({
      ip,
      type: 'validation',
      reason: 'invalid_payload',
    });
    return res.status(400).json({
      error: 'validation',
      message: 'Заполните имя, контакт, адрес и оформите корзину.',
    });
  }

  const payload = {
    customerName: safeCustomerName,
    contact: safeContact,
    address: safeAddress,
    comment: safeComment,
    total,
    items,
  };

  if (!hasTelegramConfig()) {
    logSecurity('telegram_not_configured', ip, {});
    await sendSecurityAlert({
      ip,
      type: 'telegram_not_configured',
      reason: 'missing_telegram_env',
    });
    return res.status(500).json({
      error: 'server_error',
      message: 'Сервис временно недоступен. Попробуйте позже.',
    });
  }

  try {
    await sendToTelegram(payload);
  } catch (e) {
    logSecurity('telegram_error', ip, { err: String(e?.message || e) });
    await sendSecurityAlert({
      ip,
      type: 'telegram_error',
      reason: 'telegram_send_failed',
    });
    // eslint-disable-next-line no-console
    console.warn('Telegram send error');
    return res.status(502).json({
      error: 'upstream_error',
      message: 'Не удалось отправить заказ. Попробуйте ещё раз.',
    });
  }

  return res.json({ ok: true });
}

