# Engineering Code Workbench — Architecture & Design Spec

A local, utilitarian C programming workbench built around **active recall**, **real compiler execution**, **fading scaffolding**, and **strict senior-engineer code review**.

## 1. Core Principles

- **Zero Gamification:** No points, XP, badges, streaks, certificates, or patronizing praise.
- **5-Second Left Pane Clarity:** Goal, 2–3 checkpoints, and expected output are visible immediately; *Tools* and *How It Works* remain collapsed by default.
- **Fading Scaffolding Across Drills:**
  - *Drill #1:* Skeleton + `// TODO:` starting guide + 1 tiny runnable **Worked Example** ("Predict Output").
  - *Drill #2:* Clean skeleton only.
  - *Drill #3+:* Blank editor.
- **Adaptive Tool Recall (`tool_mastery`):** Brand-new primitives show What/How/Where on first encounter, shorten to 1-line Quick Recall on hover after 1–2 uses, and disappear after 3+ uses or Drill #3+.
- **Stuck Ladder (`stuck_level` 1..3):** Escalates on request from (a) relevant tool → (b) solution shape → (c) partial skeleton (`___`).

## 2. Deterministic Evaluation State Machine

`Submit for Review` stays disabled until `Run Local` (`Ctrl+Enter`) has compiled and executed the current editor revision:

1. **STATE A (`FAIL_RETRY`, Attempts 1–2):** Compiler or test failure returns a plain-English diagnostic + raw `gcc` output without revealing the solution.
2. **STATE B (`LOCKED_REWRITE`, Attempt 3):** Reveals the Working Reference Solution and locks advancement until the user clears/rewrites it from memory and passes.
3. **STATE C (`PASS_SUBOPTIMAL`):** Confirms functional pass, displays the Optimal Reference Solution + rationale + `DiffEditor`, and lets the user choose `Practice Another`, `Refactor to Optimal` (up to 3 tries), or `Next Topic`.
4. **STATE D (`PASS_OPTIMAL`):** Confirms optimal engineering standard and offers `Practice Another` or `Next Topic`.

## 3. Execution & Storage

- **Execution (`server/runner.ts`):** Compiles with `-Wall -Wextra -std=c11 -O2 -lm` via local `gcc`/`clang`/`zig` (scanning `GCC_PATH`, `PATH`, and standard Windows MinGW/MSYS2/LLVM directories), falling back automatically to Wandbox `gcc-head-c`. Includes a 20-rule plain-English GCC error translator above raw `stderr`.
- **Persistence (`server/db.ts`):** Uses Node 24's built-in `node:sqlite` (`data/workbench.db`) for topics, dynamic practice drills, progress, tool mastery, and crash notes.
