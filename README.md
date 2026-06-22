# UPSC OS

An AI study app to **master any chapter**. Upload a chapter PDF, learn it from
first principles with **systems thinking**, test yourself by uploading photos of
your **handwritten answers**, get them scored, and revise on an automatic
**spaced-repetition** schedule.

Everything runs **locally and free** using [Ollama](https://ollama.com) — no API
keys, no cloud.

## Features

| Page | What it does |
|------|--------------|
| **Upload** (`/upload`) | Upload a chapter PDF; text is extracted and stored. |
| **Learn** (`/learn/[id]`) | Generates a from-the-basics lesson using systems thinking (connections, feedback loops, big-picture-first). |
| **Test** (`/test/[id]`) | Generates exam-style questions; you upload photos of handwritten answers. |
| **Evaluate** | A vision model reads your handwriting, transcribes it, and scores it 0–10 with feedback. |
| **Revision** (`/revision`) | Spaced-repetition log; tells you when to revise each chapter next. |

## Prerequisites

1. **Node.js 18+**
2. **Ollama** — install from https://ollama.com, then pull the models:

   ```bash
   ollama serve                 # starts the local server on :11434
   ollama pull llama3.1         # text model: teaching + grading
   ollama pull llama3.2-vision  # vision model: reading handwriting (or: ollama pull llava)
   ```

## Setup

```bash
npm install
cp .env.example .env      # adjust model names / paths if you like
npm run db:push           # create the SQLite database
npm run dev               # http://localhost:3000
```

## Configuration (`.env`)

- `OLLAMA_BASE_URL` — Ollama server URL (default `http://localhost:11434`)
- `OLLAMA_TEXT_MODEL` — text model for teaching + grading (default `llama3.1`)
- `OLLAMA_VISION_MODEL` — vision model for handwriting (default `llama3.2-vision`)
- `DATABASE_URL` — SQLite file (default `file:./dev.db`)
- `UPLOAD_DIR` — where PDFs and answer photos are stored (default `./uploads`)

## How the spaced repetition works

Reviews follow a Leitner-style ladder of intervals (1, 3, 7, 16, 35, 70 days).
A strong score (≥7/10) promotes a chapter to the next, longer interval; a weak
score (<4) pulls it back so you revise sooner. See `lib/srs.ts`.

## Tech

Next.js 14 (App Router) · TypeScript · Prisma + SQLite · Tailwind CSS · Ollama
· pdf-parse.

## Notes

- PDFs must have a real text layer. Scanned image-only PDFs won't extract text.
- Local models can take a little while per request, especially vision — give it
  a minute.
