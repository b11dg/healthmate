# Демо-режим и Google OAuth

## Демо-режим

Переменные окружения:

```env
DEMO_MODE=true
DEMO_EMAIL=demo@healthmate.example   # заведомо нереальный адрес
DEMO_PASSWORD=<не короче 8 символов>
CRON_SECRET=<случайная строка>
```

- One-click вход вызывает server action, который читает `DEMO_EMAIL`/`DEMO_PASSWORD` только на сервере и выполняет `signIn("credentials")`.
- Если `DEMO_MODE !== "true"` или нет пароля/email, лендинг показывает обычные CTA, кнопка демо скрыта, а `GET /api/demo/reset` возвращает 503.
- Демо-пользователь создаётся только credentials-путём; Google-вход для его email запрещён в `signIn`-callback.
- Демо-баннер в защищённом layout сообщает о синтетических данных и ежедневном сбросе.
- Лимиты демо-пользователя: 20 сообщений в чате в сутки и 3 загрузки PDF в сутки (счёт по БД).
- Удаление аккаунта для демо-пользователя заблокировано.

### Наполнение и сброс

```bash
npm run seed:demo
```

`scripts/seed-demo.ts` идемпотентно очищает данные только существующего пользователя с `DEMO_EMAIL`: удаляет его файлы из Storage (best-effort), очищает зависимые таблицы в транзакции и обновляет пароль, **сохраняя `id` пользователя** (чтобы активные демо-сессии не ломались), затем создаёт заново профиль, 35 дней веса/воды/сна/питания с относительными датами, 3 анализа по 12 показателей с отклонениями, диалог с историей и достижения. Gemini для сида не нужен.

Reset для Vercel Cron:

- `GET`/`POST /api/demo/reset` с заголовком `Authorization: Bearer $CRON_SECRET`.
- `vercel.json` содержит ежедневный cron в 03:00 UTC.
- Публичного reset-эндпоинта нет.

### Демо-PDF

`public/demo/sample-lab-report.pdf` — синтетический текстовый PDF с пометкой «DEMO / СИНТЕТИЧЕСКИЕ ДАННЫЕ» и 12 показателями с отклонениями. Ссылка есть в демо-баннере и на лендинге.

## Google OAuth

1. В Google Cloud Console создайте OAuth 2.0 Client ID (Web application).
2. Authorized JavaScript origins: `http://localhost:3000`, `https://healthmate-coral-mu.vercel.app`.
3. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`, `https://healthmate-coral-mu.vercel.app/api/auth/callback/google`.
4. OAuth consent screen: scopes `openid email profile`. Для доступа любых пользователей переведите приложение в Production (или добавьте тестовых пользователей в Testing).
5. Добавьте `AUTH_GOOGLE_ID` и `AUTH_GOOGLE_SECRET` в `.env` и Vercel (Production; при желании Preview). Секрет не коммитить и не использовать `NEXT_PUBLIC_*`.

Поведение:

- Без env-переменных провайдер не регистрируется, кнопка «Продолжить с Google» скрыта.
- Вход разрешён только при `email_verified === true`, непустом email и не `DEMO_EMAIL`.
- Существующий парольный аккаунт с тем же verified email не связывается автоматически (защита от pre-hijacking): нажатие «Продолжить с Google» перенаправляет на `/link-google` с подписанным короткоживущим токеном (10 минут), где пользователь один раз подтверждает пароль. После подтверждения `User.googleSub` сохраняется, и Google-вход работает.
- Google-only пользователь не может войти по паролю; при удалении аккаунта подтверждает действие вводом email.
- Ошибки `/login?error=...` маппятся в понятные русские сообщения.

## Применение изменений схемы

Требуется PostgreSQL с расширением `vector`:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Затем `npx prisma db push` локально и на прод-БД. В этой итерации схема менялась: `User.hashedPassword` nullable, `User.googleSub` (nullable, уникальный), `ChatMessage.sources/meta`, `KnowledgeChunk.sourceUrl`.
