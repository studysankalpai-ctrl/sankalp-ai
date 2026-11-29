export const pythonExtraPracticeByLessonId = {
  'py-0-zero-start': [
    {
      id: 'py-0-p4',
      title: 'Print a Small Pyramid With print()',
      difficulty: 'Easy',
      statement: 'Print 3 rows of stars growing from 1 star to 3 stars using print().',
      sampleInput: '',
      sampleOutput: '*\n**\n***',
      stepsToSolve: [
        'Use print("*") on line 1.',
        'Use print("**") on line 2 and print("***") on line 3.',
      ],
      hint: 'Three simple print() lines touching the left edge!',
      starterCode: `# Step 1: Print *, **, and *** on 3 separate lines
`,
      solutionCode: `print("*")
print("**")
print("***")
`,
    },
    {
      id: 'py-0-p5',
      title: 'Quick Remainder & Floor Math',
      difficulty: 'Easy',
      statement: 'Print both 23 // 5 and 23 % 5 cleanly.',
      sampleInput: '',
      sampleOutput: 'Quotient: 4\nRemainder: 3',
      stepsToSolve: [
        'Write print("Quotient:", 23 // 5).',
        'Write print("Remainder:", 23 % 5).',
      ],
      hint: '// gives whole division, % gives remainder.',
      starterCode: `# Step 1: Print Quotient and Remainder of 23 divided by 5
`,
      solutionCode: `print("Quotient:", 23 // 5)
print("Remainder:", 23 % 5)
`,
    },
    {
      id: 'py-0-p6',
      title: 'Repeat a Word With * Operator',
      difficulty: 'Easy',
      statement: 'In Python, multiplying a string repeats it! Print "Go!" 5 times using "Go! " * 5.',
      sampleInput: '',
      sampleOutput: 'Go! Go! Go! Go! Go!',
      stepsToSolve: [
        'Write print(("Go! " * 5).strip()).',
      ],
      hint: 'Strings multiply effortlessly in Python!',
      starterCode: `# Step 1: Print Go! 5 times using *
`,
      solutionCode: `print(("Go! " * 5).strip())
`,
    },
    {
      id: 'py-0-p7',
      title: 'Custom Separator Inside print()',
      difficulty: 'Easy',
      statement: 'Use sep="-" inside print("2026", "11", "29", sep="-") to print a clean date.',
      sampleInput: '',
      sampleOutput: '2026-11-29',
      stepsToSolve: [
        'Pass sep="-" as the last argument of print().',
      ],
      hint: 'sep controls what Python puts between items!',
      starterCode: `# Step 1: Format 2026-11-29 using print(..., sep="-")
`,
      solutionCode: `print("2026", "11", "29", sep="-")
`,
    },
    {
      id: 'py-0-p8',
      title: 'Join Text & Variable Clearly',
      difficulty: 'Easy',
      statement: 'Store city = "Agra" and print "City: Agra" using a variable.',
      sampleInput: '',
      sampleOutput: 'City: Agra',
      stepsToSolve: [
        'Create variable city = "Agra".',
        'Print using print("City:", city).',
      ],
      hint: 'Do not put quotes around variable name city inside print!',
      starterCode: `# Step 1: Create city = "Agra" and print City: Agra
`,
      solutionCode: `city = "Agra"
print("City:", city)
`,
    },
  ],

  'py-1-basics': [
    {
      id: 'py-1-p3',
      title: 'Area & Perimeter of Rectangle',
      difficulty: 'Easy',
      statement: 'Read length and width as floats and print Area and Perimeter using f-strings.',
      sampleInput: '8\n5',
      sampleOutput: 'Area = 40.0, Perimeter = 26.0',
      stepsToSolve: [
        'Convert both inputs using float(input()).',
        'Area = l * w; Perimeter = 2 * (l + w).',
      ],
      hint: 'Wrap math inside { ... } in your f-string.',
      starterCode: `l = float(input("Length: "))
w = float(input("Width: "))
# Step 1: Print Area and Perimeter using f-strings
`,
      solutionCode: `l = float(input("Length: "))
w = float(input("Width: "))
print(f"Area = {l * w}, Perimeter = {2 * (l + w)}")
`,
    },
    {
      id: 'py-1-p4',
      title: 'Hours Into Minutes',
      difficulty: 'Easy',
      statement: 'Read integer hours and print equivalent minutes.',
      sampleInput: '3',
      sampleOutput: '3 hours = 180 minutes',
      stepsToSolve: [
        'Read hours = int(input()).',
        'Multiply by 60 inside f-string.',
      ],
      hint: 'f"{h} hours = {h * 60} minutes"',
      starterCode: `h = int(input("Hours: "))
# Step 1: Print minutes
`,
      solutionCode: `h = int(input("Hours: "))
print(f"{h} hours = {h * 60} minutes")
`,
    },
    {
      id: 'py-1-p5',
      title: 'Average of 3 Exam Scores',
      difficulty: 'Easy',
      statement: 'Store m1 = 80, m2 = 91, m3 = 88 and print exact average rounded to 2 decimals.',
      sampleInput: '',
      sampleOutput: 'Average = 86.33',
      stepsToSolve: [
        'avg = (m1 + m2 + m3) / 3',
        'Print f"Average = {avg:.2f}".',
      ],
      hint: '{avg:.2f} formats 2 decimal places.',
      starterCode: `m1, m2, m3 = 80, 91, 88
# Step 1: Compute avg and format with :.2f
`,
      solutionCode: `m1, m2, m3 = 80, 91, 88
avg = (m1 + m2 + m3) / 3
print(f"Average = {avg:.2f}")
`,
    },
    {
      id: 'py-1-p6',
      title: 'Simple Interest Calculator',
      difficulty: 'Easy',
      statement: 'Compute Simple Interest = (P * R * T) / 100 for P=2000, R=6, T=3.',
      sampleInput: '',
      sampleOutput: 'SI = 360.0',
      stepsToSolve: [
        'si = (p * r * t) / 100',
        'Print result.',
      ],
      hint: 'Multiply p * r * t first, then divide by 100.',
      starterCode: `p, r, t = 2000, 6, 3
# Step 1: Compute si and print
`,
      solutionCode: `p, r, t = 2000, 6, 3
si = (p * r * t) / 100
print("SI =", si)
`,
    },
    {
      id: 'py-1-p7',
      title: 'Split Full Name Using .split()',
      difficulty: 'Easy',
      statement: 'Split "Aarav Sharma" into first and last name variables and greet cleanly.',
      sampleInput: '',
      sampleOutput: 'First: Aarav | Last: Sharma',
      stepsToSolve: [
        'Use first, last = full.split().',
        'Print both using f-string.',
      ],
      hint: '.split() breaks a string at spaces into words.',
      starterCode: `full = "Aarav Sharma"
# Step 1: Unpack first, last = full.split() and print
`,
      solutionCode: `full = "Aarav Sharma"
first, last = full.split()
print(f"First: {first} | Last: {last}")
`,
    },
    {
      id: 'py-1-p8',
      title: 'Bill Split Per Friend',
      difficulty: 'Easy',
      statement: 'Split a Rs. 1250 dinner bill equally among 4 friends and show each person\'s share.',
      sampleInput: '',
      sampleOutput: 'Each pays: Rs. 312.50',
      stepsToSolve: [
        'Divide 1250 / 4.',
        'Format with :.2f.',
      ],
      hint: 'f"Each pays: Rs. {bill / 4:.2f}"',
      starterCode: `bill = 1250
friends = 4
# Step 1: Compute share and print :.2f
`,
      solutionCode: `bill = 1250
friends = 4
print(f"Each pays: Rs. {bill / friends:.2f}")
`,
    },
  ],

  'py-2-types-ops': [
    {
      id: 'py-2-p3',
      title: 'Check Data Type With type()',
      difficulty: 'Easy',
      statement: 'Print type(10).__name__, type(3.14).__name__, and type("AI").__name__.',
      sampleInput: '',
      sampleOutput: 'int float str',
      stepsToSolve: [
        'Pass each value into type(val).__name__.',
      ],
      hint: '.__name__ gives clean "int", "float", "str" names.',
      starterCode: `# Step 1: Print type names of 10, 3.14, and "AI"
`,
      solutionCode: `print(type(10).__name__, type(3.14).__name__, type("AI").__name__)
`,
    },
    {
      id: 'py-2-p4',
      title: 'Extract Username From Email',
      difficulty: 'Easy',
      statement: 'Slice everything before "@" in email = "riya.mca@college.edu".',
      sampleInput: '',
      sampleOutput: 'Username: riya.mca',
      stepsToSolve: [
        'Find index of "@" using email.index("@") OR split at "@": email.split("@")[0].',
      ],
      hint: 'email[:email.index("@")] slices cleanly before "@".',
      starterCode: `email = "riya.mca@college.edu"
# Step 1: Extract username before @ and print
`,
      solutionCode: `email = "riya.mca@college.edu"
print("Username:", email[:email.index("@")])
`,
    },
    {
      id: 'py-2-p5',
      title: 'Every Second Character Slice',
      difficulty: 'Easy',
      statement: 'Use slice step [::2] on text = "ABCDEFGHIJ" to print indices 0, 2, 4, 6, 8.',
      sampleInput: '',
      sampleOutput: 'ACEGI',
      stepsToSolve: [
        'Apply text[::2].',
      ],
      hint: 'Slice format is [start:stop:step].',
      starterCode: `text = "ABCDEFGHIJ"
# Step 1: Print text[::2]
`,
      solutionCode: `text = "ABCDEFGHIJ"
print(text[::2])
`,
    },
    {
      id: 'py-2-p6',
      title: 'Last 4 Digits of Card Number',
      difficulty: 'Easy',
      statement: 'Given card = "4111222233339876", mask first 12 digits as **** and print last 4 using negative slicing [-4:].',
      sampleInput: '',
      sampleOutput: '****9876',
      stepsToSolve: [
        'Negative slice card[-4:] grabs last 4 characters.',
        'Prepend "****" using + or f-string.',
      ],
      hint: '"****" + card[-4:]',
      starterCode: `card = "4111222233339876"
# Step 1: Print **** + card[-4:]
`,
      solutionCode: `card = "4111222233339876"
print("****" + card[-4:])
`,
    },
    {
      id: 'py-2-p7',
      title: 'Count Word Occurrences With .count()',
      difficulty: 'Easy',
      statement: 'Count how many times "ai" appears in "learn ai, build ai, love ai".',
      sampleInput: '',
      sampleOutput: 'Count = 3',
      stepsToSolve: [
        'Call s.count("ai").',
      ],
      hint: 'Python strings have a built-in .count(sub) method.',
      starterCode: `s = "learn ai, build ai, love ai"
# Step 1: Print Count = s.count("ai")
`,
      solutionCode: `s = "learn ai, build ai, love ai"
print("Count =", s.count("ai"))
`,
    },
    {
      id: 'py-2-p8',
      title: 'Compound Interest With ** Power',
      difficulty: 'Medium',
      statement: 'Compute A = P * ((1 + R / 100) ** T) for P=1000, R=10, T=2 rounded to 2 decimals.',
      sampleInput: '',
      sampleOutput: 'Amount = 1210.00',
      stepsToSolve: [
        'Compute amt = p * ((1 + r / 100) ** t).',
        'Print with :.2f.',
      ],
      hint: 'Use ** for exponent T.',
      starterCode: `p, r, t = 1000, 10, 2
# Step 1: Compute Amount and print :.2f
`,
      solutionCode: `p, r, t = 1000, 10, 2
amt = p * ((1 + r / 100) ** t)
print(f"Amount = {amt:.2f}")
`,
    },
  ],

  'py-3-conditions': [
    {
      id: 'py-3-p3',
      title: 'Even or Odd One-Liner',
      difficulty: 'Easy',
      statement: 'Read integer n and print Even or Odd.',
      sampleInput: '17',
      sampleOutput: 'Odd',
      stepsToSolve: [
        'Check if n % 2 == 0 -> Even else Odd.',
      ],
      hint: 'Use n % 2 == 0.',
      starterCode: `n = int(input("Number: "))
# Step 1: Print Even or Odd
`,
      solutionCode: `n = int(input("Number: "))
print("Even" if n % 2 == 0 else "Odd")
`,
    },
    {
      id: 'py-3-p4',
      title: 'Leap Year Checker',
      difficulty: 'Easy',
      statement: 'Check if year 2024 is a Leap Year.',
      sampleInput: '',
      sampleOutput: '2024 is a Leap Year',
      stepsToSolve: [
        'Rule: (year % 400 == 0) or (year % 4 == 0 and year % 100 != 0).',
      ],
      hint: 'Use English words "and" / "or" in Python.',
      starterCode: `year = 2024
# Step 1: Check leap year rule and print
`,
      solutionCode: `year = 2024
if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
    print(f"{year} is a Leap Year")
else:
    print(f"{year} is NOT a Leap Year")
`,
    },
    {
      id: 'py-3-p5',
      title: 'Largest of Three Numbers',
      difficulty: 'Easy',
      statement: 'Find largest among a = 14, b = 39, c = 27 using if-elif-else.',
      sampleInput: '',
      sampleOutput: 'Largest = 39',
      stepsToSolve: [
        'if a >= b and a >= c: largest = a ...',
      ],
      hint: 'Chain with elif and else.',
      starterCode: `a, b, c = 14, 39, 27
# Step 1: Print Largest value
`,
      solutionCode: `a, b, c = 14, 39, 27
if a >= b and a >= c:
    largest = a
elif b >= a and b >= c:
    largest = b
else:
    largest = c
print("Largest =", largest)
`,
    },
    {
      id: 'py-3-p6',
      title: 'Vowel Checker Using "in"',
      difficulty: 'Easy',
      statement: 'Check whether ch = "E" is a vowel using `ch.lower() in "aeiou"`.',
      sampleInput: '',
      sampleOutput: 'E is a Vowel',
      stepsToSolve: [
        'Use Python\'s super-clean `in` operator on `"aeiou"`.',
      ],
      hint: 'ch.lower() in "aeiou" handles both uppercase and lowercase!',
      starterCode: `ch = "E"
# Step 1: Check ch.lower() in "aeiou"
`,
      solutionCode: `ch = "E"
if ch.lower() in "aeiou":
    print(f"{ch} is a Vowel")
else:
    print(f"{ch} is a Consonant")
`,
    },
    {
      id: 'py-3-p7',
      title: 'Password Strength Quick Validator',
      difficulty: 'Easy',
      statement: 'Check if len(pwd) >= 8 and prints "Strong" else "Too Short".',
      sampleInput: '',
      sampleOutput: 'Strong',
      stepsToSolve: [
        'Check len(pwd) >= 8 with if-else.',
      ],
      hint: 'len(string) gives character length.',
      starterCode: `pwd = "Sankalp2026"
# Step 1: Check length >= 8
`,
      solutionCode: `pwd = "Sankalp2026"
print("Strong" if len(pwd) >= 8 else "Too Short")
`,
    },
    {
      id: 'py-3-p8',
      title: 'Scholarship Tier Eligibility',
      difficulty: 'Medium',
      statement: 'If score >= 90 & attendance >= 85 print "Full Scholarship", elif score >= 75 print "Half", else "None".',
      sampleInput: '',
      sampleOutput: 'Full Scholarship',
      stepsToSolve: [
        'Use `and` in first if condition.',
      ],
      hint: 'if score >= 90 and attendance >= 85:',
      starterCode: `score, attendance = 92, 88
# Step 1: Print scholarship tier
`,
      solutionCode: `score, attendance = 92, 88
if score >= 90 and attendance >= 85:
    print("Full Scholarship")
elif score >= 75:
    print("Half Scholarship")
else:
    print("None")
`,
    },
  ],

  'py-4-loops': [
    {
      id: 'py-4-p3',
      title: 'Countdown From 5 to 1',
      difficulty: 'Easy',
      statement: 'Print 5 4 3 2 1 then "Blast Off!" using range(5, 0, -1).',
      sampleInput: '',
      sampleOutput: '5 4 3 2 1 Blast Off!',
      stepsToSolve: [
        'Use step -1 in range(5, 0, -1).',
        'Print numbers on same line with end=" ".',
      ],
      hint: 'print(i, end=" ") prints spaces instead of newlines.',
      starterCode: `# Step 1: Loop backwards range(5, 0, -1) and print Blast Off!
`,
      solutionCode: `for i in range(5, 0, -1):
    print(i, end=" ")
print("Blast Off!")
`,
    },
    {
      id: 'py-4-p4',
      title: 'Multiplication Table of 7',
      difficulty: 'Easy',
      statement: 'Print 7 x 1 = 7 up to 7 x 10 = 70 using for loop.',
      sampleInput: '',
      sampleOutput: '7 x 1 = 7 ... 7 x 10 = 70',
      stepsToSolve: [
        'Loop i in range(1, 11).',
        'Print f"7 x {i} = {7 * i}".',
      ],
      hint: 'range(1, 11) includes 1 through 10.',
      starterCode: `n = 7
# Step 1: Loop 1..10 and print multiplication rows
`,
      solutionCode: `n = 7
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
`,
    },
    {
      id: 'py-4-p5',
      title: 'Numbered Shopping List With enumerate()',
      difficulty: 'Easy',
      statement: 'Loop ["Books", "Laptop", "Pen"] with enumerate(..., start=1) and print "1. Books", etc.',
      sampleInput: '',
      sampleOutput: '1. Books\n2. Laptop\n3. Pen',
      stepsToSolve: [
        'for idx, item in enumerate(items, start=1): print(f"{idx}. {item}").',
      ],
      hint: 'start=1 begins numbering at 1 instead of 0.',
      starterCode: `items = ["Books", "Laptop", "Pen"]
# Step 1: Loop using enumerate(items, start=1)
`,
      solutionCode: `items = ["Books", "Laptop", "Pen"]
for idx, item in enumerate(items, start=1):
    print(f"{idx}. {item}")
`,
    },
    {
      id: 'py-4-p6',
      title: 'Reverse Digits Using While Loop',
      difficulty: 'Easy',
      statement: 'Reverse integer 4567 -> 7654 using a while loop.',
      sampleInput: '',
      sampleOutput: 'Reversed = 7654',
      stepsToSolve: [
        'While n > 0: rev = rev * 10 + (n % 10); n //= 10.',
      ],
      hint: 'Remember //= 10 integer floor division in Python!',
      starterCode: `n = 4567
rev = 0
# Step 1: While n > 0 build rev
`,
      solutionCode: `n = 4567
rev = 0
while n > 0:
    rev = rev * 10 + (n % 10)
    n //= 10
print("Reversed =", rev)
`,
    },
    {
      id: 'py-4-p7',
      title: 'Count Factors of 36',
      difficulty: 'Easy',
      statement: 'Print all divisors of 36 separated by spaces.',
      sampleInput: '',
      sampleOutput: '1 2 3 4 6 9 12 18 36',
      stepsToSolve: [
        'Loop i in range(1, 37).',
        'If 36 % i == 0 print i.',
      ],
      hint: 'Collect in list or print with end=" ".',
      starterCode: `n = 36
# Step 1: Print all divisors of n
`,
      solutionCode: `n = 36
divs = [str(i) for i in range(1, n + 1) if n % i == 0]
print(" ".join(divs))
`,
    },
    {
      id: 'py-4-p8',
      title: 'Prime Numbers Under 25',
      difficulty: 'Medium',
      statement: 'Print all prime numbers between 2 and 25.',
      sampleInput: '',
      sampleOutput: '2 3 5 7 11 13 17 19 23',
      stepsToSolve: [
        'For num in range(2, 26), check if any d in range(2, int(num**0.5)+1) divides num.',
      ],
      hint: 'Python\'s for-else runs the else branch ONLY when loop completes without `break`!',
      starterCode: `# Step 1: Collect and print primes from 2..25
`,
      solutionCode: `primes = []
for num in range(2, 26):
    for d in range(2, int(num ** 0.5) + 1):
        if num % d == 0:
            break
    else:
        primes.append(str(num))
print(" ".join(primes))
`,
    },
  ],

  'py-5-collections': [
    {
      id: 'py-5-p3',
      title: 'Squares Using List Comprehension',
      difficulty: 'Easy',
      statement: 'Build a list of squares for even numbers only from [1, 2, 3, 4, 5, 6].',
      sampleInput: '',
      sampleOutput: '[4, 16, 36]',
      stepsToSolve: [
        'Write [x * x for x in nums if x % 2 == 0].',
      ],
      hint: 'Syntax: [expr for x in list if condition].',
      starterCode: `nums = [1, 2, 3, 4, 5, 6]
# Step 1: Build even_squares using list comprehension
`,
      solutionCode: `nums = [1, 2, 3, 4, 5, 6]
even_squares = [x * x for x in nums if x % 2 == 0]
print(even_squares)
`,
    },
    {
      id: 'py-5-p4',
      title: 'Common Items Using Set Intersection',
      difficulty: 'Easy',
      statement: 'Find students attending both clubs: clubA = {"A","B","C"}, clubB = {"B","C","D"}.',
      sampleInput: '',
      sampleOutput: "['B', 'C']",
      stepsToSolve: [
        'Use `sorted(clubA & clubB)` to get intersection cleanly.',
      ],
      hint: '& finds elements present in BOTH sets!',
      starterCode: `clubA = {"A", "B", "C"}
clubB = {"B", "C", "D"}
# Step 1: Print sorted(clubA & clubB)
`,
      solutionCode: `clubA = {"A", "B", "C"}
clubB = {"B", "C", "D"}
print(sorted(clubA & clubB))
`,
    },
    {
      id: 'py-5-p5',
      title: 'Merge Two Dictionaries',
      difficulty: 'Easy',
      statement: 'Combine d1 = {"a": 1, "b": 2} and d2 = {"c": 3} using `{**d1, **d2}` or `d1 | d2`.',
      sampleInput: '',
      sampleOutput: "{'a': 1, 'b': 2, 'c': 3}",
      stepsToSolve: [
        'Use `merged = d1 | d2` (Python 3.9+) or `{**d1, **d2}`.',
      ],
      hint: 'Both {**d1, **d2} and d1 | d2 merge cleanly without changing d1.',
      starterCode: `d1 = {"a": 1, "b": 2}
d2 = {"c": 3}
# Step 1: Merge d1 and d2 and print
`,
      solutionCode: `d1 = {"a": 1, "b": 2}
d2 = {"c": 3}
merged = {**d1, **d2}
print(merged)
`,
    },
    {
      id: 'py-5-p6',
      title: 'Tuple Unpacking Swaps & Coords',
      difficulty: 'Easy',
      statement: 'Unpack point = (12, 35, 9) into x, y, z and print their sum.',
      sampleInput: '',
      sampleOutput: 'Sum = 56',
      stepsToSolve: [
        'x, y, z = point',
        'Print x + y + z.',
      ],
      hint: 'Left side must have exact same count of variables as tuple!',
      starterCode: `point = (12, 35, 9)
# Step 1: Unpack x, y, z = point and print Sum
`,
      solutionCode: `point = (12, 35, 9)
x, y, z = point
print("Sum =", x + y + z)
`,
    },
    {
      id: 'py-5-p7',
      title: 'Top Scorer From Dictionary',
      difficulty: 'Medium',
      statement: 'Find name of top scorer in scores = {"Aman": 82, "Neha": 96, "Kabir": 89}.',
      sampleInput: '',
      sampleOutput: 'Topper: Neha',
      stepsToSolve: [
        'Use `max(scores, key=scores.get)`.',
      ],
      hint: 'max(dict, key=dict.get) finds the key whose value is largest!',
      starterCode: `scores = {"Aman": 82, "Neha": 96, "Kabir": 89}
# Step 1: Print Topper using max(scores, key=scores.get)
`,
      solutionCode: `scores = {"Aman": 82, "Neha": 96, "Kabir": 89}
print("Topper:", max(scores, key=scores.get))
`,
    },
    {
      id: 'py-5-p8',
      title: 'Second Largest Unique Number',
      difficulty: 'Medium',
      statement: 'Find second largest unique number in [10, 40, 20, 40, 30].',
      sampleInput: '',
      sampleOutput: 'Second Largest = 30',
      stepsToSolve: [
        'Deduplicate & sort with `unique_sorted = sorted(set(nums))`.',
        'Print second last item `unique_sorted[-2]`.',
      ],
      hint: 'sorted(set(nums)) removes duplicates and sorts ascending in 1 expression!',
      starterCode: `nums = [10, 40, 20, 40, 30]
# Step 1: Sort unique values and pick [-2]
`,
      solutionCode: `nums = [10, 40, 20, 40, 30]
unique_sorted = sorted(set(nums))
print("Second Largest =", unique_sorted[-2])
`,
    },
  ],

  'py-6-functions': [
    {
      id: 'py-6-p3',
      title: 'Default Greeting Parameter',
      difficulty: 'Easy',
      statement: 'Write greet(name, msg="Welcome") and test with 1 and 2 arguments.',
      sampleInput: '',
      sampleOutput: 'Welcome, Aarav\nGood Morning, Riya',
      stepsToSolve: [
        'def greet(name, msg="Welcome"): print(f"{msg}, {name}")',
      ],
      hint: 'Default values sit right in def parameters.',
      starterCode: `# Step 1: Define greet(name, msg="Welcome") and call twice
`,
      solutionCode: `def greet(name, msg="Welcome"):
    print(f"{msg}, {name}")

greet("Aarav")
greet("Riya", "Good Morning")
`,
    },
    {
      id: 'py-6-p4',
      title: 'Check Palindrome Function',
      difficulty: 'Easy',
      statement: 'Write is_pal(word) returning True/False ignoring case.',
      sampleInput: '',
      sampleOutput: 'True\nFalse',
      stepsToSolve: [
        's = word.lower(); return s == s[::-1]',
      ],
      hint: 'Slice backwards with [::-1].',
      starterCode: `def is_pal(word):
    # Step 1: Return True if palindrome
    pass

print(is_pal("Level"))
print(is_pal("Code"))
`,
      solutionCode: `def is_pal(word):
    s = word.lower()
    return s == s[::-1]

print(is_pal("Level"))
print(is_pal("Code"))
`,
    },
    {
      id: 'py-6-p5',
      title: 'Filter Even Numbers With lambda + filter()',
      difficulty: 'Easy',
      statement: 'Use filter(lambda x: x % 2 == 0, nums) to keep even numbers from [1..8].',
      sampleInput: '',
      sampleOutput: '[2, 4, 6, 8]',
      stepsToSolve: [
        'Wrap filter(...) inside list(...) to display it cleanly.',
      ],
      hint: 'list(filter(lambda x: x % 2 == 0, nums))',
      starterCode: `nums = [1, 2, 3, 4, 5, 6, 7, 8]
# Step 1: Print list of even numbers using filter + lambda
`,
      solutionCode: `nums = [1, 2, 3, 4, 5, 6, 7, 8]
print(list(filter(lambda x: x % 2 == 0, nums)))
`,
    },
    {
      id: 'py-6-p6',
      title: 'Keyword Arguments (**kwargs) Profile Printer',
      difficulty: 'Medium',
      statement: 'Write show_profile(**info) printing each key: value pair passed in.',
      sampleInput: '',
      sampleOutput: 'name: Ananya\nsem: 1',
      stepsToSolve: [
        'def show_profile(**info): loops for k, v in info.items().',
      ],
      hint: '**kwargs packs named arguments into a dictionary!',
      starterCode: `def show_profile(**info):
    # Step 1: Loop info.items() and print k: v
    pass

show_profile(name="Ananya", sem=1)
`,
      solutionCode: `def show_profile(**info):
    for k, v in info.items():
        print(f"{k}: {v}")

show_profile(name="Ananya", sem=1)
`,
    },
    {
      id: 'py-6-p7',
      title: 'Recursive Power Calculation',
      difficulty: 'Easy',
      statement: 'Write recursive power(base, exp) to calculate 3^4 = 81.',
      sampleInput: '',
      sampleOutput: '81',
      stepsToSolve: [
        'Base case: if exp == 0: return 1.',
        'Return base * power(base, exp - 1).',
      ],
      hint: 'Every recursive step shrinks exp by 1.',
      starterCode: `def power(base, exp):
    # Step 1: Base case exp == 0 returns 1, else base * power(base, exp - 1)
    pass

print(power(3, 4))
`,
      solutionCode: `def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)

print(power(3, 4))
`,
    },
    {
      id: 'py-6-p8',
      title: 'Min & Max Tuple Return Helper',
      difficulty: 'Easy',
      statement: 'Write bounds(arr) returning (min(arr), max(arr)) and unpack both.',
      sampleInput: '',
      sampleOutput: 'Low = 5, High = 91',
      stepsToSolve: [
        'return min(arr), max(arr)',
        'lo, hi = bounds([12, 5, 91, 34])',
      ],
      hint: 'Python functions return comma-separated values as a tuple automatically.',
      starterCode: `def bounds(arr):
    return min(arr), max(arr)

# Step 1: Unpack lo, hi = bounds([12, 5, 91, 34]) and print
`,
      solutionCode: `def bounds(arr):
    return min(arr), max(arr)

lo, hi = bounds([12, 5, 91, 34])
print(f"Low = {lo}, High = {hi}")
`,
    },
  ],

  'py-7-oop-exceptions': [
    {
      id: 'py-7-p3',
      title: 'BankAccount With Deposit & Withdraw',
      difficulty: 'Easy',
      statement: 'Create BankAccount with balance=1000, deposit(amt), withdraw(amt) blocking overdrafts.',
      sampleInput: '',
      sampleOutput: 'Balance = 1300',
      stepsToSolve: [
        'Store self.balance in __init__.',
        'In withdraw, only subtract if amt <= self.balance.',
      ],
      hint: 'Guard withdraw with if amt <= self.balance.',
      starterCode: `class BankAccount:
    def __init__(self, bal=1000):
        self.balance = bal
    # Step 1: Add deposit(self, amt) and withdraw(self, amt)

acc = BankAccount()
acc.deposit(500)
acc.withdraw(200)
print("Balance =", acc.balance)
`,
      solutionCode: `class BankAccount:
    def __init__(self, bal=1000):
        self.balance = bal
    def deposit(self, amt):
        self.balance += amt
    def withdraw(self, amt):
        if amt <= self.balance:
            self.balance -= amt
        else:
            print("Insufficient funds")

acc = BankAccount()
acc.deposit(500)
acc.withdraw(200)
print("Balance =", acc.balance)
`,
    },
    {
      id: 'py-7-p4',
      title: 'Inheritance: Person -> Student',
      difficulty: 'Easy',
      statement: 'Create Person(name), inherit Student(name, roll) using super().__init__(name).',
      sampleInput: '',
      sampleOutput: 'Rohan (Roll 42)',
      stepsToSolve: [
        'class Student(Person): calls super().__init__(name).',
      ],
      hint: 'super().__init__(name) initializes parent attributes.',
      starterCode: `class Person:
    def __init__(self, name):
        self.name = name

# Step 1: class Student(Person) adding roll and print "Rohan (Roll 42)"
`,
      solutionCode: `class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, roll):
        super().__init__(name)
        self.roll = roll

s = Student("Rohan", 42)
print(f"{s.name} (Roll {s.roll})")
`,
    },
    {
      id: 'py-7-p5',
      title: 'Safe Dictionary Lookup Try/Except KeyError',
      difficulty: 'Easy',
      statement: 'Access prices["Mango"] inside try/except KeyError and handle missing fruit safely.',
      sampleInput: '',
      sampleOutput: 'Mango not in stock',
      stepsToSolve: [
        'Wrap print(prices["Mango"]) inside try.',
        'Catch KeyError and print message.',
      ],
      hint: 'except KeyError: runs when key isn\'t found.',
      starterCode: `prices = {"Apple": 120, "Banana": 50}
# Step 1: Try reading prices["Mango"] safely
`,
      solutionCode: `prices = {"Apple": 120, "Banana": 50}
try:
    print(prices["Mango"])
except KeyError:
    print("Mango not in stock")
`,
    },
    {
      id: 'py-7-p6',
      title: 'Raise Custom ValueError on Negative Marks',
      difficulty: 'Medium',
      statement: 'Write validate_marks(m) raising ValueError if m < 0 or m > 100, and catch it cleanly.',
      sampleInput: '',
      sampleOutput: 'Error: Invalid marks!',
      stepsToSolve: [
        'if not (0 <= m <= 100): raise ValueError("Invalid marks!")',
        'Call validate_marks(120) inside try/except ValueError as e.',
      ],
      hint: 'raise ValueError("Invalid marks!") stops bad input immediately.',
      starterCode: `def validate_marks(m):
    # Step 1: raise ValueError if outside 0..100
    pass

# Step 2: Test validate_marks(120) inside try/except
`,
      solutionCode: `def validate_marks(m):
    if not (0 <= m <= 100):
        raise ValueError("Invalid marks!")
    print("Valid:", m)

try:
    validate_marks(120)
except ValueError as e:
    print("Error:", e)
`,
    },
    {
      id: 'py-7-p7',
      title: 'Method Overriding Polymorphism',
      difficulty: 'Easy',
      statement: 'Define Shape.area() and override Circle(r).area() returning 3.14 * r * r.',
      sampleInput: '',
      sampleOutput: 'Circle Area = 78.5',
      stepsToSolve: [
        'class Circle(Shape) redefines def area(self).',
      ],
      hint: 'Child method with same name overrides parent method.',
      starterCode: `class Shape:
    def area(self):
        return 0

# Step 1: Define Circle(Shape) with radius r and area()
`,
      solutionCode: `class Shape:
    def area(self):
        return 0

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return 3.14 * self.r * self.r

c = Circle(5)
print("Circle Area =", c.area())
`,
    },
    {
      id: 'py-7-p8',
      title: 'Try / Except / Finally Demo',
      difficulty: 'Easy',
      statement: 'Execute safe division 10 / 0 with finally block always printing "Done".',
      sampleInput: '',
      sampleOutput: 'Blocked\nDone',
      stepsToSolve: [
        'Add finally: print("Done") after except ZeroDivisionError.',
      ],
      hint: 'finally ALWAYS runs even after errors.',
      starterCode: `# Step 1: Wrap 10 / 0 in try / except ZeroDivisionError / finally
`,
      solutionCode: `try:
    print(10 / 0)
except ZeroDivisionError:
    print("Blocked")
finally:
    print("Done")
`,
    },
  ],

  'py-8-exam-pythonic': [
    {
      id: 'py-8-p3',
      title: 'Flatten 2D Matrix to 1D List',
      difficulty: 'Easy',
      statement: 'Flatten [[1, 2], [3, 4], [5, 6]] into [1, 2, 3, 4, 5, 6].',
      sampleInput: '',
      sampleOutput: '[1, 2, 3, 4, 5, 6]',
      stepsToSolve: [
        'Nested comprehension: `[val for row in mat for val in row]`.',
      ],
      hint: 'Outer loop comes first inside comprehension!',
      starterCode: `mat = [[1, 2], [3, 4], [5, 6]]
# Step 1: Flatten mat into a 1D list and print
`,
      solutionCode: `mat = [[1, 2], [3, 4], [5, 6]]
flat = [val for row in mat for val in row]
print(flat)
`,
    },
    {
      id: 'py-8-p4',
      title: 'Row-Wise Sum of Matrix',
      difficulty: 'Easy',
      statement: 'Print sum of each row inside [[1, 2, 3], [4, 5, 6], [7, 8, 9]].',
      sampleInput: '',
      sampleOutput: '[6, 15, 24]',
      stepsToSolve: [
        '[sum(row) for row in mat]',
      ],
      hint: 'sum(row) totals every row list cleanly.',
      starterCode: `mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
# Step 1: Compute [sum(row) for row in mat]
`,
      solutionCode: `mat = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print([sum(row) for row in mat])
`,
    },
    {
      id: 'py-8-p5',
      title: 'Longest Word in a Sentence',
      difficulty: 'Easy',
      statement: 'Find the longest word inside "Python makes problem solving fun".',
      sampleInput: '',
      sampleOutput: 'Longest: problem',
      stepsToSolve: [
        'Split sentence with .split() and pass key=len into max().',
      ],
      hint: 'max(sentence.split(), key=len)',
      starterCode: `sentence = "Python makes problem solving fun"
# Step 1: Find longest word using max(..., key=len)
`,
      solutionCode: `sentence = "Python makes problem solving fun"
print("Longest:", max(sentence.split(), key=len))
`,
    },
    {
      id: 'py-8-p6',
      title: 'Two Sum in Python (O(n) Dict)',
      difficulty: 'Medium',
      statement: 'Find indices of [2, 7, 11, 15] adding up to 9.',
      sampleInput: '',
      sampleOutput: '[0, 1]',
      stepsToSolve: [
        'Keep dict `seen = {}`.',
        'For i, val in enumerate(nums): check if (target - val) in seen.',
      ],
      hint: 'seen[val] = i saves index of each seen element.',
      starterCode: `nums, target = [2, 7, 11, 15], 9
seen = {}
# Step 1: Loop enumerate(nums) and check target - val in seen
`,
      solutionCode: `nums, target = [2, 7, 11, 15], 9
seen = {}
for i, val in enumerate(nums):
    need = target - val
    if need in seen:
        print([seen[need], i])
        break
    seen[val] = i
`,
    },
    {
      id: 'py-8-p7',
      title: 'Zip Two Lists Into Dictionary',
      difficulty: 'Easy',
      statement: 'Combine keys = ["OS", "DBMS", "Java"] and marks = [88, 92, 95] into one dict using zip().',
      sampleInput: '',
      sampleOutput: "{'OS': 88, 'DBMS': 92, 'Java': 95}",
      stepsToSolve: [
        'Pass zip(keys, marks) straight into dict(...).',
      ],
      hint: 'dict(zip(keys, marks)) builds it in one expression!',
      starterCode: `keys = ["OS", "DBMS", "Java"]
marks = [88, 92, 95]
# Step 1: Print dict(zip(keys, marks))
`,
      solutionCode: `keys = ["OS", "DBMS", "Java"]
marks = [88, 92, 95]
print(dict(zip(keys, marks)))
`,
    },
    {
      id: 'py-8-p8',
      title: 'Move Zeros to End of List',
      difficulty: 'Medium',
      statement: 'Move all 0s in [0, 1, 0, 3, 12] to the end while keeping order of non-zeros.',
      sampleInput: '',
      sampleOutput: '[1, 3, 12, 0, 0]',
      stepsToSolve: [
        'Filter non_zeros = [x for x in nums if x != 0].',
        'Append [0] * nums.count(0).',
      ],
      hint: 'non_zeros + [0] * nums.count(0)',
      starterCode: `nums = [0, 1, 0, 3, 12]
# Step 1: Keep non-zeros first, append trailing zeros
`,
      solutionCode: `nums = [0, 1, 0, 3, 12]
res = [x for x in nums if x != 0] + [0] * nums.count(0)
print(res)
`,
    },
  ],
};
