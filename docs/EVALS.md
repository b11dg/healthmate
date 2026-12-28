# Evals

Подробный отчёт: [`evals/REPORT.md`](../evals/REPORT.md).

Кратко:

- `evals/questions.jsonl` — 38 черновых вопросов (32 с ожидаемыми карточками, 2 персональных, 2 отказа, 1 без покрытия, 1 off-topic).
- `evals/fixtures/embeddings.json` — кэш эмбеддингов `gemini-embedding-001` для офлайн-прогона.
- `npm run eval:retrieval` — hit@1/hit@5/MRR без сети.
- `npm run eval:gate` — то же с порогами для CI.
- `npm run eval:answers` — опциональная проверка ответов через OpenRouter (`OPENROUTER_API_KEY`, модель из `OPENROUTER_MODEL`, дефолт `nvidia/nemotron-3.5-super-vl:free`; у бесплатных моделей возможны 429).
- `npm run eval:embeddings` — перегенерация кэша после изменения карточек/вопросов.
