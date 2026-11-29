export const jsExtraPracticeByLessonId = {
  'js-0-zero-start': [
    {
      id: 'js-0-p4',
      title: 'Print a Small Box Pattern',
      difficulty: 'Easy',
      statement: 'Print a 3-row star box using three console.log() statements.',
      sampleInput: '',
      sampleOutput: '***\n* *\n***',
      stepsToSolve: [
        'Call console.log("***"), console.log("* *"), and console.log("***").',
      ],
      hint: 'Wrap asterisks inside quotes.',
      starterCode: `// Step 1: Print 3 rows of the star box
`,
      solutionCode: `console.log("***");
console.log("* *");
console.log("***");
`,
    },
    {
      id: 'js-0-p5',
      title: 'Subtract & Remainder Math',
      difficulty: 'Easy',
      statement: 'Print 100 - 37 and 23 % 5 using console.log.',
      sampleInput: '',
      sampleOutput: 'Diff: 63\nRem: 3',
      stepsToSolve: [
        'Put labels in quotes followed by a comma and the math.',
      ],
      hint: 'console.log("Diff:", 100 - 37);',
      starterCode: `// Step 1: Log Diff and Rem cleanly
`,
      solutionCode: `console.log("Diff:", 100 - 37);
console.log("Rem:", 23 % 5);
`,
    },
    {
      id: 'js-0-p6',
      title: 'Repeat Word With .repeat()',
      difficulty: 'Easy',
      statement: 'Use "JS! ".repeat(4).trim() to print JS! 4 times.',
      sampleInput: '',
      sampleOutput: 'JS! JS! JS! JS!',
      stepsToSolve: [
        'Call .repeat(4) on a string.',
      ],
      hint: '"JS! ".repeat(4).trim()',
      starterCode: `// Step 1: Print JS! repeated 4 times
`,
      solutionCode: `console.log("JS! ".repeat(4).trim());
`,
    },
    {
      id: 'js-0-p7',
      title: 'Print Table Row With Tabs',
      difficulty: 'Easy',
      statement: 'Print header Language\\tYear and JavaScript\\t1995.',
      sampleInput: '',
      sampleOutput: 'Language\tYear\nJavaScript\t1995',
      stepsToSolve: [
        'Use \\t between column headers and values.',
      ],
      hint: '\\t inserts a tab separator.',
      starterCode: `// Step 1: Print two aligned lines with \\t
`,
      solutionCode: `console.log("Language\\tYear");
console.log("JavaScript\\t1995");
`,
    },
    {
      id: 'js-0-p8',
      title: 'Join Two Variables Cleanly',
      difficulty: 'Easy',
      statement: 'Store city = "Agra" and code = 282001, then log "Agra - 282001".',
      sampleInput: '',
      sampleOutput: 'Agra - 282001',
      stepsToSolve: [
        'Declare const city and const code.',
        'Print with console.log(city + " - " + code).',
      ],
      hint: '+ joins strings together.',
      starterCode: `// Step 1: Declare city and code and log "Agra - 282001"
`,
      solutionCode: `const city = "Agra";
const code = 282001;
console.log(city + " - " + code);
`,
    },
  ],

  'js-1-basics': [
    {
      id: 'js-1-p3',
      title: 'Swap Two let Variables',
      difficulty: 'Easy',
      statement: 'Swap a = 10 and b = 20 in one line using array destructuring `[a, b] = [b, a]`.',
      sampleInput: '',
      sampleOutput: 'a=20 b=10',
      stepsToSolve: [
        'Declare let a = 10, b = 20;',
        'Swap with [a, b] = [b, a];',
      ],
      hint: 'Must use let (not const!) since values change.',
      starterCode: `let a = 10, b = 20;
// Step 1: Swap in 1 line [a, b] = [b, a] and log
`,
      solutionCode: `let a = 10, b = 20;
[a, b] = [b, a];
console.log(\`a=\${a} b=\${b}\`);
`,
    },
    {
      id: 'js-1-p4',
      title: 'Check Type Using typeof',
      difficulty: 'Easy',
      statement: 'Log typeof 42, typeof "JS", and typeof true.',
      sampleInput: '',
      sampleOutput: 'number string boolean',
      stepsToSolve: [
        'Pass each value into typeof.',
      ],
      hint: 'console.log(typeof 42, typeof "JS", typeof true);',
      starterCode: `// Step 1: Log typeof results
`,
      solutionCode: `console.log(typeof 42, typeof "JS", typeof true);
`,
    },
    {
      id: 'js-1-p5',
      title: 'Format Currency With .toFixed(2)',
      difficulty: 'Easy',
      statement: 'Calculate GST 18% on 499 and print total rounded to 2 decimal places.',
      sampleInput: '',
      sampleOutput: 'Total: Rs. 588.82',
      stepsToSolve: [
        'total = 499 * 1.18',
        'Use total.toFixed(2).',
      ],
      hint: '(499 * 1.18).toFixed(2)',
      starterCode: `const base = 499;
// Step 1: Add 18% GST and format with .toFixed(2)
`,
      solutionCode: `const base = 499;
const total = base * 1.18;
console.log(\`Total: Rs. \${total.toFixed(2)}\`);
`,
    },
    {
      id: 'js-1-p6',
      title: 'Safe Default With Nullish Coalescing (??)',
      difficulty: 'Easy',
      statement: 'Given score = 0 and nickname = null, log score ?? 50 and nickname ?? "Guest".',
      sampleInput: '',
      sampleOutput: 'Score: 0\nName: Guest',
      stepsToSolve: [
        'Notice ?? preserves valid 0 unlike ||!',
      ],
      hint: 'val ?? fallback only triggers on null or undefined.',
      starterCode: `const score = 0;
const nickname = null;
// Step 1: Log using ?? defaults
`,
      solutionCode: `const score = 0;
const nickname = null;
console.log("Score:", score ?? 50);
console.log("Name:", nickname ?? "Guest");
`,
    },
    {
      id: 'js-1-p7',
      title: 'String Length, Uppercase & Includes',
      difficulty: 'Easy',
      statement: 'Print length, uppercase version, and whether "Sankalp AI" includes "AI".',
      sampleInput: '',
      sampleOutput: 'Len=10 | SANKALP AI | true',
      stepsToSolve: [
        's.length, s.toUpperCase(), s.includes("AI")',
      ],
      hint: 'String .length is a property (no ()), methods have ().',
      starterCode: `const s = "Sankalp AI";
// Step 1: Log length, toUpperCase(), includes("AI")
`,
      solutionCode: `const s = "Sankalp AI";
console.log(\`Len=\${s.length} | \${s.toUpperCase()} | \${s.includes("AI")}\`);
`,
    },
    {
      id: 'js-1-p8',
      title: 'Convert String Number Safely',
      difficulty: 'Easy',
      statement: 'Convert "45" and "55" to numbers using Number() and print 100 instead of "4555".',
      sampleInput: '',
      sampleOutput: 'Sum = 100',
      stepsToSolve: [
        'Number("45") + Number("55")',
      ],
      hint: 'Never use + directly on numeric strings!',
      starterCode: `const a = "45", b = "55";
// Step 1: Convert with Number() and print Sum
`,
      solutionCode: `const a = "45", b = "55";
console.log("Sum =", Number(a) + Number(b));
`,
    },
  ],

  'js-2-conditions-loops': [
    {
      id: 'js-2-p3',
      title: 'Grade Calculator With else-if',
      difficulty: 'Easy',
      statement: 'Print grade for marks = 78 (>=90 A+, >=75 A, >=50 B, else F).',
      sampleInput: '',
      sampleOutput: 'Grade: A',
      stepsToSolve: [
        'Check marks >= 90 first, then >= 75, then >= 50.',
      ],
      hint: 'Highest condition goes first.',
      starterCode: `const marks = 78;
// Step 1: Print Grade using if / else if / else
`,
      solutionCode: `const marks = 78;
if (marks >= 90) console.log("Grade: A+");
else if (marks >= 75) console.log("Grade: A");
else if (marks >= 50) console.log("Grade: B");
else console.log("Grade: F");
`,
    },
    {
      id: 'js-2-p4',
      title: 'Reverse Array Loop',
      difficulty: 'Easy',
      statement: 'Print [10, 20, 30, 40] backwards using a for loop.',
      sampleInput: '',
      sampleOutput: '40 30 20 10',
      stepsToSolve: [
        'Start i = arr.length - 1 down to i >= 0.',
      ],
      hint: 'Collect into array or join(" ").',
      starterCode: `const arr = [10, 20, 30, 40];
const out = [];
// Step 1: Push backwards and console.log(out.join(" "))
`,
      solutionCode: `const arr = [10, 20, 30, 40];
const out = [];
for (let i = arr.length - 1; i >= 0; i--) out.push(arr[i]);
console.log(out.join(" "));
`,
    },
    {
      id: 'js-2-p5',
      title: 'Count Vowels in String',
      difficulty: 'Easy',
      statement: 'Count vowels inside "JavaScript Basics".',
      sampleInput: '',
      sampleOutput: 'Vowels = 6',
      stepsToSolve: [
        'Lowercase string, loop chars, check "aeiou".includes(ch).',
      ],
      hint: '"aeiou".includes(ch) is cleaner than 5 || checks!',
      starterCode: `const text = "JavaScript Basics";
let count = 0;
// Step 1: Loop text.toLowerCase() and count vowels
`,
      solutionCode: `const text = "JavaScript Basics";
let count = 0;
for (const ch of text.toLowerCase()) {
  if ("aeiou".includes(ch)) count++;
}
console.log("Vowels =", count);
`,
    },
    {
      id: 'js-2-p6',
      title: 'Switch Statement Day Name',
      difficulty: 'Easy',
      statement: 'Map day = 5 to "Friday" using switch/case.',
      sampleInput: '',
      sampleOutput: 'Friday',
      stepsToSolve: [
        'switch(day) cases 1..7 + default; break after each.',
      ],
      hint: 'Remember break!',
      starterCode: `const day = 5;
// Step 1: switch(day)
`,
      solutionCode: `const day = 5;
switch (day) {
  case 1: console.log("Monday"); break;
  case 5: console.log("Friday"); break;
  default: console.log("Other Day");
}
`,
    },
    {
      id: 'js-2-p7',
      title: 'Find Prime Numbers Up to 20',
      difficulty: 'Medium',
      statement: 'Log all prime numbers between 2 and 20 as an array.',
      sampleInput: '',
      sampleOutput: '[ 2, 3, 5, 7, 11, 13, 17, 19 ]',
      stepsToSolve: [
        'Outer num 2..20, inner divisor d 2..sqrt(num).',
      ],
      hint: 'Push prime numbers to primes array.',
      starterCode: `const primes = [];
// Step 1: Collect primes 2..20 and log
`,
      solutionCode: `const primes = [];
for (let n = 2; n <= 20; n++) {
  let ok = true;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) { ok = false; break; }
  }
  if (ok) primes.push(n);
}
console.log(primes);
`,
    },
    {
      id: 'js-2-p8',
      title: 'Sum of Digits While Loop',
      difficulty: 'Easy',
      statement: 'Compute digit sum of n = 459 using Math.floor(n / 10).',
      sampleInput: '',
      sampleOutput: 'Digit Sum = 18',
      stepsToSolve: [
        'Add n % 10, then n = Math.floor(n / 10).',
      ],
      hint: 'JS / returns decimals, so always use Math.floor(n / 10)!',
      starterCode: `let n = 459, sum = 0;
// Step 1: Sum digits using % 10 and Math.floor(n / 10)
`,
      solutionCode: `let n = 459, sum = 0;
while (n > 0) {
  sum += n % 10;
  n = Math.floor(n / 10);
}
console.log("Digit Sum =", sum);
`,
    },
  ],

  'js-3-functions': [
    {
      id: 'js-3-p3',
      title: 'Arrow isEven Helper',
      difficulty: 'Easy',
      statement: 'Write `const isEven = (n) => n % 2 === 0;` and test with 14 and 9.',
      sampleInput: '',
      sampleOutput: 'true\nfalse',
      stepsToSolve: [
        'Single expression arrow returns boolean directly.',
      ],
      hint: 'No braces needed for one-line arrow!',
      starterCode: `// Step 1: Write isEven arrow

console.log(isEven(14));
console.log(isEven(9));
`,
      solutionCode: `const isEven = (n) => n % 2 === 0;
console.log(isEven(14));
console.log(isEven(9));
`,
    },
    {
      id: 'js-3-p4',
      title: 'Rest Parameters Sum (...nums)',
      difficulty: 'Easy',
      statement: 'Write `sumAll = (...nums) => ...` accepting any number of integers.',
      sampleInput: '',
      sampleOutput: '100',
      stepsToSolve: [
        'Use nums.reduce((a, b) => a + b, 0).',
      ],
      hint: '...nums collects all arguments into a real Array.',
      starterCode: `// Step 1: Write sumAll = (...nums) => ...

console.log(sumAll(10, 20, 30, 40));
`,
      solutionCode: `const sumAll = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(sumAll(10, 20, 30, 40));
`,
    },
    {
      id: 'js-3-p5',
      title: 'Closure Counter Factory',
      difficulty: 'Medium',
      statement: 'Write createCounter() returning a function that increments and logs private count each call.',
      sampleInput: '',
      sampleOutput: '1\n2\n3',
      stepsToSolve: [
        'Declare let count = 0 inside createCounter().',
        'Return () => ++count;',
      ],
      hint: 'Inner arrow remembers count via closure!',
      starterCode: `function createCounter() {
  let count = 0;
  // Step 1: Return arrow incrementing & returning count
}

const next = createCounter();
console.log(next());
console.log(next());
console.log(next());
`,
      solutionCode: `function createCounter() {
  let count = 0;
  return () => ++count;
}

const next = createCounter();
console.log(next());
console.log(next());
console.log(next());
`,
    },
    {
      id: 'js-3-p6',
      title: 'Greeting Callback Executor',
      difficulty: 'Easy',
      statement: 'Write runWithUser(name, callback) and pass an uppercase formatter callback.',
      sampleInput: '',
      sampleOutput: 'HI, ANANYA',
      stepsToSolve: [
        'Call callback(name) inside runWithUser.',
      ],
      hint: 'Pass (n) => `HI, ${n.toUpperCase()}`.',
      starterCode: `function runWithUser(name, callback) {
  console.log(callback(name));
}

// Step 1: Call runWithUser("Ananya", ...)
`,
      solutionCode: `function runWithUser(name, callback) {
  console.log(callback(name));
}

runWithUser("Ananya", (n) => \`HI, \${n.toUpperCase()}\`);
`,
    },
    {
      id: 'js-3-p7',
      title: 'Curried Multiplier Function',
      difficulty: 'Medium',
      statement: 'Write `const multiply = (a) => (b) => a * b;` and create `double = multiply(2)`.',
      sampleInput: '',
      sampleOutput: '18',
      stepsToSolve: [
        'Arrow returning arrow!',
      ],
      hint: 'double(9) evaluates 2 * 9 = 18.',
      starterCode: `// Step 1: Write curried multiply(a)(b)
const multiply = (a) => (b) => a * b;
const double = multiply(2);
console.log(double(9));
`,
      solutionCode: `const multiply = (a) => (b) => a * b;
const double = multiply(2);
console.log(double(9));
`,
    },
    {
      id: 'js-3-p8',
      title: 'Safe Default Divider',
      difficulty: 'Easy',
      statement: 'Write safeDivide(a, b = 1) returning null if b === 0 else a / b.',
      sampleInput: '',
      sampleOutput: '5\nnull',
      stepsToSolve: [
        'Check b === 0 first (early return).',
      ],
      hint: 'b defaults to 1 if omitted.',
      starterCode: `const safeDivide = (a, b = 1) => {
  // Step 1: Return null if b === 0 else a / b
};

console.log(safeDivide(10, 2));
console.log(safeDivide(10, 0));
`,
      solutionCode: `const safeDivide = (a, b = 1) => {
  if (b === 0) return null;
  return a / b;
};

console.log(safeDivide(10, 2));
console.log(safeDivide(10, 0));
`,
    },
  ],

  'js-4-array-methods': [
    {
      id: 'js-4-p3',
      title: 'Square Numbers With .map()',
      difficulty: 'Easy',
      statement: 'Convert [2, 4, 6, 8] into their squares using .map().',
      sampleInput: '',
      sampleOutput: '[ 4, 16, 36, 64 ]',
      stepsToSolve: [
        'nums.map((x) => x * x)',
      ],
      hint: 'map transforms each element 1-to-1.',
      starterCode: `const nums = [2, 4, 6, 8];
// Step 1: Map to squares and log
`,
      solutionCode: `const nums = [2, 4, 6, 8];
console.log(nums.map((x) => x * x));
`,
    },
    {
      id: 'js-4-p4',
      title: 'Find First Admin Using .find()',
      difficulty: 'Easy',
      statement: 'Find the first user object with role === "admin".',
      sampleInput: '',
      sampleOutput: '{ name: "Neha", role: "admin" }',
      stepsToSolve: [
        'users.find((u) => u.role === "admin")',
      ],
      hint: '.find returns the first matching object (unlike .filter which returns an array).',
      starterCode: `const users = [
  { name: "Aman", role: "user" },
  { name: "Neha", role: "admin" },
];
// Step 1: Find admin and log
`,
      solutionCode: `const users = [
  { name: "Aman", role: "user" },
  { name: "Neha", role: "admin" },
];
console.log(users.find((u) => u.role === "admin"));
`,
    },
    {
      id: 'js-4-p5',
      title: 'Check All Passed With .every() & .some()',
      difficulty: 'Easy',
      statement: 'Check if EVERY mark >= 40 and if SOME mark >= 90 in [65, 92, 48].',
      sampleInput: '',
      sampleOutput: 'AllPassed=true HasTopper=true',
      stepsToSolve: [
        'marks.every(m => m >= 40) and marks.some(m => m >= 90).',
      ],
      hint: 'every checks ALL items; some checks AT LEAST ONE.',
      starterCode: `const marks = [65, 92, 48];
// Step 1: Check every and some
`,
      solutionCode: `const marks = [65, 92, 48];
console.log(\`AllPassed=\${marks.every((m) => m >= 40)} HasTopper=\${marks.some((m) => m >= 90)}\`);
`,
    },
    {
      id: 'js-4-p6',
      title: 'Group Student Names Passing (>= 50)',
      difficulty: 'Easy',
      statement: 'Filter passing students and extract ONLY their names via .filter().map().',
      sampleInput: '',
      sampleOutput: "[ 'Riya', 'Kabir' ]",
      stepsToSolve: [
        'students.filter(s => s.score >= 50).map(s => s.name)',
      ],
      hint: 'Chain filter then map!',
      starterCode: `const students = [
  { name: "Riya", score: 85 },
  { name: "Arjun", score: 35 },
  { name: "Kabir", score: 62 },
];
// Step 1: Filter >= 50 and map names
`,
      solutionCode: `const students = [
  { name: "Riya", score: 85 },
  { name: "Arjun", score: 35 },
  { name: "Kabir", score: 62 },
];
console.log(students.filter((s) => s.score >= 50).map((s) => s.name));
`,
    },
    {
      id: 'js-4-p7',
      title: 'Flatten Nested Array With .flat()',
      difficulty: 'Easy',
      statement: 'Flatten [[1, 2], [3, 4], [5]] into [1, 2, 3, 4, 5].',
      sampleInput: '',
      sampleOutput: '[ 1, 2, 3, 4, 5 ]',
      stepsToSolve: [
        'arr.flat()',
      ],
      hint: 'JavaScript arrays include built-in .flat()!',
      starterCode: `const nested = [[1, 2], [3, 4], [5]];
// Step 1: Flatten and log
`,
      solutionCode: `const nested = [[1, 2], [3, 4], [5]];
console.log(nested.flat());
`,
    },
    {
      id: 'js-4-p8',
      title: 'Count Occurrences Using .reduce()',
      difficulty: 'Medium',
      statement: 'Count votes ["JS", "Py", "JS", "C", "JS", "Py"] into { JS: 3, Py: 2, C: 1 }.',
      sampleInput: '',
      sampleOutput: '{ JS: 3, Py: 2, C: 1 }',
      stepsToSolve: [
        'Start reduce with empty object {}.',
        'acc[v] = (acc[v] || 0) + 1; return acc;',
      ],
      hint: 'Always return acc at the end of reduce callback!',
      starterCode: `const votes = ["JS", "Py", "JS", "C", "JS", "Py"];
// Step 1: Count with votes.reduce(..., {})
`,
      solutionCode: `const votes = ["JS", "Py", "JS", "C", "JS", "Py"];
const tally = votes.reduce((acc, v) => {
  acc[v] = (acc[v] || 0) + 1;
  return acc;
}, {});
console.log(tally);
`,
    },
  ],

  'js-5-objects-spread': [
    {
      id: 'js-5-p3',
      title: 'Print Object Keys, Values & Entries',
      difficulty: 'Easy',
      statement: 'Use Object.keys() and Object.values() on { os: 88, dbms: 92 }.',
      sampleInput: '',
      sampleOutput: "[ 'os', 'dbms' ]\n[ 88, 92 ]",
      stepsToSolve: [
        'Call Object.keys(obj) and Object.values(obj).',
      ],
      hint: 'Object helpers turn object dictionaries into arrays!',
      starterCode: `const scores = { os: 88, dbms: 92 };
// Step 1: Log keys and values arrays
`,
      solutionCode: `const scores = { os: 88, dbms: 92 };
console.log(Object.keys(scores));
console.log(Object.values(scores));
`,
    },
    {
      id: 'js-5-p4',
      title: 'Destructuring With Default Values',
      difficulty: 'Easy',
      statement: 'Extract { title, theme = "dark" } from { title: "Sankalp" }.',
      sampleInput: '',
      sampleOutput: 'Sankalp -> dark',
      stepsToSolve: [
        'const { title, theme = "dark" } = cfg;',
      ],
      hint: 'Default applies when key is undefined.',
      starterCode: `const cfg = { title: "Sankalp" };
// Step 1: Destructure title and theme = "dark"
`,
      solutionCode: `const cfg = { title: "Sankalp" };
const { title, theme = "dark" } = cfg;
console.log(\`\${title} -> \${theme}\`);
`,
    },
    {
      id: 'js-5-p5',
      title: 'Rest Operator Inside Object Destructuring',
      difficulty: 'Easy',
      statement: 'Extract id separately and gather remaining fields into ...rest from { id: 1, name: "Riya", age: 21 }.',
      sampleInput: '',
      sampleOutput: '1 { name: "Riya", age: 21 }',
      stepsToSolve: [
        'const { id, ...rest } = user;',
      ],
      hint: 'Great way to strip sensitive keys like password!',
      starterCode: `const user = { id: 1, name: "Riya", age: 21 };
// Step 1: Separate id and ...rest
`,
      solutionCode: `const user = { id: 1, name: "Riya", age: 21 };
const { id, ...rest } = user;
console.log(id, rest);
`,
    },
    {
      id: 'js-5-p6',
      title: 'Nested Object Optional Chaining (?.)',
      difficulty: 'Easy',
      statement: 'Safely read college.department?.hod?.name ?? "TBA" when hod is missing.',
      sampleInput: '',
      sampleOutput: 'HOD: TBA',
      stepsToSolve: [
        'Use ?. before every optional level and ?? "TBA" at end.',
      ],
      hint: 'Prevents TypeError: Cannot read properties of undefined.',
      starterCode: `const college = { department: { name: "CS" } };
// Step 1: Read college.department?.hod?.name safely
`,
      solutionCode: `const college = { department: { name: "CS" } };
console.log("HOD:", college.department?.hod?.name ?? "TBA");
`,
    },
    {
      id: 'js-5-p7',
      title: 'Object.entries() Loop',
      difficulty: 'Easy',
      statement: 'Loop through { Book: 200, Bag: 700 } via Object.entries() and print each item price.',
      sampleInput: '',
      sampleOutput: 'Book costs Rs.200\nBag costs Rs.700',
      stepsToSolve: [
        'for (const [item, price] of Object.entries(shop))',
      ],
      hint: 'entries gives [key, value] pairs.',
      starterCode: `const shop = { Book: 200, Bag: 700 };
// Step 1: Loop Object.entries(shop)
`,
      solutionCode: `const shop = { Book: 200, Bag: 700 };
for (const [item, price] of Object.entries(shop)) {
  console.log(\`\${item} costs Rs.\${price}\`);
}
`,
    },
    {
      id: 'js-5-p8',
      title: 'Dynamic Computed Key Object',
      difficulty: 'Medium',
      statement: 'Given key = "semester", value = 1, build `{ [key]: value }` cleanly.',
      sampleInput: '',
      sampleOutput: '{ semester: 1 }',
      stepsToSolve: [
        'Wrap variable inside [key] on left side of object literal.',
      ],
      hint: 'Square brackets evaluate variable as property name!',
      starterCode: `const key = "semester";
const value = 1;
// Step 1: Build dynamic object { [key]: value } and log
`,
      solutionCode: `const key = "semester";
const value = 1;
const obj = { [key]: value };
console.log(obj);
`,
    },
  ],

  'js-6-async-promises': [
    {
      id: 'js-6-p3',
      title: 'Promise.resolve Instant Value',
      difficulty: 'Easy',
      statement: 'Create an async function awaiting Promise.resolve("Ready") and printing it.',
      sampleInput: '',
      sampleOutput: 'Status: Ready',
      stepsToSolve: [
        'const status = await Promise.resolve("Ready");',
      ],
      hint: 'Promise.resolve creates an already-resolved Promise.',
      starterCode: `async function check() {
  // Step 1: await Promise.resolve("Ready") and log
}
check();
`,
      solutionCode: `async function check() {
  const status = await Promise.resolve("Ready");
  console.log("Status:", status);
}
check();
`,
    },
    {
      id: 'js-6-p4',
      title: 'Try / Catch / Finally Async Flow',
      difficulty: 'Easy',
      statement: 'Await a failing promise inside try/catch/finally logging Cleanup at the end.',
      sampleInput: '',
      sampleOutput: 'Failed!\nCleanup complete',
      stepsToSolve: [
        'Put console.log("Cleanup complete") inside finally {}.',
      ],
      hint: 'finally runs whether Promise resolves or rejects.',
      starterCode: `async function run() {
  try {
    await Promise.reject(new Error("Failed!"));
  } catch (e) {
    console.log(e.message);
  }
  // Step 1: Add finally block printing "Cleanup complete"
}
run();
`,
      solutionCode: `async function run() {
  try {
    await Promise.reject(new Error("Failed!"));
  } catch (e) {
    console.log(e.message);
  } finally {
    console.log("Cleanup complete");
  }
}
run();
`,
    },
    {
      id: 'js-6-p5',
      title: 'Wait Helper wait(ms) With setTimeout',
      difficulty: 'Easy',
      statement: 'Build `const wait = (ms) => new Promise((r) => setTimeout(r, ms));` and await 30ms.',
      sampleInput: '',
      sampleOutput: 'Start\nAfter Wait!',
      stepsToSolve: [
        'Log Start, await wait(30), log After Wait!.',
      ],
      hint: 'Promisifying setTimeout enables clean `await wait(30)`.',
      starterCode: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function demo() {
  console.log("Start");
  // Step 1: await wait(30) and print "After Wait!"
}
demo();
`,
      solutionCode: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function demo() {
  console.log("Start");
  await wait(30);
  console.log("After Wait!");
}
demo();
`,
    },
    {
      id: 'js-6-p6',
      title: 'Promise.all Parallel Execution',
      difficulty: 'Easy',
      statement: 'Await two parallel Promises resolving "User" and "Profile" together using Promise.all.',
      sampleInput: '',
      sampleOutput: 'User + Profile',
      stepsToSolve: [
        'const [u, p] = await Promise.all([Promise.resolve("User"), Promise.resolve("Profile")]);',
      ],
      hint: 'Promise.all keeps result array order matching input order.',
      starterCode: `async function load() {
  // Step 1: Await Promise.all and log "\${u} + \${p}"
}
load();
`,
      solutionCode: `async function load() {
  const [u, p] = await Promise.all([
    Promise.resolve("User"),
    Promise.resolve("Profile"),
  ]);
  console.log(\`\${u} + \${p}\`);
}
load();
`,
    },
    {
      id: 'js-6-p7',
      title: 'Promise.allSettled Graceful Mixed Batch',
      difficulty: 'Medium',
      statement: 'Run one resolved and one rejected Promise with Promise.allSettled and log statuses.',
      sampleInput: '',
      sampleOutput: 'fulfilled rejected',
      stepsToSolve: [
        'Map results to r.status.',
      ],
      hint: 'allSettled NEVER throws even when one promise rejects!',
      starterCode: `async function batch() {
  const results = await Promise.allSettled([
    Promise.resolve("OK"),
    Promise.reject("ERR"),
  ]);
  // Step 1: Log each r.status separated by space
}
batch();
`,
      solutionCode: `async function batch() {
  const results = await Promise.allSettled([
    Promise.resolve("OK"),
    Promise.reject("ERR"),
  ]);
  console.log(results.map((r) => r.status).join(" "));
}
batch();
`,
    },
    {
      id: 'js-6-p8',
      title: 'Chained .then() & .catch() Style',
      difficulty: 'Easy',
      statement: 'Chain Promise.resolve(5).then(x => x * 3).then(console.log).',
      sampleInput: '',
      sampleOutput: '15',
      stepsToSolve: [
        'Return x * 3 from first .then(), print in second .then().',
      ],
      hint: 'Each .then() passes its return value to the next .then().',
      starterCode: `// Step 1: Chain Promise.resolve(5) -> multiply by 3 -> console.log
`,
      solutionCode: `Promise.resolve(5)
  .then((x) => x * 3)
  .then((res) => console.log(res));
`,
    },
  ],

  'js-7-exam-algorithms': [
    {
      id: 'js-7-p3',
      title: 'Binary Search in JS',
      difficulty: 'Easy',
      statement: 'Find index of target = 16 inside [2, 5, 8, 12, 16, 23].',
      sampleInput: '',
      sampleOutput: 'Index = 4',
      stepsToSolve: [
        'Use Math.floor((lo + hi) / 2) for mid.',
      ],
      hint: 'Return mid when arr[mid] === target.',
      starterCode: `function binarySearch(arr, target) {
  // Step 1: Binary search loop
  return -1;
}
console.log("Index =", binarySearch([2, 5, 8, 12, 16, 23], 16));
`,
      solutionCode: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
console.log("Index =", binarySearch([2, 5, 8, 12, 16, 23], 16));
`,
    },
    {
      id: 'js-7-p4',
      title: 'Move Zeros to End',
      difficulty: 'Easy',
      statement: 'Move all 0s in [0, 1, 0, 3, 12] to the end keeping relative order.',
      sampleInput: '',
      sampleOutput: '[ 1, 3, 12, 0, 0 ]',
      stepsToSolve: [
        'Filter non-zeros and zeros and combine with spread.',
      ],
      hint: '[...arr.filter(x => x !== 0), ...arr.filter(x => x === 0)]',
      starterCode: `const nums = [0, 1, 0, 3, 12];
// Step 1: Move 0s to end and log
`,
      solutionCode: `const nums = [0, 1, 0, 3, 12];
const moved = [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)];
console.log(moved);
`,
    },
    {
      id: 'js-7-p5',
      title: 'Check Anagrams in JS',
      difficulty: 'Easy',
      statement: 'Verify whether "listen" and "silent" are anagrams.',
      sampleInput: '',
      sampleOutput: 'Anagrams: true',
      stepsToSolve: [
        'const clean = (s) => s.toLowerCase().split("").sort().join("");',
      ],
      hint: 'Sort characters and compare strings!',
      starterCode: `const a = "listen", b = "silent";
// Step 1: Normalize, sort, and compare
`,
      solutionCode: `const a = "listen", b = "silent";
const norm = (s) => s.toLowerCase().split("").sort().join("");
console.log("Anagrams:", norm(a) === norm(b));
`,
    },
    {
      id: 'js-7-p6',
      title: 'Remove Duplicates With Set',
      difficulty: 'Easy',
      statement: 'Deduplicate [3, 1, 4, 1, 5, 9, 3] preserving first order.',
      sampleInput: '',
      sampleOutput: '[ 3, 1, 4, 5, 9 ]',
      stepsToSolve: [
        '[...new Set(arr)]',
      ],
      hint: 'JS Set automatically preserves insertion order!',
      starterCode: `const arr = [3, 1, 4, 1, 5, 9, 3];
// Step 1: Deduplicate with [...new Set(arr)]
`,
      solutionCode: `const arr = [3, 1, 4, 1, 5, 9, 3];
console.log([...new Set(arr)]);
`,
    },
    {
      id: 'js-7-p7',
      title: 'Fibonacci With Memoization (DP)',
      difficulty: 'Medium',
      statement: 'Write memoized fib(n, memo = {}) and print fib(10) = 55.',
      sampleInput: '',
      sampleOutput: 'fib(10) = 55',
      stepsToSolve: [
        'If n <= 1 return n; if (n in memo) return memo[n];',
        'memo[n] = fib(n - 1, memo) + fib(n - 2, memo); return memo[n];',
      ],
      hint: 'Caching intermediate results speeds recursion up exponentially!',
      starterCode: `function fib(n, memo = {}) {
  // Step 1: Memoized recursive Fibonacci
  return 0;
}
console.log("fib(10) =", fib(10));
`,
      solutionCode: `function fib(n, memo = {}) {
  if (n <= 1) return n;
  if (n in memo) return memo[n];
  memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
  return memo[n];
}
console.log("fib(10) =", fib(10));
`,
    },
    {
      id: 'js-7-p8',
      title: 'Find Missing Number in 0..N',
      difficulty: 'Medium',
      statement: 'Given [3, 0, 1] of length 3, find missing number from 0..3 using Gauss sum n*(n+1)/2.',
      sampleInput: '',
      sampleOutput: 'Missing = 2',
      stepsToSolve: [
        'expected = (n * (n + 1)) / 2;',
        'actual = arr.reduce((a, b) => a + b, 0); return expected - actual.',
      ],
      hint: 'Expected sum 0+1+2+3=6, actual=4, diff=2!',
      starterCode: `const nums = [3, 0, 1];
// Step 1: Compute expected Gauss sum minus actual sum
`,
      solutionCode: `const nums = [3, 0, 1];
const n = nums.length;
const expected = (n * (n + 1)) / 2;
const actual = nums.reduce((a, b) => a + b, 0);
console.log("Missing =", expected - actual);
`,
    },
  ],
};
