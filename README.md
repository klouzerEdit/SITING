# KLOUZER STORE

Премиальная игровая периферия — лендинг и магазин на Next.js.

## Локальный запуск

```bash
npm install
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000).

## Переменные окружения

Создай `.env.local` в корне (не коммитить):

```
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_chat_id
ADMIN_PASSWORD=your_admin_password
ADMIN_API_KEY=your_admin_api_key
ORDER_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

## Деплой на Vercel

1. Залить проект на GitHub
2. На [vercel.com](https://vercel.com) → **New Project** → выбрать репозиторий
3. В **Environment Variables** добавить:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
   - `ADMIN_PASSWORD`
   - `ADMIN_API_KEY`
   - `ORDER_ALLOWED_ORIGINS` (например: `https://klz.by,https://www.klz.by`)
4. **Deploy**

Vercel автоматически определит Next.js: Build Command `next build`, Output — стандартный.
