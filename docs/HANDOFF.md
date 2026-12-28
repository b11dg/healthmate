# Текущее состояние и передача

Дата обновления: 2026-12-28.

## Реализовано в этой итерации

- Этап 0: `typecheck`/`format:check` скрипты, формат-проход, базовые проверки.
- Этап 1:
    - Google OAuth (условный провайдер, verified email, запрет авто-линковки к парольным аккаунтам, запрет demo-email, маппинг ошибок, UI-кнопка на `/login` и `/register`).
    - Нормализация email, nullable `User.hashedPassword`.
    - Демо-режим: env, seed (`scripts/seed-demo.ts` с сохранением id, очисткой Storage и транзакцией), баннер, лимиты, `/api/demo/reset` (проверяет `CRON_SECRET` и `DEMO_MODE`) + `vercel.json` cron, синтетический `public/demo/sample-lab-report.pdf`.
    - Публичный лендинг с CTA демо/регистрации, metadata/OG, empty-state на дашборде.
- Этап 2: skip-link, `main#main-content`, доступная навигация с `aria-current`, доступный чат, таблицы данных к графикам, aria-invalid/describedby в формах, адаптивный header.
- Этап 3:
    - `KnowledgeChunk.sourceUrl`, исправлены опечатки в карточках, стабильные id карточек.
    - `searchKnowledge` с score/порогом и без заполнения нерелевантными карточками.
    - Валидация цитат `[n]`, repair-запрос и честное предупреждение; в чате нестриминговый валидируемый ответ.
    - `ChatMessage.sources/meta`, карточки источников и блок «На чём основан ответ».
    - Evals: 38 вопросов, кэш эмбеддингов, retrieval/answers скрипты, отчёт; `eval:gate` проходит (hit@1/hit@5/MRR = 1.000 на черновом наборе).
- Этап 4:
    - Zod-валидация, rate limit, проверка сигнатуры PDF, санитизация имён, защита `/api/register` и `/api/health`.
    - Удаление аккаунта с паролем/подтверждением email, очисткой Storage и запретом для демо.
    - LLM prompt injection защита в парсере PDF.
    - Vitest (35 тестов), Playwright+axe спеки, CI workflow с Postgres+pgvector.
- Этап 5:
    - Diff анализов (`src/lib/lab-diff.ts`), блок «Изменения» на `/labs`, diff в RAG-контексте.
    - Ссылка «Спросить AI об этом показателе» с предзаполненным вопросом без автозапроса.
    - Удаление аккаунта в UI профиля.
- Этап 6: README RU/EN, docs/*, LICENSE, logo asset, обновлённые env-примеры.
- Генерация текста переведена на OpenRouter (`@openrouter/ai-sdk-provider`, `src/lib/ai-model.ts`): чат, рекомендации, `eval:answers`. Gemini оставлен только для парсинга PDF (`src/lib/gemini.ts`) и эмбеддингов (`src/lib/embeddings.ts`). Выбранная бесплатная модель — `nvidia/nemotron-3.5-super-vl:free` (дефолт `OPENROUTER_MODEL`); `google/gemma-4-31b-it:free` на момент проверки отдавал 429 от upstream, `z-ai/glm-5.3:free` заблокирован guardrails аккаунта.

## Команды проверки

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run eval:gate
npm run build
npm run test:e2e
```

## Блокеры и что нужно сделать вручную

1. **База данных Supabase недоступна:** продовый `/api/health` вернул 503 `tenant/user postgres.hcjgykmpkfpceetjddvs not found` (проект Supabase удалён/приостановлен или неверный URL). Нужно восстановить/создать проект Supabase, обновить `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` локально и в Vercel, выполнить `CREATE EXTENSION IF NOT EXISTS vector;`, затем `npx prisma db push` (изменения схемы: nullable `hashedPassword`, `ChatMessage.sources/meta`, `KnowledgeChunk.sourceUrl`), `npm run seed:knowledge`, `npm run seed:demo`.
2. **Google Cloud Console:** создать OAuth Client ID, настроить redirect URI для localhost и прод-домена, consent screen, добавить `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` в `.env` и Vercel, проверить реальный вход на тестовом Google-аккаунте.
3. **Vercel env/cron:** добавить `DEMO_MODE`, `DEMO_EMAIL`, `DEMO_PASSWORD`, `CRON_SECRET`, `AUTH_GOOGLE_*`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`; после деплоя проверить daily cron и `/api/demo/reset`.
4. **Playwright локально:** на macOS 12 установка Chromium не поддерживается; тесты нужно прогнать в CI (Ubuntu) или на машине с поддерживаемой ОС.
5. **eval:answers:** скрипт переведён на OpenRouter; бесплатные модели могут быть rate-limited upstream (429), поэтому прогон зависит от доступности модели — повторить позже и внести цифры в `evals/REPORT.md`.
6. **Ассеты:** скриншоты/GIF/social preview не сгенерированы (нужен рабочий демо-аккаунт); добавлены только `docs/assets/logo.svg`.
7. **PR/деплой:** изменения пока не закоммичены; по правилам репозитория — ветка `feature/public-release`, проверка, коммит, push/PR только по подтверждению.

## Roadmap / backlog

- Изолированное демо на посетителя с автоудалением.
- Английская локализация UI.
- Управление способами входа (пароль для Google-пользователей, отвязка, сброс пароля, email-верификация).
- Другие OAuth-провайдеры через адаптер.
- Фото еды → КБЖУ (Gemini Vision), напоминания, share-link/PDF-отчёт, PWA.
