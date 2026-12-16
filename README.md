# Engineering Code Workbench

A local, distraction-free **C programming apprenticeship workbench** designed for active recall—from zero coding background up to real-time systems projects.

## Key Features

- **Google Docs–Style Home Screen:** Start a track or resume directly at your current topic, drill, and saved editor draft.
- **3-Pane Utilitarian Layout:**
  - **Left Pane:** 5-second task brief (1-line goal, 2–3 checkpoints, expected output), escalating 3-level **I'm stuck** hint ladder, collapsible **Tools** with adaptive fading tooltips, **How It Works**, and a runnable **Worked Example** on Drill #1 of each topic.
  - **Center Pane:** Monaco C editor (`main.c`) with `// TODO:` onboarding comments on Drill #1 that fade to skeleton-only (Drill #2) and blank files (Drill #3+), `Run Local` (`Ctrl+Enter`), `Submit for Review` (`Ctrl+Shift+Enter`), conditional `stdin`, and a 20-rule plain-English GCC error translator.
  - **Right Pane:** Deterministic 3-attempt review state machine (`FAIL`, `LOCKED — REWRITE REQUIRED`, `PASS — SUBOPTIMAL`, `PASS — OPTIMAL`), Reference vs. Monaco `DiffEditor` comparison, `Practice Another` / `Next Topic` controls, and line-selection-aware Q&A.
- **13 Core C Topics → Specialization Mode:**
  1. Your First C Program (The Skeleton)
  2. Printing Text (`printf` & `\n`)
  3. Whole Numbers & Variables (`int` & `%d`)
  4. Decimals & Division (`double` & `%.2f`)
  5. Reading Input (`scanf` & `&`)
  6. Making Decisions (`if` & `else`)
  7. Repeating Actions (`for` & `while`)
  8. Storing Lists (Arrays)
  9. Working with Text (C-Strings)
  10. Reusable Blocks (Functions)
  11. Memory Addresses & Pointers (`&`, `*`)
  12. Grouping Data (Structs)
  13. Manual Memory (`malloc` & `free`)
  - **Specialization (unlocked after clearing Core C):** `Sensor Ring-Buffer Filter` & `Closed-Loop PID Controller`.

## Prerequisites

- **Node.js 22+**
- **Optional:** Local C compiler (`gcc`, `clang`, or `zig cc`) for <100ms offline compilation. If not installed (or when deployed on Vercel), the workbench automatically falls back to the Wandbox `gcc-head-c` sandbox.

## Deploy to Vercel

1. Import this GitHub repository in Vercel.
2. Vercel auto-detects `vercel.json` (builds `dist/` via `npm run build:client` and deploys `api/index.ts` as a serverless API).
3. *(Optional)* Add `GEMINI_API_KEY` in Vercel **Project Settings → Environment Variables** (or users can enter a key in the UI). Progress is persisted per browser in `localStorage`.

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local   # optional: configure GCC_PATH or GEMINI_API_KEY
npm run build
npm start
```

Open **http://localhost:3001** in your browser.

For development with live watch rebuilds:

```bash
npm run dev
```

## Optional Configuration (`.env.local`)

- **`GCC_PATH`**: Full path to `gcc.exe` if it is not on your `PATH` (for example `C:\msys64\ucrt64\bin\gcc.exe`).
- **`GEMINI_API_KEY`**: Enables LLM Senior Engineer code review, selection-aware Q&A, and dynamic `Practice Another` drill generation. Can also be configured directly from the UI via the `review: heuristic` pill.
- **`PORT`**: Server port (defaults to `3001`).

## Project Structure

```text
├── scripts/
│   └── build-client.mjs          # Pure-JS Tailwind v3 + esbuild frontend bundler
├── server/
│   ├── curriculum/
│   │   ├── c_glossary.ts         # Textbook C glossary & adaptive mastery matching
│   │   ├── c_topics.ts           # 13 Core C topics + 2 Specialization projects
│   │   └── practice_generator.ts # Adaptive Drill #2+ generator (Gemini + fallback)
│   ├── db.ts                     # SQLite schema (node:sqlite)
│   ├── evaluator.ts              # 3-attempt & optimality state machine
│   ├── index.ts                  # Express REST API & static serving
│   ├── runner.ts                 # Hybrid local GCC / Wandbox runner + 20-error translator
│   └── seed.ts                   # Initial track & topic seeding
└── src/
    ├── components/               # HomeView, LeftSpecPane, CenterEditorPane, RightReviewPane, etc.
    ├── api.ts
    ├── App.tsx
    └── types.ts
```
