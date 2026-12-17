import { callGeminiJson } from '../evaluator.js';
import { runCTestSuite } from '../runner.js';
import { EMPTY_EDITOR, SKELETON_ONLY, type TopicChallenge } from './c_topics.js';

function getFadedStarter(orderIndex: number, variantIndex: number): string {
  if (variantIndex >= 3) return EMPTY_EDITOR;
  if (orderIndex === 1) return EMPTY_EDITOR;
  if (orderIndex === 13) {
    return `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n\n    return 0;\n}\n`;
  }
  return SKELETON_ONLY;
}

function deterministicPracticeChallenge(
  orderIndex: number,
  variantIndex: number,
  howItWorks: string,
  tools: string[]
): TopicChallenge {
  const v = variantIndex;
  const starterCode = getFadedStarter(orderIndex, v);

  switch (orderIndex) {
    case 1:
      return {
        title: `C Skeleton Recall (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Write the minimal runnable C skeleton from scratch (#include <stdio.h>, main, return 0;).',
        checkpoints: ['Include <stdio.h>', 'Define int main(void)', 'Return 0 & compile cleanly'],
        hints: {
          toolHint: 'Use `#include <stdio.h>`, `int main(void) { ... }`, and `return 0;`.',
          shapeHint: 'Include `<stdio.h>` at top, then `int main(void)` returning `0`.',
          partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    ___;\n}`,
        },
        workedExample: null,
        expectedOutputPreview: '(no output — exit=0)',
        starterCode,
        testCases: [{ stdin: '', expectedStdout: '', description: 'Compiles and exits with code 0' }],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    return 0;\n}`,
        optimalRationale: 'Clean minimal C program frame.',
      };

    case 2: {
      const a = 11 + v * 3;
      const b = 4;
      const q = (a / b).toFixed(2);
      return {
        title: `Decimal Ratio & Casting (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Divide \`int a = ${a};\` by \`int b = ${b};\` and print \`ratio=${q}\`.`,
        checkpoints: ['Declare a and b', 'Cast (double)a / b', 'Print ratio=%.2f'],
        hints: {
          toolHint: 'Use `(double)a / b` and `%.2f`.',
          shapeHint: 'Cast `a` to `double` before dividing by `b`, then print with `%.2f`.',
          partialSkeleton: `const int a = ${a}, b = ${b};\nprintf("ratio=%.2f\\n", (double)___ / ___);`,
        },
        workedExample: null,
        expectedOutputPreview: `ratio=${q}`,
        starterCode,
        testCases: [{ stdin: '', expectedStdout: `ratio=${q}\n`, description: 'Exact 2-decimal division' }],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int a = ${a}, b = ${b};\n    double ratio = (double)a / b;\n    printf("ratio=%.2f\\n", ratio);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    const int a = ${a}, b = ${b};\n    printf("ratio=%.2f\\n", (double)a / b);\n    return 0;\n}`,
        optimalRationale: 'Casting `(double)a / b` prevents integer truncation.',
      };
    }

    case 3: {
      const add = 10 + v;
      return {
        title: `Guarded scanf Sum (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Read \`a\` and \`b\` with \`scanf\`, then print \`res=<a + b + ${add}>\`.`,
        checkpoints: ['Check scanf("%d %d", &a, &b) == 2', `Compute a + b + ${add}`, 'Print res=%d\\n'],
        hints: {
          toolHint: 'Use `scanf("%d %d", &a, &b) != 2`.',
          shapeHint: 'Read `a` and `b` using `&a, &b`, exit 1 on failure, print `a + b + offset`.',
          partialSkeleton: `int a = 0, b = 0;\nif (scanf("%d %d", &a, &b) != 2) return 1;\nprintf("res=%d\\n", ___);`,
        },
        workedExample: null,
        expectedOutputPreview: `Input: 4 6 -> res=${10 + add}`,
        starterCode,
        testCases: [
          { stdin: '4 6', expectedStdout: `res=${10 + add}\n`, description: 'Sum plus offset' },
          { stdin: '-5 2', expectedStdout: `res=${-3 + add}\n`, description: 'Negative first input' },
        ],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int a = 0, b = 0;\n    if (scanf("%d %d", &a, &b) != 2) return 1;\n    printf("res=%d\\n", a + b + ${add});\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int a = 0, b = 0;\n    if (scanf("%d %d", &a, &b) != 2) return 1;\n    printf("res=%d\\n", a + b + ${add});\n    return 0;\n}`,
        optimalRationale: 'Checking `scanf() != 2` protects against incomplete input.',
      };
    }

    case 4:
      return {
        title: `Even Numbers Sum (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Read `n` (`>= 1`) and print the sum of even numbers from `2` up to `n`.',
        checkpoints: ['Validate n >= 1', 'Loop i = 2; i <= n; i += 2', 'Print sum (%lld)'],
        hints: {
          toolHint: 'Use `for (int i = 2; i <= n; i += 2)` and `long long sum = 0;`.',
          shapeHint: 'Read `n`, step by `2` starting at `2` up to `n`, add to `sum`, print `%lld\\n`.',
          partialSkeleton: `long long sum = 0;\nfor (int i = 2; i <= n; i += 2) ___;\nprintf("%lld\\n", sum);`,
        },
        workedExample: null,
        expectedOutputPreview: 'Input: 6 -> 12',
        starterCode,
        testCases: [
          { stdin: '6', expectedStdout: '12\n', description: '2 + 4 + 6 = 12' },
          { stdin: '1', expectedStdout: '0\n', description: 'No even numbers <= 1' },
        ],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n < 1) return 1;\n    long long sum = 0;\n    for (int i = 2; i <= n; i += 2) sum += i;\n    printf("%lld\\n", sum);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n < 1) return 1;\n    long long sum = 0;\n    for (int i = 2; i <= n; i += 2) sum += i;\n    printf("%lld\\n", sum);\n    return 0;\n}`,
        optimalRationale: 'Stepping by `i += 2` halves loop iterations.',
      };

    case 5: {
      const lo = 10 + (v % 4) * 5;
      const hi = lo + 30;
      return {
        title: `Three-Zone Threshold (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Read \`x\`; print \`LOW\` if \`< ${lo}\`, \`HIGH\` if \`> ${hi}\`, else \`MID\`.`,
        checkpoints: ['Read x via scanf', `Check x < ${lo} and x > ${hi}`, 'Print LOW, MID, or HIGH'],
        hints: {
          toolHint: 'Use `if / else if / else` with `puts(...)`.',
          shapeHint: `If \`x < ${lo}\` print LOW, else if \`x > ${hi}\` print HIGH, else print MID.`,
          partialSkeleton: `if (x < ${lo}) puts("LOW");\nelse if (___) puts("HIGH");\nelse puts("MID");`,
        },
        workedExample: null,
        expectedOutputPreview: `x=${lo - 1} -> LOW | x=${lo} -> MID | x=${hi + 1} -> HIGH`,
        starterCode,
        testCases: [
          { stdin: `${lo - 1}`, expectedStdout: 'LOW\n', description: 'Below lower threshold' },
          { stdin: `${lo}`, expectedStdout: 'MID\n', description: 'Inclusive lower bound' },
          { stdin: `${hi + 1}`, expectedStdout: 'HIGH\n', description: 'Above upper threshold' },
        ],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    if (x < ${lo}) puts("LOW");\n    else if (x > ${hi}) puts("HIGH");\n    else puts("MID");\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    if (x < ${lo}) puts("LOW");\n    else if (x > ${hi}) puts("HIGH");\n    else puts("MID");\n    return 0;\n}`,
        optimalRationale: 'Mutually exclusive branches keep logic flat.',
      };
    }

    case 6: {
      const thresh = 5 + v * 2;
      return {
        title: `Count Above ${thresh} (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Read \`n\` (\`1..64\`) and \`n\` ints; print count strictly greater than \`${thresh}\`.`,
        checkpoints: ['Validate 1 <= n <= 64', 'Read ints into arr[64]', `Count items > ${thresh}`],
        hints: {
          toolHint: `Check \`arr[i] > ${thresh}\` inside a \`for\` loop.`,
          shapeHint: `Guard bounds on \`n\`, read \`arr[i]\`, increment \`count\` whenever \`arr[i] > ${thresh}\`.`,
          partialSkeleton: `int count = 0;\nfor (int i = 0; i < n; i++) {\n    if (scanf("%d", &arr[i]) != 1) return 1;\n    if (arr[i] > ${thresh}) ___;\n}`,
        },
        workedExample: null,
        expectedOutputPreview: `Count of elements > ${thresh}`,
        starterCode,
        testCases: [
          { stdin: `4\n1 ${thresh} ${thresh + 1} ${thresh + 10}`, expectedStdout: '2\n', description: 'Strict greater-than check' },
          { stdin: '2\n0 -3', expectedStdout: '0\n', description: 'Zero matches' },
        ],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    if (scanf("%d", &n) != 1 || n < 1 || n > 64) return 1;\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) return 1;\n        if (arr[i] > ${thresh}) count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    if (scanf("%d", &n) != 1 || n < 1 || n > 64) return 1;\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) return 1;\n        if (arr[i] > ${thresh}) count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
        optimalRationale: 'Strict bounds checking and single-pass counting.',
      };
    }

    case 7:
      return {
        title: `Absolute Difference Function (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Write `static int abs_diff(int a, int b)` returning `|a - b|`, read `a b`, print result.',
        checkpoints: ['Write abs_diff(a, b)', 'Read a and b', 'Print abs_diff(a, b)'],
        hints: {
          toolHint: 'Use `static int abs_diff(int a, int b)` with `(a >= b) ? (a - b) : (b - a)`.',
          shapeHint: 'Define `abs_diff` above `main`, read `a` and `b`, print `abs_diff(a, b)`.',
          partialSkeleton: `static int abs_diff(int a, int b) {\n    return (a >= b) ? ___ : ___;\n}`,
        },
        workedExample: null,
        expectedOutputPreview: 'Input: 4 11 -> 7',
        starterCode,
        testCases: [
          { stdin: '4 11', expectedStdout: '7\n', description: 'a < b' },
          { stdin: '15 -3', expectedStdout: '18\n', description: 'Positive minus negative' },
        ],
        workingSolution: `#include <stdio.h>\n\nstatic int abs_diff(int a, int b) {\n    return (a >= b) ? (a - b) : (b - a);\n}\n\nint main(void) {\n    int a = 0, b = 0;\n    if (scanf("%d %d", &a, &b) != 2) return 1;\n    printf("%d\\n", abs_diff(a, b));\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nstatic int abs_diff(int a, int b) {\n    return (a >= b) ? (a - b) : (b - a);\n}\n\nint main(void) {\n    int a = 0, b = 0;\n    if (scanf("%d %d", &a, &b) != 2) return 1;\n    printf("%d\\n", abs_diff(a, b));\n    return 0;\n}`,
        optimalRationale: 'Self-contained static helper.',
      };

    case 8:
      return {
        title: `Rectangle Struct (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Define `Rect { int w; int h; }`, read `w h` (`> 0`), print `area=<w*h> perim=<2*(w+h)>`.',
        checkpoints: ['Define typedef struct Rect', 'Validate w > 0 && h > 0', 'Print area and perim'],
        hints: {
          toolHint: 'Use `const Rect *r` helpers accessing `r->w` and `r->h`.',
          shapeHint: 'Read `r.w` and `r.h`, reject `<= 0`, print `w*h` and `2*(w+h)`.',
          partialSkeleton: `typedef struct { int w; int h; } Rect;\nstatic int rect_area(const Rect *r) { return r->w * r->h; }`,
        },
        workedExample: null,
        expectedOutputPreview: 'Input: 5 3 -> area=15 perim=16',
        starterCode,
        testCases: [
          { stdin: '5 3', expectedStdout: 'area=15 perim=16\n', description: '5x3 rectangle' },
          { stdin: '10 10', expectedStdout: 'area=100 perim=40\n', description: '10x10 square' },
        ],
        workingSolution: `#include <stdio.h>\n\ntypedef struct {\n    int w;\n    int h;\n} Rect;\n\nstatic int rect_area(const Rect *r) { return r->w * r->h; }\nstatic int rect_perim(const Rect *r) { return 2 * (r->w + r->h); }\n\nint main(void) {\n    Rect r = {0};\n    if (scanf("%d %d", &r.w, &r.h) != 2 || r.w <= 0 || r.h <= 0) return 1;\n    printf("area=%d perim=%d\\n", rect_area(&r), rect_perim(&r));\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\ntypedef struct {\n    int w;\n    int h;\n} Rect;\n\nstatic int rect_area(const Rect *r) { return r->w * r->h; }\nstatic int rect_perim(const Rect *r) { return 2 * (r->w + r->h); }\n\nint main(void) {\n    Rect r = {0};\n    if (scanf("%d %d", &r.w, &r.h) != 2 || r.w <= 0 || r.h <= 0) return 1;\n    printf("area=%d perim=%d\\n", rect_area(&r), rect_perim(&r));\n    return 0;\n}`,
        optimalRationale: 'Const-pointer helpers keep struct reads zero-copy.',
      };

    case 9: {
      const targetChar = ['a', 'e', 'o', 's'][v % 4];
      return {
        title: `Count '${targetChar}' in Word (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Read one word (max 63 chars) and print count of lowercase '${targetChar}'.`,
        checkpoints: ['Read with %63s', `Walk until '\\0'`, `Count '${targetChar}'`],
        hints: {
          toolHint: `Loop while \`*p != '\\0'\` and test \`*p == '${targetChar}'\`.`,
          shapeHint: 'Read into `char word[64]`, walk until null byte, increment count on match, print `%d\\n`.',
          partialSkeleton: `for (const char *p = word; *p != '\\0'; p++) {\n    if (*p == '${targetChar}') ___;\n}`,
        },
        workedExample: null,
        expectedOutputPreview: `Count of '${targetChar}'`,
        starterCode,
        testCases: [
          { stdin: `${targetChar}bc${targetChar}${targetChar}`, expectedStdout: '3\n', description: `Three '${targetChar}' matches` },
          { stdin: 'xyz', expectedStdout: '0\n', description: 'Zero matches' },
        ],
        workingSolution: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    if (scanf("%63s", word) != 1) return 1;\n    int count = 0;\n    for (const char *p = word; *p != '\\0'; p++) {\n        if (*p == '${targetChar}') count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    if (scanf("%63s", word) != 1) return 1;\n    int count = 0;\n    for (const char *p = word; *p != '\\0'; p++) {\n        if (*p == '${targetChar}') count++;\n    }\n    printf("%d\\n", count);\n    return 0;\n}`,
        optimalRationale: 'Read-only `const char *` traversal in O(n) time.',
      };
    }

    case 10: {
      const mult = 2 + (v % 4);
      return {
        title: `Pointer Scale In-Place (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Write \`static void scale(int *val, int factor)\`, read \`x\`, call \`scale(&x, ${mult})\`, print \`x\`.`,
        checkpoints: ['Check !val in scale()', 'Multiply *val *= factor', 'Call scale(&x, factor) & print'],
        hints: {
          toolHint: 'Pass `&x` and dereference `*val` inside `scale`.',
          shapeHint: 'If `!val` return; otherwise `*val *= factor;`. Call with `&x`.',
          partialSkeleton: `static void scale(int *val, int factor) {\n    if (!val) return;\n    *val *= ___;\n}`,
        },
        workedExample: null,
        expectedOutputPreview: `Input: 5 -> ${5 * mult}`,
        starterCode,
        testCases: [
          { stdin: '5', expectedStdout: `${5 * mult}\n`, description: `5 * ${mult}` },
          { stdin: '-3', expectedStdout: `${-3 * mult}\n`, description: `-3 * ${mult}` },
        ],
        workingSolution: `#include <stdio.h>\n\nstatic void scale(int *val, int factor) {\n    if (!val) return;\n    *val *= factor;\n}\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    scale(&x, ${mult});\n    printf("%d\\n", x);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\nstatic void scale(int *val, int factor) {\n    if (!val) return;\n    *val *= factor;\n}\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    scale(&x, ${mult});\n    printf("%d\\n", x);\n    return 0;\n}`,
        optimalRationale: 'Null-guarding pointer parameters before dereference.',
      };
    }

    case 11: {
      const bit = v % 8;
      return {
        title: `Mask Parity Bit ${bit} (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Read unsigned hex \`x\` (\`%x\`), toggle bit \`${bit}\` with \`^=\`, and print \`0x%02x\`.`,
        checkpoints: ['Include <stdint.h>', `Apply 1u << ${bit}`, 'Print 0x%02x'],
        hints: {
          toolHint: `Toggle bit with \`x ^= (1u << ${bit});\`.`,
          shapeHint: 'Use `uint32_t x = 0;` and `scanf("%x", &x)`.',
          partialSkeleton: `x ^= (1u << ${bit});\nprintf("0x%02x\\n", x & 0xFFu);`,
        },
        workedExample: null,
        expectedOutputPreview: `0x${(1 << bit).toString(16).padStart(2, '0')} (for 0x00)`,
        starterCode,
        testCases: [
          { stdin: '0x00\n', expectedStdout: `0x${(1 << bit).toString(16).padStart(2, '0')}\n`, description: `Sets bit ${bit} from 0` },
        ],
        workingSolution: `#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t x = 0;\n    if (scanf("%x", &x) != 1) return 1;\n    x ^= (1u << ${bit});\n    printf("0x%02x\\n", x & 0xFFu);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t x = 0;\n    if (scanf("%x", &x) != 1) return 1;\n    x ^= (1u << ${bit}u);\n    printf("0x%02x\\n", x & 0xFFu);\n    return 0;\n}`,
        optimalRationale: 'Unsigned bit shift and mask prevents sign-bit UB.',
      };
    }

    case 12: {
      const k = 2 + (v % 4);
      return {
        title: `Macro Clamp Scale x${k} (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Define parenthesis-safe \`#define SCALE_ADD(x, c) (((x) * ${k}) + (c))\`, read \`x c\`, print result.`,
        checkpoints: ['Parenthesize args and outer body', 'Evaluate x+1 inside macro', 'Print %d'],
        hints: {
          toolHint: 'Wrap every arg and full replacement in parentheses.',
          shapeHint: `Evaluate \`SCALE_ADD(x, c)\`.`,
          partialSkeleton: `#define SCALE_ADD(x, c) (((x) * ${k}) + (c))`,
        },
        workedExample: null,
        expectedOutputPreview: `${5 * k + 3}  (for 5 3)`,
        starterCode,
        testCases: [{ stdin: '5 3\n', expectedStdout: `${5 * k + 3}\n`, description: 'Evaluates macro expression cleanly' }],
        workingSolution: `#include <stdio.h>\n#define SCALE_ADD(x, c) (((x) * ${k}) + (c))\nint main(void) {\n    int x = 0, c = 0;\n    if (scanf("%d %d", &x, &c) != 2) return 1;\n    printf("%d\\n", SCALE_ADD(x, c));\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n#define SCALE_ADD(x, c) (((x) * ${k}) + (c))\nint main(void) {\n    int x = 0, c = 0;\n    if (scanf("%d %d", &x, &c) != 2) return 1;\n    printf("%d\\n", SCALE_ADD(x, c));\n    return 0;\n}`,
        optimalRationale: 'Fully parenthesized macro prevents precedence collisions.',
      };
    }

    case 13:
      return {
        title: `Heap Array Maximum (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Read `n`, `malloc` `n` ints, find max, print it, and `free`.',
        checkpoints: ['malloc & NULL check', 'Track max starting at arr[0]', 'free(arr) on all exit paths'],
        hints: {
          toolHint: 'Use `malloc((size_t)n * sizeof(*arr))` and `free(arr)`.',
          shapeHint: 'Read `n`, allocate `arr`, read items (freeing on error), start `best = arr[0]`, loop to update, print, free.',
          partialSkeleton: `int *arr = malloc((size_t)n * sizeof(*arr));\nif (!arr) return 1;\n// read, find best, printf, free(arr);`,
        },
        workedExample: null,
        expectedOutputPreview: 'Input: 4 / 3 9 -2 5 -> 9',
        starterCode,
        testCases: [
          { stdin: '4\n3 9 -2 5', expectedStdout: '9\n', description: 'Max of mixed values' },
          { stdin: '3\n-10 -4 -20', expectedStdout: '-4\n', description: 'All negative ints' },
        ],
        workingSolution: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *arr = malloc((size_t)n * sizeof(*arr));\n    if (!arr) return 1;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) { free(arr); return 1; }\n    }\n    int best = arr[0];\n    for (int i = 1; i < n; i++) if (arr[i] > best) best = arr[i];\n    printf("%d\\n", best);\n    free(arr);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *arr = malloc((size_t)n * sizeof(*arr));\n    if (!arr) return 1;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) { free(arr); return 1; }\n    }\n    int best = arr[0];\n    for (int i = 1; i < n; i++) if (arr[i] > best) best = arr[i];\n    printf("%d\\n", best);\n    free(arr);\n    return 0;\n}`,
        optimalRationale: 'Handles negative maxima and frees memory on every return path.',
      };

    case 14:
      return {
        title: `Descending qsort() Comparator (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: 'Read `n` then `n` ints, sort them DESCENDING with standard `qsort`, and print space-separated.',
        checkpoints: ['Use overflow-safe (b > a) - (b < a)', 'Sort in place via qsort', 'Print space-separated ints'],
        hints: {
          toolHint: 'In comparator: `return (b > a) - (b < a);`.',
          shapeHint: 'Include `<stdlib.h>` for `qsort`.',
          partialSkeleton: `static int cmpDesc(const void *pa, const void *pb) { ... }`,
        },
        workedExample: null,
        expectedOutputPreview: '9 5 2 -1  (for 4 / -1 9 2 5)',
        starterCode,
        testCases: [{ stdin: '4 -1 9 2 5\n', expectedStdout: '9 5 2 -1\n', description: 'Descending qsort order' }],
        workingSolution: `#include <stdio.h>\n#include <stdlib.h>\nstatic int cmpDesc(const void *pa, const void *pb) {\n    const int a = *(const int *)pa, b = *(const int *)pb;\n    return (b > a) - (b < a);\n}\nint main(void) {\n    int n = 0, a[128];\n    if (scanf("%d", &n) != 1 || n < 0 || n > 128) return 1;\n    for (int i = 0; i < n; ++i) if (scanf("%d", &a[i]) != 1) return 1;\n    qsort(a, (size_t)n, sizeof a[0], cmpDesc);\n    for (int i = 0; i < n; ++i) printf("%s%d", i ? " " : "", a[i]);\n    putchar('\\n');\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n#include <stdlib.h>\nstatic int cmpDesc(const void *pa, const void *pb) {\n    const int a = *(const int *)pa, b = *(const int *)pb;\n    return (b > a) - (b < a);\n}\nint main(void) {\n    int n = 0, a[128];\n    if (scanf("%d", &n) != 1 || n < 0 || n > 128) return 1;\n    for (int i = 0; i < n; ++i) if (scanf("%d", &a[i]) != 1) return 1;\n    qsort(a, (size_t)n, sizeof a[0], cmpDesc);\n    for (int i = 0; i < n; ++i) printf("%s%d", i ? " " : "", a[i]);\n    putchar('\\n');\n    return 0;\n}`,
        optimalRationale: 'Three-way comparison avoids signed overflow while keeping qsort O(N log N).',
      };

    default: {
      const win = 3 + (v % 3);
      const valSum = Array.from({ length: win }, (_, i) => (i + 2) * 10).reduce((a, b) => a + b, 0);
      const avg = (valSum / win).toFixed(2);
      const inputs = Array.from({ length: win + 1 }, (_, i) => (i + 1) * 10).join(' ');
      return {
        title: `Sliding Window Filter WIN=${win} (Drill #${v})`,
        howItWorks,
        tools,
        recommendedTools: [],
        taskPrompt: `Implement a \`WIN=${win}\` ring buffer filter, push \`k\` doubles, print average (\`%.2f\`).`,
        checkpoints: [`Wrap head modulo ${win}`, 'Cap count at WIN', 'Print mean (%.2f)'],
        hints: {
          toolHint: `Use \`(f.head + 1) % ${win}\`.`,
          shapeHint: `Overwrite \`buf[head]\`, advance modulo ${win}, sum \`0..count-1\`, divide by \`count\`.`,
          partialSkeleton: `f.buf[f.head] = x;\nf.head = (f.head + 1) % ${win};`,
        },
        workedExample: null,
        expectedOutputPreview: `Input: ${win + 1} / ${inputs} -> ${avg}`,
        starterCode,
        testCases: [{ stdin: `${win + 1}\n${inputs}`, expectedStdout: `${avg}\n`, description: `Overwrites oldest in WIN=${win}` }],
        workingSolution: `#include <stdio.h>\n\n#define WIN ${win}\n\ntypedef struct { double buf[WIN]; int head, count; } Filter;\n\nint main(void) {\n    Filter f = {0};\n    int k = 0;\n    if (scanf("%d", &k) != 1 || k <= 0) return 1;\n    for (int i = 0; i < k; i++) {\n        double x = 0.0;\n        if (scanf("%lf", &x) != 1) return 1;\n        f.buf[f.head] = x;\n        f.head = (f.head + 1) % WIN;\n        if (f.count < WIN) f.count++;\n    }\n    double s = 0.0;\n    for (int i = 0; i < f.count; i++) s += f.buf[i];\n    printf("%.2f\\n", s / f.count);\n    return 0;\n}`,
        optimalSolution: `#include <stdio.h>\n\n#define WIN ${win}\n\ntypedef struct { double buf[WIN]; int head, count; } Filter;\n\nint main(void) {\n    Filter f = {0};\n    int k = 0;\n    if (scanf("%d", &k) != 1 || k <= 0) return 1;\n    for (int i = 0; i < k; i++) {\n        double x = 0.0;\n        if (scanf("%lf", &x) != 1) return 1;\n        f.buf[f.head] = x;\n        f.head = (f.head + 1) % WIN;\n        if (f.count < WIN) f.count++;\n    }\n    double s = 0.0;\n    for (int i = 0; i < f.count; i++) s += f.buf[i];\n    printf("%.2f\\n", s / f.count);\n    return 0;\n}`,
        optimalRationale: 'Fixed ring buffer uses O(1) push and zero heap allocations.',
      };
    }
  }
}

export async function generatePracticeChallenge(params: {
  orderIndex: number;
  topicTitle: string;
  howItWorks: string;
  tools: string[];
  variantIndex: number;
  apiKey: string;
}): Promise<TopicChallenge> {
  const { orderIndex, topicTitle, howItWorks, tools, variantIndex, apiKey } = params;
  const starterCode = getFadedStarter(orderIndex, variantIndex);

  if (apiKey.trim()) {
    const prompt = `Generate Practice Drill #${variantIndex} for a beginner C topic: "${topicTitle}".
Make it slightly more challenging than drill #${variantIndex - 1} while staying strictly focused on this topic.
Return strict JSON:
{
  "title": "short drill title",
  "howItWorks": "2 plain-English sentences max",
  "tools": ${JSON.stringify(tools)},
  "recommendedTools": [],
  "taskPrompt": "1 crisp sentence stating inputs and exact output format",
  "checkpoints": ["Step 1", "Step 2", "Step 3"],
  "hints": {
    "toolHint": "which tool from list is relevant",
    "shapeHint": "plain-English solution shape",
    "partialSkeleton": "partial C skeleton with ___ blanks"
  },
  "workedExample": null,
  "expectedOutputPreview": "concise example",
  "starterCode": ${JSON.stringify(starterCode)},
  "testCases": [{"stdin": "...", "expectedStdout": "...\\n", "description": "..."}],
  "workingSolution": "complete valid C11 program",
  "optimalSolution": "clean C11 program with zero -Wall -Wextra warnings",
  "optimalRationale": "1-2 concise engineering sentences"
}`;

    const ai = await callGeminiJson<TopicChallenge>(apiKey, prompt);
    if (ai && ai.optimalSolution && Array.isArray(ai.testCases) && ai.testCases.length > 0) {
      const verify = await runCTestSuite(ai.optimalSolution, ai.testCases);
      if (verify.compiled && verify.allPassed) {
        return {
          ...ai,
          tools: ai.tools?.length ? ai.tools : tools,
          recommendedTools: [],
          workedExample: null,
          starterCode,
        };
      }
    }
  }

  return deterministicPracticeChallenge(orderIndex, variantIndex, howItWorks, tools);
}
