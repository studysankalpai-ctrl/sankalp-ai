export const pythonLessons = [
  {
    id: 'py-0-zero-start',
    number: 0,
    title: 'How Coding Works & Your Very First Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'Python is the friendliest programming language for beginners because its commands read almost like normal English. You do NOT need semicolons (;) or extra setup lines — just write print(...) and press Run!',
    analogy:
      'Think of Python like texting a super obedient assistant. Write print("Good Morning") -> assistant immediately types Good Morning onto the screen. No extra ceremonies needed!',
    whyWeNeedIt:
      'Python powers AI, ChatGPT, YouTube, Instagram, and automation scripts. Starting with 1-line print commands teaches you how computers read text, numbers, and step-by-step instructions.',
    keyPoints: [
      'Python runs your file strictly from Line 1 down to the last line.',
      'Any words inside double quotes "..." or single quotes \'...\' are shown as plain text.',
      'Never add random spaces at the start of a normal line — Python uses spaces (indentation) to group code!',
      'Comments start with # — computer completely ignores them; they are human notes.',
    ],
    syntaxTitle: 'Simplest Possible Python Program',
    syntax: `# Anything starting with # is a note ignored by Python
print("Hello World!")
print(10 + 5)`,
    syntaxBreakdown: [
      { token: '# note', desc: 'Comment for humans — Python skips lines starting with #.' },
      { token: 'print("...")', desc: 'Displays plain text wrapped inside quotes onto the terminal.' },
      { token: 'print(10 + 5)', desc: 'Without quotes, Python calculates math first and prints 15!' },
    ],
    commonErrors: [
      {
        mistake: 'print(Hello)   // forgot quotes around text',
        why: 'Without quotes, Python looks for a secret variable named Hello instead of printing the word.',
        fix: 'Wrap English words inside quotes: print("Hello")',
      },
      {
        mistake: '  print("Hi")  // accidental space at start of line 1',
        why: 'Unexpected IndentationError! Top-level lines must touch the left edge.',
        fix: 'Delete leading spaces so print starts right at column 1.',
      },
      {
        mistake: 'Print("Hi")   // capital P',
        why: 'Python only understands lowercase print().',
        fix: 'Always write small p: print("Hi")',
      },
    ],
    exampleTitle: 'Text vs Math in Python',
    exampleExplanation:
      'Shows the golden rule of coding: things inside quotes print literally, while numbers outside quotes calculate automatically.',
    exampleCode: `print("Welcome to Python!")
print("2 + 3 in quotes stays text: 2 + 3")
print("2 + 3 without quotes gives math:", 2 + 3)`,
    expectedOutput: `Welcome to Python!
2 + 3 in quotes stays text: 2 + 3
2 + 3 without quotes gives math: 5`,
    lineByLine: [
      { line: 'print("Welcome to Python!")', meaning: 'Displays Welcome to Python! on screen.' },
      { line: 'print("2 + 3 in quotes stays text: 2 + 3")', meaning: 'Because everything is inside "...", Python prints it as plain words.' },
      { line: 'print("2 + 3 without quotes gives math:", 2 + 3)', meaning: 'Prints label first, then adds 2 + 3 = 5 separated by a space!' },
    ],
    dryRunSteps: [
      'Line 1 runs -> prints: Welcome to Python!',
      'Line 2 runs -> prints: 2 + 3 in quotes stays text: 2 + 3',
      'Line 3 runs -> evaluates 2 + 3 -> 5 -> prints: 2 + 3 without quotes gives math: 5',
    ],
    practicePrograms: [
      {
        id: 'py-0-p1',
        title: 'Warm-Up: Say Hello With Your Name',
        difficulty: 'Easy',
        statement: 'Change Friend inside quotes to your own name and press Run Code.',
        sampleInput: '',
        sampleOutput: 'Hello, Ananya! Python is super easy.',
        stepsToSolve: [
          'Click Solve in Editor to load the starter line.',
          'Replace Friend with your own name inside quotes.',
          'Hit Run Code and watch the terminal!',
        ],
        hint: 'Keep both double quotes "..." and parentheses (...). Only edit Friend.',
        starterCode: `# Step 1: Change Friend to your own name inside the quotes
print("Hello, Friend! Python is super easy.")
`,
        solutionCode: `print("Hello, Ananya! Python is super easy.")
`,
      },
      {
        id: 'py-0-p2',
        title: 'Print a 2-Line Intro Card',
        difficulty: 'Easy',
        statement: 'Use two print() lines to display your Goal on Line 1 and Dream App on Line 2.',
        sampleInput: '',
        sampleOutput: 'Goal: Become a Developer\nApp: SANKALP AI Helper',
        stepsToSolve: [
          'Line 1 is already written for you.',
          'Click on Line 3 and type: print("App: SANKALP AI Helper")',
          'Make sure there is NO extra space before print!',
        ],
        hint: 'Copy the pattern of line 1 right below it on line 3.',
        starterCode: `print("Goal: Become a Developer")
# Step 2: Add one more print() line below with NO space before print
`,
        solutionCode: `print("Goal: Become a Developer")
print("App: SANKALP AI Helper")
`,
      },
      {
        id: 'py-0-p3',
        title: 'Pocket Calculator Line',
        difficulty: 'Easy',
        statement: 'Print the total cost of 4 notebooks at Rs. 35 each using multiplication (*) inside print().',
        sampleInput: '',
        sampleOutput: 'Total Cost = 140',
        stepsToSolve: [
          'Inside print("Total Cost =", ...), replace 0 with 4 * 35.',
          'Press Run Code — Python multiplies 4 * 35 = 140 automatically!',
        ],
        hint: 'Write: print("Total Cost =", 4 * 35)',
        starterCode: `# Step 1: Replace 0 with 4 * 35
print("Total Cost =", 0)
`,
        solutionCode: `print("Total Cost =", 4 * 35)
`,
      },
    ],
  },

  {
    id: 'py-1-basics',
    number: 1,
    title: 'Syntax, Indentation, print & input',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'Variables store information by name (like name = "Aarav"). input() asks the user to type something, and f-strings f"Hi {name}" let you mix text and variables effortlessly.',
    analogy:
      'Think of a variable like a sticky note stuck onto a jar: write name = "Riya" and Python stores "Riya" inside the "name" jar. Whenever you write {name}, Python peeks inside that jar!',
    whyWeNeedIt:
      'Input lets users type their name, marks, or budget instead of hardcoding fixed values in your code.',
    keyPoints: [
      'input() ALWAYS returns text (String) — even if the user types digits like 21!',
      'Wrap input() inside int(input()) for whole numbers or float(input()) for decimals.',
      'f-strings f"Hello {name}" automatically paste variable values inside curly braces { }.',
    ],
    syntaxTitle: 'Python Variables, Input & f-strings',
    syntax: `name = input("Enter your name: ")
age = int(input("Enter age: "))
print(f"Hi {name}, next year you will be {age + 1}!")`,
    syntaxBreakdown: [
      { token: 'name = input("...")', desc: 'Shows prompt and saves typed answer as text inside variable name.' },
      { token: 'int(input("..."))', desc: 'Converts typed digits like "20" into real math number 20.' },
      { token: 'f"... {var} ..."', desc: 'Formatted string: replaces {var} with variable value.' },
    ],
    commonErrors: [
      {
        mistake: 'age = input("Age: "); print(age + 1)',
        why: 'TypeError! input() gives text "20", and you cannot add 1 to text without int().',
        fix: 'Convert to integer first: age = int(input("Age: "))',
      },
      {
        mistake: 'print("Hi {name}")  // forgot letter f before quotes',
        why: 'Without leading f, Python prints literal {name} instead of its value.',
        fix: 'Put f right before opening quote: print(f"Hi {name}")',
      },
    ],
    exampleTitle: 'Student Info Card With f-strings',
    exampleExplanation:
      'Stores course, college, and score in variables and formats them neatly.',
    exampleCode: `course = "MCA"
college = "St. John's College"
marks = 91.5

print(f"Course  : {course}")
print(f"College : {college}")
print(f"Score   : {marks}%")`,
    expectedOutput: `Course  : MCA
College : St. John's College
Score   : 91.5%`,
    lineByLine: [
      { line: 'course = "MCA"', meaning: 'Creates text variable course containing "MCA".' },
      { line: 'college = "St. John\'s College"', meaning: 'Creates text variable college containing "St. John\'s College".' },
      { line: 'marks = 91.5', meaning: 'Creates decimal number variable marks holding 91.5.' },
      { line: 'print(f"Course  : {course}")', meaning: 'Substitutes {course} with MCA and prints.' },
      { line: 'print(f"College : {college}")', meaning: 'Substitutes {college} and prints.' },
      { line: 'print(f"Score   : {marks}%")', meaning: 'Substitutes {marks} with 91.5 and appends %.' },
    ],
    dryRunSteps: [
      'Memory stores: course="MCA", college="St. John\'s College", marks=91.5.',
      'Line 5 prints: Course  : MCA',
      'Line 6 prints: College : St. John\'s College',
      'Line 7 prints: Score   : 91.5%',
    ],
    practicePrograms: [
      {
        id: 'py-1-p1',
        title: 'Add Two Input Numbers',
        difficulty: 'Easy',
        statement: 'Read two integers from the user using int(input()) and print their sum and difference.',
        sampleInput: '25\n10',
        sampleOutput: 'Sum = 35\nDifference = 15',
        stepsToSolve: [
          'Numbers a and b are already converted using int(input()).',
          'Print f"Sum = {a + b}".',
          'Print f"Difference = {a - b}".',
        ],
        hint: 'Write print(f"Sum = {a + b}") and print(f"Difference = {a - b}").',
        starterCode: `a = int(input("Enter first number: "))
b = int(input("Enter second number: "))
# Step 1: Print Sum = ... using f-string
# Step 2: Print Difference = ... using f-string
`,
        solutionCode: `a = int(input("Enter first number: "))
b = int(input("Enter second number: "))
print(f"Sum = {a + b}")
print(f"Difference = {a - b}")
`,
      },
      {
        id: 'py-1-p2',
        title: 'Pythonic 1-Line Swap',
        difficulty: 'Easy',
        statement: 'Read a and b, swap them in a single Python line without any temp variable, and print.',
        sampleInput: '10\n20',
        sampleOutput: 'After Swap: a = 20, b = 10',
        stepsToSolve: [
          'Python lets you swap two boxes simultaneously: a, b = b, a',
          'After swapping, print f"After Swap: a = {a}, b = {b}".',
        ],
        hint: 'Write a, b = b, a on one line, then print!',
        starterCode: `a = int(input("Enter a: "))
b = int(input("Enter b: "))
# Step 1: Write 1-line swap a, b = b, a
# Step 2: Print After Swap: a = ..., b = ...
`,
        solutionCode: `a = int(input("Enter a: "))
b = int(input("Enter b: "))
a, b = b, a
print(f"After Swap: a = {a}, b = {b}")
`,
      },
    ],
  },

  {
    id: 'py-2-types-ops',
    number: 2,
    title: 'Data Types, Operators & Slicing',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Python automatically figures out whether a variable is an integer (int), decimal (float), text (str), or True/False (bool). Slicing [start:stop] lets you cut substrings cleanly like slicing bread.',
    analogy:
      'String slicing is like cutting a loaf of bread labeled from position 0: word[0:4] slices from index 0 up to BEFORE index 4! And word[::-1] reads the loaf backwards.',
    whyWeNeedIt:
      'Cutting text (extracting username from email), exponent math (**), and clean whole division (//) show up everywhere in real Python tasks.',
    keyPoints: [
      '/ always returns float (7 / 2 == 3.5); // returns floor integer division (7 // 2 == 3).',
      '** is exponent/power (2 ** 5 == 32).',
      'word[::-1] is Python’s famous 1-step shortcut to reverse any text!',
    ],
    syntaxTitle: 'Types, Math Operators & String Slicing',
    syntax: `x = 10        # int
y = 3.5       # float
flag = True   # bool (capital T / False)
s = "Python"
print(s[0:3], s[::-1])   # "Pyt" "nohtyP"`,
    syntaxBreakdown: [
      { token: 'x // y vs x / y', desc: '// drops decimals (floor divide); / keeps decimals.' },
      { token: 'a ** b', desc: 'Calculates a raised to power b (e.g., 2 ** 3 = 8).' },
      { token: 's[start:end]', desc: 'Grabs letters from index start up to end - 1.' },
      { token: 's[::-1]', desc: 'Steps backwards by -1 to reverse the entire string.' },
    ],
    commonErrors: [
      {
        mistake: 'flag = true   // lowercase t',
        why: 'NameError! Python booleans ALWAYS start with capital letters: True and False.',
        fix: 'Write True or False with capital first letter.',
      },
      {
        mistake: 'Expecting s[0:4] to include index 4',
        why: 'End index in Python slicing is ALWAYS excluded (gives positions 0, 1, 2, 3).',
        fix: 'Stop index = last position + 1.',
      },
    ],
    exampleTitle: 'String Slicing & Power Operators',
    exampleExplanation:
      'Demonstrates slicing first 4 characters, reversing text, power operator **, and integer division //.',
    exampleCode: `word = "SANKALP"
print("Original :", word)
print("First 4  :", word[:4])
print("Reversed :", word[::-1])
print("2^6      :", 2 ** 6)
print("17 // 5  :", 17 // 5)`,
    expectedOutput: `Original : SANKALP
First 4  : SANK
Reversed : PLAKNAS
2^6      : 64
17 // 5  : 3`,
    lineByLine: [
      { line: 'word = "SANKALP"', meaning: 'Saves 7-letter word indexed 0(S)..6(P).' },
      { line: 'print("First 4  :", word[:4])', meaning: 'Missing start means 0 -> grabs indices 0,1,2,3 -> SANK.' },
      { line: 'print("Reversed :", word[::-1])', meaning: 'Reads SANKALP backwards -> PLAKNAS.' },
      { line: 'print("2^6      :", 2 ** 6)', meaning: 'Computes 2 multiplied 6 times = 64.' },
      { line: 'print("17 // 5  :", 17 // 5)', meaning: 'Whole-number division: 5 fits into 17 three full times -> 3.' },
    ],
    dryRunSteps: [
      'word holds "SANKALP".',
      'word[:4] extracts "SANK".',
      'word[::-1] produces "PLAKNAS".',
      '2 ** 6 = 64; 17 // 5 = 3.',
    ],
    practicePrograms: [
      {
        id: 'py-2-p1',
        title: 'String Palindrome in 3 Lines',
        difficulty: 'Easy',
        statement: 'Check if an input string is a palindrome (reads same backwards, e.g., "Madam", ignoring uppercase/lowercase).',
        sampleInput: 'Madam',
        sampleOutput: 'Palindrome',
        stepsToSolve: [
          'Convert input to lowercase and trim extra spaces: clean = s.strip().lower()',
          'Check if clean == clean[::-1].',
          'If equal, print "Palindrome", else print "Not Palindrome".',
        ],
        hint: 'clean = s.strip().lower(); compare clean == clean[::-1].',
        starterCode: `s = input("Enter word: ")
# Step 1: Lowercase + trim spaces into clean
# Step 2: Print Palindrome if clean == clean[::-1], else Not Palindrome
`,
        solutionCode: `s = input("Enter word: ")
clean = s.strip().lower()
print("Palindrome" if clean == clean[::-1] else "Not Palindrome")
`,
      },
      {
        id: 'py-2-p2',
        title: 'BMI Health Calculator',
        difficulty: 'Easy',
        statement: 'Read weight (kg) and height (meters) as floats and compute BMI = weight / (height ** 2).',
        sampleInput: '68\n1.75',
        sampleOutput: 'BMI = 22.20',
        stepsToSolve: [
          'Square height using height ** 2 (or h ** 2).',
          'Divide weight by height squared: bmi = w / (h ** 2).',
          'Format cleanly with 2 decimals: print(f"BMI = {bmi:.2f}").',
        ],
        hint: 'bmi = w / (h ** 2) and format with {bmi:.2f}.',
        starterCode: `w = float(input("Weight (kg): "))
h = float(input("Height (m): "))
# Step 1: Compute bmi = w / (h ** 2)
# Step 2: Print f"BMI = {bmi:.2f}"
`,
        solutionCode: `w = float(input("Weight (kg): "))
h = float(input("Height (m): "))
bmi = w / (h ** 2)
print(f"BMI = {bmi:.2f}")
`,
      },
    ],
  },

  {
    id: 'py-3-conditions',
    number: 3,
    title: 'Conditionals: if, elif & else',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'if, elif ("else if"), and else let Python check conditions and run ONLY the matching indented block.',
    analogy:
      'Think of sorting mail into baskets: IF pin starts with 11 -> Delhi basket; ELIF 40 -> Mumbai basket; ELSE -> Other cities basket.',
    whyWeNeedIt:
      'Conditionals let code react intelligently to user marks, electricity slab bills, age eligibility, or login checks.',
    keyPoints: [
      'ALWAYS end if / elif / else lines with a colon ( : )!',
      'Press Tab or 4 spaces on lines belonging inside that branch.',
      'Use English words "and", "or", "not" (instead of && / ||).',
    ],
    syntaxTitle: 'if / elif / else With Indentation',
    syntax: `if condition1:
    # 4 spaces indent (MUST indent!)
elif condition2 and other_cond:
    # runs if condition1 false & condition2 true
else:
    # runs when nothing above matched`,
    syntaxBreakdown: [
      { token: ':', desc: 'Colon signals Python: "an indented code block starts on the next line!"' },
      { token: 'elif', desc: 'Short for "else if" — checked only when previous branch was False.' },
      { token: 'and / or / not', desc: 'Combine multiple checks clearly in plain English.' },
    ],
    commonErrors: [
      {
        mistake: 'if marks >= 50    # forgot colon :',
        why: 'SyntaxError! Python requires : at the end of if, elif, and else lines.',
        fix: 'Add colon at end: if marks >= 50:',
      },
      {
        mistake: 'Forgetting 4 spaces under if:',
        why: 'IndentationError! Lines inside if must sit slightly to the right.',
        fix: 'Indent lines inside if/elif/else by 4 spaces.',
      },
    ],
    exampleTitle: 'Chained Grade Checker',
    exampleExplanation:
      'Notice Python even supports math-style chained comparisons like 75 <= marks < 90.',
    exampleCode: `marks = 82

if marks >= 90:
    print("Grade: O (Outstanding)")
elif 75 <= marks < 90:
    print("Grade: A (Distinction)")
elif marks >= 50:
    print("Grade: B (Pass)")
else:
    print("Grade: Fail")`,
    expectedOutput: 'Grade: A (Distinction)',
    lineByLine: [
      { line: 'marks = 82', meaning: 'Saves 82 inside marks.' },
      { line: 'if marks >= 90:', meaning: 'Is 82 >= 90? False -> skips Grade O.' },
      { line: 'elif 75 <= marks < 90:', meaning: 'Is 82 between 75 and 89? True -> enters this branch!' },
      { line: '    print("Grade: A (Distinction)")', meaning: 'Prints Grade: A (Distinction) and skips rest.' },
    ],
    dryRunSteps: [
      'marks = 82.',
      '82 >= 90 is False.',
      '75 <= 82 < 90 is True -> prints "Grade: A (Distinction)" and exits if-elif chain.',
    ],
    practicePrograms: [
      {
        id: 'py-3-p1',
        title: 'Positive, Negative, or Zero',
        difficulty: 'Easy',
        statement: 'Read an integer and classify it as Positive, Negative, or Zero.',
        sampleInput: '-7',
        sampleOutput: 'Negative',
        stepsToSolve: [
          'If n > 0 -> print("Positive").',
          'elif n < 0 -> print("Negative").',
          'else -> print("Zero").',
        ],
        hint: 'Remember colons : and 4 spaces indent before each print().',
        starterCode: `n = int(input("Enter number: "))
# Step 1: Write if n > 0:, elif n < 0:, else:
`,
        solutionCode: `n = int(input("Enter number: "))
if n > 0:
    print("Positive")
elif n < 0:
    print("Negative")
else:
    print("Zero")
`,
      },
      {
        id: 'py-3-p2',
        title: 'Electricity Bill Slabs',
        difficulty: 'Medium',
        statement: 'Compute bill: first 100 units @ Rs.5, next 100 units @ Rs.7, above 200 @ Rs.10 per unit.',
        sampleInput: '250',
        sampleOutput: 'Bill = Rs. 1700',
        stepsToSolve: [
          'If units <= 100: bill = units * 5.',
          'elif units <= 200: first 100 cost 100*5=500, remaining (units - 100) * 7.',
          'else: first 100 @ 5 + next 100 @ 7 + remaining (units - 200) * 10.',
        ],
        hint: 'For units > 200: bill = 100*5 + 100*7 + (units - 200)*10.',
        starterCode: `units = int(input("Enter units consumed: "))
# Step 1: Calculate bill across 3 slabs with if / elif / else
# Step 2: Print f"Bill = Rs. {bill}"
`,
        solutionCode: `units = int(input("Enter units consumed: "))
if units <= 100:
    bill = units * 5
elif units <= 200:
    bill = 100 * 5 + (units - 100) * 7
else:
    bill = 100 * 5 + 100 * 7 + (units - 200) * 10
print(f"Bill = Rs. {bill}")
`,
      },
    ],
  },

  {
    id: 'py-4-loops',
    number: 4,
    title: 'Loops: for, range() & while',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Python’s for loop steps through items or number ranges generated by range(start, stop). while keeps repeating as long as a condition stays True.',
    analogy:
      'range(1, 6) hands you numbered tickets 1, 2, 3, 4, 5 one after another — and you perform the indented steps once for each ticket!',
    whyWeNeedIt:
      'Instead of repeating print/add lines manually, a 2-line loop processes 5 numbers or 5 million records smoothly.',
    keyPoints: [
      'range(1, 6) gives 1, 2, 3, 4, 5 — the LAST number (6) is NEVER included!',
      'enumerate(items) gives both position number and item together.',
      'Inside while loops, ALWAYS update your variable (e.g., n -= 1) so it eventually stops!',
    ],
    syntaxTitle: 'range() & Loop Syntax',
    syntax: `for i in range(1, 6):       # 1, 2, 3, 4, 5
    print(i)

for idx, val in enumerate(["A", "B"]):
    print(idx, val)

while n > 0:
    n -= 1`,
    syntaxBreakdown: [
      { token: 'range(1, 6)', desc: 'Generates numbers 1, 2, 3, 4, 5 (stops before 6).' },
      { token: 'total += x', desc: 'Shortcut for total = total + x (adds x into total).' },
      { token: 'while cond:', desc: 'Repeats indented body until cond becomes False.' },
    ],
    commonErrors: [
      {
        mistake: 'for i in range(1, 5):  # expecting 5 to be printed',
        why: 'Stop number 5 is excluded! range(1, 5) only produces 1, 2, 3, 4.',
        fix: 'Use range(1, 6) to include 5.',
      },
    ],
    exampleTitle: 'Sum of Squares (1^2 + ... + 5^2)',
    exampleExplanation:
      'Loops i from 1 to 5, prints each square, and keeps a running total.',
    exampleCode: `total = 0
for i in range(1, 6):
    total += i * i
    print(f"{i}^2 = {i * i}")

print(f"Total Sum of Squares = {total}")`,
    expectedOutput: `1^2 = 1
2^2 = 4
3^2 = 9
4^2 = 16
5^2 = 25
Total Sum of Squares = 55`,
    lineByLine: [
      { line: 'total = 0', meaning: 'Starts sum accumulator box at 0.' },
      { line: 'for i in range(1, 6):', meaning: 'Repeats indented lines for i = 1, 2, 3, 4, 5.' },
      { line: '    total += i * i', meaning: 'Adds current square into running total.' },
      { line: '    print(f"{i}^2 = {i * i}")', meaning: 'Prints that number and its square.' },
      { line: 'print(f"Total Sum of Squares = {total}")', meaning: 'Not indented -> runs ONCE after loop ends -> prints 55.' },
    ],
    dryRunSteps: [
      'Start: total = 0.',
      'i = 1 -> total = 0 + 1 = 1; prints 1^2 = 1.',
      'i = 2 -> total = 1 + 4 = 5; prints 2^2 = 4.',
      'i = 3 -> total = 14; i = 4 -> total = 30; i = 5 -> total = 55.',
      'Loop ends -> final print shows Total Sum of Squares = 55.',
    ],
    practicePrograms: [
      {
        id: 'py-4-p1',
        title: 'Fibonacci Sequence Generator',
        difficulty: 'Easy',
        statement: 'Print the first n Fibonacci numbers (e.g., for n=7 -> 0 1 1 2 3 5 8).',
        sampleInput: '7',
        sampleOutput: '0 1 1 2 3 5 8',
        stepsToSolve: [
          'Start two numbers: a, b = 0, 1.',
          'Loop n times: append str(a) into a list res.',
          'Shift forward: a, b = b, a + b.',
          'After loop: print(" ".join(res)).',
        ],
        hint: 'Start with a, b = 0, 1; in each step store a, then a, b = b, a + b.',
        starterCode: `n = int(input("How many terms? "))
a, b = 0, 1
res = []
# Step 1: Loop range(n), save str(a) in res, update a, b = b, a + b
# Step 2: Print " ".join(res)
`,
        solutionCode: `n = int(input("How many terms? "))
a, b = 0, 1
res = []
for _ in range(n):
    res.append(str(a))
    a, b = b, a + b
print(" ".join(res))
`,
      },
      {
        id: 'py-4-p2',
        title: 'Armstrong Number Checker',
        difficulty: 'Medium',
        statement: 'Check if a 3-digit number equals the sum of cubes of its digits (e.g., 153 = 1^3 + 5^3 + 3^3).',
        sampleInput: '153',
        sampleOutput: '153 is an Armstrong Number',
        stepsToSolve: [
          'Convert n to text via digits = str(n) so we can loop each digit character.',
          'Count how many digits: power = len(digits).',
          'Add int(d) ** power for every digit d into total.',
          'Compare total == n!',
        ],
        hint: 'Loop digits via str(n): total = sum(int(d) ** len(digits) for d in digits).',
        starterCode: `n = int(input("Enter number: "))
# Step 1: Turn n into string str(n) to read each digit
# Step 2: Sum each digit raised to len(digits) and compare to n
`,
        solutionCode: `n = int(input("Enter number: "))
digits = str(n)
power = len(digits)
total = sum(int(d) ** power for d in digits)
if total == n:
    print(f"{n} is an Armstrong Number")
else:
    print(f"{n} is NOT an Armstrong Number")
`,
      },
    ],
  },

  {
    id: 'py-5-collections',
    number: 5,
    title: 'Lists, Tuples, Sets & Dictionaries',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'Python gives you 4 ready-to-use containers: List [] (ordered & editable), Tuple () (ordered & locked), Set {} (removes duplicates automatically), and Dictionary {"key": value} (instant label lookup).',
    analogy:
      'List = shopping cart (add/remove anytime). Tuple = birth certificate (fixed, never edit). Set = unique stamp collection (ignores duplicates). Dictionary = phone contacts book (look up "Aman" -> get his number instantly).',
    whyWeNeedIt:
      'Storing thousands of users, JSON API data, or counting word frequencies happens in 3 lines using Lists, Sets, and Dictionaries.',
    keyPoints: [
      'List index starts at 0 (nums[0]). Use .append(x) to add at end.',
      'List comprehension [x*x for x in nums] transforms a list in 1 clean line.',
      'Dictionary lookup d.get(key, 0) safely returns 0 if key is not present yet.',
    ],
    syntaxTitle: 'Python Collections Cheat Sheet',
    syntax: `nums = [10, 20, 30]                 # List
nums.append(40)
coords = (10, 20)                   # Tuple (locked)
unique = set([1, 2, 2, 3])          # Set -> {1, 2, 3}
scores = {"Aman": 92, "Riya": 95}   # Dictionary`,
    syntaxBreakdown: [
      { token: 'list.append(x)', desc: 'Adds item x to the end of list.' },
      { token: '[expr for x in seq if cond]', desc: 'List comprehension: filters & builds new list cleanly.' },
      { token: 'dict.get(key, 0)', desc: 'Gets key value, or 0 if key is missing (prevents crashes!).' },
    ],
    commonErrors: [
      {
        mistake: 'marks["Unknown"]   // KeyError crash!',
        why: 'Using [...] crashes if that key is not inside the dictionary yet.',
        fix: 'Use marks.get("Unknown", 0) to safely get a default value.',
      },
    ],
    exampleTitle: 'Student Marks Dictionary & Filter',
    exampleExplanation:
      'Stores student marks in a dictionary, filters students scoring 80+ using list comprehension, and finds class average.',
    exampleCode: `marks = {"Aarav": 88, "Neha": 94, "Kabir": 45, "Isha": 79}
toppers = [name for name, m in marks.items() if m >= 80]

print("All Scores :", marks)
print("80+ Scorers:", toppers)
print("Average    :", sum(marks.values()) / len(marks))`,
    expectedOutput: `All Scores : {'Aarav': 88, 'Neha': 94, 'Kabir': 45, 'Isha': 79}
80+ Scorers: ['Aarav', 'Neha']
Average    : 76.5`,
    lineByLine: [
      { line: 'marks = {"Aarav": 88, "Neha": 94, "Kabir": 45, "Isha": 79}', meaning: 'Maps each student name to their marks.' },
      { line: 'toppers = [name for name, m in marks.items() if m >= 80]', meaning: 'Loops every (name, score) pair and keeps names where score >= 80.' },
      { line: 'sum(marks.values()) / len(marks)', meaning: 'Adds all scores (306) and divides by 4 students -> 76.5.' },
    ],
    dryRunSteps: [
      'Aarav(88 >= 80 -> kept), Neha(94 >= 80 -> kept), Kabir(45 -> skipped), Isha(79 -> skipped).',
      'toppers becomes ["Aarav", "Neha"].',
      'Average computes 306 / 4 = 76.5.',
    ],
    practicePrograms: [
      {
        id: 'py-5-p1',
        title: 'Word Frequency Counter Using Dict',
        difficulty: 'Medium',
        statement: 'Given sentence "ai helps students and ai builds skills", count how many times each word appears.',
        sampleInput: '',
        sampleOutput: "{'ai': 2, 'helps': 1, 'students': 1, 'and': 1, 'builds': 1, 'skills': 1}",
        stepsToSolve: [
          'Split sentence into words with text.split().',
          'Start empty dictionary freq = {}.',
          'For each word w: freq[w] = freq.get(w, 0) + 1.',
          'Print freq!',
        ],
        hint: 'freq[w] = freq.get(w, 0) + 1 inside a loop over text.split().',
        starterCode: `text = "ai helps students and ai builds skills"
freq = {}
# Step 1: Loop each word in text.split() and update freq[w]
# Step 2: print(freq)
`,
        solutionCode: `text = "ai helps students and ai builds skills"
freq = {}
for w in text.split():
    freq[w] = freq.get(w, 0) + 1
print(freq)
`,
      },
      {
        id: 'py-5-p2',
        title: 'Remove Duplicates Preserving Order',
        difficulty: 'Easy',
        statement: 'Remove duplicates from [4, 2, 4, 8, 2, 9] without changing original order.',
        sampleInput: '',
        sampleOutput: '[4, 2, 8, 9]',
        stepsToSolve: [
          'Keep seen = set() and result = [].',
          'Loop x in nums: if x not in seen, add x to seen AND append x to result.',
          'Print result!',
        ],
        hint: 'if x not in seen: seen.add(x); result.append(x)',
        starterCode: `nums = [4, 2, 4, 8, 2, 9]
seen = set()
result = []
# Step 1: Loop x in nums, keep only first occurrences in result
# Step 2: print(result)
`,
        solutionCode: `nums = [4, 2, 4, 8, 2, 9]
seen = set()
result = []
for x in nums:
    if x not in seen:
        seen.add(x)
        result.append(x)
print(result)
`,
      },
    ],
  },

  {
    id: 'py-6-functions',
    number: 6,
    title: 'Functions, *args & Lambda',
    level: 'Intermediate',
    duration: '14 min',
    definition:
      'def creates a reusable function block with a name. *args lets a function accept any number of inputs, and lambda creates tiny 1-line helper functions (great for custom sorting).',
    analogy:
      'A function is a blender: drop ingredients (parameters) in, press blend (call name), and it returns juice (return value)!',
    whyWeNeedIt:
      'Functions stop code duplication and let Python return multiple results cleanly like min, max, sum together.',
    keyPoints: [
      'A Python function can return multiple values cleanly: return a, b, c.',
      '*scores packs unlimited arguments into a tuple so you can pass 2, 5, or 50 marks!',
      'lambda x: expression creates an inline mini function without writing def.',
    ],
    syntaxTitle: 'def, Multiple Returns & Lambda',
    syntax: `def greet(name, role="Student"):
    return f"Hello {role} {name}"

square = lambda x: x * x`,
    syntaxBreakdown: [
      { token: 'def name(params):', desc: 'Defines reusable function (remember colon + 4 spaces indent!).' },
      { token: 'return val', desc: 'Sends answer back to caller.' },
      { token: 'lambda s: s[1]', desc: 'Inline 1-line function returning 2nd item (marks) for sorting.' },
    ],
    commonErrors: [
      {
        mistake: 'Using print() instead of return inside math function',
        why: 'If you print inside instead of return, calling ans = add(2, 3) makes ans equal None!',
        fix: 'Use return so caller receives the value back.',
      },
    ],
    exampleTitle: 'Tuple Unpacking & Lambda Sorting',
    exampleExplanation:
      'Sorts student tuples by marks descending using lambda and unpacks 3 stats at once.',
    exampleCode: `def stats(nums):
    return min(nums), max(nums), sum(nums)

students = [("Riya", 89), ("Aman", 95), ("Kunal", 76)]
ranked = sorted(students, key=lambda s: s[1], reverse=True)

lo, hi, total = stats([89, 95, 76])
print("Ranked:", ranked)
print(f"Min={lo}, Max={hi}, Total={total}")`,
    expectedOutput: `Ranked: [('Aman', 95), ('Riya', 89), ('Kunal', 76)]
Min=76, Max=95, Total=260`,
    lineByLine: [
      { line: 'def stats(nums): return min(nums), max(nums), sum(nums)', meaning: 'Computes and returns all 3 stats together.' },
      { line: 'ranked = sorted(students, key=lambda s: s[1], reverse=True)', meaning: 'Tells Python: sort students by item [1] (marks) from highest to lowest.' },
      { line: 'lo, hi, total = stats([89, 95, 76])', meaning: 'Receives 3 returned values straight into 3 variables.' },
    ],
    dryRunSteps: [
      'students sorted descending by marks -> Aman(95), Riya(89), Kunal(76).',
      'stats([89, 95, 76]) returns (76, 95, 260).',
      'Unpacked into lo=76, hi=95, total=260.',
    ],
    practicePrograms: [
      {
        id: 'py-6-p1',
        title: 'Recursive Factorial Function',
        difficulty: 'Easy',
        statement: 'Write def factorial(n) recursively and test for n = 6.',
        sampleInput: '',
        sampleOutput: '6! = 720',
        stepsToSolve: [
          'Base case: if n <= 1: return 1',
          'Otherwise: return n * factorial(n - 1)',
        ],
        hint: 'Write stop case n <= 1 returning 1 first!',
        starterCode: `def factorial(n):
    # Step 1: Return 1 when n <= 1
    # Step 2: Otherwise return n * factorial(n - 1)
    pass

print("6! =", factorial(6))
`,
        solutionCode: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("6! =", factorial(6))
`,
      },
      {
        id: 'py-6-p2',
        title: 'Sum Arbitrary Arguments (*args)',
        difficulty: 'Easy',
        statement: 'Write def total_marks(*scores) that accepts any number of marks and returns their sum.',
        sampleInput: '',
        sampleOutput: 'Total = 270',
        stepsToSolve: [
          'Define def total_marks(*scores):',
          'Inside it simply write: return sum(scores)',
        ],
        hint: '*scores behaves like a tuple so sum(scores) adds them all!',
        starterCode: `# Step 1: Write def total_marks(*scores): returning sum(scores)

# print("Total =", total_marks(90, 85, 95))
`,
        solutionCode: `def total_marks(*scores):
    return sum(scores)

print("Total =", total_marks(90, 85, 95))
`,
      },
    ],
  },

  {
    id: 'py-7-oop-exceptions',
    number: 7,
    title: 'OOP Classes & Exception Handling',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'A Class is a custom blueprint combining data (attributes) and actions (methods) for real-world objects like Student or Rectangle. try/except catches runtime errors safely so your app does not crash.',
    analogy:
      'A Class is a cookie cutter; each Object (s1, s2) is a real cookie made from it! And try/except is a safety airbag: if division by zero happens, airbag deploys with a polite message instead of crashing.',
    whyWeNeedIt:
      'Large software organizes Students, Orders, and Users cleanly as classes, and guards user input with try/except.',
    keyPoints: [
      '__init__(self, ...) runs automatically every time you create a new object.',
      'self refers to THAT specific object ("this student\'s name = ...").',
      'Always wrap risky parsing int(user_text) or division inside try/except!',
    ],
    syntaxTitle: 'Class Blueprint & Try/Except Block',
    syntax: `class Car:
    def __init__(self, model):
        self.model = model
    def drive(self):
        print(f"Driving {self.model}")

try:
    ans = 10 / x
except ZeroDivisionError:
    print("Cannot divide by zero!")`,
    syntaxBreakdown: [
      { token: 'def __init__(self, ...):', desc: 'Constructor initializing attributes when object is created.' },
      { token: 'self.name', desc: 'Stores data inside that object instance.' },
      { token: 'try / except', desc: 'Runs risky code in try; handles errors gracefully in except.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting self as first parameter inside class methods',
        why: 'TypeError! Python automatically sends the object itself as argument #1.',
        fix: 'Every method inside class starts with (self, ...).',
      },
    ],
    exampleTitle: 'Student Class & Safe Division',
    exampleExplanation:
      'Creates a Student object with custom printing (__str__), then safely blocks division by zero.',
    exampleCode: `class Student:
    def __init__(self, name, marks):
        self.name = name
        self.marks = marks

    def __str__(self):
        return f"Student({self.name}: {self.marks}/100)"

s1 = Student("Ananya", 92)
print(s1)

try:
    print(100 / 0)
except ZeroDivisionError:
    print("Handled safely: Division by zero blocked!")`,
    expectedOutput: `Student(Ananya: 92/100)
Handled safely: Division by zero blocked!`,
    lineByLine: [
      { line: 'class Student:', meaning: 'Creates blueprint named Student.' },
      { line: 'def __init__(self, name, marks):', meaning: 'Runs automatically on Student("Ananya", 92).' },
      { line: 's1 = Student("Ananya", 92)', meaning: 'Creates s1 object storing name="Ananya", marks=92.' },
      { line: 'try: print(100 / 0) except ZeroDivisionError:', meaning: 'Catches division-by-zero error instead of crashing.' },
    ],
    dryRunSteps: [
      's1 created -> print(s1) calls __str__() -> Student(Ananya: 92/100).',
      'try block hits 100 / 0 -> jumps directly to except ZeroDivisionError.',
      'Prints safe error message cleanly.',
    ],
    practicePrograms: [
      {
        id: 'py-7-p1',
        title: 'Rectangle Class',
        difficulty: 'Easy',
        statement: 'Create a Rectangle class with width & height and methods area() and perimeter().',
        sampleInput: '',
        sampleOutput: 'Area: 24, Perimeter: 20',
        stepsToSolve: [
          'Define class Rectangle with __init__(self, w, h) storing self.w = w and self.h = h.',
          'Add area(self) returning self.w * self.h.',
          'Add perimeter(self) returning 2 * (self.w + self.h).',
        ],
        hint: 'Store self.w = w; self.h = h in __init__.',
        starterCode: `class Rectangle:
    # Step 1: __init__(self, w, h)
    # Step 2: area(self) and perimeter(self)
    pass

# r = Rectangle(6, 4)
# print(f"Area: {r.area()}, Perimeter: {r.perimeter()}")
`,
        solutionCode: `class Rectangle:
    def __init__(self, w, h):
        self.w = w
        self.h = h
    def area(self):
        return self.w * self.h
    def perimeter(self):
        return 2 * (self.w + self.h)

r = Rectangle(6, 4)
print(f"Area: {r.area()}, Perimeter: {r.perimeter()}")
`,
      },
      {
        id: 'py-7-p2',
        title: 'Safe Age Validator with Custom Try/Except',
        difficulty: 'Medium',
        statement: 'Parse string inputs ["21", "abc", "19"] using int() inside try/except ValueError and print valid ages only.',
        sampleInput: '',
        sampleOutput: 'Valid ages: [21, 19]',
        stepsToSolve: [
          'Start valid = []. Loop item in raw.',
          'Inside try: valid.append(int(item)).',
          'Inside except ValueError: pass (skip bad strings!).',
        ],
        hint: 'try: valid.append(int(item)) except ValueError: pass',
        starterCode: `raw = ["21", "abc", "19"]
valid = []
# Step 1: Loop item in raw, convert using int(item) inside try/except ValueError
# Step 2: print("Valid ages:", valid)
`,
        solutionCode: `raw = ["21", "abc", "19"]
valid = []
for item in raw:
    try:
        valid.append(int(item))
    except ValueError:
        pass
print("Valid ages:", valid)
`,
      },
    ],
  },

  {
    id: 'py-8-exam-pythonic',
    number: 8,
    title: 'Exam Classics & Matrix Programs',
    level: 'Exam Prep',
    duration: '15 min',
    definition:
      'University Python practical exams love 2D Matrix grids (list inside list) and String Anagrams (two words made from identical letters rearranged).',
    analogy:
      'A 2D matrix is just a school seating chart arranged by Rows and Columns: matrix[row][col]. Transposing flips rows into columns!',
    whyWeNeedIt:
      'Mastering nested grid indexing and sorted() solves most college practical exam questions in under 8 lines.',
    keyPoints: [
      'A 2D matrix is a list of lists: [[1, 2], [3, 4]].',
      'Two strings are anagrams iff sorted(s1.lower()) == sorted(s2.lower()).',
      'Main diagonal elements always have identical row and column index: mat[i][i].',
    ],
    syntaxTitle: '2D Matrix Transpose & Anagram Check',
    syntax: `matrix = [[1, 2, 3], [4, 5, 6]]
# Transpose columns into rows:
transpose = [[row[c] for row in matrix] for c in range(len(matrix[0]))]`,
    syntaxBreakdown: [
      { token: 'matrix[r][c]', desc: 'Reads row r, column c.' },
      { token: 'sorted(s1) == sorted(s2)', desc: 'Compares sorted letters — true only for anagrams.' },
    ],
    commonErrors: [
      {
        mistake: 'Comparing mixed cases directly: "Listen" vs "silent"',
        why: 'Capital "L" has a different code from small "l", so sorted() returns False!',
        fix: 'Always normalize to lowercase first: a.lower(), b.lower().',
      },
    ],
    exampleTitle: 'Matrix Transpose',
    exampleExplanation:
      'Turns a 2-row x 3-column grid into a 3-row x 2-column grid.',
    exampleCode: `matrix = [
    [1, 2, 3],
    [4, 5, 6]
]

transpose = [[row[c] for row in matrix] for c in range(len(matrix[0]))]
print("Original :", matrix)
print("Transpose:", transpose)`,
    expectedOutput: `Original : [[1, 2, 3], [4, 5, 6]]
Transpose: [[1, 4], [2, 5], [3, 6]]`,
    lineByLine: [
      { line: 'matrix = [[1, 2, 3], [4, 5, 6]]', meaning: 'Creates 2 rows, each containing 3 numbers.' },
      { line: 'for c in range(len(matrix[0]))', meaning: 'Loops through column numbers c = 0, 1, 2.' },
      { line: '[row[c] for row in matrix]', meaning: 'Collects c-th column item from every row into a new row!' },
    ],
    dryRunSteps: [
      'c = 0 -> takes 1 from row 0, 4 from row 1 -> [1, 4].',
      'c = 1 -> takes 2 and 5 -> [2, 5].',
      'c = 2 -> takes 3 and 6 -> [3, 6].',
    ],
    practicePrograms: [
      {
        id: 'py-8-p1',
        title: 'Check Two Strings Are Anagrams',
        difficulty: 'Easy',
        statement: 'Check if "listen" and "silent" are anagrams (contain exact same characters).',
        sampleInput: '',
        sampleOutput: 'listen and silent are Anagrams',
        stepsToSolve: [
          'Sort lowercase letters of both words: sorted(a.lower()) == sorted(b.lower()).',
          'If equal, print f"{a} and {b} are Anagrams".',
        ],
        hint: 'Compare sorted(a.lower()) == sorted(b.lower()).',
        starterCode: `a, b = "listen", "silent"
# Step 1: Check if sorted lowercase letters match
`,
        solutionCode: `a, b = "listen", "silent"
if sorted(a.lower()) == sorted(b.lower()):
    print(f"{a} and {b} are Anagrams")
else:
    print("Not Anagrams")
`,
      },
      {
        id: 'py-8-p2',
        title: 'Sum of Diagonal Elements of Matrix',
        difficulty: 'Medium',
        statement: 'Calculate the primary diagonal sum of 3x3 square matrix [[1,2,3],[4,5,6],[7,8,9]].',
        sampleInput: '',
        sampleOutput: 'Diagonal Sum = 15',
        stepsToSolve: [
          'Diagonal positions are [0][0]=1, [1][1]=5, [2][2]=9.',
          'Loop i in range(len(mat)) and add mat[i][i].',
        ],
        hint: 'diag_sum = sum(mat[i][i] for i in range(len(mat)))',
        starterCode: `mat = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
# Step 1: Sum mat[i][i] for i in range(len(mat)) and print Diagonal Sum
`,
        solutionCode: `mat = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
]
diag_sum = sum(mat[i][i] for i in range(len(mat)))
print("Diagonal Sum =", diag_sum)
`,
      },
    ],
  },
];
