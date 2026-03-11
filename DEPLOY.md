# Деплой на домен — чеклист безопасности

## Обязательно перед выкладкой

1. **HTTPS**  
   Сайт должен открываться по `https://`. Иначе HSTS не включится и данные будут передаваться открыто.

2. **Переменные в .env.local (на сервере не коммитить)**  
   - `TELEGRAM_BOT_TOKEN` — токен бота Telegram  
   - `TELEGRAM_CHAT_ID` — ID чата для заказов  
   - `ADMIN_API_KEY` — ключ для защищённых API (`/api/security-log`, `GET /api/analytics`)

3. **ORDER_ALLOWED_ORIGINS для продакшена**  
   В .env или .env.local на сервере задай свои домены, например:
   ```bash
   ORDER_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   ```
   Без этого заказы с твоего домена могут получать «Запрос отклонён».

4. **Пароль админки**  
   Сейчас хранится в клиентском коде. Если захочешь усилить безопасность позже — вынеси проверку пароля на сервер.

## Уже включено

- Секреты только в `process.env` на сервере (Telegram), в коде их нет.
- Защита `/api/order`: origin/referer, honeypot, валидация, лимит размера тела.
- `GET /api/analytics` и `/api/security-log` защищены `x-admin-key` в production.
- Заголовки: X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP, HSTS (при HTTPS).
- В ответах и логах не отдаём токены и стек-трейсы.
- `.env` и `.env.local` в .gitignore.

## Рекомендации

- **Ограничение доступа к админке и логам**  
  `/admin`, `/api/analytics`, `/api/security-log` сейчас доступны всем. В продакшене можно ограничить их по IP в nginx/облаке или позже вынести авторизацию на сервер.

- **Резервные копии**  
  Регулярно бэкапь данные (если хранятся в localStorage/файлах), плюс настройки и .env.local (в безопасном месте).
