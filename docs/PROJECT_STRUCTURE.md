# Структура проекта

| Путь                                                                  | Назначение                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `src/app/page.tsx`                                                    | Публичный лендинг, CTA демо/регистрации                                   |
| `src/app/login/`, `src/app/register/`                                 | Вход и регистрация (Credentials + Google)                                 |
| `src/app/demo/actions.ts`                                             | Server action one-click демо-входа                                        |
| `src/app/(protected)/`                                                | Защищённые разделы: dashboard, labs, chat, recommendations, profile       |
| `src/app/api/`                                                        | Route handlers: auth, chat, health, labs status SSE, demo reset, register |
| `src/lib/auth.ts`                                                     | Конфигурация Auth.js (Credentials + условный Google, callbacks)           |
| `src/lib/auth-helpers.ts`                                             | Чистые хелперы OAuth: проверка env, verified email, маппинг ошибок        |
| `src/lib/email.ts`, `src/lib/users.ts`                                | Нормализация email, поиск/создание пользователей, Google upsert           |
| `src/lib/demo-config.ts`, `src/lib/demo.ts`, `src/lib/demo-server.ts` | Демо-флаги, лимиты, проверки                                              |
| `src/lib/knowledge.ts`, `src/lib/rag.ts`                              | Поиск по pgvector, сборка grounded-контекста и промпта                    |
| `src/lib/citations.ts`                                                | Валидация `[n]`, эвристика медицинских утверждений                        |
| `src/lib/lab-diff.ts`                                                 | Сравнение двух анализов                                                   |
| `src/lib/validation.ts`                                               | zod-схемы форм и API                                                      |
| `src/lib/rate-limit.ts`                                               | In-memory rate limiter                                                    |
| `src/lib/lab-storage.ts`, `src/lib/supabase.ts`                       | Supabase Storage: загрузка/удаление файлов                                |
| `src/lib/badges.ts`, `src/lib/badge-logic.ts`                         | Геймификация; чистые функции вынесены для тестов                          |
| `scripts/demo-data.ts`, `scripts/seed-demo.ts`                        | Идемпотентный демо-сид                                                    |
| `scripts/knowledge-base-data.ts`, `scripts/seed-knowledge.ts`         | 32 карточки справочника и загрузка эмбеддингов                            |
| `public/demo/sample-lab-report.pdf`                                   | Синтетический пример PDF для демо                                         |
| `evals/`                                                              | Golden-вопросы, кэш эмбеддингов, скрипты retrieval/answers, отчёт         |
| `tests/unit/`                                                         | Vitest unit-тесты                                                         |
| `tests/e2e/`                                                          | Playwright + axe сценарии                                                 |
| `docs/`                                                               | Публичная документация                                                    |
| `context/`                                                            | Внутренний архив спек и история фаз                                       |
| `.github/workflows/ci.yml`                                            | CI: Postgres+pgvector, unit, evals gate, build, Playwright                |
