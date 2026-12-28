<p align="center">
  <img src="docs/assets/logo.svg" width="72" height="72" alt="HealthMate" />
</p>

<h1 align="center">HealthMate</h1>

<p align="center">
  Персональный трекер здоровья: анализы крови, дневник привычек и AI-чат с опорой на ваши данные.
  <br />
  <a href="https://healthmate-coral-mu.vercel.app"><strong>Live Demo</strong></a>
  ·
  <a href="docs/OVERVIEW.md"><strong>Обзор</strong></a>
  ·
  <a href="docs/HANDOFF.md"><strong>Состояние проекта</strong></a>
</p>

<p align="center">
  <a href="https://healthmate-coral-mu.vercel.app"><img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-healthmate--coral--mu.vercel.app-cc3b26" /></a>
  <a href="https://github.com/b11dg/healthmate/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/b11dg/healthmate/actions/workflows/ci.yml/badge.svg?branch=master" /></a>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1f2933" />
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6" />
  <img alt="PostgreSQL + pgvector" src="https://img.shields.io/badge/PostgreSQL-pgvector-4169e1" />
  <img alt="OpenRouter + Gemini" src="https://img.shields.io/badge/AI-OpenRouter%20%2B%20Gemini-8e75b2" />
</p>

## Русский

### Что это

HealthMate объединяет в одном месте то, что обычно лежит в разных приложениях: PDF с анализами крови, дневник питания и привычек, графики динамики и AI-чат, который отвечает с учётом вашего профиля, последних анализов и справочных карточек.

- **AI-разбор анализов:** загрузка PDF → структурированные показатели, единицы, нормы и отметки отклонений.
- **Динамика:** сравнение показателей между анализами и блок «Что изменилось» с прошлого анализа.
- **Дневник:** питание, вода, сон и вес с графиками за 7 или 30 дней.
- **AI-чат с источниками:** ответы опираются на профиль и анализы; справочные карточки показываются под ответом, битые ссылки `[n]` отфильтровываются.
- **Персональные рекомендации** по рациону с медицинским дисклеймером.
- **Аккаунты:** регистрация и вход по email/паролю или через Google; существующие парольные аккаунты привязываются к Google явно — через подтверждение пароля на `/link-google`; полное удаление аккаунта вместе с файлами.

> HealthMate не ставит диагнозы, не назначает лечение и не заменяет врача. Демо-данные и пример PDF синтетические.

### Попробовать за 60 секунд

1. Откройте [Live Demo](https://healthmate-coral-mu.vercel.app) (или локальный запуск — см. ниже).
2. Нажмите «Открыть демо» — откроется наполненный демо-аккаунт без регистрации (если демо-режим включён на сервере).
3. Посмотрите дашборд → «Анализы» (таблица, тренд, изменения между анализами) → «Чат» → «Рекомендации».
4. При желании загрузите [`public/demo/sample-lab-report.pdf`](public/demo/sample-lab-report.pdf) и задайте вопрос в чате.

Демо-аккаунт общий: изменения видны другим посетителям, сбрасываются ежедневным cron и ограничены суточными лимитами (20 сообщений и 3 загрузки PDF в сутки). Демо-вход работает только по паролю; вход через Google для демо-email запрещён.

### Как работает

```mermaid
flowchart LR
    PDF[PDF анализа] --> Parse[Gemini: PDF → JSON показателей]
    Parse --> Norm[Нормализация названий и флагов]
    Norm --> DB[(PostgreSQL)]
    DB --> UI[Таблица, тренд, diff]
    DB --> RAG[Контекст для AI-чата]
```

```mermaid
flowchart LR
    Q[Вопрос] --> Embed[Эмбеддинг вопроса]
    Embed --> Search[pgvector: топ-5 карточек с порогом]
    Profile[Профиль + последний анализ + diff] --> Prompt[System prompt]
    Search --> Prompt
    Prompt --> LLM[OpenRouter]
    LLM --> Validate[Проверка цитат [n] и retry]
    Validate --> Save[(ChatMessage: текст, sources, meta)]
    Save --> Answer[Ответ + карточки источников]
```

### Качество и проверки

- `npm test` — 48 unit-тестов (Vitest): флаги и названия анализов, геймификация, diff анализов, цитаты, email/Google-хелперы, подписанные Google-link токены, zod-схемы, rate limit.
- `npm run eval:gate` — офлайн-retrieval на 38 вопросах (32 с разметкой карточек): hit@1 = 1.000, hit@5 = 1.000, MRR = 1.000 на черновом наборе; подробности и ограничения — в [`evals/REPORT.md`](evals/REPORT.md).
- `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`.
- Playwright + axe-проверки публичных страниц и кнопки Google — в `tests/e2e/`; запускаются в CI (`.github/workflows/ci.yml`).
- Валидация входных данных через zod, подписанные PDF, проверка сигнатуры `%PDF-`, rate limit, защита `/api/demo/reset` через `CRON_SECRET`.

### Стек

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Prisma 7 · PostgreSQL + pgvector (Supabase) · Auth.js v5 (JWT, Credentials + Google OAuth) · Vercel AI SDK + OpenRouter (генерация текста) + Google Gemini (PDF и эмбеддинги) · Recharts · Vitest · Playwright + axe.

Генерация ответов чата и рекомендаций идёт через OpenRouter; модель задаётся `OPENROUTER_MODEL`, дефолт — `nvidia/nemotron-3.5-super-vl:free` (бесплатная). `GEMINI_API_KEY` нужен только для парсинга PDF и эмбеддингов (768d).

### Быстрый старт

```bash
npm install
cp .env.example .env
# заполните DATABASE_URL, DIRECT_URL, AUTH_SECRET, OPENROUTER_API_KEY, GEMINI_API_KEY, SUPABASE_*
npx prisma db push      # Direct URL, ВКЛЮЧАЯ extension vector (см. docs/DEMO.md)
npm run seed:knowledge  # 32 карточки справочника (нужен GEMINI_API_KEY для эмбеддингов)
npm run seed:demo       # синтетический демо-аккаунт (DEMO_EMAIL/DEMO_PASSWORD)
npm run dev             # http://localhost:3000
```

Команды проверки:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run eval:retrieval
npm run eval:gate
npm run build
npm run test:e2e   # требует установленный браузер Playwright
```

Подробная настройка Google OAuth, демо-режима и cron — в [`docs/DEMO.md`](docs/DEMO.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) и [`docs/HANDOFF.md`](docs/HANDOFF.md).

### Ограничения и дальнейшие шаги

- UI на русском; английская локализация — в backlog.
- Демо-аккаунт общий, а не изолированный на посетителя.
- Google-only аккаунты не имеют пароля; отвязка Google и смена способов входа — в backlog.
- Golden-набор evals черновой и не проверен врачом; `eval:answers` использует OpenRouter и зависит от лимитов бесплатной модели (возможны 429).
- Rate limit хранится в памяти инстанса — для строгих гарантий нужен внешний store.
- Проект не сертифицирован под HIPAA/152-ФЗ; данные хранятся в личном проекте с RLS и приватным bucket.

### Документация

- [`docs/OVERVIEW.md`](docs/OVERVIEW.md) — краткий обзор RU/EN
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — архитектура, auth, RAG, приватность
- [`docs/DEMO.md`](docs/DEMO.md) — демо-режим, Google OAuth, reset и лимиты
- [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) — доступность и проверки
- [`docs/KNOWLEDGE_BASE.md`](docs/KNOWLEDGE_BASE.md) — справочник и источники
- [`docs/SECURITY.md`](docs/SECURITY.md) — безопасность и приватность
- [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) — структура проекта
- [`docs/HANDOFF.md`](docs/HANDOFF.md) — текущее состояние и roadmap
- [`evals/REPORT.md`](evals/REPORT.md) — отчёт по evals

### Лицензия

[MIT](LICENSE) © 2026 Nikita

## English

### What it is

HealthMate is a personal health tracker that brings together blood-test PDF parsing, daily habit logging (meals, water, sleep, weight), trends, and an AI chat grounded in your profile, latest lab results and a curated knowledge base.

- **AI lab report parsing:** upload a PDF → structured indicators with units, reference ranges and low/normal/high flags.
- **Trends & diff:** charts across reports plus a “what changed since the previous report” block.
- **Daily log:** meals, water, sleep, weight with 7/30-day charts.
- **Grounded AI chat:** numbered `[n]` citations are validated, broken citations are stripped, source cards are shown under answers.
- **Accounts:** email/password or Google sign-in (verified email only); existing password accounts are linked to Google explicitly via password confirmation on `/link-google`; account deletion with stored files cleanup.

> HealthMate does not diagnose, prescribe or replace a doctor. Demo data and the sample PDF are synthetic.

### Try it in 60 seconds

Open the [Live Demo](https://healthmate-coral-mu.vercel.app), click “Открыть демо” (one-click demo) and explore Dashboard → Labs → Chat → Recommendations. Upload `public/demo/sample-lab-report.pdf` to test PDF parsing. Demo data is shared, reset daily by cron and limited (20 chat messages / 3 PDF uploads per day).

### Stack & checks

Next.js 16 · TypeScript · Tailwind CSS 4 · Prisma 7 · PostgreSQL/pgvector (Supabase) · Auth.js v5 (JWT, Credentials + Google) · Vercel AI SDK + OpenRouter (text generation, default `nvidia/nemotron-3.5-super-vl:free`) + Gemini (PDF parsing & embeddings) · Recharts · Vitest · Playwright + axe.

Run `npm test`, `npm run eval:gate`, `npm run lint`, `npm run typecheck`, `npm run build`. See [`docs/OVERVIEW.md`](docs/OVERVIEW.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/HANDOFF.md`](docs/HANDOFF.md) for details and known limitations.

### License

[MIT](LICENSE) © 2026 Nikita
