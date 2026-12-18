# AWS Learning

A local study app for the 12 Cloud Foundations Knowledge Checks from AWS re/Start. The question bank includes 60 English questions, independently revealable Thai translations for prompts and answer choices, and course-checked answer keys with Thai explanations.

## Run

Requires Node.js 20.9 or later.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Visit `/question/category/<category-id>?question=<question-id>` to open a specific question.

## Run in Docker

```bash
docker compose -f docker-compose.yaml up -d --build
```

Open http://127.0.0.1:3000. Set `AWS_LEARNING_PORT` to publish on a different local port.

## Project layout

- `src/app/` contains the catalog, topic route, and shared layout.
- `src/components/` contains the interactive catalog and practice views.
- `src/data/cloud-foundations.json` contains stable category/question IDs, English text, Thai translations, choice IDs, answer keys, and explanations.
- `src/lib/questions.ts` defines the content types and builds practice links.

Answer checking and per-topic progress run in the browser. Progress is kept while practicing the current topic and resets when the page is reloaded. The JSON records the answers accepted by the source KC.

## Verify

```bash
npm run check:data
npm run typecheck
npm run build
```
# Aws-KC
