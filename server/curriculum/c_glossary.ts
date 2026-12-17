export interface ToolGlossaryEntry {
  key: string;
  matchRegex: string;
  what: string;
  how: string;
  where: string;
  shortRecall: string;
}

/**
 * Textbook-grounded C reference glossary (K&R, C Programming: A Modern Approach, C11).
 * - First encounter (uses == 0, Drill #1): shows structured What / How / Where context on-screen + hover.
 * - Intermediate (uses 1-2 or Drill #2): collapses to hover-only 1-line `shortRecall`.
 * - Mastered (uses >= 3 or Drill #3+): hidden completely for unassisted active recall.
 */
export const C_TOOL_GLOSSARY: ToolGlossaryEntry[] = [
  {
    key: '#include <stdio.h>',
    matchRegex: '#include\\s*<stdio\\.h>',
    what: 'Loads the Standard Input/Output library declarations (like printf and scanf).',
    how: 'Write `#include <stdio.h>` on line 1 with NO semicolon at the end.',
    where: 'Top of almost every C program that prints text or reads input.',
    shortRecall: 'Line 1 (no semicolon): loads printf / scanf declarations.',
  },
  {
    key: 'int main(void) { ... }',
    matchRegex: 'int\\s+main\\s*\\(',
    what: 'The mandatory starting function where your C program begins running.',
    how: 'Write `int main(void) {` on its own line, put your code inside, and close with `}`.',
    where: 'Every standalone C executable has exactly one main() function.',
    shortRecall: 'Entry point where execution starts; code goes inside { ... }.',
  },
  {
    key: 'return 0;',
    matchRegex: 'return\\s+0\\s*;',
    what: 'Ends main() and tells the operating system your program finished with zero errors.',
    how: 'Place `return 0;` as the last line inside `main()`, ending with a semicolon `;`.',
    where: 'End of main() in CLI tools and systems programs (return 1; signals an error).',
    shortRecall: 'Last line in main(); 0 = success, non-zero = error.',
  },
  {
    key: 'printf("...")',
    matchRegex: '\\bprintf\\s*\\(',
    what: 'Prints text (and optionally numbers) onto the screen.',
    how: 'Put text inside double quotes and end the line with `;` — e.g. `printf("Hello\\n");`.',
    where: 'CLI output, sensor telemetry logs, and quick debugging prints.',
    shortRecall: 'printf("fmt", vals...); — prints formatted text; needs \\n for newline.',
  },
  {
    key: '\\n',
    matchRegex: '\\\\n',
    what: 'A special newline character that moves the cursor to the next line.',
    how: 'Use a BACKSLASH `\\n` (not `/n`) inside double quotes, e.g. `"Hello\\n"`.',
    where: 'Inside printf strings whenever you want a line break.',
    shortRecall: 'Backslash \\n (not /n) inside quotes adds a line break.',
  },
  {
    key: 'puts("...")',
    matchRegex: '\\bputs\\s*\\(',
    what: 'Prints a plain text line and automatically adds a newline at the end.',
    how: 'Call `puts("Your text");` without needing `\\n` or `%` placeholders.',
    where: 'Fixed messages or banners that have no variables to format.',
    shortRecall: 'puts("text"); — prints literal string + automatic newline.',
  },
  {
    key: 'int',
    matchRegex: '\\bint\\b',
    what: 'A variable type that stores whole numbers (positive, negative, or zero).',
    how: 'Declare and assign like `int age = 20;` (no quotes, ends with `;`).',
    where: 'Counters, loop indices, scores, and whole-number math.',
    shortRecall: 'Whole-number type (e.g. int x = 5;). int / int drops decimals.',
  },
  {
    key: '%d',
    matchRegex: '%(?:ll)?d',
    what: 'A placeholder inside printf/scanf meaning "insert a whole `int` number here".',
    how: 'Write `%d` inside quotes and pass the variable after a comma: `printf("x=%d\\n", x);`.',
    where: 'Printing or reading `int` values in printf and scanf.',
    shortRecall: '%d placeholder matches an `int` argument.',
  },
  {
    key: 'double',
    matchRegex: '\\bdouble\\b',
    what: 'A variable type that stores decimal numbers with high precision.',
    how: 'Declare like `double price = 3.75;` and cast `(double)a / b` when dividing two ints.',
    where: 'Averages, physics/PID math, sensor voltages, and percentages.',
    shortRecall: '64-bit decimal type; cast (double)a / b to keep decimals.',
  },
  {
    key: '%.2f',
    matchRegex: '%\\.?\\d*f',
    what: 'A placeholder inside printf that displays a `double` rounded to 2 decimal places.',
    how: 'Use `%.2f` in `printf("avg=%.2f\\n", avg);` (use `%lf` when reading with `scanf`).',
    where: 'Formatting decimal sensor values, averages, or currency.',
    shortRecall: '%.2f prints a double rounded to 2 decimal places.',
  },
  {
    key: 'scanf("%d", &x)',
    matchRegex: '\\bscanf\\s*\\(',
    what: 'Reads user input from stdin (keyboard/stream) into your variable.',
    how: 'Put `&` before the variable name (`scanf("%d", &x);`) and check `if (scanf(...) != 1) return 1;`.',
    where: 'Reading numeric inputs, configuration values, or test streams.',
    shortRecall: 'scanf("fmt", &var) — returns count of items read.',
  },
  {
    key: '&var',
    matchRegex: '&[A-Za-z_]\\w*',
    what: 'The address-of operator: gives the memory location where a variable lives.',
    how: 'Write `&x` in front of a variable name when passing its address to `scanf` or a pointer parameter.',
    where: 'Required by `scanf` and pointer out-parameters so functions can modify your variable.',
    shortRecall: '&var evaluates to the memory address of var.',
  },
  {
    key: 'if (...) { ... }',
    matchRegex: '\\bif\\s*\\(',
    what: 'Runs a block of code only when a condition is true.',
    how: 'Write `if (x >= 10) { ... }`. Use `==` to test equality (not `=`).',
    where: 'Validating inputs, checking thresholds, and clamping bounds.',
    shortRecall: 'Runs block if condition is true; use == to compare.',
  },
  {
    key: 'else',
    matchRegex: '\\belse\\b',
    what: 'Runs a backup block when the preceding `if` (or `else if`) condition was false.',
    how: 'Chain right after `}`: `} else { ... }` or `} else if (cond) { ... }`.',
    where: 'Handling pass/fail or multi-zone threshold branches.',
    shortRecall: 'Fallback branch when preceding if/else-if conditions are false.',
  },
  {
    key: 'for (int i = 0; i < n; i++)',
    matchRegex: '\\bfor\\s*\\(',
    what: 'A counted loop that repeats code a set number of times.',
    how: 'Set start, stop condition, and step: `for (int i = 1; i <= n; i++) { ... }`.',
    where: 'Iterating over arrays, summing N samples, or running fixed simulation steps.',
    shortRecall: 'for (init; cond; step) — counted loop.',
  },
  {
    key: 'while (cond)',
    matchRegex: '\\bwhile\\s*\\(',
    what: 'A loop that keeps repeating as long as a condition remains true.',
    how: 'Write `while (cond) { ... }` and make sure something inside updates `cond` toward false.',
    where: 'Countdown loops, reading until EOF, or walking a string until `\\0`.',
    shortRecall: 'Repeats while cond is true; update state inside loop.',
  },
  {
    key: 'int arr[64];',
    matchRegex: '\\w+\\s*\\[\\s*\\d+\\s*\\]',
    what: 'Stores a fixed row of items side-by-side in memory, indexed from `0` to `size - 1`.',
    how: 'Declare `int arr[64];` and check `n >= 1 && n <= 64` before accessing `arr[i]`.',
    where: 'Buffering sensor readings, lists of numbers, and lookup tables.',
    shortRecall: 'Fixed array indexed [0..N-1]; always guard bounds.',
  },
  {
    key: 'char word[64];',
    matchRegex: 'char\\s+\\w+\\s*\\[',
    what: 'Stores a word or line of text as an array of single characters (`char`).',
    how: 'Declare `char word[64] = {0};` and read safely with `scanf("%63s", word);` (no `&` needed).',
    where: 'Storing names, device IDs, and command text in C.',
    shortRecall: 'char buf[N]; read bounded with %63s (no & for arrays).',
  },
  {
    key: "'\\0'",
    matchRegex: "'\\\\0'",
    what: 'The zero null-terminator byte that marks the end of every C-string.',
    how: "Loop until `word[i] != '\\0'` to find the end of a string without knowing its length upfront.",
    where: 'Every C-string operation (length, uppercase, copy, search).',
    shortRecall: "Null byte '\\0' marks the end of a C-string.",
  },
  {
    key: 'static helper function',
    matchRegex: '\\bstatic\\b',
    what: 'A reusable named function visible only inside the current `.c` file.',
    how: 'Define above `main()`, e.g. `static int clamp(int v, int lo, int hi) { ... }`.',
    where: 'Breaking repeated logic out of `main()` cleanly.',
    shortRecall: 'static limits helper function linkage to this file.',
  },
  {
    key: 'int *p',
    matchRegex: '\\w+\\s*\\*\\s*\\w+',
    what: 'A pointer variable that holds a memory address instead of a plain number.',
    how: 'Accept `int *a`, check `if (!a) return;`, and read/write the target with `*a`.',
    where: 'Modifying caller variables in-place, returning multiple outputs, and hardware registers.',
    shortRecall: 'Pointer holds an address; *p reads or writes the target.',
  },
  {
    key: 'typedef struct',
    matchRegex: '\\btypedef\\s+struct\\b',
    what: 'Bundles several related variables into one named custom data type.',
    how: 'Define `typedef struct { int x; int y; } Point;`, create `Point p = {0};`, access `p.x` or `ptr->x`.',
    where: 'Representing points, packets, sensor states, and PID controllers.',
    shortRecall: 'Custom composite type; dot (s.x) on values, arrow (p->x) on pointers.',
  },
  {
    key: '#include <stdlib.h>',
    matchRegex: '#include\\s*<stdlib\\.h>',
    what: 'Loads standard memory and utility declarations (`malloc`, `free`, `abs`).',
    how: 'Add `#include <stdlib.h>` at the top of your file.',
    where: 'Any program using heap memory (`malloc`/`free`) or `abs()`.',
    shortRecall: 'Loads malloc, free, and abs declarations.',
  },
  {
    key: 'malloc',
    matchRegex: '\\bmalloc\\s*\\(',
    what: 'Requests a dynamic block of heap memory whose size is chosen at runtime.',
    how: 'Write `int *buf = malloc((size_t)n * sizeof(*buf));` and check `if (!buf) return 1;`.',
    where: 'Buffers whose size is unknown at compile time.',
    shortRecall: 'malloc((size_t)n * sizeof(*p)) — always check NULL.',
  },
  {
    key: 'free',
    matchRegex: '\\bfree\\s*\\(',
    what: 'Returns heap memory allocated by `malloc` back to the system.',
    how: 'Call `free(buf);` before exiting (including early error returns after `malloc`).',
    where: 'Paired with every `malloc` to prevent memory leaks.',
    shortRecall: 'Releases malloc memory on every exit path.',
  },
  {
    key: '#include <math.h>',
    matchRegex: '#include\\s*<math\\.h>',
    what: 'Loads floating-point math functions and IEEE-754 safety macros like `isfinite()`.',
    how: 'Add `#include <math.h>` at the top of your file.',
    where: 'Control systems, filters, and numeric clamping.',
    shortRecall: 'Loads isfinite() and floating-point math helpers.',
  },
  {
    key: 'isfinite(u)',
    matchRegex: '\\bisfinite\\s*\\(',
    what: 'Checks whether a double is a valid finite number (not NaN or Infinity).',
    how: 'Guard before clamping: `if (!isfinite(u)) return 0.0;`.',
    where: 'Safety-critical motor/actuator clamping so NaN never reaches hardware.',
    shortRecall: 'Rejects NaN/Inf before min/max clamping.',
  },
  {
    key: 'getchar()',
    matchRegex: '\\bgetchar\\s*\\(',
    what: 'Reads the next single byte from stdin (or returns EOF = -1 at end of input).',
    how: 'Always assign into an `int`: `int c; while ((c = getchar()) != EOF) { ... }`.',
    where: 'Lexers, filters, character counters, and line-independent stream processing.',
    shortRecall: 'int c = getchar(); — read byte or EOF (-1).',
  },
  {
    key: 'putchar()',
    matchRegex: '\\bputchar\\s*\\(',
    what: 'Writes a single byte/character directly to stdout.',
    how: 'Pass a `char` or `int`: `putchar(\'\\n\');` or `putchar(c);`.',
    where: 'Fast stream output without printf format overhead.',
    shortRecall: 'putchar(c); — prints one character.',
  },
  {
    key: 'EOF',
    matchRegex: '\\bEOF\\b',
    what: 'End-Of-File sentinel integer constant (usually -1) defined in <stdio.h>.',
    how: 'Test `!= EOF` against an `int` returned by `getchar()` or `scanf()`.',
    where: 'Stopping input loops cleanly when stdin stream closes.',
    shortRecall: 'Sentinel (-1) signaling end of input stream.',
  },
  {
    key: 'switch',
    matchRegex: '\\bswitch\\s*\\(',
    what: 'Multi-way branch jumping directly to a matching integer or char `case` label.',
    how: 'Write `switch (op) { case \'+\': ...; break; default: ...; }`. Always end cases with `break;`.',
    where: 'Command parsers, menu dispatchers, and finite state machines.',
    shortRecall: 'switch (x) { case K: ...; break; default: ...; }',
  },
  {
    key: 'do-while',
    matchRegex: '\\bdo\\s*\\{',
    what: 'Post-tested loop that executes its body at least once before checking the condition.',
    how: 'Write `do { ... } while (cond);` (note the required semicolon after `while`).',
    where: 'Digit extraction (`0` still has 1 digit) and base conversions.',
    shortRecall: 'Runs body once first, then repeats while (cond);.',
  },
  {
    key: 'break',
    matchRegex: '\\bbreak\\s*;',
    what: 'Immediately exits the innermost enclosing loop or `switch` statement.',
    how: 'Place `break;` inside an `if` sentinel check or at the end of every `case` branch.',
    where: 'Stopping early on search hits or terminating sentinel loops.',
    shortRecall: 'Exits innermost loop or switch immediately.',
  },
  {
    key: 'continue',
    matchRegex: '\\bcontinue\\s*;',
    what: 'Skips the remainder of the current loop iteration and jumps to the next check.',
    how: 'Place `continue;` after filtering invalid or negative samples inside `for`/`while`.',
    where: 'Skipping outliers/comments early to avoid deeply nested `if` blocks.',
    shortRecall: 'Jumps directly to the next loop iteration.',
  },
  {
    key: '?:',
    matchRegex: '\\?[^:]+:',
    what: 'Ternary conditional expression choosing one of two values inline.',
    how: 'Write `(cond) ? valIfTrue : valIfFalse` with parentheses for clarity.',
    where: 'Concise clamping, sign flips, and macro definitions.',
    shortRecall: '(cond ? a : b) — inline conditional expression.',
  },
  {
    key: '<stdbool.h>',
    matchRegex: '#include\\s*<stdbool\\.h>',
    what: 'Defines clean `bool`, `true`, and `false` aliases for `_Bool`.',
    how: 'Add `#include <stdbool.h>` to declare `bool isPrime = true;`.',
    where: 'Readable state flags and boolean predicates in modern C.',
    shortRecall: 'Provides bool, true, false.',
  },
  {
    key: 'fgets()',
    matchRegex: '\\bfgets\\s*\\(',
    what: 'Safely reads up to `cap - 1` characters of a line from a stream into a buffer.',
    how: 'Call `if (fgets(buf, sizeof buf, stdin)) { ... }` and strip any trailing `\\n`.',
    where: 'Line-by-line input where buffer overflow must be impossible.',
    shortRecall: 'fgets(buf, sizeof buf, stdin) — safe bounded line read.',
  },
  {
    key: '->',
    matchRegex: '->',
    what: 'Structure member dereference operator through a pointer (`p->field` == `(*p).field`).',
    how: 'Use `.` on a struct value (`pt.x`) and `->` on a struct pointer (`ptr->x`).',
    where: 'Linked lists, trees, OOP-style struct methods (`PID *p`), and iterators.',
    shortRecall: 'ptr->member accesses a field through a struct pointer.',
  },
  {
    key: 'enum',
    matchRegex: '\\benum\\b',
    what: 'Defines named integer constants grouped under a semantic type.',
    how: 'Write `typedef enum { IDLE, RUN, ERR } State;` to replace magic numbers.',
    where: 'State machines, tagged unions, month/day labels, and error codes.',
    shortRecall: 'Named integer constants replacing magic numbers.',
  },
  {
    key: 'union',
    matchRegex: '\\bunion\\b',
    what: 'Overlapping memory layout where multiple fields share byte offset 0.',
    how: 'Always pair with a `kind` enum tag so you only read whichever member was last written.',
    where: 'Memory-constrained variants, protocol packets, and type punning.',
    shortRecall: 'Shared storage overlay; pair with an enum tag.',
  },
  {
    key: 'uint32_t',
    matchRegex: '\\buint32_t\\b',
    what: 'Exact-width unsigned 32-bit integer from `<stdint.h>`.',
    how: 'Include `<stdint.h>` and use `uint32_t` for registers, masks, and bit shifts.',
    where: 'Hardware registers, checksums, bitmasks, and portable protocols.',
    shortRecall: 'Unsigned exact 32-bit integer (<stdint.h>).',
  },
  {
    key: 'bit-field',
    matchRegex: ':\\s*\\d+\\s*;',
    what: 'Packs sub-word integer flags into explicit bit widths inside a `struct`.',
    how: 'Always declare fields `unsigned int flag : 1;` (never plain `int`).',
    where: 'Embedded status words and packed protocol headers.',
    shortRecall: 'unsigned int f : width; — packs bits inside struct.',
  },
  {
    key: '#define',
    matchRegex: '#define\\s+[A-Za-z_]',
    what: 'Preprocessor directive defining symbolic constants or inline text macros.',
    how: 'Wrap every macro parameter AND whole body in parentheses: `#define ABS(x) (((x) < 0) ? -(x) : (x))`.',
    where: 'Compile-time constants, header guards, and generic type-independent macros.',
    shortRecall: '#define NAME val — textual macro (parenthesize args & body!).',
  },
  {
    key: 'realloc()',
    matchRegex: '\\brealloc\\s*\\(',
    what: 'Resizes an existing `malloc`/`calloc` heap allocation preserving old bytes.',
    how: 'Save into a temp pointer FIRST: `tmp = realloc(p, newSize); if (tmp) p = tmp;`.',
    where: 'Growing dynamic arrays cleanly when total input size is unknown.',
    shortRecall: 'Assign to temp pointer first so OOM does not leak p.',
  },
  {
    key: 'calloc()',
    matchRegex: '\\bcalloc\\s*\\(',
    what: 'Allocates `n * size` heap bytes and initializes every byte to zero.',
    how: 'Call `int *a = calloc((size_t)n, sizeof *a);` and check `!a` before use.',
    where: 'Arrays, structs, and hash tables that must start zeroed.',
    shortRecall: 'calloc(n, size) — zero-initialized malloc.',
  },
  {
    key: 'qsort()',
    matchRegex: '\\bqsort\\s*\\(',
    what: 'Standard C library sort taking base pointer, count, element size, and comparator.',
    how: 'Inside comparator: `int a = *(const int *)pa, b = *(const int *)pb; return (a > b) - (a < b);`.',
    where: 'Sorting arbitrary arrays/structs without rewriting sort loops.',
    shortRecall: 'qsort(arr, n, sizeof arr[0], cmp); use (a>b)-(a<b).',
  },
  {
    key: 'bsearch()',
    matchRegex: '\\bbsearch\\s*\\(',
    what: 'Standard O(log N) binary search over an array already sorted by the same comparator.',
    how: 'Returns `void *` to matching element, or `NULL` if missing.',
    where: 'Fast lookups inside static or qsort-ordered tables.',
    shortRecall: 'bsearch(&key, arr, n, elemSize, cmp) -> ptr or NULL.',
  },
  {
    key: 'strtol()',
    matchRegex: '\\bstrtol\\s*\\(',
    what: 'Strict string-to-integer parser with end-pointer validation and overflow detection.',
    how: 'Set `errno = 0`, pass `&end` (`base = 0` auto-detects hex/dec), verify `*end == \'\\0\'` & `errno != ERANGE`.',
    where: 'Production CLI/config parsing instead of unsafe `atoi()`.',
    shortRecall: 'strtol(s, &end, 0) — checks invalid chars & ERANGE.',
  },
  {
    key: 'sscanf()',
    matchRegex: '\\bsscanf\\s*\\(',
    what: 'Parses formatted values out of an existing in-memory string (usually from `fgets`).',
    how: 'Verify returned item count: `if (sscanf(line, "K:%d", &v) == 1)`.',
    where: 'Fault-tolerant line parsing without desyncing stdin on bad lines.',
    shortRecall: 'sscanf(buf, fmt, &vars...) — parse buffered string.',
  },
];

export function findGlossaryEntry(toolLabel: string): ToolGlossaryEntry | undefined {
  const lower = toolLabel.toLowerCase();
  return C_TOOL_GLOSSARY.find((entry) => {
    const k = entry.key.toLowerCase();
    if (k === lower) return true;
    const stripped = k.replace(/\([^)]*\)/g, '').replace(/\{.*\}/g, '').trim();
    return stripped.length >= 2 && lower.includes(stripped);
  });
}

export function extractMasteredKeysFromCode(code: string): string[] {
  const matched: string[] = [];
  for (const entry of C_TOOL_GLOSSARY) {
    try {
      const re = new RegExp(entry.matchRegex);
      if (re.test(code)) {
        matched.push(entry.key);
      }
    } catch {
      // ignore invalid regex
    }
  }
  return matched;
}
