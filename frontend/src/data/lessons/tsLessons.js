export const tsLessons = [
  {
    id: 'ts-0-zero-start',
    number: 0,
    title: 'What Is TypeScript & Your First Typed Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'TypeScript is simply JavaScript with safety labels attached! By adding `: string` or `: number` after a variable name, TypeScript warns you BEFORE running if you accidentally put text into a number box.',
    analogy:
      'Think of JavaScript as plain moving boxes (you might accidentally pack shoes inside the fragile glass box!). TypeScript puts a clear label (`: number`, `: string`) on every box and stops mistakes before shipping!',
    whyWeNeedIt:
      'Almost every modern company uses TypeScript with React and Node because it catches silly typos and missing properties before users ever see a bug.',
    keyPoints: [
      'A colon + type (`name: string`) says what kind of value that variable holds.',
      'Valid JavaScript is almost always valid TypeScript — you just add `: type` annotations!',
      'Types (`: number`, `: string`, `: boolean`) exist during checking and compile cleanly away.',
    ],
    syntaxTitle: 'Basic TypeScript Program',
    syntax: `const learner: string = "Meera";
const year: number = 2026;
console.log(\`Hello \${learner} (\${year})\`);`,
    syntaxBreakdown: [
      { token: ': string', desc: 'Assures learner can ONLY store text.' },
      { token: ': number', desc: 'Assures year can ONLY store numbers.' },
    ],
    commonErrors: [
      {
        mistake: 'const age: number = "twenty";',
        why: 'TypeScript error: Type "string" is not assignable to type "number"!',
        fix: 'Put an actual number: const age: number = 20;',
      },
    ],
    exampleTitle: 'First Typed Messages',
    exampleExplanation:
      'Declares two safely typed constants and prints them cleanly.',
    exampleCode: `const userName: string = "Aarav";
const day: number = 1;
console.log(\`Welcome \${userName}! Day \${day} of TypeScript.\`);`,
    expectedOutput: 'Welcome Aarav! Day 1 of TypeScript.',
    lineByLine: [
      { line: 'const userName: string = "Aarav";', meaning: 'Text-only box holding "Aarav".' },
      { line: 'const day: number = 1;', meaning: 'Number-only box holding 1.' },
      { line: 'console.log(`Welcome ${userName}! Day ${day} of TypeScript.`);', meaning: 'Logs formatted greeting.' },
    ],
    dryRunSteps: [
      'userName validated as string ("Aarav"); day validated as number (1).',
      'Outputs: Welcome Aarav! Day 1 of TypeScript.',
    ],
    practicePrograms: [
      {
        id: 'ts-0-p1',
        title: 'Warm-Up: Edit Typed Greeting',
        difficulty: 'Easy',
        statement: 'Change Friend to your own name while keeping `: string` intact.',
        sampleInput: '',
        sampleOutput: 'Hello Riya! Welcome to TypeScript.',
        stepsToSolve: [
          'Click Solve in Editor.',
          'Replace Friend inside double quotes with your own name.',
          'Run Code!',
        ],
        hint: 'Keep `: string` right after `const myName`.',
        starterCode: `// Step 1: Change Friend to your name
const myName: string = "Friend";
console.log(\`Hello \${myName}! Welcome to TypeScript.\`);
`,
        solutionCode: `const myName: string = "Riya";
console.log(\`Hello \${myName}! Welcome to TypeScript.\`);
`,
      },
      {
        id: 'ts-0-p2',
        title: 'Two Typed Lines',
        difficulty: 'Easy',
        statement: 'Declare `score: number = 95;` and print `Score = 95`.',
        sampleInput: '',
        sampleOutput: 'Score = 95',
        stepsToSolve: [
          'Add `const score: number = 95;` and print it.',
        ],
        hint: 'Use `: number` annotation.',
        starterCode: `// Step 1: Declare const score: number = 95; and log "Score =", score
`,
        solutionCode: `const score: number = 95;
console.log("Score =", score);
`,
      },
    ],
  },

  {
    id: 'ts-1-types',
    number: 1,
    title: 'TypeScript Basics & Type Annotations',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'Core primitives in TypeScript are `string`, `number` (both ints and decimals!), `boolean`, and typed arrays like `number[]` or `string[]`.',
    analogy:
      'Think of `scores: number[]` as an egg carton labeled "Numbers ONLY" — TypeScript refuses to let you accidentally drop `"hello"` inside that number list.',
    whyWeNeedIt:
      'Guarantees every element inside arrays matches the expected type when looping or calculating averages.',
    keyPoints: [
      'Note JavaScript/TypeScript has ONE type `number` for both whole and decimal values.',
      'Typed arrays: `number[]` or `Array<number>`.',
    ],
    syntaxTitle: 'Typed Primitives & Arrays',
    syntax: `const title: string = "MCA";
const credits: number = 4;
const marks: number[] = [85, 90, 95];`,
    syntaxBreakdown: [
      { token: 'scores: number[]', desc: 'Array restricted exclusively to numbers.' },
      { token: 'let total: number = 0', desc: 'Editable number accumulator.' },
    ],
    commonErrors: [
      {
        mistake: 'const marks: number[] = [90, "85"];',
        why: 'Mixed string `"85"` inside number array fails TS check!',
        fix: 'Keep all items strictly numeric: `[90, 85]`.',
      },
    ],
    exampleTitle: 'Typed Average Score Calculation',
    exampleExplanation:
      'Loops a `number[]` safely and formats average to 2 decimals.',
    exampleCode: `const student: string = "Meera";
const scores: number[] = [85, 92, 88];
let total: number = 0;

for (const s of scores) {
  total += s;
}

const avg: number = total / scores.length;
console.log(\`\${student}'s Average: \${avg.toFixed(2)}\`);`,
    expectedOutput: "Meera's Average: 88.33",
    lineByLine: [
      { line: 'const scores: number[] = [85, 92, 88];', meaning: 'Strictly typed number list.' },
      { line: 'for (const s of scores) total += s;', meaning: 'TypeScript knows every `s` is guaranteed to be a number.' },
      { line: 'avg.toFixed(2)', meaning: 'Formats 88.333... cleanly to 2 decimals.' },
    ],
    dryRunSteps: [
      'total becomes 85 + 92 + 88 = 265.',
      'avg = 265 / 3 = 88.333... -> prints 88.33.',
    ],
    practicePrograms: [
      {
        id: 'ts-1-p1',
        title: 'Declare Typed Course Info',
        difficulty: 'Easy',
        statement: 'Define typed variables courseName (string), semester (number), isPublished (boolean) and print them.',
        sampleInput: '',
        sampleOutput: 'MCA Sem 1 | Published: true',
        stepsToSolve: [
          'Declare const courseName: string, semester: number, isPublished: boolean.',
          'Log formatted string with template literal.',
        ],
        hint: 'Add `: string`, `: number`, `: boolean` after names.',
        starterCode: `// Step 1: Declare courseName, semester, isPublished with explicit types
// Step 2: console.log(\`\${courseName} Sem \${semester} | Published: \${isPublished}\`);
`,
        solutionCode: `const courseName: string = "MCA";
const semester: number = 1;
const isPublished: boolean = true;
console.log(\`\${courseName} Sem \${semester} | Published: \${isPublished}\`);
`,
      },
      {
        id: 'ts-1-p2',
        title: 'Sum a Typed Number Array',
        difficulty: 'Easy',
        statement: 'Create prices: number[] = [199, 299, 502] and compute the sum with explicit return/variable types.',
        sampleInput: '',
        sampleOutput: 'Total = 1000',
        stepsToSolve: [
          'Reduce prices using `(acc: number, p: number): number => acc + p` starting at 0.',
          'Print `Total = ${total}`.',
        ],
        hint: 'prices.reduce((acc: number, p: number): number => acc + p, 0).',
        starterCode: `const prices: number[] = [199, 299, 502];
// Step 1: Compute const total: number using reduce and log it
`,
        solutionCode: `const prices: number[] = [199, 299, 502];
const total: number = prices.reduce((acc: number, p: number): number => acc + p, 0);
console.log(\`Total = \${total}\`);
`,
      },
    ],
  },

  {
    id: 'ts-2-functions',
    number: 2,
    title: 'Typed Functions, Optional (?) & Void',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'TypeScript annotates function parameters `(a: number)`, return type `: number`, optional arguments `(mid?: string)`, and `: void` for functions that only log without returning anything.',
    analogy:
      'Think of parameter + return types as a restaurant order slip: inputs MUST match what the kitchen expects, and output matches what the waiter promises back!',
    whyWeNeedIt:
      'Prevents calling functions with swapped arguments or missing required data.',
    keyPoints: [
      '`: void` explicitly tells teammates "this function returns nothing".',
      'Optional parameters `param?: string` must come AFTER required parameters.',
    ],
    syntaxTitle: 'Typed Function Signatures',
    syntax: `function greet(name: string, title?: string): string {
  return title ? \`\${title} \${name}\` : name;
}
function logMsg(msg: string): void {
  console.log(msg);
}`,
    syntaxBreakdown: [
      { token: 'middle?: string', desc: 'Optional parameter that may be string or undefined.' },
      { token: ': void', desc: 'Function performs action (like console.log) and returns no value.' },
    ],
    commonErrors: [
      {
        mistake: 'Putting optional parameter BEFORE required one: `(a?: string, b: string)`',
        why: 'TypeScript forbids optional params before required ones!',
        fix: 'Put required parameters first, optional `?` ones after.',
      },
    ],
    exampleTitle: 'Typed Percentage & Result Printer',
    exampleExplanation:
      'Computes percentage returning number, then passes result into void logger.',
    exampleCode: `function calcPercent(obtained: number, maxMarks: number = 100): number {
  return Number(((obtained / maxMarks) * 100).toFixed(2));
}

function showResult(name: string, pct: number): void {
  const status = pct >= 40 ? "PASS" : "FAIL";
  console.log(\`\${name}: \${pct}% (\${status})\`);
}

showResult("Kabir", calcPercent(435, 500));`,
    expectedOutput: 'Kabir: 87% (PASS)',
    lineByLine: [
      { line: 'calcPercent(obtained: number, maxMarks: number = 100): number', meaning: 'Default denominator 100, always returns number.' },
      { line: 'showResult(name: string, pct: number): void', meaning: 'Formats PASS/FAIL and logs without returning.' },
    ],
    dryRunSteps: [
      'calcPercent(435, 500) -> 87.',
      'showResult("Kabir", 87) prints Kabir: 87% (PASS).',
    ],
    practicePrograms: [
      {
        id: 'ts-2-p1',
        title: 'Typed Max Finder Function',
        difficulty: 'Easy',
        statement: 'Write function findMax(nums: number[]): number returning the highest number.',
        sampleInput: '',
        sampleOutput: 'Max = 99',
        stepsToSolve: [
          'Define `function findMax(nums: number[]): number { return Math.max(...nums); }`.',
        ],
        hint: 'Spread operator `Math.max(...nums)` expands array items for Math.max!',
        starterCode: `// Step 1: Write function findMax(nums: number[]): number

console.log("Max =", findMax([14, 99, 32, 65]));
`,
        solutionCode: `function findMax(nums: number[]): number {
  return Math.max(...nums);
}

console.log("Max =", findMax([14, 99, 32, 65]));
`,
      },
      {
        id: 'ts-2-p2',
        title: 'Optional Greeting Tagline',
        difficulty: 'Easy',
        statement: 'Write formatName(first: string, middle?: string, last?: string): string joining provided parts.',
        sampleInput: '',
        sampleOutput: 'Sameer Singh\nDr. A P Kalam',
        stepsToSolve: [
          'Put `[first, middle, last]` in an array.',
          'Keep only non-empty parts with `.filter(Boolean)` then `.join(" ")`.',
        ],
        hint: '[first, middle, last].filter(Boolean).join(" ")',
        starterCode: `// Step 1: Define formatName(first: string, middle?: string, last?: string): string

console.log(formatName("Sameer", undefined, "Singh"));
console.log(formatName("Dr.", "A P", "Kalam"));
`,
        solutionCode: `function formatName(first: string, middle?: string, last?: string): string {
  return [first, middle, last].filter(Boolean).join(" ");
}

console.log(formatName("Sameer", undefined, "Singh"));
console.log(formatName("Dr.", "A P", "Kalam"));
`,
      },
    ],
  },

  {
    id: 'ts-3-interfaces-types',
    number: 3,
    title: 'Interfaces, Type Aliases & Readonly',
    level: 'Intermediate',
    duration: '14 min',
    definition:
      'An `interface` defines the exact shape an object must follow (every required key and its type). `readonly` locks a property after creation, and `?` marks optional properties.',
    analogy:
      'An interface is an ID card form template: every Student object MUST fill `name` and `rollNo`, while `club?` is optional and `id` is `readonly` laminated!',
    whyWeNeedIt:
      'Self-documents API responses and components so autocomplete shows every valid field instantly.',
    keyPoints: [
      'Interfaces catch missing keys or typos (`titel` instead of `title`) before code ever executes.',
      '`readonly` forbids accidental reassignment after object creation.',
    ],
    syntaxTitle: 'Interface Blueprint',
    syntax: `interface Student {
  readonly id: number;
  name: string;
  hostel?: boolean;
}`,
    syntaxBreakdown: [
      { token: 'readonly code: string', desc: 'Cannot be changed once created.' },
      { token: 'elective?: boolean', desc: 'May be omitted safely.' },
    ],
    commonErrors: [
      {
        mistake: 'Editing a readonly field: `os.code = "BMC999"`',
        why: 'TypeScript error: Cannot assign to code because it is a read-only property.',
        fix: 'Remove readonly only if field legitimately changes.',
      },
    ],
    exampleTitle: 'Subject Interface Object',
    exampleExplanation:
      'Defines Subject contract with readonly code and optional elective flag.',
    exampleCode: `interface Subject {
  readonly code: string;
  title: string;
  credits: number;
  elective?: boolean;
}

const os: Subject = { code: "BMC102", title: "Operating Systems", credits: 4 };
console.log(\`[\${os.code}] \${os.title} - \${os.credits} Credits\`);`,
    expectedOutput: '[BMC102] Operating Systems - 4 Credits',
    lineByLine: [
      { line: 'interface Subject { ... }', meaning: 'Specifies exact required & optional properties.' },
      { line: 'const os: Subject = { ... }', meaning: 'Omits optional elective cleanly without any error.' },
    ],
    dryRunSteps: [
      'Validates os matches Subject contract.',
      'Outputs: [BMC102] Operating Systems - 4 Credits.',
    ],
    practicePrograms: [
      {
        id: 'ts-3-p1',
        title: 'Book Interface & Print Function',
        difficulty: 'Easy',
        statement: 'Define interface Book { title: string; author: string; pages: number; } and write printBook(b: Book): void.',
        sampleInput: '',
        sampleOutput: 'Operating System Concepts by Galvin (944 pages)',
        stepsToSolve: [
          'Declare interface Book with 3 fields.',
          'Write printBook(b: Book): void logging `${b.title} by ${b.author} (${b.pages} pages)`.',
        ],
        hint: 'Pass Book object literal into printBook({...}).',
        starterCode: `// Step 1: interface Book and function printBook(b: Book): void
`,
        solutionCode: `interface Book {
  title: string;
  author: string;
  pages: number;
}

function printBook(b: Book): void {
  console.log(\`\${b.title} by \${b.author} (\${b.pages} pages)\`);
}

printBook({ title: "Operating System Concepts", author: "Galvin", pages: 944 });
`,
      },
      {
        id: 'ts-3-p2',
        title: 'Sum Prices of Typed Product Array',
        difficulty: 'Medium',
        statement: 'Define interface Item { name: string; price: number } and compute total of 3 items.',
        sampleInput: '',
        sampleOutput: 'Cart Total: 1550',
        stepsToSolve: [
          'Use `items.reduce((sum: number, i: Item) => sum + i.price, 0)`.',
          'Log Cart Total.',
        ],
        hint: 'Notice both accumulator sum and i: Item are typed!',
        starterCode: `interface Item {
  name: string;
  price: number;
}

const items: Item[] = [
  { name: "Keyboard", price: 800 },
  { name: "Mouse", price: 450 },
  { name: "Pad", price: 300 },
];
// Step 1: Compute Cart Total using items.reduce(...)
`,
        solutionCode: `interface Item {
  name: string;
  price: number;
}

const items: Item[] = [
  { name: "Keyboard", price: 800 },
  { name: "Mouse", price: 450 },
  { name: "Pad", price: 300 },
];

const total: number = items.reduce((sum: number, i: Item) => sum + i.price, 0);
console.log("Cart Total:", total);
`,
      },
    ],
  },

  {
    id: 'ts-4-unions-narrowing',
    number: 4,
    title: 'Union Types, Literal Types & Narrowing',
    level: 'Intermediate',
    duration: '12 min',
    definition:
      'Union types (`string | number`) let a variable accept multiple types safely, while Literal types (`"Easy" | "Medium" | "Hard"`) allow ONLY those exact choices!',
    analogy:
      'A union `ok: true | false` with Discriminated Unions means TypeScript KNOWS inside `if (res.ok)` that `.data` exists, and inside `else` that `.error` exists!',
    whyWeNeedIt:
      'Prevents typo strings (`"eazy"` vs `"Easy"`) and eliminates runtime `Cannot read property of undefined` bugs.',
    keyPoints: [
      'Type narrowing (`typeof x === "string"`) tells TS which specific branch you are in.',
      'Discriminated unions power rock-solid API responses.',
    ],
    syntaxTitle: 'Unions & Type Narrowing',
    syntax: `type Status = "pending" | "accepted" | "failed";
function formatId(id: string | number): string {
  return typeof id === "number" ? \`#\${id}\` : id.toUpperCase();
}`,
    syntaxBreakdown: [
      { token: 'string | number', desc: 'Accepts either text or number.' },
      { token: 'typeof id === "number"', desc: 'Narrows type inside branch safely.' },
    ],
    commonErrors: [
      {
        mistake: 'Calling `.toUpperCase()` on `x: string | number` without checking typeof first',
        why: 'Number values do NOT have `.toUpperCase()`, so TS blocks it until you guard with `typeof x === "string"`.',
        fix: 'Check `if (typeof x === "string")` first!',
      },
    ],
    exampleTitle: 'API Result Discriminated Union',
    exampleExplanation:
      'Handles success/error states cleanly with zero undefined checks needed.',
    exampleCode: `type ApiResponse =
  | { ok: true; data: string }
  | { ok: false; error: string };

function handle(res: ApiResponse): void {
  if (res.ok) {
    console.log("SUCCESS:", res.data);
  } else {
    console.log("ERROR:", res.error);
  }
}

handle({ ok: true, data: "Connected to Groq AI" });
handle({ ok: false, error: "Invalid API Key" });`,
    expectedOutput: `SUCCESS: Connected to Groq AI
ERROR: Invalid API Key`,
    lineByLine: [
      { line: 'type ApiResponse = ...', meaning: 'Allows either success shape OR error shape.' },
      { line: 'if (res.ok) ... else ...', meaning: 'TS automatically unlocks res.data in if and res.error in else!' },
    ],
    dryRunSteps: [
      'First call ok:true -> logs SUCCESS: Connected to Groq AI.',
      'Second call ok:false -> logs ERROR: Invalid API Key.',
    ],
    practicePrograms: [
      {
        id: 'ts-4-p1',
        title: 'Format ID Union Helper',
        difficulty: 'Easy',
        statement: 'Write printCode(code: string | number): void — uppercase if string, prefix "SUB-" if number.',
        sampleInput: '',
        sampleOutput: 'MCA101\nSUB-102',
        stepsToSolve: [
          'Check `if (typeof code === "string")` -> `console.log(code.toUpperCase())`.',
          'Else -> `console.log(\`SUB-\${code}\`)`.',
        ],
        hint: 'Use `typeof code === "string"` narrowing.',
        starterCode: `// Step 1: Write function printCode(code: string | number): void

printCode("mca101");
printCode(102);
`,
        solutionCode: `function printCode(code: string | number): void {
  if (typeof code === "string") console.log(code.toUpperCase());
  else console.log(\`SUB-\${code}\`);
}

printCode("mca101");
printCode(102);
`,
      },
      {
        id: 'ts-4-p2',
        title: 'Difficulty Badge Switch with Literal Type',
        difficulty: 'Medium',
        statement: 'Define type Difficulty = "Easy" | "Medium" | "Hard" and return points (10, 25, 50) using switch.',
        sampleInput: '',
        sampleOutput: 'Hard -> 50 pts',
        stepsToSolve: [
          'Switch on `d` returning 10 for Easy, 25 for Medium, 50 for Hard.',
        ],
        hint: 'switch (d) { case "Easy": return 10; ... }',
        starterCode: `type Difficulty = "Easy" | "Medium" | "Hard";
// Step 1: Implement function getPoints(d: Difficulty): number
`,
        solutionCode: `type Difficulty = "Easy" | "Medium" | "Hard";

function getPoints(d: Difficulty): number {
  switch (d) {
    case "Easy": return 10;
    case "Medium": return 25;
    case "Hard": return 50;
  }
}

console.log(\`Hard -> \${getPoints("Hard")} pts\`);
`,
      },
    ],
  },

  {
    id: 'ts-5-generics',
    number: 5,
    title: 'Generics <T> & Utility Types',
    level: 'Intermediate',
    duration: '14 min',
    definition:
      'Generics `<T>` act like type placeholders — letting one reusable function or `Stack<T>` class adapt to `number`, `string`, or any custom interface WITHOUT losing type safety!',
    analogy:
      'A Generic `Stack<T>` is a transparent container: put apples (`Stack<number>`) inside and it ONLY gives apples back; put books (`Stack<string>`) inside and it ONLY gives books back — zero copy-pasting two separate classes!',
    whyWeNeedIt:
      'Powers reusable utilities (`Partial<T>`, `Record<K, V>`) and clean data structures.',
    keyPoints: [
      '`<T>` simply stands for "Type passed in by the caller".',
      '`Record<string, number>` types object dictionaries cleanly.',
    ],
    syntaxTitle: 'Generic Function & Utility Types',
    syntax: `function first<T>(arr: T[]): T | undefined {
  return arr[0];
}
const marks: Record<string, number> = { OS: 90 };`,
    syntaxBreakdown: [
      { token: 'class Stack<T>', desc: 'Reusable stack storing elements of caller-chosen type T.' },
      { token: 'T | undefined', desc: 'Honest return type when stack might be empty.' },
    ],
    commonErrors: [
      {
        mistake: 'Using `: any` instead of `<T>`',
        why: '`any` completely disables TypeScript checking!',
        fix: 'Use generic `<T>` to preserve full autocomplete and safety.',
      },
    ],
    exampleTitle: 'Generic Stack<T> Class',
    exampleExplanation:
      'Creates a strongly typed number Stack pushing 10, 25 and reading top element.',
    exampleCode: `class Stack<T> {
  private items: T[] = [];
  push(item: T): void { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
}

const numStack = new Stack<number>();
numStack.push(10);
numStack.push(25);
console.log("Top:", numStack.peek());
console.log("Popped:", numStack.pop());`,
    expectedOutput: `Top: 25
Popped: 25`,
    lineByLine: [
      { line: 'class Stack<T>', meaning: 'Defines generic Stack with placeholder T.' },
      { line: 'const numStack = new Stack<number>();', meaning: 'Sets T = number for this instance.' },
      { line: 'numStack.peek() / pop()', meaning: 'Reads 25 from top and then removes it.' },
    ],
    dryRunSteps: [
      'Pushes 10 then 25 -> items = [10, 25].',
      'peek() logs Top: 25; pop() logs Popped: 25.',
    ],
    practicePrograms: [
      {
        id: 'ts-5-p1',
        title: 'Generic WrapInArray<T>',
        difficulty: 'Easy',
        statement: 'Write function wrap<T>(value: T): T[] and test with both a string and a number.',
        sampleInput: '',
        sampleOutput: "[ 'Sankalp' ]\n[ 2026 ]",
        stepsToSolve: [
          'Define `function wrap<T>(value: T): T[] { return [value]; }`.',
        ],
        hint: 'Just return [value];!',
        starterCode: `// Step 1: Write generic function wrap<T>(value: T): T[]

console.log(wrap("Sankalp"));
console.log(wrap(2026));
`,
        solutionCode: `function wrap<T>(value: T): T[] {
  return [value];
}

console.log(wrap("Sankalp"));
console.log(wrap(2026));
`,
      },
      {
        id: 'ts-5-p2',
        title: 'Record Utility Subject Marks',
        difficulty: 'Easy',
        statement: 'Use Record<string, number> to map 3 subjects to marks and print the average.',
        sampleInput: '',
        sampleOutput: 'Average: 89.00',
        stepsToSolve: [
          'Get scores array via `const vals: number[] = Object.values(marks);`.',
          'Sum with reduce and divide by `vals.length`, printing `.toFixed(2)`.',
        ],
        hint: 'Object.values(marks) extracts [92, 85, 90].',
        starterCode: `const marks: Record<string, number> = {
  DSA: 92,
  DBMS: 85,
  Java: 90,
};
// Step 1: Compute average using Object.values(marks)
`,
        solutionCode: `const marks: Record<string, number> = {
  DSA: 92,
  DBMS: 85,
  Java: 90,
};
const vals: number[] = Object.values(marks);
const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
console.log("Average:", avg.toFixed(2));
`,
      },
    ],
  },

  {
    id: 'ts-6-classes-oop',
    number: 6,
    title: 'Classes, Access Modifiers & Enums',
    level: 'Intermediate',
    duration: '13 min',
    definition:
      'TypeScript classes add `public`/`private` safety plus parameter properties (`constructor(public owner: string)`) that automatically create & save fields in 1 line! Enums give named readable constants.',
    analogy:
      '`constructor(public owner: string)` is an express shortcut: instead of declaring fields AND writing `this.owner = owner;`, TS writes both automatically!',
    whyWeNeedIt:
      'Keeps object classes crisp and avoids magic typos like `"DELVERED"` using string Enums.',
    keyPoints: [
      'Use string Enums (`Deposit = "DEPOSIT"`) so logs stay readable!',
      'Marking a field `private` blocks outside code from messing with it directly.',
    ],
    syntaxTitle: 'Enums & Parameter Properties',
    syntax: `enum Role { Admin = "ADMIN", Student = "STUDENT" }
class Account {
  constructor(public name: string, private pin: number) {}
}`,
    syntaxBreakdown: [
      { token: 'enum TxType', desc: 'Named constant set preventing typos.' },
      { token: 'private balance: number', desc: 'Protected internally inside Wallet.' },
    ],
    commonErrors: [
      {
        mistake: 'Accessing w.balance outside class when marked private',
        why: 'TypeScript blocks direct access to private properties.',
        fix: 'Provide public getter/deposit methods.',
      },
    ],
    exampleTitle: 'Enum Transaction & Private Wallet Balance',
    exampleExplanation:
      'Uses string enum TxType and deposits safely into private balance.',
    exampleCode: `enum TxType { Deposit = "DEPOSIT", Withdraw = "WITHDRAW" }

class Wallet {
  constructor(public owner: string, private balance: number) {}

  deposit(amount: number): void {
    this.balance += amount;
    console.log(\`[\${TxType.Deposit}] +\${amount} -> Balance: \${this.balance}\`);
  }
}

const w = new Wallet("Aarav", 1000);
w.deposit(500);`,
    expectedOutput: '[DEPOSIT] +500 -> Balance: 1500',
    lineByLine: [
      { line: 'constructor(public owner: string, private balance: number) {}', meaning: 'Creates & initializes owner (public) and balance (private) automatically.' },
      { line: 'w.deposit(500);', meaning: 'Updates private balance from 1000 to 1500 and prints log.' },
    ],
    dryRunSteps: [
      'w starts with owner="Aarav", balance=1000.',
      'deposit(500) increments balance -> 1500 -> logs [DEPOSIT] +500 -> Balance: 1500.',
    ],
    practicePrograms: [
      {
        id: 'ts-6-p1',
        title: 'Counter Class with Private Count',
        difficulty: 'Easy',
        statement: 'Create Counter class with private count = 0, increment(), and value() getter method.',
        sampleInput: '',
        sampleOutput: 'Count: 3',
        stepsToSolve: [
          'Declare `private count: number = 0;` inside `class Counter`.',
          'Add `increment(): void { this.count++; }` and `value(): number { return this.count; }`.',
        ],
        hint: 'Call c.increment() three times and print c.value().',
        starterCode: `// Step 1: Implement class Counter with private count = 0, increment(), value()

// const c = new Counter(); c.increment(); c.increment(); c.increment();
// console.log("Count:", c.value());
`,
        solutionCode: `class Counter {
  private count: number = 0;
  increment(): void { this.count++; }
  value(): number { return this.count; }
}

const c = new Counter();
c.increment();
c.increment();
c.increment();
console.log("Count:", c.value());
`,
      },
      {
        id: 'ts-6-p2',
        title: 'Enum Order Status Tracker',
        difficulty: 'Easy',
        statement: 'Define enum OrderStatus { Pending, Shipped, Delivered } and format a status message.',
        sampleInput: '',
        sampleOutput: 'Order is currently: Delivered',
        stepsToSolve: [
          'Define `enum OrderStatus { Pending = "Pending", Shipped = "Shipped", Delivered = "Delivered" }`.',
          'Print `Order is currently: ${OrderStatus.Delivered}`.',
        ],
        hint: 'Give each enum entry a string value like `Delivered = "Delivered"`.',
        starterCode: `// Step 1: Define OrderStatus enum and log current status
`,
        solutionCode: `enum OrderStatus {
  Pending = "Pending",
  Shipped = "Shipped",
  Delivered = "Delivered",
}

const current: OrderStatus = OrderStatus.Delivered;
console.log(\`Order is currently: \${current}\`);
`,
      },
    ],
  },

  {
    id: 'ts-7-dsa-typed',
    number: 7,
    title: 'Typed DSA Algorithms in TypeScript',
    level: 'Exam Prep',
    duration: '15 min',
    definition:
      'Combines TypeScript strict types (`Map<number, number>`, tuple return `[number, number] | null`) with classic coding interview algorithms like Two Sum and Binary Search.',
    analogy:
      '`Map<number, number>` locks both key and value types so TypeScript catches mismatched types immediately while running O(n) Two Sum!',
    whyWeNeedIt:
      'Shows full-stack engineering readiness for TypeScript + DSA rounds.',
    keyPoints: [
      'Non-null assertion `seen.get(need)!` tells TS we already verified `seen.has(need)` right above.',
    ],
    syntaxTitle: 'Typed Two Sum & Binary Search',
    syntax: `const seen = new Map<number, number>();
if (seen.has(need)) return [seen.get(need)!, i];`,
    syntaxBreakdown: [
      { token: '[number, number] | null', desc: 'Fixed 2-number tuple OR null.' },
      { token: 'seen.get(need)!', desc: 'Safe because seen.has(need) checked truth right before.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting `| null` in return type when function can return `null`',
        why: 'Strict TS forbids returning null from `[number, number]` unless explicitly allowed!',
        fix: 'Annotate `: [number, number] | null`.',
      },
    ],
    exampleTitle: 'Typed Two Sum Algorithm',
    exampleExplanation:
      'Finds two indices summing to target in O(n) with full TypeScript safety.',
    exampleCode: `function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need)!, i];
    }
    seen.set(nums[i], i);
  }
  return null;
}

console.log("Two Sum Result:", twoSum([3, 8, 11, 15], 19));`,
    expectedOutput: 'Two Sum Result: [ 1, 2 ]',
    lineByLine: [
      { line: 'const seen = new Map<number, number>();', meaning: 'Maps value -> index.' },
      { line: 'if (seen.has(need)) return [seen.get(need)!, i];', meaning: 'Found partner! Returns 2-element tuple.' },
    ],
    dryRunSteps: [
      'i=0 (3): need 16 -> saves 3->0.',
      'i=1 (8): need 11 -> saves 8->1.',
      'i=2 (11): need 8 -> seen.has(8) is TRUE! Returns [1, 2].',
    ],
    practicePrograms: [
      {
        id: 'ts-7-p1',
        title: 'Typed Binary Search',
        difficulty: 'Medium',
        statement: 'Write binarySearch(arr: number[], target: number): number for [4, 9, 15, 22, 31, 45] searching 22.',
        sampleInput: '',
        sampleOutput: 'Index: 3',
        stepsToSolve: [
          'Keep `let lo = 0, hi = arr.length - 1;`.',
          'While `lo <= hi`: `mid = Math.floor((lo + hi) / 2)`.',
          'Compare `arr[mid]` vs target and adjust `lo` or `hi`.',
        ],
        hint: 'Use Math.floor((lo + hi) / 2) in JS/TS since / returns floats!',
        starterCode: `// Step 1: Write function binarySearch(arr: number[], target: number): number

console.log("Index:", binarySearch([4, 9, 15, 22, 31, 45], 22));
`,
        solutionCode: `function binarySearch(arr: number[], target: number): number {
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

console.log("Index:", binarySearch([4, 9, 15, 22, 31, 45], 22));
`,
      },
      {
        id: 'ts-7-p2',
        title: 'Filter & Sort Typed Tasks',
        difficulty: 'Medium',
        statement: 'Define interface Task { title: string; priority: number; done: boolean }, filter undone tasks sorted by priority descending.',
        sampleInput: '',
        sampleOutput: "[ 'Exam Prep', 'Coding Lab' ]",
        stepsToSolve: [
          'Chain `.filter((t: Task) => !t.done)`',
          'then `.sort((a: Task, b: Task) => b.priority - a.priority)`',
          'then `.map((t: Task) => t.title)`.',
        ],
        hint: 'b.priority - a.priority sorts highest priority first!',
        starterCode: `interface Task {
  title: string;
  priority: number;
  done: boolean;
}

const tasks: Task[] = [
  { title: "Coding Lab", priority: 2, done: false },
  { title: "Syllabus Read", priority: 3, done: true },
  { title: "Exam Prep", priority: 5, done: false },
];
// Step 1: Filter !t.done, sort priority descending, map t.title
`,
        solutionCode: `interface Task {
  title: string;
  priority: number;
  done: boolean;
}

const tasks: Task[] = [
  { title: "Coding Lab", priority: 2, done: false },
  { title: "Syllabus Read", priority: 3, done: true },
  { title: "Exam Prep", priority: 5, done: false },
];

const pending = tasks
  .filter((t: Task) => !t.done)
  .sort((a: Task, b: Task) => b.priority - a.priority)
  .map((t: Task) => t.title);

console.log(pending);
`,
      },
    ],
  },
];
