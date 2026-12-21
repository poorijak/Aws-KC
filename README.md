# AWS Learning

A local study app for AWS re/Start Knowledge Checks in Cloud Foundations and Linux. The question bank includes 130 English questions across 26 topics, with Thai translations and explanations.

## Run

Requires Node.js 20.9 or later.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Visit `/question/category/<topic-id>?question=<question-id>` to open a specific question.

## Run in Docker

```bash
docker compose -f docker-compose.yaml up -d --build
```

Open http://127.0.0.1:3000. Set `AWS_LEARNING_PORT` to publish on a different local port.
Compose mounts the project at `/app` and runs the Next.js development server with hot reload. Dependencies and build output live in container volumes. If `package-lock.json` changes, rebuild with `docker compose up -d --build --renew-anon-volumes`.

## Project layout

- `src/app/` contains the catalog, topic route, and shared layout.
- `src/components/` contains the interactive catalog and practice views.
- `src/data/data.json` groups topics under two categories and contains stable topic/question IDs, English text, Thai translations, choice IDs, answer keys, and explanations.
- `src/lib/questions.ts` defines the content types and builds practice links.

Answer checking and per-topic progress run in the browser. Progress is kept while practicing the current topic and resets when the page is reloaded. The JSON records the answers accepted by the source KC.

## Verify

```bash
npm run check:data
npm run typecheck
npm run build
```
# Aws-KC
