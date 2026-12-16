export interface TestCase {
  stdin: string;
  expectedStdout: string;
  description: string;
}

export interface StuckHints {
  toolHint: string;
  shapeHint: string;
  partialSkeleton: string;
}

export interface WorkedExample {
  code: string;
  prompt: string;
  expectedOutput: string;
}

export interface TopicChallenge {
  title: string;
  howItWorks: string;
  tools: string[];
  recommendedTools: string[];
  taskPrompt: string;
  checkpoints: string[];
  hints: StuckHints;
  workedExample: WorkedExample | null;
  expectedOutputPreview: string;
  starterCode: string;
  testCases: TestCase[];
  workingSolution: string;
  optimalSolution: string;
  optimalRationale: string;
}

export interface CurriculumTopic {
  orderIndex: number;
  phase: 'Core C' | 'Specialization';
  title: string;
  howItWorks: string;
  tools: string[];
  initialChallenge: TopicChallenge;
}

export const EMPTY_EDITOR = '';

export const SKELETON_ONLY = `#include <stdio.h>

int main(void) {

    return 0;
}
`;

export const C_TOPICS: CurriculumTopic[] = [
  {
    orderIndex: 1,
    phase: 'Core C',
    title: 'Your First C Program (The Skeleton)',
    howItWorks:
      'Every C program starts with #include <stdio.h> at the top and int main(void) { ... } with return 0; inside. That minimal frame tells the compiler where execution starts and stops.',
    tools: ['#include <stdio.h>', 'int main(void) { ... }', 'return 0;'],
    initialChallenge: {
      title: 'Build the Empty C Frame',
      howItWorks:
        'Every C program starts with #include <stdio.h> at the top and int main(void) { ... } with return 0; inside. That minimal frame tells the compiler where execution starts and stops.',
      tools: ['#include <stdio.h>', 'int main(void) { ... }', 'return 0;'],
      recommendedTools: ['#include <stdio.h>', 'int main(void) { ... }', 'return 0;'],
      taskPrompt: 'Write a minimal runnable C program skeleton that exits with code 0.',
      checkpoints: [
        'Add #include <stdio.h> on line 1',
        'Define int main(void) { ... }',
        'Return 0 & verify exit code 0',
      ],
      hints: {
        toolHint: 'Use `#include <stdio.h>`, `int main(void) { ... }`, and `return 0;`.',
        shapeHint: 'Line 1 includes `<stdio.h>`. Below it, open `int main(void) {`, put `return 0;` inside, and close with `}`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    ___;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    return 0;\n}`,
        prompt: 'Predict the exit code and output of this 5-line skeleton, then click Run Example.',
        expectedOutput: '',
      },
      expectedOutputPreview: '(no output — exit=0)',
      starterCode: `// TODO: 1. Add #include <stdio.h> on line 1\n// TODO: 2. Write int main(void) { return 0; } below\n`,
      testCases: [{ stdin: '', expectedStdout: '', description: 'Compiles and exits with code 0' }],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    return 0;\n}`,
      optimalRationale: 'Minimal 5-line C11 entry skeleton with clean exit code 0.',
    },
  },
  {
    orderIndex: 2,
    phase: 'Core C',
    title: 'Printing Text (printf & \\n)',
    howItWorks:
      'Put printf("..."); inside main() before return 0; to print text to the screen. Newlines inside quotes use a BACKSLASH (\\n), not a forward slash (/n).',
    tools: ['#include <stdio.h>', 'int main(void) { ... }', 'printf("...")', '\\n', 'return 0;'],
    initialChallenge: {
      title: 'Print Your First Line',
      howItWorks:
        'Put printf("..."); inside main() before return 0; to print text to the screen. Newlines inside quotes use a BACKSLASH (\\n), not a forward slash (/n).',
      tools: ['#include <stdio.h>', 'int main(void) { ... }', 'printf("...")', '\\n', 'return 0;'],
      recommendedTools: ['printf("...")', '\\n'],
      taskPrompt: 'Print `Hello, C!` followed by a newline (\\n).',
      checkpoints: [
        'Keep the <stdio.h> + main() skeleton',
        'Call printf("Hello, C!\\n"); inside main',
        'Match exact output',
      ],
      hints: {
        toolHint: 'Use `printf("...")` with `\\n` inside the quotes.',
        shapeHint: 'Inside `main()`, before `return 0;`, call `printf` passing `"Hello, C!\\n"` and end the line with `;`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    printf("___\\n");\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    printf("System online!\\n");\n    return 0;\n}`,
        prompt: 'Predict what this prints, then click Run Example.',
        expectedOutput: 'System online!\n',
      },
      expectedOutputPreview: 'Hello, C!',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    // TODO: 1. Print "Hello, C!" ending with \\n using printf\n\n    return 0;\n}\n`,
      testCases: [{ stdin: '', expectedStdout: 'Hello, C!\n', description: 'Prints Hello, C! with newline' }],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}`,
      optimalRationale: 'Uses printf with backslash \\n and trailing semicolon.',
    },
  },
  {
    orderIndex: 3,
    phase: 'Core C',
    title: 'Whole Numbers & Variables (int & %d)',
    howItWorks:
      'An int variable stores a whole number (like int a = 10;). Put %d inside printf quotes as a placeholder and pass the variable after a comma.',
    tools: ['int', '%d', 'printf("...")', '\\n'],
    initialChallenge: {
      title: 'Add Two Whole Numbers',
      howItWorks:
        'An int variable stores a whole number (like int a = 10;). Put %d inside printf quotes as a placeholder and pass the variable after a comma.',
      tools: ['int', '%d', 'printf("...")', '\\n'],
      recommendedTools: ['int', '%d'],
      taskPrompt: 'Create `int a = 10;` and `int b = 5;`, then print `sum=15`.',
      checkpoints: [
        'Declare int a = 10; and int b = 5;',
        'Compute sum = a + b',
        'Print sum=%d\\n with printf',
      ],
      hints: {
        toolHint: 'Use `int` to store numbers and `%d` inside `printf("sum=%d\\n", sum);`.',
        shapeHint: 'Declare `a = 10`, `b = 5`, compute `a + b`, and print it using `%d`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    int a = 10;\n    int b = ___;\n    printf("sum=%d\\n", ___);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int x = 4;\n    printf("x=%d\\n", x * 3);\n    return 0;\n}`,
        prompt: 'Predict what this prints, then click Run Example.',
        expectedOutput: 'x=12\n',
      },
      expectedOutputPreview: 'sum=15',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    // TODO: 1. Declare int a = 10 and int b = 5, then print sum=15\n\n    return 0;\n}\n`,
      testCases: [{ stdin: '', expectedStdout: 'sum=15\n', description: 'Prints sum=15' }],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int a = 10;\n    int b = 5;\n    int sum = a + b;\n    printf("sum=%d\\n", sum);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    const int a = 10;\n    const int b = 5;\n    printf("sum=%d\\n", a + b);\n    return 0;\n}`,
      optimalRationale: 'Marking constants `const` prevents accidental mutation and prints `a + b` directly with `%d`.',
    },
  },
  {
    orderIndex: 4,
    phase: 'Core C',
    title: 'Decimals & Division (double & %.2f)',
    howItWorks:
      'Dividing two whole ints drops decimals (15 / 4 becomes 3). Store decimals in double, cast (double)a / b before dividing, and print with %.2f.',
    tools: ['double', '%.2f', 'int', 'printf("...")'],
    initialChallenge: {
      title: 'Exact Decimal Division',
      howItWorks:
        'Dividing two whole ints drops decimals (15 / 4 becomes 3). Store decimals in double, cast (double)a / b before dividing, and print with %.2f.',
      tools: ['double', '%.2f', 'int', 'printf("...")'],
      recommendedTools: [],
      taskPrompt: 'Divide `int a = 15;` by `int b = 4;` without losing decimals and print `avg=3.75`.',
      checkpoints: [
        'Declare int a = 15, b = 4',
        'Cast (double)a / b into a double',
        'Print avg=%.2f\\n',
      ],
      hints: {
        toolHint: 'Use `double`, `(double)a / b`, and `%.2f` in `printf`.',
        shapeHint: 'Cast `a` to `(double)` before `/` so C performs decimal division, then format with `%.2f`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    const int a = 15, b = 4;\n    double avg = (double)___ / ___;\n    printf("avg=%.2f\\n", avg);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int n = 5;\n    printf("int=%d real=%.2f\\n", n / 2, (double)n / 2);\n    return 0;\n}`,
        prompt: 'Predict both numbers printed by integer vs (double) division.',
        expectedOutput: 'int=2 real=2.50\n',
      },
      expectedOutputPreview: 'avg=3.75',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    // TODO: 1. Declare a=15, b=4 and print exact decimal avg=3.75\n\n    return 0;\n}\n`,
      testCases: [{ stdin: '', expectedStdout: 'avg=3.75\n', description: 'Exact 2-decimal division' }],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int a = 15, b = 4;\n    double avg = (double)a / b;\n    printf("avg=%.2f\\n", avg);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    const int a = 15, b = 4;\n    printf("avg=%.2f\\n", (double)a / b);\n    return 0;\n}`,
      optimalRationale: 'Casting `(double)a` prevents integer truncation.',
    },
  },
  {
    orderIndex: 5,
    phase: 'Core C',
    title: 'Reading Input (scanf & &)',
    howItWorks:
      'scanf reads numbers from stdin using &x (the memory address of x). Always check if (scanf("%d", &x) != 1) return 1; before using x.',
    tools: ['scanf("%d", &x)', '&var', 'if (...) { ... }', 'int'],
    initialChallenge: {
      title: 'Read & Double an Integer',
      howItWorks:
        'scanf reads numbers from stdin using &x (the memory address of x). Always check if (scanf("%d", &x) != 1) return 1; before using x.',
      tools: ['scanf("%d", &x)', '&var', 'if (...) { ... }', 'int'],
      recommendedTools: [],
      taskPrompt: 'Read integer `x` with `scanf` and print `double=<x*2>`.',
      checkpoints: [
        'Declare int x = 0',
        'Check scanf("%d", &x) == 1',
        'Print double=%d\\n with x * 2',
      ],
      hints: {
        toolHint: 'Use `scanf("%d", &x)` with `&x` and check `!= 1`.',
        shapeHint: 'Declare `int x = 0;`, read it with `scanf("%d", &x)`, return `1` if `scanf` fails, then print `x * 2`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", ___) != 1) return 1;\n    printf("double=%d\\n", ___);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int n = 5;\n    printf("val=%d next=%d\\n", n, n + 1);\n    return 0;\n}`,
        prompt: 'Predict the output, then inspect how expressions work inside printf.',
        expectedOutput: 'val=5 next=6\n',
      },
      expectedOutputPreview: 'Input: 7 -> double=14',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    // TODO: 1. Read x with scanf("%d", &x) and print double=<x*2>\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '7', expectedStdout: 'double=14\n', description: 'Positive integer' },
        { stdin: '-3', expectedStdout: 'double=-6\n', description: 'Negative integer' },
      ],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    printf("double=%d\\n", x * 2);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int x = 0;\n    if (scanf("%d", &x) != 1) return 1;\n    printf("double=%d\\n", x * 2);\n    return 0;\n}`,
      optimalRationale: 'Validating `scanf() != 1` protects against missing/invalid input.',
    },
  },
  {
    orderIndex: 6,
    phase: 'Core C',
    title: 'Making Decisions (if & else)',
    howItWorks:
      'if runs a block only when a comparison (<, >, <=, >=, ==) is true; else handles the remaining path.',
    tools: ['if (...) { ... }', 'else', 'scanf("%d", &x)', 'puts("...")'],
    initialChallenge: {
      title: 'Temperature Alert',
      howItWorks:
        'if runs a block only when a comparison (<, >, <=, >=, ==) is true; else handles the remaining path.',
      tools: ['if (...) { ... }', 'else', 'scanf("%d", &x)', 'puts("...")'],
      recommendedTools: [],
      taskPrompt: 'Read `temp`; print `HOT` if `temp >= 30`, otherwise print `OK`.',
      checkpoints: [
        'Read temp with scanf',
        'Branch on temp >= 30',
        'Print HOT or OK',
      ],
      hints: {
        toolHint: 'Use `if (temp >= 30)` and `else`.',
        shapeHint: 'Read `temp`, return `1` if `scanf` fails, then `if (temp >= 30)` print `HOT`, `else` print `OK`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    int temp = 0;\n    if (scanf("%d", &temp) != 1) return 1;\n    if (___) {\n        puts("HOT");\n    } else {\n        puts("___");\n    }\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int v = 12;\n    if (v > 10) puts("HIGH");\n    else puts("LOW");\n    return 0;\n}`,
        prompt: 'Predict what prints for v = 12, then click Run Example.',
        expectedOutput: 'HIGH\n',
      },
      expectedOutputPreview: 'Input: 32 -> HOT | Input: 20 -> OK',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    int temp = 0;\n    // TODO: 1. Read temp, then use if/else to print HOT (>=30) or OK\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '32', expectedStdout: 'HOT\n', description: 'Above threshold' },
        { stdin: '30', expectedStdout: 'HOT\n', description: 'Exact boundary 30' },
        { stdin: '20', expectedStdout: 'OK\n', description: 'Below threshold' },
      ],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int temp = 0;\n    if (scanf("%d", &temp) != 1) return 1;\n    if (temp >= 30) puts("HOT");\n    else puts("OK");\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int temp = 0;\n    if (scanf("%d", &temp) != 1) return 1;\n    puts(temp >= 30 ? "HOT" : "OK");\n    return 0;\n}`,
      optimalRationale: 'Checks `scanf` return and chooses branch cleanly.',
    },
  },
  {
    orderIndex: 7,
    phase: 'Core C',
    title: 'Repeating Actions (for & while)',
    howItWorks:
      'for repeats code a known count of steps; while repeats until a condition turns false.',
    tools: ['for (int i = 0; i < n; i++)', 'while (cond)', 'scanf("%d", &x)', 'printf("...")'],
    initialChallenge: {
      title: 'Sum from 1 to N',
      howItWorks:
        'for repeats code a known count of steps; while repeats until a condition turns false.',
      tools: ['for (int i = 0; i < n; i++)', 'while (cond)', 'scanf("%d", &x)', 'printf("...")'],
      recommendedTools: [],
      taskPrompt: 'Read `n` (`>= 1`) and print the sum of integers from `1` to `n`.',
      checkpoints: [
        'Read & validate n >= 1',
        'Loop i from 1 to n adding into sum',
        'Print total sum',
      ],
      hints: {
        toolHint: 'Use `for (int i = 1; i <= n; i++)` with a `long long sum = 0;` accumulator.',
        shapeHint: 'Read `n`, loop `i` from `1` through `n` doing `sum += i;`, then print `sum` with `%lld`.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n < 1) return 1;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) {\n        ___;\n    }\n    printf("%lld\\n", sum);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    for (int i = 0; i < 3; i++) {\n        printf("%d ", i);\n    }\n    printf("\\n");\n    return 0;\n}`,
        prompt: 'Predict the 3 numbers printed by this loop, then run it.',
        expectedOutput: '0 1 2 \n',
      },
      expectedOutputPreview: 'Input: 5 -> 15',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    // TODO: 1. Read n (>=1), loop 1..n to sum, and print the total\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '5', expectedStdout: '15\n', description: '1+2+3+4+5 = 15' },
        { stdin: '1', expectedStdout: '1\n', description: 'Single step n=1' },
      ],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n < 1) return 1;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) sum += i;\n    printf("%lld\\n", sum);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n < 1) return 1;\n    long long sum = 0;\n    for (int i = 1; i <= n; i++) sum += i;\n    printf("%lld\\n", sum);\n    return 0;\n}`,
      optimalRationale: 'Using `long long` prevents overflow for large `n`.',
    },
  },
  {
    orderIndex: 8,
    phase: 'Core C',
    title: 'Storing Lists (Arrays)',
    howItWorks:
      'An array stores a fixed row of items indexed from 0 to N-1. Always guard n <= capacity before indexing arr[i].',
    tools: ['int arr[64];', 'for (int i = 0; i < n; i++)', 'scanf("%d", &x)', 'if (...) { ... }'],
    initialChallenge: {
      title: 'Reverse a List',
      howItWorks:
        'An array stores a fixed row of items indexed from 0 to N-1. Always guard n <= capacity before indexing arr[i].',
      tools: ['int arr[64];', 'for (int i = 0; i < n; i++)', 'scanf("%d", &x)', 'if (...) { ... }'],
      recommendedTools: [],
      taskPrompt: 'Read `n` (`1..64`) and `n` ints into `arr[64]`, then print them reversed.',
      checkpoints: [
        'Validate 1 <= n <= 64',
        'Read n elements into arr[i]',
        'Reverse & print space-separated',
      ],
      hints: {
        toolHint: 'Use `int arr[64];` and two indices `l = 0, r = n - 1` to swap.',
        shapeHint: 'Read `n` and `arr[0..n-1]`, swap `arr[l]` and `arr[r]` while `l < r`, then print.',
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    if (scanf("%d", &n) != 1 || n < 1 || n > 64) return 1;\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n    // TODO: reverse arr in-place and print\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int a[3] = {10, 20, 30};\n    printf("%d %d\\n", a[2], a[0]);\n    return 0;\n}`,
        prompt: 'Predict which array items print (remember 0-based indexing).',
        expectedOutput: '30 10\n',
      },
      expectedOutputPreview: 'Input: 4 / 10 20 30 40 -> 40 30 20 10',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    // TODO: 1. Validate n (1..64), read n ints into arr, reverse and print\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '4\n10 20 30 40', expectedStdout: '40 30 20 10\n', description: 'Reverses 4 ints' },
        { stdin: '1\n99', expectedStdout: '99\n', description: 'Single element' },
      ],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    if (scanf("%d", &n) != 1 || n < 1 || n > 64) return 1;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) return 1;\n    }\n    for (int l = 0, r = n - 1; l < r; l++, r--) {\n        int tmp = arr[l];\n        arr[l] = arr[r];\n        arr[r] = tmp;\n    }\n    for (int i = 0; i < n; i++) {\n        printf("%d%s", arr[i], i + 1 < n ? " " : "\\n");\n    }\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    int n = 0, arr[64];\n    if (scanf("%d", &n) != 1 || n < 1 || n > 64) return 1;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &arr[i]) != 1) return 1;\n    }\n    for (int l = 0, r = n - 1; l < r; l++, r--) {\n        int tmp = arr[l];\n        arr[l] = arr[r];\n        arr[r] = tmp;\n    }\n    for (int i = 0; i < n; i++) {\n        printf("%d%s", arr[i], i + 1 < n ? " " : "\\n");\n    }\n    return 0;\n}`,
      optimalRationale: 'In-place two-index swap uses O(1) extra space and checks bounds.',
    },
  },
  {
    orderIndex: 9,
    phase: 'Core C',
    title: 'Working with Text (C-Strings)',
    howItWorks:
      "C-strings are char arrays ending with '\\0'. Loop until word[i] != '\\0' to inspect or edit characters.",
    tools: ['char word[64];', 'scanf("%63s", word)', "'\\0'", 'while (cond)'],
    initialChallenge: {
      title: 'Word Length & Uppercase',
      howItWorks:
        "C-strings are char arrays ending with '\\0'. Loop until word[i] != '\\0' to inspect or edit characters.",
      tools: ['char word[64];', 'scanf("%63s", word)', "'\\0'", 'while (cond)'],
      recommendedTools: [],
      taskPrompt: 'Read one word, uppercase `a`–`z` in-place, and print `<len>:<UPPER>`.',
      checkpoints: [
        'Read word with scanf("%63s", word)',
        "Walk characters until '\\0'",
        'Print length and uppercased word',
      ],
      hints: {
        toolHint: "Use `char word[64] = {0};`, `scanf(\"%63s\", word)`, and loop while `*p != '\\0'`.",
        shapeHint: "Walk `word` char by char until `'\\0'`; if `'a' <= c && c <= 'z'`, subtract `('a' - 'A')` and count length.",
        partialSkeleton: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    if (scanf("%63s", word) != 1) return 1;\n    int len = 0;\n    while (word[len] != '\\0') {\n        // TODO: uppercase lowercase ASCII letters\n        len++;\n    }\n    printf("%d:%s\\n", len, word);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    char s[] = "hi";\n    printf("%c %d\\n", s[0], s[2]);\n    return 0;\n}`,
        prompt: 'Predict what s[0] and the null byte s[2] print as.',
        expectedOutput: 'h 0\n',
      },
      expectedOutputPreview: 'Input: hello -> 5:HELLO',
      starterCode: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    // TODO: 1. Read word with %63s, uppercase a-z until '\\0', print <len>:<word>\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: 'hello', expectedStdout: '5:HELLO\n', description: 'Lowercase word' },
        { stdin: 'C11_ok', expectedStdout: '6:C11_OK\n', description: 'Mixed chars' },
      ],
      workingSolution: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    if (scanf("%63s", word) != 1) return 1;\n    int len = 0;\n    while (word[len] != '\\0') {\n        if (word[len] >= 'a' && word[len] <= 'z') {\n            word[len] = (char)(word[len] - ('a' - 'A'));\n        }\n        len++;\n    }\n    printf("%d:%s\\n", len, word);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nint main(void) {\n    char word[64] = {0};\n    if (scanf("%63s", word) != 1) return 1;\n    char *p = word;\n    while (*p != '\\0') {\n        if (*p >= 'a' && *p <= 'z') {\n            *p = (char)(*p - ('a' - 'A'));\n        }\n        p++;\n    }\n    printf("%td:%s\\n", p - word, word);\n    return 0;\n}`,
      optimalRationale: 'Bounded `%63s` prevents overflow and `p - word` computes length in one pass.',
    },
  },
  {
    orderIndex: 10,
    phase: 'Core C',
    title: 'Reusable Blocks (Functions)',
    howItWorks:
      'Define reusable static helper functions above main() and call them with arguments.',
    tools: ['static helper function', 'if (...) { ... }', 'scanf("%d", &x)'],
    initialChallenge: {
      title: 'Reusable Clamp Function',
      howItWorks:
        'Define reusable static helper functions above main() and call them with arguments.',
      tools: ['static helper function', 'if (...) { ... }', 'scanf("%d", &x)'],
      recommendedTools: [],
      taskPrompt: 'Write `static int clamp(int v, int lo, int hi)`, read `v lo hi`, and print `clamp(v, lo, hi)`.',
      checkpoints: [
        'Define static int clamp(v, lo, hi)',
        'Read v, lo, hi (lo <= hi)',
        'Print clamped value',
      ],
      hints: {
        toolHint: 'Define `static int clamp(int v, int lo, int hi)` above `main()`.',
        shapeHint: 'Return `lo` if `v < lo`, `hi` if `v > hi`, else `v`. Call `clamp(v, lo, hi)` in `main`.',
        partialSkeleton: `#include <stdio.h>\n\nstatic int clamp(int v, int lo, int hi) {\n    if (v < lo) return ___;\n    if (v > hi) return ___;\n    return v;\n}\n\nint main(void) {\n    int v = 0, lo = 0, hi = 0;\n    if (scanf("%d %d %d", &v, &lo, &hi) != 3 || lo > hi) return 1;\n    printf("%d\\n", clamp(v, lo, hi));\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nstatic int sq(int x) { return x * x; }\n\nint main(void) {\n    printf("%d\\n", sq(4));\n    return 0;\n}`,
        prompt: 'Predict the output of calling sq(4).',
        expectedOutput: '16\n',
      },
      expectedOutputPreview: 'Input: 150 0 100 -> 100',
      starterCode: `#include <stdio.h>\n\n// TODO: 1. Define static int clamp(int v, int lo, int hi) here\n\nint main(void) {\n    int v = 0, lo = 0, hi = 0;\n    // TODO: 2. Read v, lo, hi and print clamp(v, lo, hi)\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '150 0 100', expectedStdout: '100\n', description: 'Clamps above hi' },
        { stdin: '-5 0 100', expectedStdout: '0\n', description: 'Clamps below lo' },
        { stdin: '42 0 100', expectedStdout: '42\n', description: 'Unchanged inside bounds' },
      ],
      workingSolution: `#include <stdio.h>\n\nstatic int clamp(int v, int lo, int hi) {\n    if (v < lo) return lo;\n    if (v > hi) return hi;\n    return v;\n}\n\nint main(void) {\n    int v = 0, lo = 0, hi = 0;\n    if (scanf("%d %d %d", &v, &lo, &hi) != 3 || lo > hi) return 1;\n    printf("%d\\n", clamp(v, lo, hi));\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nstatic int clamp(int v, int lo, int hi) {\n    if (v < lo) return lo;\n    if (v > hi) return hi;\n    return v;\n}\n\nint main(void) {\n    int v = 0, lo = 0, hi = 0;\n    if (scanf("%d %d %d", &v, &lo, &hi) != 3 || lo > hi) return 1;\n    printf("%d\\n", clamp(v, lo, hi));\n    return 0;\n}`,
      optimalRationale: 'Early returns keep `clamp()` flat and `static` prevents external linkage.',
    },
  },
  {
    orderIndex: 11,
    phase: 'Core C',
    title: 'Memory Addresses & Pointers',
    howItWorks:
      '&x yields the address of x; int *p stores that address, and *p writes directly back to x.',
    tools: ['int *p', '&var', 'static helper function', 'if (...) { ... }'],
    initialChallenge: {
      title: 'Swap Two Variables via Pointers',
      howItWorks:
        '&x yields the address of x; int *p stores that address, and *p writes directly back to x.',
      tools: ['int *p', '&var', 'static helper function', 'if (...) { ... }'],
      recommendedTools: [],
      taskPrompt: 'Write `static void swap(int *a, int *b)`, read `x y`, call `swap(&x, &y)`, and print `x y`.',
      checkpoints: [
        'Null-check !a || !b in swap()',
        'Swap *a and *b via temp int',
        'Call swap(&x, &y) and print',
      ],
      hints: {
        toolHint: 'Pass `&x, &y` to `swap(int *a, int *b)` and dereference with `*a`, `*b`.',
        shapeHint: 'Guard `if (!a || !b) return;`, save `int tmp = *a;`, set `*a = *b;`, then `*b = tmp;`.',
        partialSkeleton: `#include <stdio.h>\n\nstatic void swap(int *a, int *b) {\n    if (!a || !b) return;\n    int tmp = *a;\n    *a = ___;\n    ___ = tmp;\n}\n\nint main(void) {\n    int x = 0, y = 0;\n    if (scanf("%d %d", &x, &y) != 2) return 1;\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\nint main(void) {\n    int x = 10;\n    int *p = &x;\n    *p = 99;\n    printf("%d\\n", x);\n    return 0;\n}`,
        prompt: 'Predict what x prints after *p = 99 runs.',
        expectedOutput: '99\n',
      },
      expectedOutputPreview: 'Input: 3 9 -> 9 3',
      starterCode: `#include <stdio.h>\n\n// TODO: 1. Implement static void swap(int *a, int *b) with NULL check\n\nint main(void) {\n    int x = 0, y = 0;\n    // TODO: 2. Read x y, call swap(&x, &y), and print "%d %d\\n"\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '3 9', expectedStdout: '9 3\n', description: 'Swaps two ints' },
        { stdin: '-4 12', expectedStdout: '12 -4\n', description: 'Negative ints' },
      ],
      workingSolution: `#include <stdio.h>\n\nstatic void swap(int *a, int *b) {\n    if (!a || !b) return;\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n\nint main(void) {\n    int x = 0, y = 0;\n    if (scanf("%d %d", &x, &y) != 2) return 1;\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\nstatic void swap(int *a, int *b) {\n    if (!a || !b) return;\n    int tmp = *a;\n    *a = *b;\n    *b = tmp;\n}\n\nint main(void) {\n    int x = 0, y = 0;\n    if (scanf("%d %d", &x, &y) != 2) return 1;\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}`,
      optimalRationale: 'Null-guarding pointer parameters prevents invalid dereferences.',
    },
  },
  {
    orderIndex: 12,
    phase: 'Core C',
    title: 'Grouping Data (Structs)',
    howItWorks:
      'typedef struct groups related fields into one type. Access fields with a dot (p.x) or arrow (ptr->x).',
    tools: ['typedef struct', '#include <stdlib.h>', 'int *p'],
    initialChallenge: {
      title: 'Point Struct & Manhattan Distance',
      howItWorks:
        'typedef struct groups related fields into one type. Access fields with a dot (p.x) or arrow (ptr->x).',
      tools: ['typedef struct', '#include <stdlib.h>', 'int *p'],
      recommendedTools: [],
      taskPrompt: 'Define `Point { int x; int y; }`, read two points, and print `|x1 - x2| + |y1 - y2|`.',
      checkpoints: [
        'Define typedef struct Point',
        'Read p1 and p2 via scanf',
        'Compute Manhattan distance with abs()',
      ],
      hints: {
        toolHint: 'Use `typedef struct { int x; int y; } Point;` and `abs()` from `<stdlib.h>`.',
        shapeHint: 'Read `p1.x, p1.y, p2.x, p2.y`, pass `&p1, &p2` to `manhattan(const Point *a, const Point *b)`, print result.',
        partialSkeleton: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { int x; int y; } Point;\n\nstatic int manhattan(const Point *a, const Point *b) {\n    if (!a || !b) return 0;\n    return abs(___) + abs(___);\n}\n\nint main(void) {\n    Point p1 = {0}, p2 = {0};\n    if (scanf("%d %d %d %d", &p1.x, &p1.y, &p2.x, &p2.y) != 4) return 1;\n    printf("%d\\n", manhattan(&p1, &p2));\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n\ntypedef struct { int x; int y; } Pt;\n\nint main(void) {\n    Pt p = { .x = 3, .y = 7 };\n    printf("%d\\n", p.x + p.y);\n    return 0;\n}`,
        prompt: 'Predict what p.x + p.y prints.',
        expectedOutput: '10\n',
      },
      expectedOutputPreview: 'Input: 1 2 4 6 -> 7',
      starterCode: `#include <stdio.h>\n#include <stdlib.h>\n\n// TODO: 1. Define typedef struct { int x; int y; } Point;\n\nint main(void) {\n    // TODO: 2. Read p1 and p2 and print Manhattan distance\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '1 2 4 6', expectedStdout: '7\n', description: '|1-4| + |2-6| = 7' },
        { stdin: '-2 5 3 -1', expectedStdout: '11\n', description: 'Negative coords' },
      ],
      workingSolution: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct {\n    int x;\n    int y;\n} Point;\n\nstatic int manhattan(const Point *a, const Point *b) {\n    if (!a || !b) return 0;\n    return abs(a->x - b->x) + abs(a->y - b->y);\n}\n\nint main(void) {\n    Point p1 = {0}, p2 = {0};\n    if (scanf("%d %d %d %d", &p1.x, &p1.y, &p2.x, &p2.y) != 4) return 1;\n    printf("%d\\n", manhattan(&p1, &p2));\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct {\n    int x;\n    int y;\n} Point;\n\nstatic int manhattan(const Point *a, const Point *b) {\n    if (!a || !b) return 0;\n    return abs(a->x - b->x) + abs(a->y - b->y);\n}\n\nint main(void) {\n    Point p1 = {0}, p2 = {0};\n    if (scanf("%d %d %d %d", &p1.x, &p1.y, &p2.x, &p2.y) != 4) return 1;\n    printf("%d\\n", manhattan(&p1, &p2));\n    return 0;\n}`,
      optimalRationale: 'Const pointer parameters avoid struct copies.',
    },
  },
  {
    orderIndex: 13,
    phase: 'Core C',
    title: 'Manual Memory (malloc & free)',
    howItWorks:
      'malloc allocates runtime memory from <stdlib.h>. Always check if (!buf) return 1; and free(buf); before exiting.',
    tools: ['#include <stdlib.h>', 'malloc', 'free'],
    initialChallenge: {
      title: 'Dynamic Buffer Sum',
      howItWorks:
        'malloc allocates runtime memory from <stdlib.h>. Always check if (!buf) return 1; and free(buf); before exiting.',
      tools: ['#include <stdlib.h>', 'malloc', 'free'],
      recommendedTools: [],
      taskPrompt: 'Read `n`, `malloc` an `int` buffer of `n` items, read them, print their sum, and `free`.',
      checkpoints: [
        'Allocate with malloc & check NULL',
        'Read n ints and accumulate sum',
        'free(buf) on every exit path',
      ],
      hints: {
        toolHint: 'Use `malloc((size_t)n * sizeof(*buf))`, check `if (!buf)`, and `free(buf)`.',
        shapeHint: 'Read `n`, allocate `buf`, loop reading `buf[i]` (calling `free(buf)` if `scanf` fails), print sum, then `free(buf)`.',
        partialSkeleton: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *buf = malloc((size_t)n * sizeof(*buf));\n    if (!buf) return 1;\n    // TODO: read n ints, sum, print, and free(buf)\n    return 0;\n}`,
      },
      workedExample: {
        code: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *p = malloc(2 * sizeof(*p));\n    if (!p) return 1;\n    p[0] = 4; p[1] = 6;\n    printf("%d\\n", p[0] + p[1]);\n    free(p);\n    return 0;\n}`,
        prompt: 'Predict the output and notice how free(p) cleans up.',
        expectedOutput: '10\n',
      },
      expectedOutputPreview: 'Input: 3 / 10 20 30 -> 60',
      starterCode: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    // TODO: 1. Read n, malloc n ints, check NULL, sum, print, free\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '3\n10 20 30', expectedStdout: '60\n', description: 'Dynamic sum' },
        { stdin: '2\n-5 12', expectedStdout: '7\n', description: 'Mixed signs' },
      ],
      workingSolution: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *buf = malloc((size_t)n * sizeof(*buf));\n    if (!buf) return 1;\n    long long sum = 0;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &buf[i]) != 1) { free(buf); return 1; }\n        sum += buf[i];\n    }\n    printf("%lld\\n", sum);\n    free(buf);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 0;\n    if (scanf("%d", &n) != 1 || n <= 0) return 1;\n    int *buf = malloc((size_t)n * sizeof(*buf));\n    if (!buf) return 1;\n    long long sum = 0;\n    for (int i = 0; i < n; i++) {\n        if (scanf("%d", &buf[i]) != 1) { free(buf); return 1; }\n        sum += buf[i];\n    }\n    printf("%lld\\n", sum);\n    free(buf);\n    return 0;\n}`,
      optimalRationale: 'Uses `sizeof(*buf)` and frees memory on every return path.',
    },
  },
  {
    orderIndex: 14,
    phase: 'Specialization',
    title: 'Project: Sensor Ring-Buffer Filter',
    howItWorks:
      'Smooths noisy sensor streams using a fixed-capacity ring buffer with zero malloc calls.',
    tools: ['typedef struct', 'for (int i = 0; i < n; i++)', 'double', '%.2f'],
    initialChallenge: {
      title: 'Moving-Average Sensor Filter',
      howItWorks:
        'Smooths noisy sensor streams using a fixed-capacity ring buffer with zero malloc calls.',
      tools: ['typedef struct', 'for (int i = 0; i < n; i++)', 'double', '%.2f'],
      recommendedTools: [],
      taskPrompt: 'Implement a 4-sample ring buffer; push `k` doubles and print final moving average (`%.2f`).',
      checkpoints: [
        'Write O(1) filter_push with % 4',
        'Read k and push each sample',
        'Print mean of stored items (%.2f)',
      ],
      hints: {
        toolHint: 'Use `(f->head + 1) % WIN` and cap `f->count` at `WIN`.',
        shapeHint: 'Write `f->buf[f->head] = x`, advance `head` modulo `WIN`, increment `count` up to `WIN`, then average `0..count-1`.',
        partialSkeleton: `#include <stdio.h>\n\n#define WIN 4\ntypedef struct { double buf[WIN]; int head, count; } Filter;\n\nstatic void filter_push(Filter *f, double x) {\n    f->buf[f->head] = x;\n    f->head = (f->head + 1) % WIN;\n    if (f->count < WIN) ___;\n}`,
      },
      workedExample: null,
      expectedOutputPreview: 'Input: 5 / 10 20 30 40 50 -> 35.00',
      starterCode: `#include <stdio.h>\n\n#define WIN 4\n\ntypedef struct {\n    double buf[WIN];\n    int head;\n    int count;\n} Filter;\n\nint main(void) {\n    // TODO: 1. Implement O(1) ring buffer push and print final average (%.2f)\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '5\n10 20 30 40 50', expectedStdout: '35.00\n', description: 'Window holds 20,30,40,50 -> 35.00' },
        { stdin: '2\n10 20', expectedStdout: '15.00\n', description: 'Under-full window of 2' },
      ],
      workingSolution: `#include <stdio.h>\n\n#define WIN 4\n\ntypedef struct {\n    double buf[WIN];\n    int head;\n    int count;\n} Filter;\n\nstatic void filter_push(Filter *f, double x) {\n    f->buf[f->head] = x;\n    f->head = (f->head + 1) % WIN;\n    if (f->count < WIN) f->count++;\n}\n\nint main(void) {\n    Filter f = {0};\n    int k = 0;\n    if (scanf("%d", &k) != 1 || k <= 0) return 1;\n    for (int i = 0; i < k; i++) {\n        double x = 0.0;\n        if (scanf("%lf", &x) != 1) return 1;\n        filter_push(&f, x);\n    }\n    double sum = 0.0;\n    for (int i = 0; i < f.count; i++) sum += f.buf[i];\n    printf("%.2f\\n", sum / f.count);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n\n#define WIN 4\n\ntypedef struct {\n    double buf[WIN];\n    int head;\n    int count;\n} Filter;\n\nstatic void filter_push(Filter *f, double x) {\n    f->buf[f->head] = x;\n    f->head = (f->head + 1) % WIN;\n    if (f->count < WIN) f->count++;\n}\n\nint main(void) {\n    Filter f = {0};\n    int k = 0;\n    if (scanf("%d", &k) != 1 || k <= 0) return 1;\n    for (int i = 0; i < k; i++) {\n        double x = 0.0;\n        if (scanf("%lf", &x) != 1) return 1;\n        filter_push(&f, x);\n    }\n    double sum = 0.0;\n    for (int i = 0; i < f.count; i++) sum += f.buf[i];\n    printf("%.2f\\n", sum / f.count);\n    return 0;\n}`,
      optimalRationale: 'Zero heap allocations and O(1) push.',
    },
  },
  {
    orderIndex: 15,
    phase: 'Specialization',
    title: 'Project: Closed-Loop PID Controller',
    howItWorks:
      'Drives pos toward setpoint using P, clamped I anti-windup, filtered D, and isfinite-safe output saturation.',
    tools: ['#include <math.h>', 'isfinite(u)', 'typedef struct'],
    initialChallenge: {
      title: 'Full Closed-Loop PID Controller',
      howItWorks:
        'Drives pos toward setpoint using P, clamped I anti-windup, filtered D, and isfinite-safe output saturation.',
      tools: ['#include <math.h>', 'isfinite(u)', 'typedef struct'],
      recommendedTools: [],
      taskPrompt: 'Simulate `steps` ticks of a PID loop (`pos += u * dt`) and print `pos=<%.3f> err=<%.3f>`.',
      checkpoints: [
        'Clamp integral to [-max_i, max_i]',
        'Filter derivative with alpha',
        'Clamp u with isfinite guard & simulate',
      ],
      hints: {
        toolHint: 'Use `isfinite(v)` inside `clamp_d(v, lo, hi)` and update `prev_err`, `prev_d`.',
        shapeHint: 'In `pid_step`: compute `err`, clamp `integral`, filter `raw_d`, sum `P+I+D`, and clamp `u` to `[-u_max, u_max]`.',
        partialSkeleton: `static double clamp_d(double v, double lo, double hi) {\n    if (!isfinite(v)) return 0.0;\n    if (v < lo) return lo;\n    if (v > hi) return hi;\n    return v;\n}`,
      },
      workedExample: null,
      expectedOutputPreview: 'Input: 1.5 0.5 0.05 0.1 2.0 8.0 0.5 10.0 20 -> pos=9.960 err=0.040',
      starterCode: `#include <stdio.h>\n#include <math.h>\n\ntypedef struct {\n    double kp, ki, kd, max_i, u_min, u_max, alpha;\n    double integral, prev_err, prev_d;\n} PIDController;\n\nint main(void) {\n    // TODO: 1. Implement pid_step + anti-windup + filtered D + safe clamp\n\n    return 0;\n}\n`,
      testCases: [
        { stdin: '1.5 0.5 0.05 0.1 2.0 8.0 0.5 10.0 20', expectedStdout: 'pos=9.960 err=0.040\n', description: '20-step convergence' },
        { stdin: '2.0 0.8 0.1 0.05 5.0 20.0 0.5 10.0 40', expectedStdout: 'pos=11.183 err=-1.183\n', description: '40-step response' },
      ],
      workingSolution: `#include <stdio.h>\n#include <math.h>\n\ntypedef struct {\n    double kp, ki, kd, max_i, u_min, u_max, alpha;\n    double integral, prev_err, prev_d;\n} PIDController;\n\nstatic double clamp_d(double v, double lo, double hi) {\n    if (!isfinite(v)) return 0.0;\n    if (v < lo) return lo;\n    if (v > hi) return hi;\n    return v;\n}\n\nstatic double pid_step(PIDController *pid, double setpoint, double measured, double dt) {\n    if (!pid || dt <= 0.0) return 0.0;\n    const double err = setpoint - measured;\n    pid->integral = clamp_d(pid->integral + err * dt, -pid->max_i, pid->max_i);\n    const double raw_d = (err - pid->prev_err) / dt;\n    const double d_filt = pid->alpha * raw_d + (1.0 - pid->alpha) * pid->prev_d;\n    pid->prev_err = err;\n    pid->prev_d = d_filt;\n    const double u = pid->kp * err + pid->ki * pid->integral + pid->kd * d_filt;\n    return clamp_d(u, pid->u_min, pid->u_max);\n}\n\nint main(void) {\n    double kp, ki, kd, dt, max_i, u_max, alpha, setpoint;\n    int steps = 0;\n    if (scanf("%lf %lf %lf %lf %lf %lf %lf %lf %d", &kp, &ki, &kd, &dt, &max_i, &u_max, &alpha, &setpoint, &steps) != 9) return 1;\n    if (dt <= 0.0 || max_i < 0.0 || u_max < 0.0 || alpha <= 0.0 || alpha > 1.0 || steps <= 0) return 1;\n    PIDController pid = { .kp = kp, .ki = ki, .kd = kd, .max_i = max_i, .u_min = -u_max, .u_max = u_max, .alpha = alpha };\n    double pos = 0.0;\n    for (int i = 0; i < steps; i++) {\n        pos += pid_step(&pid, setpoint, pos, dt) * dt;\n    }\n    printf("pos=%.3f err=%.3f\\n", pos, setpoint - pos);\n    return 0;\n}`,
      optimalSolution: `#include <stdio.h>\n#include <math.h>\n\ntypedef struct {\n    double kp, ki, kd, max_i, u_min, u_max, alpha;\n    double integral, prev_err, prev_d;\n} PIDController;\n\nstatic double clamp_d(double v, double lo, double hi) {\n    if (!isfinite(v)) return 0.0;\n    if (v < lo) return lo;\n    if (v > hi) return hi;\n    return v;\n}\n\nstatic double pid_step(PIDController *pid, double setpoint, double measured, double dt) {\n    if (!pid || dt <= 0.0) return 0.0;\n    const double err = setpoint - measured;\n    pid->integral = clamp_d(pid->integral + err * dt, -pid->max_i, pid->max_i);\n    const double raw_d = (err - pid->prev_err) / dt;\n    const double d_filt = pid->alpha * raw_d + (1.0 - pid->alpha) * pid->prev_d;\n    pid->prev_err = err;\n    pid->prev_d = d_filt;\n    const double u = pid->kp * err + pid->ki * pid->integral + pid->kd * d_filt;\n    return clamp_d(u, pid->u_min, pid->u_max);\n}\n\nint main(void) {\n    double kp, ki, kd, dt, max_i, u_max, alpha, setpoint;\n    int steps = 0;\n    if (scanf("%lf %lf %lf %lf %lf %lf %lf %lf %d", &kp, &ki, &kd, &dt, &max_i, &u_max, &alpha, &setpoint, &steps) != 9) return 1;\n    if (dt <= 0.0 || max_i < 0.0 || u_max < 0.0 || alpha <= 0.0 || alpha > 1.0 || steps <= 0) return 1;\n    PIDController pid = { .kp = kp, .ki = ki, .kd = kd, .max_i = max_i, .u_min = -u_max, .u_max = u_max, .alpha = alpha };\n    double pos = 0.0;\n    for (int i = 0; i < steps; i++) {\n        pos += pid_step(&pid, setpoint, pos, dt) * dt;\n    }\n    printf("pos=%.3f err=%.3f\\n", pos, setpoint - pos);\n    return 0;\n}`,
      optimalRationale: 'Zero malloc, O(1) memory, anti-windup, filtered D, and NaN-safe clamp.',
    },
  },
];
