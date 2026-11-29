export const jsLessons = [
  {
    id: 'js-0-zero-start',
    number: 0,
    title: 'How JavaScript Works & Your Very First Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'JavaScript runs line by line inside browsers and Node.js servers. To print anything to your screen, just write console.log("message"); — no classes or #include setup needed!',
    analogy:
      'Think of console.log(...) like writing onto a sticky note and sticking it straight onto your screen so you can watch what your code is thinking.',
    whyWeNeedIt:
      'JavaScript powers interactive websites (React, Node.js, SANKALP itself!). Starting with 1-line console.log builds instant comfort.',
    keyPoints: [
      'Code executes from top line down to bottom line.',
      'Text goes inside quotes ("..." or \'...\' or backticks `...`).',
      'Math outside quotes (like 8 + 7) calculates before printing.',
      'Lines starting with // are human notes ignored by JavaScript.',
    ],
    syntaxTitle: 'Simplest JavaScript Program',
    syntax: `// Print plain words:
console.log("Hello JavaScript!");

// Print quick math:
console.log("10 + 5 =", 10 + 5);`,
    syntaxBreakdown: [
      { token: 'console.log(...)', desc: 'Prints words or numbers out to the terminal.' },
      { token: '// comment', desc: 'Human note ignored when running.' },
    ],
    commonErrors: [
      {
        mistake: 'console.log(Hello)   // missing quotes',
        why: 'ReferenceError! JavaScript looks for a variable named Hello instead of plain text.',
        fix: 'Put words in quotes: console.log("Hello");',
      },
      {
        mistake: 'Console.log("Hi")   // capital C',
        why: 'JavaScript is case-sensitive — console must be small letters.',
        fix: 'Always write lowercase console.log("Hi");',
      },
    ],
    exampleTitle: 'First Messages & Quick Math',
    exampleExplanation:
      'Prints greeting text and shows how quotes vs math behave in JavaScript.',
    exampleCode: `console.log("Welcome to JavaScript!");
console.log("Inside quotes stays words: 2 + 3");
console.log("Outside quotes computes:", 2 + 3);`,
    expectedOutput: `Welcome to JavaScript!
Inside quotes stays words: 2 + 3
Outside quotes computes: 5`,
    lineByLine: [
      { line: 'console.log("Welcome to JavaScript!");', meaning: 'Displays Welcome to JavaScript! on line 1.' },
      { line: 'console.log("Inside quotes stays words: 2 + 3");', meaning: 'Because 2 + 3 sits inside quotes, prints literally.' },
      { line: 'console.log("Outside quotes computes:", 2 + 3);', meaning: 'Prints text first, then calculates 2 + 3 = 5!' },
    ],
    dryRunSteps: [
      'Line 1 logs: Welcome to JavaScript!',
      'Line 2 logs: Inside quotes stays words: 2 + 3',
      'Line 3 logs: Outside quotes computes: 5',
    ],
    practicePrograms: [
      {
        id: 'js-0-p1',
        title: 'Warm-Up: Say Hello With Your Name',
        difficulty: 'Easy',
        statement: 'Replace Friend with your own name inside quotes and run.',
        sampleInput: '',
        sampleOutput: 'Hello Aarav! JavaScript works!',
        stepsToSolve: [
          'Click Solve in Editor.',
          'Change Friend to your own name inside quotes.',
          'Hit Run Code!',
        ],
        hint: 'Keep quotes "..." intact.',
        starterCode: `// Step 1: Change Friend to your own name inside quotes
console.log("Hello Friend! JavaScript works!");
`,
        solutionCode: `console.log("Hello Aarav! JavaScript works!");
`,
      },
      {
        id: 'js-0-p2',
        title: 'Print Two Lines',
        difficulty: 'Easy',
        statement: 'Add a second console.log line printing "Step 2: Build Web Apps".',
        sampleInput: '',
        sampleOutput: 'Step 1: JS Basics\nStep 2: Build Web Apps',
        stepsToSolve: [
          'Add console.log("Step 2: Build Web Apps"); right below line 1.',
        ],
        hint: 'Copy line 1 pattern and change text inside quotes.',
        starterCode: `console.log("Step 1: JS Basics");
// Step 2: Add console.log("Step 2: Build Web Apps"); below
`,
        solutionCode: `console.log("Step 1: JS Basics");
console.log("Step 2: Build Web Apps");
`,
      },
      {
        id: 'js-0-p3',
        title: 'Quick Total Multiplication',
        difficulty: 'Easy',
        statement: 'Calculate and log 6 * 9 after "Result =".',
        sampleInput: '',
        sampleOutput: 'Result = 54',
        stepsToSolve: [
          'Replace 0 with 6 * 9 inside console.log.',
        ],
        hint: 'console.log("Result =", 6 * 9);',
        starterCode: `// Step 1: Replace 0 with 6 * 9
console.log("Result =", 0);
`,
        solutionCode: `console.log("Result =", 6 * 9);
`,
      },
    ],
  },

  {
    id: 'js-1-basics',
    number: 1,
    title: 'Variables (let, const), Template Literals & Output',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'const creates a locked box whose label cannot be reassigned later, while let creates an editable box you can update anytime. Backtick strings (`Hi \${name}`) let you inject values directly inside text.',
    analogy:
      'const is writing someone\'s Date of Birth in permanent marker (stays fixed); let is writing Score in pencil (updates every round!).',
    whyWeNeedIt:
      'Using const by default prevents accidental overwrites in large apps.',
    keyPoints: [
      'Prefer const everywhere unless a variable genuinely changes (then use let). Avoid old var.',
      'ALWAYS use === (strict equality) instead of == (which thinks 10 == "10"!).',
      'Backticks (`) sit near top-left of keyboard (Esc / Tab key area) — NOT single quotes (\').',
    ],
    syntaxTitle: 'Modern JS Variables & Backticks',
    syntax: `const college = "Sankalp"; // locked
let score = 80;            // changeable
score = 92;
console.log(\`\${college}: \${score}\`);`,
    syntaxBreakdown: [
      { token: 'const vs let', desc: 'const blocks reassignment; let permits updates.' },
      { token: '`\${var}`', desc: 'Template literal inserting values/expressions cleanly.' },
      { token: '===', desc: 'Checks BOTH value AND data type match.' },
    ],
    commonErrors: [
      {
        mistake: 'Reassigning a const variable: const x = 5; x = 10;',
        why: 'TypeError: Assignment to constant variable!',
        fix: 'Declare with let if the value needs to change later.',
      },
      {
        mistake: 'Using single quotes \'Hi ${name}\' instead of backticks `Hi ${name}`',
        why: 'Single/double quotes print literal ${name} text.',
        fix: 'Wrap template literals inside backticks `...`.',
      },
    ],
    exampleTitle: 'Student Variables & Expressions',
    exampleExplanation:
      'Combines const/let variables with backtick template expressions.',
    exampleCode: `const student = "Aarav";
const course = "MCA";
let semester = 1;
semester = 2;

console.log(\`Name     : \${student}\`);
console.log(\`Program  : \${course} (Sem \${semester})\`);
console.log(\`Passing? : \${92 >= 40}\`);`,
    expectedOutput: `Name     : Aarav
Program  : MCA (Sem 2)
Passing? : true`,
    lineByLine: [
      { line: 'const student = "Aarav";', meaning: 'Fixed name variable.' },
      { line: 'let semester = 1; semester = 2;', meaning: 'Editable let variable updated from 1 to 2.' },
      { line: 'console.log(`Program  : ${course} (Sem ${semester})`);', meaning: 'Substitutes MCA and 2 cleanly.' },
      { line: 'console.log(`Passing? : ${92 >= 40}`);', meaning: 'Evaluates 92 >= 40 -> true.' },
    ],
    dryRunSteps: [
      'student="Aarav", course="MCA", semester starts 1 then updates to 2.',
      'Outputs Name, Program (Sem 2), and Passing? true.',
    ],
    practicePrograms: [
      {
        id: 'js-1-p1',
        title: 'Calculate Discounted Price',
        difficulty: 'Easy',
        statement: 'Given price = 1200 and discountPercent = 15, calculate and log the final payable price.',
        sampleInput: '',
        sampleOutput: 'Final Price: Rs. 1020',
        stepsToSolve: [
          'Compute discount = (price * discountPercent) / 100.',
          'Subtract from price into const finalPrice.',
          'Log with backticks: `Final Price: Rs. ${finalPrice}`.',
        ],
        hint: 'finalPrice = price - (price * discountPercent) / 100.',
        starterCode: `const price = 1200;
const discountPercent = 15;
// Step 1: Compute const finalPrice
// Step 2: Print using template literal
`,
        solutionCode: `const price = 1200;
const discountPercent = 15;
const finalPrice = price - (price * discountPercent) / 100;
console.log(\`Final Price: Rs. \${finalPrice}\`);
`,
      },
      {
        id: 'js-1-p2',
        title: 'Strict Equality Check',
        difficulty: 'Easy',
        statement: 'Compare a = 10 and b = "10" using both == and === to see why === is safer.',
        sampleInput: '',
        sampleOutput: 'Loose (==): true\nStrict (===): false',
        stepsToSolve: [
          'Log a == b (ignores type -> true!).',
          'Log a === b (checks value & type -> false!).',
        ],
        hint: 'Use console.log("Loose (==):", a == b); and same for ===.',
        starterCode: `const a = 10;
const b = "10";
// Step 1: Log both a == b and a === b
`,
        solutionCode: `const a = 10;
const b = "10";
console.log("Loose (==):", a == b);
console.log("Strict (===):", a === b);
`,
      },
    ],
  },

  {
    id: 'js-2-conditions-loops',
    number: 2,
    title: 'Conditionals, Loops & FizzBuzz',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'JavaScript loops (for, while, and clean "for (const x of arr)") repeat steps, while if / else if / else handles conditional branches.',
    analogy:
      'Think of FizzBuzz like clapping whenever a number divides by 3 ("Fizz"), snapping for 5 ("Buzz"), and BOTH for 15 ("FizzBuzz")!',
    whyWeNeedIt:
      'Conditionals + loops solve everyday filtering, validation, and classic coding interviews.',
    keyPoints: [
      'Always test combined case (i % 15 === 0) FIRST in FizzBuzz — otherwise i % 3 catches 15 too early!',
      'for (const item of array) gives values directly; use for..in only for object keys.',
    ],
    syntaxTitle: 'JS Conditionals & for-of Loop',
    syntax: `for (const n of [1, 2, 3]) {
  if (n % 2 === 0) console.log(n);
}`,
    syntaxBreakdown: [
      { token: 'i % 15 === 0', desc: 'True when i divides evenly by both 3 and 5.' },
      { token: 'for (const n of arr)', desc: 'Reads every element inside array cleanly.' },
    ],
    commonErrors: [
      {
        mistake: 'Checking i % 3 BEFORE i % 15 in FizzBuzz',
        why: '15 divides by 3, so checking % 3 first prints "Fizz" instead of "FizzBuzz"!',
        fix: 'Put strictest condition (i % 15 === 0) at the top.',
      },
    ],
    exampleTitle: 'Classic FizzBuzz 1 to 15',
    exampleExplanation:
      'Prints 1..15 replacing multiples of 3 with Fizz, 5 with Buzz, and 15 with FizzBuzz.',
    exampleCode: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
    expectedOutput: `1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, FizzBuzz`,
    lineByLine: [
      { line: 'for (let i = 1; i <= 15; i++)', meaning: 'Runs i from 1 up to 15.' },
      { line: 'if (i % 15 === 0) console.log("FizzBuzz");', meaning: 'Checks combined case 15 FIRST!' },
      { line: 'else if (i % 3 === 0) ... else if (i % 5 === 0) ...', meaning: 'Handles 3 and 5 multiples next.' },
    ],
    dryRunSteps: [
      'i=1,2 -> prints numbers.',
      'i=3 -> prints Fizz; i=5 -> Buzz.',
      'i=15 -> hits i % 15 === 0 first -> prints FizzBuzz.',
    ],
    practicePrograms: [
      {
        id: 'js-2-p1',
        title: 'Sum Only Positive Numbers',
        difficulty: 'Easy',
        statement: 'Loop through [-5, 12, -3, 8, 20, -1] and sum only positive values.',
        sampleInput: '',
        sampleOutput: 'Positive Sum = 40',
        stepsToSolve: [
          'Initialize let sum = 0;.',
          'Loop for (const n of nums): if (n > 0) sum += n;',
          'Log Positive Sum = sum.',
        ],
        hint: 'for (const n of nums) if (n > 0) sum += n;',
        starterCode: `const nums = [-5, 12, -3, 8, 20, -1];
let sum = 0;
// Step 1: Add n when n > 0
// Step 2: Log "Positive Sum =", sum
`,
        solutionCode: `const nums = [-5, 12, -3, 8, 20, -1];
let sum = 0;
for (const n of nums) {
  if (n > 0) sum += n;
}
console.log("Positive Sum =", sum);
`,
      },
      {
        id: 'js-2-p2',
        title: 'Palindrome Word Checker',
        difficulty: 'Easy',
        statement: 'Check whether "Racecar" is a palindrome ignoring case.',
        sampleInput: '',
        sampleOutput: 'Racecar is a Palindrome',
        stepsToSolve: [
          'Lowercase into const clean = word.toLowerCase().',
          'Reverse using clean.split("").reverse().join("").',
          'Compare clean === rev.',
        ],
        hint: '.split("") turns word into character array so .reverse().join("") reverses it!',
        starterCode: `const word = "Racecar";
// Step 1: Lowercase + reverse string and compare
`,
        solutionCode: `const word = "Racecar";
const clean = word.toLowerCase();
const rev = clean.split("").reverse().join("");
console.log(\`\${word} is \${clean === rev ? "a Palindrome" : "Not a Palindrome"}\`);
`,
      },
    ],
  },

  {
    id: 'js-3-functions',
    number: 3,
    title: 'Functions, Arrow Syntax & Callbacks',
    level: 'Beginner',
    duration: '13 min',
    definition:
      'Arrow functions (const add = (a, b) => a + b) provide concise syntax for functions. A Callback is simply passing one function as an ingredient inside another function!',
    analogy:
      'Think of a callback like leaving your phone number at a busy cafe: "Cook the meal, then call THIS callback function when it is done!"',
    whyWeNeedIt:
      'React click handlers, array .map/.filter, timers, and API calls rely completely on arrow functions and callbacks.',
    keyPoints: [
      'Single-expression arrow `(a, b) => a + b` returns automatically (no `return` needed!).',
      'If you add `{ ... }` braces to an arrow function, you MUST write `return` explicitly.',
    ],
    syntaxTitle: 'Arrow Functions & Callbacks',
    syntax: `const double = (x) => x * 2;
const greet = (name = "Guest") => \`Hi \${name}\`;`,
    syntaxBreakdown: [
      { token: '(score, bonus = 5) => ...', desc: 'Default parameter + implicit return.' },
      { token: 'formatter(name, updated)', desc: 'Calls the callback function passed as 3rd parameter.' },
    ],
    commonErrors: [
      {
        mistake: 'const f = (x) => { x * 2 }  // curly braces WITHOUT return!',
        why: 'With { }, JS expects explicit return — otherwise f(5) gives undefined!',
        fix: 'Either drop braces `(x) => x * 2` OR add `return x * 2`.',
      },
    ],
    exampleTitle: 'Arrow Bonus & Formatter Callback',
    exampleExplanation:
      'Applies default +5 bonus (capped at 100), then hands result to custom formatter callback.',
    exampleCode: `const applyBonus = (score, bonus = 5) => Math.min(100, score + bonus);

const processResult = (name, score, formatter) => {
  const updated = applyBonus(score);
  console.log(formatter(name, updated));
};

processResult("Riya", 87, (n, s) => \`\${n} -> Final Score: \${s}/100\`);`,
    expectedOutput: 'Riya -> Final Score: 92/100',
    lineByLine: [
      { line: 'const applyBonus = (score, bonus = 5) => ...', meaning: 'Adds 5 (default) and caps at 100.' },
      { line: 'formatter(name, updated)', meaning: 'Invokes the inline formatting arrow passed in call below.' },
    ],
    dryRunSteps: [
      'applyBonus(87) -> min(100, 92) = 92.',
      'formatter("Riya", 92) produces "Riya -> Final Score: 92/100".',
    ],
    practicePrograms: [
      {
        id: 'js-3-p1',
        title: 'Arrow Function for Factorial',
        difficulty: 'Easy',
        statement: 'Write an arrow function factorial = (n) => ... using recursion and print factorial(5).',
        sampleInput: '',
        sampleOutput: '120',
        stepsToSolve: [
          'Use ternary inside arrow: const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));',
        ],
        hint: 'Ternary condition ? valueIfTrue : valueIfFalse.',
        starterCode: `// Step 1: const factorial = (n) => ...

console.log(factorial(5));
`,
        solutionCode: `const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
console.log(factorial(5));
`,
      },
      {
        id: 'js-3-p2',
        title: 'Temperature Converter Arrow Helper',
        difficulty: 'Easy',
        statement: 'Write cToF = (c) => ... and test with 0, 37, and 100 Celsius.',
        sampleInput: '',
        sampleOutput: '32\n98.6\n212',
        stepsToSolve: [
          'Formula: (c * 9) / 5 + 32.',
          'Round nicely with Number(((c * 9) / 5 + 32).toFixed(1)).',
        ],
        hint: 'Number(val.toFixed(1)) converts formatted string back to clean number.',
        starterCode: `// Step 1: const cToF = (c) => ...

console.log(cToF(0));
console.log(cToF(37));
console.log(cToF(100));
`,
        solutionCode: `const cToF = (c) => Number(((c * 9) / 5 + 32).toFixed(1));
console.log(cToF(0));
console.log(cToF(37));
console.log(cToF(100));
`,
      },
    ],
  },

  {
    id: 'js-4-array-methods',
    number: 4,
    title: 'Arrays: map, filter & reduce',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'filter() keeps matching elements, map() transforms each element 1-to-1 into a new array, and reduce() folds the entire array down into a single value (sum, total bill, max).',
    analogy:
      'Assembly line: raw apples enter -> .filter(goodApples) throws bruised ones away -> .map(sliceApple) cuts every good apple -> .reduce(bakePie) combines everything into ONE pie!',
    whyWeNeedIt:
      'Powers almost all data rendering in React and Node backends cleanly without manual index loops.',
    keyPoints: [
      'arr.sort() sorts ALPHABETICALLY by default ([10, 2] -> "10" before "2"!). Always pass (a, b) => a - b for numbers!',
      'filter and map NEVER edit original array — they safely return fresh arrays.',
    ],
    syntaxTitle: 'Chaining filter -> map -> reduce',
    syntax: `const ans = arr
  .filter((x) => x > 0)
  .map((x) => x * 2)
  .reduce((acc, x) => acc + x, 0);`,
    syntaxBreakdown: [
      { token: '.filter(fn)', desc: 'Keeps items where fn returns true.' },
      { token: '.map(fn)', desc: 'Transforms each kept item into new value.' },
      { token: '.reduce((sum, x) => sum + x, 0)', desc: 'Accumulates everything starting from 0.' },
    ],
    commonErrors: [
      {
        mistake: '[100, 20, 5].sort()   // gives [100, 20, 5]!',
        why: 'Without compare function, JS sorts numbers as dictionary words ("1" < "2" < "5")!',
        fix: 'Always sort numbers using .sort((a, b) => a - b).',
      },
    ],
    exampleTitle: 'Filter Passing Scores, Add Bonus & Sum',
    exampleExplanation:
      'Keeps scores >= 40, adds +5 bonus to each, then totals everything.',
    exampleCode: `const scores = [35, 72, 88, 29, 91];

const passingBoosted = scores
  .filter((s) => s >= 40)
  .map((s) => s + 5);

const total = passingBoosted.reduce((sum, s) => sum + s, 0);

console.log("Passed + Bonus:", passingBoosted);
console.log("Total Score   :", total);`,
    expectedOutput: `Passed + Bonus: [ 77, 93, 96 ]
Total Score   : 266`,
    lineByLine: [
      { line: '.filter((s) => s >= 40)', meaning: 'Keeps [72, 88, 91].' },
      { line: '.map((s) => s + 5)', meaning: 'Turns them into [77, 93, 96].' },
      { line: '.reduce((sum, s) => sum + s, 0)', meaning: '0 + 77 + 93 + 96 = 266.' },
    ],
    dryRunSteps: [
      'After filter: [72, 88, 91].',
      'After map: [77, 93, 96].',
      'After reduce: 266.',
    ],
    practicePrograms: [
      {
        id: 'js-4-p1',
        title: 'Numeric Array Sort (Fix Alphabetical Sort!)',
        difficulty: 'Easy',
        statement: 'Properly sort [100, 20, 5, 45, 2] in ascending numeric order and print.',
        sampleInput: '',
        sampleOutput: '[ 2, 5, 20, 45, 100 ]',
        stepsToSolve: [
          'Call nums.sort((a, b) => a - b);',
          'Log nums.',
        ],
        hint: 'Pass comparator (a, b) => a - b to .sort().',
        starterCode: `const nums = [100, 20, 5, 45, 2];
// Step 1: nums.sort((a, b) => a - b) and console.log(nums)
`,
        solutionCode: `const nums = [100, 20, 5, 45, 2];
nums.sort((a, b) => a - b);
console.log(nums);
`,
      },
      {
        id: 'js-4-p2',
        title: 'Total Shopping Cart Price Using reduce()',
        difficulty: 'Medium',
        statement: 'Given cart [{name:"Book", price:300, qty:2}, {name:"Pen", price:20, qty:5}], compute total bill via reduce().',
        sampleInput: '',
        sampleOutput: 'Total Bill: Rs. 700',
        stepsToSolve: [
          'Start reduce at 0: cart.reduce((sum, item) => sum + item.price * item.qty, 0).',
          'Print `Total Bill: Rs. ${total}`.',
        ],
        hint: 'Remember initial accumulator 0 as second argument of reduce()!',
        starterCode: `const cart = [
  { name: "Book", price: 300, qty: 2 },
  { name: "Pen", price: 20, qty: 5 },
];
// Step 1: Compute total using cart.reduce(..., 0)
`,
        solutionCode: `const cart = [
  { name: "Book", price: 300, qty: 2 },
  { name: "Pen", price: 20, qty: 5 },
];
const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
console.log(\`Total Bill: Rs. \${total}\`);
`,
      },
    ],
  },

  {
    id: 'js-5-objects-spread',
    number: 5,
    title: 'Objects, Destructuring & Spread (...)',
    level: 'Intermediate',
    duration: '13 min',
    definition:
      'Spread (...) unpacks properties or array items cleanly to clone/update without mutating original state. Destructuring ({ name, score } = obj) extracts fields in 1 readable line.',
    analogy:
      '{ ...baseProfile, score: 91 } takes a clean photocopy of baseProfile and edits ONLY score on the copy — keeping the original paper untouched!',
    whyWeNeedIt:
      'Essential everyday pattern in React state management and API data handling.',
    keyPoints: [
      'Optional chaining `user.address?.city` avoids crashes when nested objects are missing.',
      'Nullish coalescing `val ?? "Fallback"` picks fallback only for null or undefined (safe for 0!).',
    ],
    syntaxTitle: 'Spread, Destructuring & Optional Chaining',
    syntax: `const copy = { ...obj, updated: true };
const { name, score } = copy;
const city = copy.address?.city ?? "Unknown";`,
    syntaxBreakdown: [
      { token: '...baseProfile', desc: 'Copies all existing keys into new object.' },
      { token: '{ name, score } =', desc: 'Unpacks fields directly into local variables.' },
      { token: '?.city ?? "Agra"', desc: 'Safe nested read with fallback default.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting spread: const copy = obj; copy.score = 99;',
        why: 'Without { ...obj }, both variables point to the SAME object — changing copy mutates original!',
        fix: 'Clone with `{ ...obj, score: 99 }`.',
      },
    ],
    exampleTitle: 'Clone Profile Safely & Unpack Keys',
    exampleExplanation:
      'Updates score immutably via spread, unpacks fields, and reads missing nested property safely.',
    exampleCode: `const baseProfile = { name: "Isha", course: "MBA", score: 85 };
const promoted = { ...baseProfile, score: 91, honors: true };

const { name, score, honors } = promoted;
console.log(\`\${name}: \${score} | Honors: \${honors}\`);
console.log("Safe nested:", promoted.address?.city ?? "Agra");`,
    expectedOutput: `Isha: 91 | Honors: true
Safe nested: Agra`,
    lineByLine: [
      { line: 'const promoted = { ...baseProfile, score: 91, honors: true };', meaning: 'Copies baseProfile, overrides score to 91, adds honors.' },
      { line: 'const { name, score, honors } = promoted;', meaning: 'Extracts three variables cleanly.' },
      { line: 'promoted.address?.city ?? "Agra"', meaning: 'address doesn\'t exist -> ?. safely stops as undefined -> ?? supplies "Agra".' },
    ],
    dryRunSteps: [
      'promoted becomes { name:"Isha", course:"MBA", score:91, honors:true }.',
      'Prints Isha: 91 | Honors: true.',
      'Prints Safe nested: Agra without crashing.',
    ],
    practicePrograms: [
      {
        id: 'js-5-p1',
        title: 'Merge Two Unique Arrays via Set & Spread',
        difficulty: 'Easy',
        statement: 'Combine [1, 2, 3] and [3, 4, 5] into one array containing unique numbers only.',
        sampleInput: '',
        sampleOutput: '[ 1, 2, 3, 4, 5 ]',
        stepsToSolve: [
          'Combine both with spread: [...a, ...b].',
          'Wrap inside new Set([...a, ...b]) to remove duplicates, then spread back `[...new Set(...)]`.',
        ],
        hint: 'const unique = [...new Set([...a, ...b])];',
        starterCode: `const a = [1, 2, 3];
const b = [3, 4, 5];
// Step 1: Merge uniquely using Set & spread and console.log
`,
        solutionCode: `const a = [1, 2, 3];
const b = [3, 4, 5];
const unique = [...new Set([...a, ...b])];
console.log(unique);
`,
      },
      {
        id: 'js-5-p2',
        title: 'Top Scoring Student from Objects',
        difficulty: 'Medium',
        statement: 'Find student name with highest marks from [{name:"A",m:75},{name:"B",m:94},{name:"C",m:82}].',
        sampleInput: '',
        sampleOutput: 'Topper: B (94)',
        stepsToSolve: [
          'Use list.reduce((best, cur) => (cur.m > best.m ? cur : best)).',
          'Print `Topper: ${topper.name} (${topper.m})`.',
        ],
        hint: 'Compare cur.m > best.m inside reduce.',
        starterCode: `const list = [
  { name: "A", m: 75 },
  { name: "B", m: 94 },
  { name: "C", m: 82 },
];
// Step 1: Find topper with reduce and print Topper: name (marks)
`,
        solutionCode: `const list = [
  { name: "A", m: 75 },
  { name: "B", m: 94 },
  { name: "C", m: 82 },
];
const topper = list.reduce((best, cur) => (cur.m > best.m ? cur : best));
console.log(\`Topper: \${topper.name} (\${topper.m})\`);
`,
      },
    ],
  },

  {
    id: 'js-6-async-promises',
    number: 6,
    title: 'Promises, async & await',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'A Promise represents a future value (like waiting for an API response). Marking a function `async` lets you use `await` to pause smoothly until the Promise resolves, using try/catch for errors.',
    analogy:
      'Ordering pizza gives you a receipt (Promise) — instead of standing frozen at the door blocking traffic, await waits cleanly inside your async kitchen and serves the pizza (or catches "Out of Stock" error).',
    whyWeNeedIt:
      'Fetching backend APIs, reading files, or calling AI models are all asynchronous in JavaScript.',
    keyPoints: [
      'await ONLY works inside functions labeled async!',
      'Promise.all([...]) runs multiple independent fetches together in parallel (much faster!).',
    ],
    syntaxTitle: 'Async / Await With Try-Catch',
    syntax: `async function load() {
  try {
    const res = await myPromise();
  } catch (err) {
    console.log(err.message);
  }
}`,
    syntaxBreakdown: [
      { token: 'async function', desc: 'Enables await keyword inside this function.' },
      { token: 'await Promise.all([...])', desc: 'Waits for all parallel Promises together.' },
      { token: 'try / catch', desc: 'Handles rejected Promises cleanly.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting `await`: const data = fetchData();',
        why: 'Without await, data holds a pending `Promise { <pending> }` object instead of the resolved string!',
        fix: 'Always put await before Promise-returning calls inside async functions.',
      },
    ],
    exampleTitle: 'Parallel Async Fetching With Promise.all',
    exampleExplanation:
      'Runs two async timers simultaneously via Promise.all and handles failures safely.',
    exampleCode: `const delayFetch = (data, fail = false) =>
  new Promise((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error("Network Timeout")) : resolve(data)), 50);
  });

async function main() {
  try {
    const [course, subjects] = await Promise.all([
      delayFetch("MCA"),
      delayFetch(6),
    ]);
    console.log(\`Loaded \${course} with \${subjects} subjects!\`);
  } catch (err) {
    console.log("Error:", err.message);
  }
}

main();`,
    expectedOutput: 'Loaded MCA with 6 subjects!',
    lineByLine: [
      { line: 'new Promise((resolve, reject) => ...)', meaning: 'Resolves data or rejects Error after 50ms.' },
      { line: 'await Promise.all([delayFetch("MCA"), delayFetch(6)])', meaning: 'Runs both concurrently and unpacks results.' },
      { line: 'catch (err)', meaning: 'Catches any rejected promise error.' },
    ],
    dryRunSteps: [
      'main() starts both 50ms fetches together.',
      '50ms later, course="MCA", subjects=6.',
      'Logs: Loaded MCA with 6 subjects!',
    ],
    practicePrograms: [
      {
        id: 'js-6-p1',
        title: 'Create Async Multiply Promise Helper',
        difficulty: 'Easy',
        statement: 'Await asyncDouble(21) inside async main() and log the doubled result.',
        sampleInput: '',
        sampleOutput: 'Result: 42',
        stepsToSolve: [
          'Write const val = await asyncDouble(21);',
          'Log Result: val.',
        ],
        hint: 'Remember the await keyword before asyncDouble(21)!',
        starterCode: `const asyncDouble = (n) => new Promise((resolve) => resolve(n * 2));

async function main() {
  // Step 1: const val = await asyncDouble(21);
  // Step 2: console.log("Result:", val);
}

main();
`,
        solutionCode: `const asyncDouble = (n) => new Promise((resolve) => resolve(n * 2));

async function main() {
  const val = await asyncDouble(21);
  console.log("Result:", val);
}

main();
`,
      },
      {
        id: 'js-6-p2',
        title: 'Catch Rejected Promise Safely',
        difficulty: 'Easy',
        statement: 'Await Promise.reject(new Error("Invalid Key")) inside try/catch and log err.message.',
        sampleInput: '',
        sampleOutput: 'Handled: Invalid Key',
        stepsToSolve: [
          'Wrap await Promise.reject(new Error("Invalid Key")) in try { ... }.',
          'Catch err and print Handled: + err.message.',
        ],
        hint: 'try { await Promise.reject(...); } catch (err) { console.log("Handled:", err.message); }',
        starterCode: `async function verify() {
  // Step 1: try await Promise.reject(new Error("Invalid Key")) and catch err
}

verify();
`,
        solutionCode: `async function verify() {
  try {
    await Promise.reject(new Error("Invalid Key"));
  } catch (err) {
    console.log("Handled:", err.message);
  }
}

verify();
`,
      },
    ],
  },

  {
    id: 'js-7-exam-algorithms',
    number: 7,
    title: 'JS Interview & Practical Problems',
    level: 'Exam Prep',
    duration: '16 min',
    definition:
      'JS interview tasks heavily use Stack (push/pop on an array) for Balanced Brackets and Map (has/get/set) for Two-Sum.',
    analogy:
      'A Stack works like a pile of dinner plates: every opening bracket `(` pushes a plate on top, and every closing bracket `)` pops the top plate to verify they match!',
    whyWeNeedIt:
      'Balanced brackets & Two-Sum test core DSA thinking cleanly in JavaScript.',
    keyPoints: [
      'Stack LIFO (Last In First Out): arr.push(x) adds top, arr.pop() removes top.',
      'Use `new Map()` whenever keys are numbers (unlike plain `{}` objects whose keys turn into strings!).',
    ],
    syntaxTitle: 'Stack & Map Patterns',
    syntax: `const stack = [];
stack.push("(");
stack.pop(); // "("

const seen = new Map();
seen.set(val, idx);
seen.get(val);`,
    syntaxBreakdown: [
      { token: 'stack.push(ch) / stack.pop()', desc: 'Push opening symbols, pop & match closing ones.' },
      { token: 'new Map()', desc: 'O(1) key-value store keeping exact key types.' },
    ],
    commonErrors: [
      {
        mistake: 'Returning true even if unclosed brackets remain in stack like "(("',
        why: 'The loop finishes without failing, yet unclosed brackets stayed on stack!',
        fix: 'Finish with return stack.length === 0;',
      },
    ],
    exampleTitle: 'Valid Balanced Brackets Using Stack',
    exampleExplanation:
      'Verifies every opening (, [, { closes in exact reverse order.',
    exampleCode: `function isBalanced(str) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];

  for (const ch of str) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

console.log("({[]}) ->", isBalanced("({[]})"));
console.log("([)]   ->", isBalanced("([)]"));`,
    expectedOutput: `({[]}) -> true
([)]   -> false`,
    lineByLine: [
      { line: 'if ("([{".includes(ch)) stack.push(ch);', meaning: 'Saves opening bracket onto top of stack.' },
      { line: 'if (stack.pop() !== pairs[ch]) return false;', meaning: 'Checks popped opening bracket matches expected partner.' },
      { line: 'return stack.length === 0;', meaning: 'True only if all brackets closed cleanly.' },
    ],
    dryRunSteps: [
      '"({[]})" pushes ( { [ then pops [ } ) -> empty -> true.',
      '"([)]" pushes ( [ then sees ) -> pops [ !== ( -> false immediately!',
    ],
    practicePrograms: [
      {
        id: 'js-7-p1',
        title: 'Two Sum Using JS Map',
        difficulty: 'Medium',
        statement: 'Return [index1, index2] where nums = [2, 7, 11, 15] adds up to target = 9.',
        sampleInput: '',
        sampleOutput: '[ 0, 1 ]',
        stepsToSolve: [
          'Create const seen = new Map();.',
          'Loop i = 0..nums.length-1: compute need = target - nums[i].',
          'If seen.has(need) return [seen.get(need), i]; else seen.set(nums[i], i).',
        ],
        hint: 'seen.has(need) checks if complement already appeared earlier!',
        starterCode: `function twoSum(nums, target) {
  // Step 1: Use new Map() to store number -> index and check target - nums[i]
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));
`,
        solutionCode: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));
`,
      },
      {
        id: 'js-7-p2',
        title: 'Count Character Frequencies',
        difficulty: 'Easy',
        statement: 'Count occurrences of every letter in "banana" and print as plain object.',
        sampleInput: '',
        sampleOutput: '{ b: 1, a: 3, n: 2 }',
        stepsToSolve: [
          'Create empty object const counts = {};.',
          'For each ch of str: counts[ch] = (counts[ch] || 0) + 1;.',
        ],
        hint: '(counts[ch] || 0) starts missing letters safely at 0.',
        starterCode: `const str = "banana";
const counts = {};
// Step 1: Loop ch of str and update counts[ch]
// Step 2: console.log(counts);
`,
        solutionCode: `const str = "banana";
const counts = {};
for (const ch of str) {
  counts[ch] = (counts[ch] || 0) + 1;
}
console.log(counts);
`,
      },
    ],
  },
];
