# HealthMate — обзор

## Русский

HealthMate — персональный веб-сервис, который объединяет трекинг здоровья и AI-разбор медицинских анализов:

1. Профиль и цель (похудение / набор массы / поддержание), аллергии и ограничения.
2. Ежедневные записи: питание, вода, сон, вес.
3. Загрузка PDF анализа крови → структурированные показатели, нормы, отклонения.
4. Тренд показателя между анализами и блок изменений с прошлого анализа.
5. AI-чат с опорой на профиль, последние анализы и справочник; источники видны под ответом.
6. Персональные рекомендации по питанию с дисклеймером.

Вход: email/пароль или Google OAuth (только verified email). Существующие парольные аккаунты не привязываются автоматически: нажатие «Продолжить с Google» перенаправляет на `/link-google`, где пользователь один раз подтверждает пароль, после чего Google-вход работает. Демо-режим — общий синтетический аккаунт с one-click входом, суточными лимитами и ежедневным сбросом.

Сервис не ставит диагнозы и не заменяет врача. Проект не сертифицирован под HIPAA/152-ФЗ.

## English

HealthMate is a personal health web app combining habit tracking with AI-assisted lab report analysis:

1. Profile & goal, allergies and restrictions.
2. Daily logs: meals, water, sleep, weight.
3. Blood-test PDF upload → structured indicators, reference ranges and flags.
4. Indicator trends across reports and a “changes since previous report” block.
5. Grounded AI chat using profile, latest labs and a knowledge base; citations and source cards are shown.
6. Personalized nutrition recommendations with a disclaimer.

Sign-in: email/password or Google OAuth (verified email only). Existing password accounts are not auto-linked: clicking Google redirects to `/link-google`, where the user confirms the password once, after which Google sign-in works. Demo mode uses a shared synthetic account with one-click sign-in, daily limits and a daily reset.

HealthMate does not diagnose or replace a doctor. It is not HIPAA/152-FZ certified.
