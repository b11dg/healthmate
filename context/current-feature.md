# Current Feature

## Цели

Публичный релиз HealthMate (ветка `feature/public-release`, план — `.kilo/plans/`, локально и не в git): Google OAuth, демо-режим, лендинг, доступность, проверяемый RAG с evals, тесты/CI, diff анализов, удаление аккаунта, документация. Детали и блокеры — в `docs/HANDOFF.md`.

## Заметки

- Схема Prisma изменена (`User.hashedPassword` nullable, `ChatMessage.sources/meta`, `KnowledgeChunk.sourceUrl`) — нужен `prisma db push` после восстановления доступной БД.
- Прод-БД Supabase сейчас недоступна (503 tenant not found); Google OAuth-креды и Vercel env нужно настроить вручную (см. `docs/HANDOFF.md`).
- Команды: `npm test`, `npm run eval:gate`, `npm run eval:retrieval`, `npm run eval:answers`, `npm run eval:embeddings`, `npm run seed:demo`, `npm run typecheck`, `npm run format:check`, `npm run test:e2e`.

## История

- **Фаза 0. Скелет проекта** — Next.js + TypeScript + Tailwind, git-репозиторий созданы.
- **Фаза 1. Окружение** — Supabase подключён, `prisma db push` проходит, регистрация работает локально, деплой на Vercel открывается, `/api/health` на проде отвечает `{"status":"ok","db":"connected"}` (исходно был битый `DATABASE_URL`/`DIRECT_URL` на Vercel — исправлено 2026-09-26).
- **Фаза 2. Базовый трекинг** — профиль, вес/вода/сон/питание, дашборд с графиками. Все критерии приёмки закрыты; задеплоено на Vercel, `/login`/`/register`/`/` отвечают 200, `/profile`/`/dashboard` без сессии редиректят (307) — проверено на проде. Добавлена обработка ошибок (NFR) — `error.tsx`/`global-error.tsx`, try/catch с понятными сообщениями во всех server actions.
- **Фаза 3. Анализы** — загрузка PDF, парсинг через Gemini, сравнение с нормами, тренды по показателям. Критерии приёмки закрыты. После реального использования (2026-09-27) поправлены баги: курсор-pointer на кнопках/select, дубли показателей из-за кириллица/латиница в аббревиатурах (HCT/НСТ, E2/Е2), не заполнялась дата анализа (`reportDate`). Тестовые данные удалены из БД и Storage.
- **Фаза 4. RAG-чат и рекомендации** — база знаний в pgvector, чат с опорой на профиль и анализы, рекомендации по питанию. Задеплоено на Vercel 2026-09-27 (коммит `407cc85`), GitHub deployment status — success. Критерии приёмки закрыты (см. `context/feature/phase-4-rag-chat.md`). Эмбеддинги — `gemini-embedding-001` (768d, не `text-embedding-004` — устарела), 32 карточки базы знаний загружены (`npm run seed:knowledge`), 3 карточки сверены с PubMed. По пути найден и исправлен баг: `chat-thread.tsx` (клиентский компонент) не должен импортировать константы из `rag.ts` (тянет Prisma/pg на клиент) — вынесено в `src/lib/chat-shared.ts`.
- **Фаза 5. Полировка и деплой** — фоновая обработка PDF через `after()` (не блокирует навигацию), realtime-статус через SSE + Supabase Realtime на `service_role` (план с клиентской подпиской через anon key оказался несовместим с RLS, включённым перед фазой — пересмотрено по ходу), геймификация через таблицу `Achievement` + каталог бейджей в коде, анимация логотипа (Rising Bars) на статусе обработки. Критерии приёмки закрыты (см. `context/feature/phase-5-polish-and-deploy.md`), сценарий прогнан пользователем локально 2026-10-09, оба ожидаемых бейджа подтверждены в БД. [PR #1](https://github.com/b11dg/healthmate/pull/1) смёржен, задеплоено на Vercel (коммит `b10a2ac`), `/api/health` на проде отвечает `{"status":"ok","db":"connected"}`.
