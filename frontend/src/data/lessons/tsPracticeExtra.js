export const tsExtraPracticeByLessonId = {
  'ts-0-zero-start': [
    {
      id: 'ts-0-p3',
      title: 'Typed Boolean Flag',
      difficulty: 'Easy',
      statement: 'Declare `const isReady: boolean = true;` and log it.',
      sampleInput: '',
      sampleOutput: 'Ready? true',
      stepsToSolve: [
        'Add `: boolean` after variable name.',
      ],
      hint: 'const isReady: boolean = true;',
      starterCode: `// Step 1: Declare isReady: boolean = true and log "Ready?", isReady
`,
      solutionCode: `const isReady: boolean = true;
console.log("Ready?", isReady);
`,
    },
    {
      id: 'ts-0-p4',
      title: 'Typed Quick Math',
      difficulty: 'Easy',
      statement: 'Declare `a: number = 12`, `b: number = 8` and log `Sum = 20`.',
      sampleInput: '',
      sampleOutput: 'Sum = 20',
      stepsToSolve: [
        'Compute `const sum: number = a + b;`.',
      ],
      hint: 'Keep `: number` annotations on variables.',
      starterCode: `const a: number = 12;
const b: number = 8;
// Step 1: Declare const sum: number = a + b and log
`,
      solutionCode: `const a: number = 12;
const b: number = 8;
const sum: number = a + b;
console.log("Sum =", sum);
`,
    },
    {
      id: 'ts-0-p5',
      title: 'String Template With Types',
      difficulty: 'Easy',
      statement: 'Store `city: string = "Delhi"` and log `Welcome to Delhi!`.',
      sampleInput: '',
      sampleOutput: 'Welcome to Delhi!',
      stepsToSolve: [
        'Use backticks `Welcome to ${city}!`.',
      ],
      hint: 'Use `: string` annotation.',
      starterCode: `// Step 1: Declare city: string and log Welcome message
`,
      solutionCode: `const city: string = "Delhi";
console.log(\`Welcome to \${city}!\`);
`,
    },
    {
      id: 'ts-0-p6',
      title: 'Mutable let With Type',
      difficulty: 'Easy',
      statement: 'Declare `let level: number = 1;`, increase to 2, and log `Level = 2`.',
      sampleInput: '',
      sampleOutput: 'Level = 2',
      stepsToSolve: [
        'Use `let` so level can update.',
      ],
      hint: 'const forbids reassignment; let allows it.',
      starterCode: `let level: number = 1;
// Step 1: Increment level and log "Level =", level
`,
      solutionCode: `let level: number = 1;
level = 2;
console.log("Level =", level);
`,
    },
    {
      id: 'ts-0-p7',
      title: 'Typed String List',
      difficulty: 'Easy',
      statement: 'Create `skills: string[] = ["HTML", "CSS", "TS"]` and log joined by ", ".',
      sampleInput: '',
      sampleOutput: 'HTML, CSS, TS',
      stepsToSolve: [
        'Annotate array as `: string[]`.',
        'Log `skills.join(", ")`.',
      ],
      hint: 'Array of strings uses `string[]`.',
      starterCode: `// Step 1: Declare skills: string[] and log skills.join(", ")
`,
      solutionCode: `const skills: string[] = ["HTML", "CSS", "TS"];
console.log(skills.join(", "));
`,
    },
    {
      id: 'ts-0-p8',
      title: '1-Line Box Greeting',
      difficulty: 'Easy',
      statement: 'Log two typed strings showing Name and Track on separate lines.',
      sampleInput: '',
      sampleOutput: 'Name: Kabir\nTrack: TypeScript',
      stepsToSolve: [
        'Create two `: string` constants and log them.',
      ],
      hint: 'Two console.log() lines.',
      starterCode: `const studentName: string = "Kabir";
const track: string = "TypeScript";
// Step 1: Log both lines
`,
      solutionCode: `const studentName: string = "Kabir";
const track: string = "TypeScript";
console.log("Name:", studentName);
console.log("Track:", track);
`,
    },
  ],

  'ts-1-types': [
    {
      id: 'ts-1-p3',
      title: 'Fixed-Length Tuple Annotation',
      difficulty: 'Easy',
      statement: 'Declare tuple `const user: [string, number] = ["Aarav", 21];` and print both parts.',
      sampleInput: '',
      sampleOutput: 'Aarav is 21 years old',
      stepsToSolve: [
        'Tuple enforces exact order: [string, number].',
      ],
      hint: 'Access user[0] and user[1].',
      starterCode: `const user: [string, number] = ["Aarav", 21];
// Step 1: Log "\${user[0]} is \${user[1]} years old"
`,
      solutionCode: `const user: [string, number] = ["Aarav", 21];
console.log(\`\${user[0]} is \${user[1]} years old\`);
`,
    },
    {
      id: 'ts-1-p4',
      title: 'Filter Typed String Array',
      difficulty: 'Easy',
      statement: 'Keep only names starting with "A" from `names: string[] = ["Aman", "Riya", "Ananya"]`.',
      sampleInput: '',
      sampleOutput: "[ 'Aman', 'Ananya' ]",
      stepsToSolve: [
        'names.filter((n: string) => n.startsWith("A"))',
      ],
      hint: 'TS gives autocomplete for `.startsWith` because array is `string[]`!',
      starterCode: `const names: string[] = ["Aman", "Riya", "Ananya"];
// Step 1: Filter names starting with "A" and log
`,
      solutionCode: `const names: string[] = ["Aman", "Riya", "Ananya"];
const aNames: string[] = names.filter((n: string) => n.startsWith("A"));
console.log(aNames);
`,
    },
    {
      id: 'ts-1-p5',
      title: 'Readonly Array Safety',
      difficulty: 'Easy',
      statement: 'Declare `const days: readonly string[] = ["Mon", "Tue", "Wed"]` and print count.',
      sampleInput: '',
      sampleOutput: 'Days Count = 3',
      stepsToSolve: [
        '`readonly string[]` prevents accidental `.push()`.',
      ],
      hint: 'Log days.length.',
      starterCode: `const days: readonly string[] = ["Mon", "Tue", "Wed"];
// Step 1: Log "Days Count =", days.length
`,
      solutionCode: `const days: readonly string[] = ["Mon", "Tue", "Wed"];
console.log("Days Count =", days.length);
`,
    },
    {
      id: 'ts-1-p6',
      title: 'Unknown Type Safe Check',
      difficulty: 'Medium',
      statement: 'Handle `const input: unknown = "sankalp";` safely using typeof check before `.toUpperCase()`.',
      sampleInput: '',
      sampleOutput: 'SANKALP',
      stepsToSolve: [
        'Type `unknown` forces `if (typeof input === "string")` guard!',
      ],
      hint: '`unknown` is safer than `any`.',
      starterCode: `const input: unknown = "sankalp";
// Step 1: Guard with typeof input === "string" and log uppercase
`,
      solutionCode: `const input: unknown = "sankalp";
if (typeof input === "string") {
  console.log(input.toUpperCase());
}
`,
    },
    {
      id: 'ts-1-p7',
      title: 'Even Filter On number[]',
      difficulty: 'Easy',
      statement: 'Filter even values from `nums: number[] = [11, 22, 33, 44]` with explicit type.',
      sampleInput: '',
      sampleOutput: '[ 22, 44 ]',
      stepsToSolve: [
        'nums.filter((x: number) => x % 2 === 0)',
      ],
      hint: 'Modulo % 2 === 0 keeps even integers.',
      starterCode: `const nums: number[] = [11, 22, 33, 44];
// Step 1: Filter even numbers into evens: number[] and log
`,
      solutionCode: `const nums: number[] = [11, 22, 33, 44];
const evens: number[] = nums.filter((x: number) => x % 2 === 0);
console.log(evens);
`,
    },
    {
      id: 'ts-1-p8',
      title: 'Typed Object Literal Annotations',
      difficulty: 'Easy',
      statement: 'Type `const book: { title: string; year: number } = { title: "TS Guide", year: 2026 }` and log.',
      sampleInput: '',
      sampleOutput: 'TS Guide (2026)',
      stepsToSolve: [
        'Inline object annotation `{ title: string; year: number }`.',
      ],
      hint: 'Separate fields with semicolons inside `{ ... }`.',
      starterCode: `// Step 1: Annotate book and log "\${book.title} (\${book.year})"
`,
      solutionCode: `const book: { title: string; year: number } = { title: "TS Guide", year: 2026 };
console.log(\`\${book.title} (\${book.year})\`);
`,
    },
  ],

  'ts-2-functions': [
    {
      id: 'ts-2-p3',
      title: 'Typed Area Calculator',
      difficulty: 'Easy',
      statement: 'Write `rectArea(w: number, h: number): number` returning `w * h`.',
      sampleInput: '',
      sampleOutput: 'Area = 48',
      stepsToSolve: [
        'Annotate both parameters `: number` and return `: number`.',
      ],
      hint: 'return w * h;',
      starterCode: `// Step 1: Write function rectArea(w: number, h: number): number

console.log("Area =", rectArea(8, 6));
`,
      solutionCode: `function rectArea(w: number, h: number): number {
  return w * h;
}
console.log("Area =", rectArea(8, 6));
`,
    },
    {
      id: 'ts-2-p4',
      title: 'Default Discount Rate Parameter',
      difficulty: 'Easy',
      statement: 'Write `applyDiscount(price: number, pct: number = 10): number`.',
      sampleInput: '',
      sampleOutput: '900\n800',
      stepsToSolve: [
        'return price - (price * pct) / 100;',
      ],
      hint: 'pct defaults to 10 if omitted.',
      starterCode: `function applyDiscount(price: number, pct: number = 10): number {
  // Step 1: Return discounted price
  return price;
}
console.log(applyDiscount(1000));
console.log(applyDiscount(1000, 20));
`,
      solutionCode: `function applyDiscount(price: number, pct: number = 10): number {
  return price - (price * pct) / 100;
}
console.log(applyDiscount(1000));
console.log(applyDiscount(1000, 20));
`,
    },
    {
      id: 'ts-2-p5',
      title: 'Typed Rest Parameters (...scores: number[])',
      difficulty: 'Easy',
      statement: 'Write `avgScore(...scores: number[]): number` returning average.',
      sampleInput: '',
      sampleOutput: 'Avg = 85',
      stepsToSolve: [
        'Sum with reduce and divide by scores.length.',
      ],
      hint: 'Rest parameter annotation uses `: number[]`.',
      starterCode: `function avgScore(...scores: number[]): number {
  // Step 1: Compute and return average
  return 0;
}
console.log("Avg =", avgScore(80, 90, 85));
`,
      solutionCode: `function avgScore(...scores: number[]): number {
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
console.log("Avg =", avgScore(80, 90, 85));
`,
    },
    {
      id: 'ts-2-p6',
      title: 'Typed Arrow Helper',
      difficulty: 'Easy',
      statement: 'Write `const shout: (s: string) => string = (s) => s.toUpperCase() + "!";`.',
      sampleInput: '',
      sampleOutput: 'HELLO!',
      stepsToSolve: [
        'Annotate function type `(s: string) => string`.',
      ],
      hint: 'Call shout("hello").',
      starterCode: `// Step 1: Write typed arrow shout
const shout: (s: string) => string = (s) => s.toUpperCase() + "!";
console.log(shout("hello"));
`,
      solutionCode: `const shout: (s: string) => string = (s) => s.toUpperCase() + "!";
console.log(shout("hello"));
`,
    },
    {
      id: 'ts-2-p7',
      title: 'Callback Parameter Type Annotation',
      difficulty: 'Medium',
      statement: 'Write `transform(val: number, fn: (n: number) => number): number`.',
      sampleInput: '',
      sampleOutput: 'Result = 49',
      stepsToSolve: [
        'Return fn(val) inside transform.',
      ],
      hint: 'Pass `(x) => x * x` as second argument.',
      starterCode: `function transform(val: number, fn: (n: number) => number): number {
  return fn(val);
}
// Step 1: Call transform(7, (x) => x * x) and log Result
`,
      solutionCode: `function transform(val: number, fn: (n: number) => number): number {
  return fn(val);
}
console.log("Result =", transform(7, (x: number) => x * x));
`,
    },
    {
      id: 'ts-2-p8',
      title: 'Void Logger Function',
      difficulty: 'Easy',
      statement: 'Write `logStep(step: number, text: string): void` printing `[Step 1] Started`.',
      sampleInput: '',
      sampleOutput: '[Step 1] Started',
      stepsToSolve: [
        'Mark return type `: void`.',
      ],
      hint: 'No return statement needed in void functions.',
      starterCode: `function logStep(step: number, text: string): void {
  // Step 1: Console log [Step X] text
}
logStep(1, "Started");
`,
      solutionCode: `function logStep(step: number, text: string): void {
  console.log(\`[Step \${step}] \${text}\`);
}
logStep(1, "Started");
`,
    },
  ],

  'ts-3-interfaces-types': [
    {
      id: 'ts-3-p3',
      title: 'Interface Inheritance (extends)',
      difficulty: 'Easy',
      statement: 'Define interface Person { name: string } and Employee extends Person { role: string }.',
      sampleInput: '',
      sampleOutput: 'Riya - Developer',
      stepsToSolve: [
        'interface Employee extends Person { role: string; }',
      ],
      hint: 'Interfaces inherit cleanly with `extends`.',
      starterCode: `interface Person { name: string; }
// Step 1: interface Employee extends Person adding role: string, create emp & log
`,
      solutionCode: `interface Person { name: string; }
interface Employee extends Person { role: string; }
const emp: Employee = { name: "Riya", role: "Developer" };
console.log(\`\${emp.name} - \${emp.role}\`);
`,
    },
    {
      id: 'ts-3-p4',
      title: 'Readonly Config Interface',
      difficulty: 'Easy',
      statement: 'Define interface AppConfig with `readonly apiUrl: string` and `port: number`.',
      sampleInput: '',
      sampleOutput: 'https://api.sankalp.ai:5000',
      stepsToSolve: [
        'Prefix apiUrl with `readonly`.',
      ],
      hint: 'Readonly blocks post-init mutation.',
      starterCode: `interface AppConfig {
  readonly apiUrl: string;
  port: number;
}
// Step 1: Create cfg and log "\${cfg.apiUrl}:\${cfg.port}"
`,
      solutionCode: `interface AppConfig {
  readonly apiUrl: string;
  port: number;
}
const cfg: AppConfig = { apiUrl: "https://api.sankalp.ai", port: 5000 };
console.log(\`\${cfg.apiUrl}:\${cfg.port}\`);
`,
    },
    {
      id: 'ts-3-p5',
      title: 'Type Alias vs Intersection (&)',
      difficulty: 'Medium',
      statement: 'Combine type Named = { name: string } and Dated = { year: number } using `&`.',
      sampleInput: '',
      sampleOutput: 'Sankalp (2026)',
      stepsToSolve: [
        'type RecordItem = Named & Dated;',
      ],
      hint: '& merges both types into one required shape.',
      starterCode: `type Named = { name: string };
type Dated = { year: number };
// Step 1: Create type RecordItem = Named & Dated and test it
`,
      solutionCode: `type Named = { name: string };
type Dated = { year: number };
type RecordItem = Named & Dated;
const item: RecordItem = { name: "Sankalp", year: 2026 };
console.log(\`\${item.name} (\${item.year})\`);
`,
    },
    {
      id: 'ts-3-p6',
      title: 'Interface With Method Signature',
      difficulty: 'Easy',
      statement: 'Define interface Greeter { greet(name: string): string; } and implement an object.',
      sampleInput: '',
      sampleOutput: 'Namaste, Kabir!',
      stepsToSolve: [
        'Include method signature inside interface.',
      ],
      hint: 'Plain object literal can implement an interface method directly!',
      starterCode: `interface Greeter {
  greet(name: string): string;
}
// Step 1: Create g: Greeter and call g.greet("Kabir")
`,
      solutionCode: `interface Greeter {
  greet(name: string): string;
}
const g: Greeter = {
  greet: (name: string) => \`Namaste, \${name}!\`,
};
console.log(g.greet("Kabir"));
`,
    },
    {
      id: 'ts-3-p7',
      title: 'Optional Property Fallback With Interface',
      difficulty: 'Easy',
      statement: 'Define Student { name: string; city?: string } and print `city ?? "Hostel"`.',
      sampleInput: '',
      sampleOutput: 'Meera -> Hostel',
      stepsToSolve: [
        'Use `s.city ?? "Hostel"` cleanly.',
      ],
      hint: 'Optional ? means property may be undefined.',
      starterCode: `interface Student { name: string; city?: string; }
const s: Student = { name: "Meera" };
// Step 1: Log name and city defaulting to Hostel
`,
      solutionCode: `interface Student { name: string; city?: string; }
const s: Student = { name: "Meera" };
console.log(\`\${s.name} -> \${s.city ?? "Hostel"}\`);
`,
    },
    {
      id: 'ts-3-p8',
      title: 'Dictionary Index Signature Interface',
      difficulty: 'Medium',
      statement: 'Define `interface ScoreBoard { [player: string]: number }` and print Aman\'s score.',
      sampleInput: '',
      sampleOutput: 'Aman = 95',
      stepsToSolve: [
        'Index signature allows arbitrary string keys mapping to number.',
      ],
      hint: '[key: string]: number inside interface.',
      starterCode: `interface ScoreBoard {
  [player: string]: number;
}
// Step 1: Create board with Aman: 95, Neha: 90 and log Aman
`,
      solutionCode: `interface ScoreBoard {
  [player: string]: number;
}
const board: ScoreBoard = { Aman: 95, Neha: 90 };
console.log("Aman =", board.Aman);
`,
    },
  ],

  'ts-4-unions-narrowing': [
    {
      id: 'ts-4-p3',
      title: 'Literal Theme Toggle Type',
      difficulty: 'Easy',
      statement: 'Define `type Theme = "light" | "dark";` and write `toggleTheme(t: Theme): Theme`.',
      sampleInput: '',
      sampleOutput: 'dark',
      stepsToSolve: [
        'return t === "light" ? "dark" : "light";',
      ],
      hint: 'TS restricts valid inputs purely to "light" or "dark".',
      starterCode: `type Theme = "light" | "dark";
// Step 1: Implement toggleTheme(t: Theme): Theme

console.log(toggleTheme("light"));
`,
      solutionCode: `type Theme = "light" | "dark";
function toggleTheme(t: Theme): Theme {
  return t === "light" ? "dark" : "light";
}
console.log(toggleTheme("light"));
`,
    },
    {
      id: 'ts-4-p4',
      title: 'in Operator Property Narrowing',
      difficulty: 'Medium',
      statement: 'Narrow union `Car | Boat` using `"drive" in vehicle` check.',
      sampleInput: '',
      sampleOutput: 'Driving...\nSailing...',
      stepsToSolve: [
        'if ("drive" in v) v.drive(); else v.sail();',
      ],
      hint: '`"prop" in obj` narrows object unions cleanly in TypeScript!',
      starterCode: `type Car = { drive: () => void };
type Boat = { sail: () => void };

function move(v: Car | Boat): void {
  // Step 1: Check "drive" in v
}

move({ drive: () => console.log("Driving...") });
move({ sail: () => console.log("Sailing...") });
`,
      solutionCode: `type Car = { drive: () => void };
type Boat = { sail: () => void };

function move(v: Car | Boat): void {
  if ("drive" in v) v.drive();
  else v.sail();
}

move({ drive: () => console.log("Driving...") });
move({ sail: () => console.log("Sailing...") });
`,
    },
    {
      id: 'ts-4-p5',
      title: 'Array.isArray Union Narrowing',
      difficulty: 'Easy',
      statement: 'Write `printItems(input: string | string[]): void` handling both single string and list.',
      sampleInput: '',
      sampleOutput: 'Hello\nA, B',
      stepsToSolve: [
        'if (Array.isArray(input)) console.log(input.join(", ")); else console.log(input);',
      ],
      hint: 'Array.isArray() narrows `string | string[]` cleanly.',
      starterCode: `function printItems(input: string | string[]): void {
  // Step 1: Narrow using Array.isArray(input)
}

printItems("Hello");
printItems(["A", "B"]);
`,
      solutionCode: `function printItems(input: string | string[]): void {
  if (Array.isArray(input)) console.log(input.join(", "));
  else console.log(input);
}

printItems("Hello");
printItems(["A", "B"]);
`,
    },
    {
      id: 'ts-4-p6',
      title: 'Nullable Value Narrowing Guard',
      difficulty: 'Easy',
      statement: 'Write `safeLen(str: string | null): number` returning 0 when str is null.',
      sampleInput: '',
      sampleOutput: '0\n7',
      stepsToSolve: [
        'if (str === null) return 0; return str.length;',
      ],
      hint: 'TS tracks early return and knows `str` is string below.',
      starterCode: `function safeLen(str: string | null): number {
  // Step 1: Guard null -> 0 else str.length
  return 0;
}

console.log(safeLen(null));
console.log(safeLen("Sankalp"));
`,
      solutionCode: `function safeLen(str: string | null): number {
  if (str === null) return 0;
  return str.length;
}

console.log(safeLen(null));
console.log(safeLen("Sankalp"));
`,
    },
    {
      id: 'ts-4-p7',
      title: 'Discriminated Shape Area Union',
      difficulty: 'Medium',
      statement: 'Compute area for union `{ kind: "square"; side: number } | { kind: "rect"; w: number; h: number }`.',
      sampleInput: '',
      sampleOutput: '25\n24',
      stepsToSolve: [
        'Switch on `shape.kind`.',
      ],
      hint: 'TS narrows fields automatically inside each case!',
      starterCode: `type Shape =
  | { kind: "square"; side: number }
  | { kind: "rect"; w: number; h: number };

function area(s: Shape): number {
  // Step 1: Switch on s.kind
  return 0;
}

console.log(area({ kind: "square", side: 5 }));
console.log(area({ kind: "rect", w: 6, h: 4 }));
`,
      solutionCode: `type Shape =
  | { kind: "square"; side: number }
  | { kind: "rect"; w: number; h: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "square": return s.side * s.side;
    case "rect": return s.w * s.h;
  }
}

console.log(area({ kind: "square", side: 5 }));
console.log(area({ kind: "rect", w: 6, h: 4 }));
`,
    },
    {
      id: 'ts-4-p8',
      title: 'Boolean Check Narrowing (typeof flag)',
      difficulty: 'Easy',
      statement: 'Write `parseFlag(val: boolean | string): boolean` returning true for `true` or `"yes"`.',
      sampleInput: '',
      sampleOutput: 'true\ntrue\nfalse',
      stepsToSolve: [
        'If typeof val === "boolean" return val; else return val.toLowerCase() === "yes".',
      ],
      hint: 'typeof handles primitives cleanly.',
      starterCode: `function parseFlag(val: boolean | string): boolean {
  // Step 1: Narrow boolean vs string
  return false;
}

console.log(parseFlag(true));
console.log(parseFlag("YES"));
console.log(parseFlag("no"));
`,
      solutionCode: `function parseFlag(val: boolean | string): boolean {
  if (typeof val === "boolean") return val;
  return val.toLowerCase() === "yes";
}

console.log(parseFlag(true));
console.log(parseFlag("YES"));
console.log(parseFlag("no"));
`,
    },
  ],

  'ts-5-generics': [
    {
      id: 'ts-5-p3',
      title: 'Generic Pair<K, V> Tuple Helper',
      difficulty: 'Easy',
      statement: 'Write `makePair<K, V>(key: K, val: V): [K, V]` and test with ("Roll", 101).',
      sampleInput: '',
      sampleOutput: "[ 'Roll', 101 ]",
      stepsToSolve: [
        'return [key, val];',
      ],
      hint: 'Two generic parameters `<K, V>` work smoothly together!',
      starterCode: `function makePair<K, V>(key: K, val: V): [K, V] {
  return [key, val];
}
console.log(makePair("Roll", 101));
`,
      solutionCode: `function makePair<K, V>(key: K, val: V): [K, V] {
  return [key, val];
}
console.log(makePair("Roll", 101));
`,
    },
    {
      id: 'ts-5-p4',
      title: 'Partial<T> Update Function',
      difficulty: 'Medium',
      statement: 'Use `Partial<Profile>` in updateProfile(orig, patch) returning merged profile.',
      sampleInput: '',
      sampleOutput: '{ name: "Riya", sem: 2 }',
      stepsToSolve: [
        'return { ...orig, ...patch };',
      ],
      hint: 'Partial<T> turns every property optional cleanly!',
      starterCode: `interface Profile { name: string; sem: number; }
function updateProfile(orig: Profile, patch: Partial<Profile>): Profile {
  // Step 1: Spread orig and patch
  return orig;
}
console.log(updateProfile({ name: "Riya", sem: 1 }, { sem: 2 }));
`,
      solutionCode: `interface Profile { name: string; sem: number; }
function updateProfile(orig: Profile, patch: Partial<Profile>): Profile {
  return { ...orig, ...patch };
}
console.log(updateProfile({ name: "Riya", sem: 1 }, { sem: 2 }));
`,
    },
    {
      id: 'ts-5-p5',
      title: 'Pick<T, Keys> Utility Type',
      difficulty: 'Easy',
      statement: 'Use `Pick<User, "id" | "name">` to create a safe public summary without password.',
      sampleInput: '',
      sampleOutput: '{ id: 1, name: "Aman" }',
      stepsToSolve: [
        'type PublicUser = Pick<User, "id" | "name">;',
      ],
      hint: 'Pick selects only specified keys from User.',
      starterCode: `interface User { id: number; name: string; secret: string; }
type PublicUser = Pick<User, "id" | "name">;
// Step 1: Create const pub: PublicUser and log
`,
      solutionCode: `interface User { id: number; name: string; secret: string; }
type PublicUser = Pick<User, "id" | "name">;
const pub: PublicUser = { id: 1, name: "Aman" };
console.log(pub);
`,
    },
    {
      id: 'ts-5-p6',
      title: 'Generic Constraint (`T extends { length: number }`)',
      difficulty: 'Medium',
      statement: 'Write `getLength<T extends { length: number }>(item: T): number` working for both strings and arrays.',
      sampleInput: '',
      sampleOutput: '7\n3',
      stepsToSolve: [
        'Constraint `<T extends { length: number }>` guarantees `.length` exists.',
      ],
      hint: 'Test with "Sankalp" and [1, 2, 3].',
      starterCode: `function getLength<T extends { length: number }>(item: T): number {
  return item.length;
}
console.log(getLength("Sankalp"));
console.log(getLength([1, 2, 3]));
`,
      solutionCode: `function getLength<T extends { length: number }>(item: T): number {
  return item.length;
}
console.log(getLength("Sankalp"));
console.log(getLength([1, 2, 3]));
`,
    },
    {
      id: 'ts-5-p7',
      title: 'Generic First Element Helper',
      difficulty: 'Easy',
      statement: 'Write `firstItem<T>(arr: T[]): T | undefined` returning arr[0].',
      sampleInput: '',
      sampleOutput: '10\nundefined',
      stepsToSolve: [
        'return arr[0];',
      ],
      hint: 'Handles empty arrays safely via `T | undefined`.',
      starterCode: `function firstItem<T>(arr: T[]): T | undefined {
  return arr[0];
}
console.log(firstItem([10, 20]));
console.log(firstItem([]));
`,
      solutionCode: `function firstItem<T>(arr: T[]): T | undefined {
  return arr[0];
}
console.log(firstItem([10, 20]));
console.log(firstItem([]));
`,
    },
    {
      id: 'ts-5-p8',
      title: 'Generic Box<T> Interface',
      difficulty: 'Easy',
      statement: 'Define `interface Box<T> { value: T; label: string; }` and instantiate string & number boxes.',
      sampleInput: '',
      sampleOutput: 'Age: 21 | Tag: MCA',
      stepsToSolve: [
        'Create Box<number> and Box<string>.',
      ],
      hint: 'Generic interfaces reuse structures cleanly across types.',
      starterCode: `interface Box<T> { value: T; label: string; }
// Step 1: Create b1: Box<number> and b2: Box<string> and log
`,
      solutionCode: `interface Box<T> { value: T; label: string; }
const b1: Box<number> = { label: "Age", value: 21 };
const b2: Box<string> = { label: "Tag", value: "MCA" };
console.log(\`\${b1.label}: \${b1.value} | \${b2.label}: \${b2.value}\`);
`,
    },
  ],

  'ts-6-classes-oop': [
    {
      id: 'ts-6-p3',
      title: 'Class Inheritance & Super',
      difficulty: 'Easy',
      statement: 'Inherit `Admin extends User` passing name via `super(name)` and adding permissions.',
      sampleInput: '',
      sampleOutput: 'Admin: Riya [ALL]',
      stepsToSolve: [
        'Call super(name) first inside Admin constructor.',
      ],
      hint: 'Use parameter properties `public name: string`.',
      starterCode: `class User {
  constructor(public name: string) {}
}
// Step 1: class Admin extends User adding role

// const a = new Admin("Riya", "ALL");
// console.log(\`Admin: \${a.name} [\${a.access}]\`);
`,
      solutionCode: `class User {
  constructor(public name: string) {}
}
class Admin extends User {
  constructor(name: string, public access: string) {
    super(name);
  }
}
const a = new Admin("Riya", "ALL");
console.log(\`Admin: \${a.name} [\${a.access}]\`);
`,
    },
    {
      id: 'ts-6-p4',
      title: 'Abstract Shape Class in TypeScript',
      difficulty: 'Medium',
      statement: 'Create `abstract class Shape` with `abstract area(): number` and implement `Circle`.',
      sampleInput: '',
      sampleOutput: 'Area = 78.5',
      stepsToSolve: [
        'Circle extends Shape implements area().',
      ],
      hint: 'abstract methods omit body in parent class.',
      starterCode: `abstract class Shape {
  abstract area(): number;
}
// Step 1: class Circle extends Shape

// console.log("Area =", new Circle(5).area());
`,
      solutionCode: `abstract class Shape {
  abstract area(): number;
}
class Circle extends Shape {
  constructor(private r: number) { super(); }
  area(): number { return 3.14 * this.r * this.r; }
}
console.log("Area =", new Circle(5).area());
`,
    },
    {
      id: 'ts-6-p5',
      title: 'Class Implements Interface Contract',
      difficulty: 'Easy',
      statement: 'Interface `Printable { print(): void }` implemented by `Invoice`.',
      sampleInput: '',
      sampleOutput: 'Invoice #101: Rs.500',
      stepsToSolve: [
        'class Invoice implements Printable',
      ],
      hint: 'TS verifies Invoice has print(): void.',
      starterCode: `interface Printable { print(): void; }
// Step 1: class Invoice(id, amount) implements Printable
`,
      solutionCode: `interface Printable { print(): void; }
class Invoice implements Printable {
  constructor(private id: number, private amt: number) {}
  print(): void { console.log(\`Invoice #\${this.id}: Rs.\${this.amt}\`); }
}
new Invoice(101, 500).print();
`,
    },
    {
      id: 'ts-6-p6',
      title: 'Getter & Setter Accessors',
      difficulty: 'Easy',
      statement: 'Use `get celsius()` and `set fahrenheit(f)` or simple Temperature class.',
      sampleInput: '',
      sampleOutput: 'Temp: 100C',
      stepsToSolve: [
        'Define `get value()` and `set value(v)` validating v >= 0.',
      ],
      hint: 'Getters read like properties (`t.value`), not method calls.',
      starterCode: `class Battery {
  private _pct: number = 100;
  get pct(): number { return this._pct; }
  set pct(v: number) { if (v >= 0 && v <= 100) this._pct = v; }
}
const b = new Battery();
b.pct = 150;
console.log(\`Battery: \${b.pct}%\`);
`,
      solutionCode: `class Battery {
  private _pct: number = 100;
  get pct(): number { return this._pct; }
  set pct(v: number) { if (v >= 0 && v <= 100) this._pct = v; }
}
const b = new Battery();
b.pct = 150;
console.log(\`Battery: \${b.pct}%\`);
`,
    },
    {
      id: 'ts-6-p7',
      title: 'Static Utility Math Class',
      difficulty: 'Easy',
      statement: 'Create `MathHelper` with `static isPrime(n: number): boolean`.',
      sampleInput: '',
      sampleOutput: '29 Prime? true',
      stepsToSolve: [
        'Call directly via MathHelper.isPrime(29) without `new`.',
      ],
      hint: 'static methods belong to class, not instances.',
      starterCode: `class MathHelper {
  static isPrime(n: number): boolean {
    if (n <= 1) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }
}
// Step 1: Log "29 Prime?", MathHelper.isPrime(29)
`,
      solutionCode: `class MathHelper {
  static isPrime(n: number): boolean {
    if (n <= 1) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  }
}
console.log("29 Prime?", MathHelper.isPrime(29));
`,
    },
    {
      id: 'ts-6-p8',
      title: 'Readonly Class Field Protection',
      difficulty: 'Easy',
      statement: 'Define `Student` with `readonly rollNo: number` and mutable `name: string`.',
      sampleInput: '',
      sampleOutput: 'Roll 101: Kabir',
      stepsToSolve: [
        'Put `readonly` right in constructor parameter!',
      ],
      hint: 'constructor(public readonly rollNo: number, public name: string) {}',
      starterCode: `class Student {
  constructor(public readonly rollNo: number, public name: string) {}
}
const s = new Student(101, "Kabir");
console.log(\`Roll \${s.rollNo}: \${s.name}\`);
`,
      solutionCode: `class Student {
  constructor(public readonly rollNo: number, public name: string) {}
}
const s = new Student(101, "Kabir");
console.log(\`Roll \${s.rollNo}: \${s.name}\`);
`,
    },
  ],

  'ts-7-dsa-typed': [
    {
      id: 'ts-7-p3',
      title: 'Typed Balanced Parentheses',
      difficulty: 'Medium',
      statement: 'Write `isValid(s: string): boolean` using `string[]` stack.',
      sampleInput: '',
      sampleOutput: 'true\nfalse',
      stepsToSolve: [
        'Use `Record<string, string>` for closing -> opening bracket map.',
      ],
      hint: 'Check stack.length === 0 at the end.',
      starterCode: `function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  // Step 1: Push opening, pop & verify closing brackets
  return st.length === 0;
}
console.log(isValid("({[]})"));
console.log(isValid("([)]"));
`,
      solutionCode: `function isValid(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  for (const ch of s) {
    if ("([{".includes(ch)) st.push(ch);
    else if (st.pop() !== pairs[ch]) return false;
  }
  return st.length === 0;
}
console.log(isValid("({[]})"));
console.log(isValid("([)]"));
`,
    },
    {
      id: 'ts-7-p4',
      title: 'Typed Generic Queue<T>',
      difficulty: 'Easy',
      statement: 'Implement FIFO `Queue<T>` with `enqueue(x: T)` and `dequeue(): T | undefined`.',
      sampleInput: '',
      sampleOutput: 'First: Task1 | Next: Task2',
      stepsToSolve: [
        'Use `items.push(x)` to enqueue and `items.shift()` to dequeue.',
      ],
      hint: 'Queue is First-In-First-Out!',
      starterCode: `class Queue<T> {
  private items: T[] = [];
  enqueue(x: T): void { this.items.push(x); }
  dequeue(): T | undefined { return this.items.shift(); }
}
const q = new Queue<string>();
q.enqueue("Task1"); q.enqueue("Task2");
console.log(\`First: \${q.dequeue()} | Next: \${q.dequeue()}\`);
`,
      solutionCode: `class Queue<T> {
  private items: T[] = [];
  enqueue(x: T): void { this.items.push(x); }
  dequeue(): T | undefined { return this.items.shift(); }
}
const q = new Queue<string>();
q.enqueue("Task1"); q.enqueue("Task2");
console.log(\`First: \${q.dequeue()} | Next: \${q.dequeue()}\`);
`,
    },
    {
      id: 'ts-7-p5',
      title: 'Frequency Counter Returning Record<string, number>',
      difficulty: 'Easy',
      statement: 'Write `charFreq(s: string): Record<string, number>` for "banana".',
      sampleInput: '',
      sampleOutput: '{ b: 1, a: 3, n: 2 }',
      stepsToSolve: [
        'Initialize `const map: Record<string, number> = {};`.',
      ],
      hint: 'map[ch] = (map[ch] || 0) + 1;',
      starterCode: `function charFreq(s: string): Record<string, number> {
  const map: Record<string, number> = {};
  // Step 1: Loop chars and populate map
  return map;
}
console.log(charFreq("banana"));
`,
      solutionCode: `function charFreq(s: string): Record<string, number> {
  const map: Record<string, number> = {};
  for (const ch of s) map[ch] = (map[ch] || 0) + 1;
  return map;
}
console.log(charFreq("banana"));
`,
    },
    {
      id: 'ts-7-p6',
      title: 'Typed Merge Sorted Arrays',
      difficulty: 'Medium',
      statement: 'Merge two sorted arrays `[1, 4, 7]` and `[2, 5, 8]` in O(n + m) two-pointer loop.',
      sampleInput: '',
      sampleOutput: '[ 1, 2, 4, 5, 7, 8 ]',
      stepsToSolve: [
        'Compare a[i] <= b[j] advancing smaller pointer.',
        'Append remaining items at end.',
      ],
      hint: 'Classic two-pointer merge step of Merge Sort!',
      starterCode: `function mergeSorted(a: number[], b: number[]): number[] {
  const res: number[] = [];
  let i = 0, j = 0;
  // Step 1: Two-pointer merge while both have items, then push leftovers
  return res;
}
console.log(mergeSorted([1, 4, 7], [2, 5, 8]));
`,
      solutionCode: `function mergeSorted(a: number[], b: number[]): number[] {
  const res: number[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) res.push(a[i++]);
    else res.push(b[j++]);
  }
  while (i < a.length) res.push(a[i++]);
  while (j < b.length) res.push(b[j++]);
  return res;
}
console.log(mergeSorted([1, 4, 7], [2, 5, 8]));
`,
    },
    {
      id: 'ts-7-p7',
      title: 'Max Subarray Sum (Kadane Algorithm)',
      difficulty: 'Medium',
      statement: 'Find max contiguous sum in `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` = 6.',
      sampleInput: '',
      sampleOutput: 'Max Subarray = 6',
      stepsToSolve: [
        'Track `cur = nums[0], best = nums[0]`.',
        'For i = 1..n-1: `cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur);`.',
      ],
      hint: 'Kadane runs in O(n) single pass!',
      starterCode: `function maxSubarray(nums: number[]): number {
  let cur: number = nums[0], best: number = nums[0];
  // Step 1: Kadane loop from i = 1
  return best;
}
console.log("Max Subarray =", maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
`,
      solutionCode: `function maxSubarray(nums: number[]): number {
  let cur: number = nums[0], best: number = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
console.log("Max Subarray =", maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
`,
    },
    {
      id: 'ts-7-p8',
      title: 'Reverse Linked List Node Concept',
      difficulty: 'Medium',
      statement: 'Traverse typed `ListNode` chain `1 -> 2 -> 3` and log values as `[1, 2, 3]`.',
      sampleInput: '',
      sampleOutput: '[ 1, 2, 3 ]',
      stepsToSolve: [
        'Interface `ListNode { val: number; next: ListNode | null }`.',
        'Loop `while (cur !== null)` collecting `cur.val`.',
      ],
      hint: 'Discriminated pointer `ListNode | null` models linked structures cleanly!',
      starterCode: `interface ListNode { val: number; next: ListNode | null; }
const head: ListNode = { val: 1, next: { val: 2, next: { val: 3, next: null } } };
// Step 1: Traverse from head until null collecting vals into number[]
`,
      solutionCode: `interface ListNode { val: number; next: ListNode | null; }
const head: ListNode = { val: 1, next: { val: 2, next: { val: 3, next: null } } };
const vals: number[] = [];
let cur: ListNode | null = head;
while (cur !== null) {
  vals.push(cur.val);
  cur = cur.next;
}
console.log(vals);
`,
    },
  ],
};
