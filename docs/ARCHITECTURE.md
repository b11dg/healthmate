# Архитектура

## Компоненты

- **Next.js 16 App Router** — страницы, Server Actions, route handlers.
- **PostgreSQL + pgvector (Supabase)** — реляционные данные и векторный поиск в одной БД; файлы анализов в приватном Supabase Storage bucket `lab-reports`.
- **Prisma 7** — доступ к БД; `Unsupported("vector(768)")` для эмбеддингов, чтение/запись через `$queryRaw`/`$executeRaw`. Схема применяется через `prisma db push`.
- **Auth.js v5 (NextAuth)** — JWT-сессии (`strategy: "jwt"`), провайдеры Credentials и Google; без Prisma-адаптера и таблиц `Account`/`Session`.
- **OpenRouter** — генерация ответов чата и рекомендаций (`@openrouter/ai-sdk-provider`); модель задаётся `OPENROUTER_MODEL`, по умолчанию бесплатная `nvidia/nemotron-3.5-super-vl:free`.
- **Google Gemini** — только парсинг PDF (`gemini-2.5-flash`) и эмбеддинги (`gemini-embedding-001`, 768d).
- **Vercel AI SDK** — клиент `useChat`; ответы чата отдаются через `createUIMessageStreamResponse` как UIMessage stream; общий серверный хелпер модели — `src/lib/ai-model.ts`.

## Потоки

### PDF → анализ

1. `uploadLabReport` (Server Action): проверка сессии, rate limit, лимит демо, MIME и сигнатуры `%PDF-`, санитизация имени файла.
2. Создаётся `LabReport(status=processing)`; загрузка в Storage и парсинг через Gemini выполняются в `after()`, чтобы не блокировать навигацию.
3. Gemini извлекает JSON-показатели по схеме; промпт инструктирует игнорировать инструкции внутри PDF (prompt injection), результат ограничивается 100 показателями и фильтруется по конечным значениям.
4. Названия нормализуются (`normalizeLabResultName` — омоглифы в скобках), флаги считаются детерминированно (`computeFlag`).
5. Статус передаётся клиенту через SSE `/api/labs/[id]/status` (server-side подписка Supabase Realtime на `service_role`).

### RAG-чат

1. `/api/chat`: auth, zod-валидация запроса, rate limit, проверка длины сообщения/истории, демо-лимит.
2. `buildRagContext`: профиль + последний анализ + diff с предыдущим анализом + топ-5 карточек `searchKnowledge` (косинусная близость, порог дистанции 0.45).
3. Генерация через `generateText` (OpenRouter, модель из `OPENROUTER_MODEL`; нестриминговый fallback, выбранный ради валидации до показа):
    - `validateCitations` удаляет несуществующие `[n]` и собирает валидные номера;
    - если есть битые цитаты или медицинские утверждения без валидных цитат — один repair-запрос;
    - если после repair опора так и не появилась — добавляется честное предупреждение.
4. Ответ и метаданные сохраняются в `ChatMessage` (`sources Json?`, `meta Json?`), клиенту отправляется текст + `data-sources` part. Под ответом показываются процитированные карточки и раскрываемый блок «На чём основан ответ».

### Аутентификация

- **Credentials:** нормализация email, поиск по уникальному индексу с fallback без учёта регистра, bcrypt-сравнение; rate limit по email выполняется в `authorize` (действует и для server action, и для прямого `/api/auth/callback/credentials`); `hashedPassword === null` (Google-only аккаунт) отклоняется тем же сообщением «Неверный email или пароль».
- **Google OAuth:** провайдер регистрируется только при наличии `AUTH_GOOGLE_ID` и `AUTH_GOOGLE_SECRET`; кнопка скрыта без env. `signIn`-callback пускает только `email_verified === true`, непустой email и запрещает `DEMO_EMAIL`. Существующий парольный аккаунт с тем же email **не связывается автоматически** (защита от pre-hijacking): Google-вход перенаправляет на `/link-google?token=...` с HMAC-SHA256 токеном (10 минут, payload `{email, sub}`, `AUTH_SECRET`, timing-safe проверка). На странице привязки пользователь подтверждает пароль; server action проверяет токен и bcrypt-пароль, отклоняет чужой `googleSub`, сохраняет `User.googleSub` (уникальный) и выполняет вход. После этого Google-вход для аккаунта разрешён; при несовпадении `googleSub` вход отклоняется. Новый Google-пользователь создаётся с `hashedPassword: null` и `googleSub`; гонка обрабатывается повторным поиском. Ошибки OAuth маппятся в русские сообщения на `/login`.
- **Демо:** отдельный server action читает `DEMO_EMAIL`/`DEMO_PASSWORD` только на сервере и вызывает `signIn("credentials")`; пароль не попадает в клиентский бандл.

### Удаление аккаунта

Server action в профиле требует пароль (credentials) или ввод email (Google-only), запрещён для демо-пользователя, удаляет файлы из Storage по префиксу `userId`, затем пользователя (каскад Prisma), затем `signOut`.

## Приватность и приватность данных

- Изоляция запросов по `userId`; RLS deny-all для anon/authenticated (см. `scripts/enable-rls.sql`), приложение подключается владельцем/service_role.
- Приватный bucket, файлы доступны только через серверные операции.
- Секреты только в env; `.env` в `.gitignore`.
- Данные демо синтетические; реальные анализы не коммитить.
- Проект не соответствует HIPAA/152-ФЗ как коммерческий медицинский сервис.

## Компромиссы

- Чат не стримит токены: выбран валидируемый нестриминговый ответ с индикатором «Печатает…», чтобы не показывать непроверенные цитаты.
- Rate limit in-memory на инстанс — достаточен для базовой защиты, но не распределённый.
- `prisma db push` вместо истории миграций — осознанное упрощение; перед прод-обновлением схемы нужна резервная копия/проверка.
- Playwright/axe-тесты добавлены, но в локальном окружении на macOS 12 браузер Playwright не запускается; полноценный прогон — в CI на Ubuntu.
