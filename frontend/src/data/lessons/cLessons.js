export const cLessons = [
  {
    id: 'c-0-zero-start',
    number: 0,
    title: 'How Coding Works & Your Very First Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'A computer program is simply a list of clear instructions you give to a computer, written top to bottom. Unlike humans, computers cannot guess what you mean — so programming languages use exact spelling and punctuation (called Syntax).',
    analogy:
      'Think of coding like writing a food recipe card for a robot chef. If you skip "Step 1: Turn on stove" or write confusing instructions, the robot stops and shows an error. When your steps are exact, the robot cooks your dish every single time.',
    whyWeNeedIt:
      'Every app, game, ATM machine, and operating system works by reading lines of code one by one. Once you understand how 5 simple lines print text to the screen, you already know how every C program starts.',
    keyPoints: [
      'Code always runs top-to-bottom inside main() — like reading a page from line 1 downwards.',
      'A Terminal (black/console box below) is where the computer displays its answers back to you.',
      'Compiler = translator that checks your grammar BEFORE running. If anything is misspelled, it warns you politely.',
      'In C, almost every command line ends with a semicolon ; (think of ; as a full stop "." in English).',
    ],
    syntaxTitle: 'Minimum 5-Line Skeleton of Every C Program',
    syntax: `#include <stdio.h>

int main() {
    printf("Hello World!\\n");
    return 0;
}`,
    syntaxBreakdown: [
      { token: '#include <stdio.h>', desc: 'Opens the Standard Input/Output toolbox so you can use printf() to show text on screen.' },
      { token: 'int main()', desc: 'The front door of your program. C ALWAYS begins reading right here.' },
      { token: '{  and  }', desc: 'Curly brackets work like "Start Block" and "End Block" — all your steps live inside them.' },
      { token: 'printf("...");', desc: 'Stands for "print formatted". Anything inside double quotes "..." gets shown on screen.' },
      { token: '; (semicolon)', desc: 'Full stop at the end of a command. Missing ; is the #1 mistake beginners make!' },
      { token: 'return 0;', desc: 'Tells the computer "All finished, 0 errors!" and closes cleanly.' },
    ],
    commonErrors: [
      {
        mistake: 'printf("Hello")   // forgot semicolon',
        why: 'Computer does not know where that sentence ended before the next line.',
        fix: 'Add ; at the end: printf("Hello");',
      },
      {
        mistake: 'Printf("Hello");   // capital P',
        why: 'C treats capital and small letters as totally different words.',
        fix: 'Always write small letters: printf("Hello"); and int main()',
      },
      {
        mistake: 'printf(Hello);   // missing quotes',
        why: 'Without double quotes "...", C thinks Hello is a secret variable name instead of plain words.',
        fix: 'Wrap normal English words inside double quotes: printf("Hello");',
      },
    ],
    exampleTitle: 'My Very First 3 Messages',
    exampleExplanation:
      'This small program prints three short lines on screen. Notice how every line ends with ; and uses \\n to press "Enter" for the next line.',
    exampleCode: `#include <stdio.h>

int main() {
    printf("Welcome to Coding!\\n");
    printf("Computers follow instructions line by line.\\n");
    printf("Line 3: You just ran real C code!\\n");
    return 0;
}`,
    expectedOutput: `Welcome to Coding!
Computers follow instructions line by line.
Line 3: You just ran real C code!`,
    lineByLine: [
      { line: '#include <stdio.h>', meaning: 'Loads C\'s screen printing tools (without this, printf won\'t work).' },
      { line: 'int main() {', meaning: 'Computer starts here and opens the main instruction block.' },
      { line: '    printf("Welcome to Coding!\\n");', meaning: 'Prints "Welcome to Coding!" on screen and moves cursor to next line because of \\n.' },
      { line: '    printf("Computers follow instructions line by line.\\n");', meaning: 'Prints the second sentence on a fresh line.' },
      { line: '    printf("Line 3: You just ran real C code!\\n");', meaning: 'Prints the third line.' },
      { line: '    return 0;', meaning: 'Safely ends main() and reports zero errors.' },
      { line: '}', meaning: 'Closes the main instruction block.' },
    ],
    dryRunSteps: [
      'Computer enters main() at line 3.',
      'Line 4 runs -> Terminal displays: Welcome to Coding!',
      'Line 5 runs -> Terminal displays: Computers follow instructions line by line.',
      'Line 6 runs -> Terminal displays: Line 3: You just ran real C code!',
      'Line 7 runs -> return 0 finishes the program cleanly.',
    ],
    practicePrograms: [
      {
        id: 'c-0-p1',
        title: 'Warm-Up: Say Hello With Your Name',
        difficulty: 'Easy',
        statement:
          'Even if you have never coded before: replace Friend with your own name inside double quotes and press Run Code.',
        sampleInput: '',
        sampleOutput: 'Hello, Aarav! Today I started coding.',
        stepsToSolve: [
          'Click "Solve in Editor" below to load the ready-made starter code.',
          'Find the word Friend inside double quotes "...".',
          'Change Friend to your own name (keep the quotes and ; intact).',
          'Press Run Code and watch your sentence appear in the terminal!',
        ],
        hint: 'Only change the letters inside "...", never delete the quotes or semicolon ;',
        starterCode: `#include <stdio.h>

int main() {
    // Step 1: Replace Friend with your own name below
    printf("Hello, Friend! Today I started coding.\\n");
    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    printf("Hello, Aarav! Today I started coding.\\n");
    return 0;
}`,
      },
      {
        id: 'c-0-p2',
        title: 'Write Two Lines Using \\n',
        difficulty: 'Easy',
        statement:
          'Print "Line 1: Learning C" and then on the next line print "Line 2: Step by Step".',
        sampleInput: '',
        sampleOutput: 'Line 1: Learning C\nLine 2: Step by Step',
        stepsToSolve: [
          'Line 1 is already printed using printf().',
          'Click below Step 2 in the editor.',
          'Type: printf("Line 2: Step by Step\\n");',
          'Check that both double quotes "..." and the ; semicolon at the end are present.',
        ],
        hint: 'Copy the exact style of the first printf() line and change the words inside quotes.',
        starterCode: `#include <stdio.h>

int main() {
    printf("Line 1: Learning C\\n");
    // Step 2: Write one more printf() line below to print "Line 2: Step by Step"
    

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    printf("Line 1: Learning C\\n");
    printf("Line 2: Step by Step\\n");
    return 0;
}`,
      },
      {
        id: 'c-0-p3',
        title: 'Let Computer Do Quick Math',
        difficulty: 'Easy',
        statement:
          'Without creating variables yet, print the result of 25 + 15 using %d inside printf().',
        sampleInput: '',
        sampleOutput: '25 + 15 = 40',
        stepsToSolve: [
          '%d acts like a blank box inside quotes where a whole number gets pasted.',
          'After the closing quote and comma, write 25 + 15.',
          'Computer solves 25 + 15 = 40 and puts 40 into %d!',
        ],
        hint: 'Write: printf("25 + 15 = %d\\n", 25 + 15);',
        starterCode: `#include <stdio.h>

int main() {
    // Step 1: Put 25 + 15 after the comma so %d displays the answer 40
    printf("25 + 15 = %d\\n", 0);
    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    printf("25 + 15 = %d\\n", 25 + 15);
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-1-basics',
    number: 1,
    title: 'Program Structure, printf & scanf',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'printf() sends output FROM the computer TO your screen, while scanf() takes input FROM your keyboard INTO a storage box (variable) inside computer memory.',
    analogy:
      'printf() is a loudspeaker speaking to the user. scanf() is an open basket waiting for the user to drop a number in, and &num tells C the exact locker number where that basket sits.',
    whyWeNeedIt:
      'Real programs do not just repeat fixed text — a calculator, ATM, or login page must ask the user for numbers or passwords and respond dynamically.',
    keyPoints: [
      'Every statement in C must end with a semicolon (;).',
      'Always use & (address-of operator) before variable names inside scanf() (except strings).',
      '%d tells printf/scanf: "expect a whole number (integer)".',
      'C is case-sensitive: main and Main are completely different words.',
    ],
    syntaxTitle: 'Basic C Input/Output Syntax',
    syntax: `#include <stdio.h>

int main() {
    int num;
    printf("Enter a number: ");
    scanf("%d", &num);
    printf("You entered: %d\\n", num);
    return 0;
}`,
    syntaxBreakdown: [
      { token: '#include <stdio.h>', desc: 'Includes standard input/output library for printf() and scanf().' },
      { token: 'int num;', desc: 'Creates an empty integer storage box named num.' },
      { token: 'printf("...")', desc: 'Prints text prompt so user knows what to type.' },
      { token: 'scanf("%d", &num)', desc: 'Reads a whole number typed by user and places it into locker &num.' },
      { token: 'return 0;', desc: 'Signals to the operating system that program finished cleanly.' },
    ],
    commonErrors: [
      {
        mistake: 'scanf("%d", num);   // missing &',
        why: 'Without &, scanf does not know WHERE in memory to save the typed number — the program crashes.',
        fix: 'Always write & before the variable: scanf("%d", &num);',
      },
      {
        mistake: 'Using scanf() without prompting first',
        why: 'User sees a blinking cursor with no message and gets confused about what to type.',
        fix: 'Always write a friendly printf("Enter a number: "); right before scanf().',
      },
    ],
    exampleTitle: 'Sum of Two Numbers',
    exampleExplanation:
      'Creates two integer boxes (a and b), adds them into a third box called sum, and displays all three cleanly.',
    exampleCode: `#include <stdio.h>

int main() {
    int a = 15, b = 25;
    int sum = a + b;

    printf("First Number  : %d\\n", a);
    printf("Second Number : %d\\n", b);
    printf("Total Sum     : %d\\n", sum);
    return 0;
}`,
    expectedOutput: `First Number  : 15
Second Number : 25
Total Sum     : 40`,
    lineByLine: [
      { line: '#include <stdio.h>', meaning: 'Loads input/output library so printf works.' },
      { line: 'int main() {', meaning: 'Program execution begins here.' },
      { line: '    int a = 15, b = 25;', meaning: 'Creates box "a" storing 15, and box "b" storing 25.' },
      { line: '    int sum = a + b;', meaning: 'Reads values inside a and b (15 + 25 = 40) and saves 40 into box "sum".' },
      { line: '    printf("First Number  : %d\\n", a);', meaning: 'Replaces %d with value of a (15) and prints it.' },
      { line: '    printf("Second Number : %d\\n", b);', meaning: 'Replaces %d with value of b (25) and prints it.' },
      { line: '    printf("Total Sum     : %d\\n", sum);', meaning: 'Replaces %d with value of sum (40) and prints it.' },
      { line: '    return 0;', meaning: 'Ends main() cleanly.' },
    ],
    dryRunSteps: [
      'Memory boxes created: a = 15, b = 25.',
      'a + b computes 15 + 25 = 40, stored in sum = 40.',
      'First printf prints: First Number  : 15',
      'Second printf prints: Second Number : 25',
      'Third printf prints: Total Sum     : 40',
    ],
    practicePrograms: [
      {
        id: 'c-1-p1',
        title: 'Print Student ID Card',
        difficulty: 'Easy',
        statement: 'Write a C program to print your Name, Course (MCA), and Roll Number on three separate lines using printf().',
        sampleInput: '',
        sampleOutput: 'Name: Aarav\nCourse: MCA Semester 1\nRoll No: 101',
        stepsToSolve: [
          'Call printf("Name: Aarav\\n"); for the first line.',
          'Call printf("Course: MCA Semester 1\\n"); for the second line.',
          'Call printf("Roll No: 101\\n"); for the third line.',
        ],
        hint: 'Use \\n at the end of each line inside double quotes of printf().',
        starterCode: `#include <stdio.h>

int main() {
    // Step 1: Print Name line
    // Step 2: Print Course line
    // Step 3: Print Roll No line
    
    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    printf("Name: Aarav\\n");
    printf("Course: MCA Semester 1\\n");
    printf("Roll No: 101\\n");
    return 0;
}`,
      },
      {
        id: 'c-1-p2',
        title: 'Swap Two Numbers Using Third Variable',
        difficulty: 'Easy',
        statement: 'Read two integers a and b using scanf(), swap their values using a temporary variable temp, and print them.',
        sampleInput: '10\n20',
        sampleOutput: 'Before Swap: a = 10, b = 20\nAfter Swap: a = 20, b = 10',
        stepsToSolve: [
          'Imagine holding tea in cup a and coffee in cup b — you need an empty cup temp to swap them!',
          'Step 1: Print "Before Swap" values using %d.',
          'Step 2: Pour a into temp -> temp = a;',
          'Step 3: Pour b into a -> a = b;',
          'Step 4: Pour temp into b -> b = temp; and print "After Swap".',
        ],
        hint: 'Save a into temp first: temp = a; a = b; b = temp;',
        starterCode: `#include <stdio.h>

int main() {
    int a, b, temp;
    printf("Enter value of a: ");
    scanf("%d", &a);
    printf("Enter value of b: ");
    scanf("%d", &b);

    // Step 1: Print Before Swap
    // Step 2: Copy a into temp, b into a, temp into b
    // Step 3: Print After Swap

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int a, b, temp;
    printf("Enter value of a: ");
    scanf("%d", &a);
    printf("Enter value of b: ");
    scanf("%d", &b);

    printf("Before Swap: a = %d, b = %d\\n", a, b);
    temp = a;
    a = b;
    b = temp;
    printf("After Swap: a = %d, b = %d\\n", a, b);
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-2-datatypes',
    number: 2,
    title: 'Variables, Data Types & Operators',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'A variable is a named container in memory that stores a value you can read or update later. A Data Type tells C what kind of item fits inside that container (whole number, decimal number, or single character).',
    analogy:
      'Just like a kitchen keeps sugar in one labeled jar, salt in another, and milk in a bottle, C uses "int" jars for whole numbers (10, -5), "float" bottles for decimals (3.14, 98.6), and "char" boxes for single letters (\'A\').',
    whyWeNeedIt:
      'If you store salary or temperature (with decimals like 36.6) in a whole-number int box, C chops off the ".6"! Picking the right type protects your calculations.',
    keyPoints: [
      'int (%d) stores whole numbers; float (%f) stores decimals; double (%lf) stores high-precision decimals; char (%c) stores one character in single quotes.',
      'Integer division drops decimals: 5 / 2 gives 2, whereas 5.0 / 2 gives 2.5!',
      'Modulo operator % gives the remainder after division (10 % 3 == 1). Helpful for Even/Odd checks.',
      'Use %.2f in printf() to cleanly show only 2 decimal digits (e.g., 78.54).',
    ],
    syntaxTitle: 'C Data Types & Format Specifiers',
    syntax: `int age = 21;            // print with %d
float pi = 3.14;         // print with %f or %.2f
double salary = 55420.5; // print with %lf
char grade = 'A';        // single quotes! print with %c`,
    syntaxBreakdown: [
      { token: 'int / %d', desc: 'Whole numbers only (e.g., 0, 21, -7). No decimal point allowed.' },
      { token: 'float / %.2f', desc: 'Decimal numbers rounded cleanly to 2 places when printed with %.2f.' },
      { token: 'char / %c', desc: 'Single letter/symbol wrapped in SINGLE quotes like \'A\'.' },
      { token: '+, -, *, /, %', desc: 'Add, subtract, multiply, divide, and remainder (modulo).' },
    ],
    commonErrors: [
      {
        mistake: 'int x = 5 / 2;   // Expecting 2.5',
        why: 'When BOTH numbers are int, C gives an int answer (2) and silently throws away .5.',
        fix: 'Make at least one number decimal: 5.0 / 2 gives 2.5!',
      },
      {
        mistake: 'char g = "A";   // Double quotes for char',
        why: 'Double quotes "..." mean a multi-letter String; single letters need single quotes \'A\'.',
        fix: 'Use single quotes: char g = \'A\';',
      },
    ],
    exampleTitle: 'Circle Area & Circumference',
    exampleExplanation:
      'Uses float variables to calculate circle geometry with 2-decimal formatting.',
    exampleCode: `#include <stdio.h>

int main() {
    float radius = 5.0;
    float pi = 3.14159;

    float area = pi * radius * radius;
    float circumference = 2 * pi * radius;

    printf("Radius        : %.2f\\n", radius);
    printf("Area          : %.2f\\n", area);
    printf("Circumference : %.2f\\n", circumference);
    return 0;
}`,
    expectedOutput: `Radius        : 5.00
Area          : 78.54
Circumference : 31.42`,
    lineByLine: [
      { line: 'float radius = 5.0;', meaning: 'Creates decimal box "radius" with value 5.0.' },
      { line: 'float pi = 3.14159;', meaning: 'Creates decimal box "pi" with 3.14159.' },
      { line: 'float area = pi * radius * radius;', meaning: 'Multiplies 3.14159 * 5.0 * 5.0 = 78.53975 and stores in "area".' },
      { line: 'float circumference = 2 * pi * radius;', meaning: 'Computes 2 * 3.14159 * 5.0 = 31.4159 and stores in "circumference".' },
      { line: 'printf("Radius        : %.2f\\n", radius);', meaning: 'Prints radius rounded to 2 decimal places (5.00).' },
      { line: 'printf("Area          : %.2f\\n", area);', meaning: 'Prints area rounded to 2 decimal places (78.54).' },
      { line: 'printf("Circumference : %.2f\\n", circumference);', meaning: 'Prints circumference rounded to 2 decimal places (31.42).' },
    ],
    dryRunSteps: [
      'radius holds 5.0, pi holds 3.14159.',
      'area becomes 78.53975.',
      'circumference becomes 31.4159.',
      '%.2f formats each float neatly to 2 decimals on screen.',
    ],
    practicePrograms: [
      {
        id: 'c-2-p1',
        title: 'Celsius to Fahrenheit Converter',
        difficulty: 'Easy',
        statement: 'Read temperature in Celsius (float) and convert it to Fahrenheit using formula: F = (C * 9.0 / 5.0) + 32.',
        sampleInput: '37',
        sampleOutput: 'Fahrenheit = 98.60',
        stepsToSolve: [
          'Variables c and f are already declared and c is read using scanf("%f", &c).',
          'Write the formula: f = (c * 9.0 / 5.0) + 32;',
          'Notice 9.0 / 5.0 keeps decimals (1.8), instead of integer 9 / 5 (1)!',
          'Print result with printf("Fahrenheit = %.2f\\n", f);',
        ],
        hint: 'Use 9.0 / 5.0 so integer division does not truncate to 1!',
        starterCode: `#include <stdio.h>

int main() {
    float c, f;
    printf("Enter Celsius: ");
    scanf("%f", &c);
    // Step 1: Compute f = (c * 9.0 / 5.0) + 32;
    // Step 2: Print Fahrenheit using %.2f

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    float c, f;
    printf("Enter Celsius: ");
    scanf("%f", &c);
    f = (c * 9.0 / 5.0) + 32;
    printf("Fahrenheit = %.2f\\n", f);
    return 0;
}`,
      },
      {
        id: 'c-2-p2',
        title: 'Simple Interest Calculator',
        difficulty: 'Easy',
        statement: 'Input Principal (P), Rate (R), and Time (T), then calculate Simple Interest = (P * R * T) / 100.',
        sampleInput: '1000 5 2',
        sampleOutput: 'Simple Interest = 100.00',
        stepsToSolve: [
          'Input p, r, t using scanf (already written).',
          'Compute si = (p * r * t) / 100.0;',
          'Print "Simple Interest = %.2f\\n" passing si.',
        ],
        hint: 'Multiply p * r * t first in parentheses, then divide by 100.0.',
        starterCode: `#include <stdio.h>

int main() {
    float p, r, t, si;
    printf("Enter Principal, Rate and Time: ");
    scanf("%f %f %f", &p, &r, &t);
    // Step 1: Compute si
    // Step 2: Print result

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    float p, r, t, si;
    printf("Enter Principal, Rate and Time: ");
    scanf("%f %f %f", &p, &r, &t);
    si = (p * r * t) / 100.0;
    printf("Simple Interest = %.2f\\n", si);
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-3-conditions',
    number: 3,
    title: 'Conditionals: if-else & switch',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Conditional statements let your program ask a Yes/No question and choose ONE path to follow while skipping the rest.',
    analogy:
      'Look at a traffic signal: IF light is Green -> go; ELSE IF Yellow -> slow down; ELSE -> stop. Your code makes decisions the exact same way!',
    whyWeNeedIt:
      'Without if-else, every run would do the exact same thing. Conditionals power Pass/Fail grades, OTP checks, discounts, and ATM PIN checks.',
    keyPoints: [
      'Use == (double equals) to compare two values; single = puts a value into a variable!',
      'Combine two conditions using && (BOTH must be true) or || (EITHER one true).',
      'In switch-case, always add break; so code stops after finding the matching case.',
    ],
    syntaxTitle: 'if-else if-else & switch Template',
    syntax: `if (condition1) {
    // runs if condition1 is true
} else if (condition2) {
    // runs if condition2 is true
} else {
    // runs if none above were true
}`,
    syntaxBreakdown: [
      { token: 'if (cond)', desc: 'Runs block only when condition inside () is True.' },
      { token: 'else if (cond2)', desc: 'Checked ONLY when earlier conditions were False.' },
      { token: 'else', desc: 'Backup plan when nothing above matched.' },
      { token: '==, !=, >=, &&, ||', desc: 'Comparison operators: equal, not equal, greater-or-equal, AND, OR.' },
    ],
    commonErrors: [
      {
        mistake: 'if (marks = 90)   // single =',
        why: 'Single = assigns 90 instead of checking equality — it is always treated as True!',
        fix: 'Use double equals to compare: if (marks == 90)',
      },
      {
        mistake: 'if (marks >= 90);  // semicolon right after if (...)',
        why: 'Semicolon ends the if statement immediately, so the next { ... } always executes!',
        fix: 'NEVER put a semicolon after if (...) — open { directly.',
      },
    ],
    exampleTitle: 'Student Grade Calculator',
    exampleExplanation:
      'Checks marks from highest to lowest and prints the matching grade, skipping remaining checks once one matches.',
    exampleCode: `#include <stdio.h>

int main() {
    int marks = 84;

    if (marks >= 90) {
        printf("Grade: A+ (Distinction)\\n");
    } else if (marks >= 75) {
        printf("Grade: A (First Class)\\n");
    } else if (marks >= 50) {
        printf("Grade: B (Pass)\\n");
    } else {
        printf("Grade: F (Needs Improvement)\\n");
    }
    return 0;
}`,
    expectedOutput: 'Grade: A (First Class)',
    lineByLine: [
      { line: 'int marks = 84;', meaning: 'Stores 84 in marks.' },
      { line: 'if (marks >= 90) { ... }', meaning: 'Asks: is 84 >= 90? FALSE -> skips A+.' },
      { line: 'else if (marks >= 75) {', meaning: 'Next asks: is 84 >= 75? TRUE -> enters this block!' },
      { line: '    printf("Grade: A (First Class)\\n");', meaning: 'Prints Grade: A (First Class).' },
      { line: 'else if (marks >= 50) ... else ...', meaning: 'Completely skipped because A already matched.' },
    ],
    dryRunSteps: [
      'marks = 84.',
      'Check 1: 84 >= 90 is False.',
      'Check 2: 84 >= 75 is True -> prints "Grade: A (First Class)".',
      'Jumps straight past remaining else-if/else to return 0.',
    ],
    practicePrograms: [
      {
        id: 'c-3-p1',
        title: 'Largest of Three Numbers',
        difficulty: 'Easy',
        statement: 'Read three integers a, b, c from user and print the largest among them using if-else if-else.',
        sampleInput: '12 45 27',
        sampleOutput: 'Largest = 45',
        stepsToSolve: [
          'Check if a >= b && a >= c -> print a.',
          'Otherwise check else if (b >= a && b >= c) -> print b.',
          'Otherwise (else) -> c must be largest, print c!',
        ],
        hint: 'if (a >= b && a >= c) ... else if (b >= a && b >= c) ... else ...',
        starterCode: `#include <stdio.h>

int main() {
    int a, b, c;
    printf("Enter 3 numbers: ");
    scanf("%d %d %d", &a, &b, &c);
    // Step 1: Write if / else if / else comparing a, b, c

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int a, b, c;
    printf("Enter 3 numbers: ");
    scanf("%d %d %d", &a, &b, &c);
    if (a >= b && a >= c)
        printf("Largest = %d\\n", a);
    else if (b >= a && b >= c)
        printf("Largest = %d\\n", b);
    else
        printf("Largest = %d\\n", c);
    return 0;
}`,
      },
      {
        id: 'c-3-p2',
        title: 'Leap Year Checker',
        difficulty: 'Easy',
        statement: 'Check if an entered year is a Leap Year. Rule: divisible by 400 OR (divisible by 4 AND not by 100).',
        sampleInput: '2024',
        sampleOutput: '2024 is a Leap Year',
        stepsToSolve: [
          '"Divisible by 400" in C means: year % 400 == 0 (remainder is 0).',
          '"Divisible by 4 AND not by 100" means: (year % 4 == 0 && year % 100 != 0).',
          'Join them with || (OR) inside if (...) and print Leap Year / Not Leap Year.',
        ],
        hint: 'if ((year % 400 == 0) || (year % 4 == 0 && year % 100 != 0))',
        starterCode: `#include <stdio.h>

int main() {
    int year;
    printf("Enter year: ");
    scanf("%d", &year);
    // Step 1: Check Leap Year formula using % and || / &&

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int year;
    printf("Enter year: ");
    scanf("%d", &year);
    if ((year % 400 == 0) || (year % 4 == 0 && year % 100 != 0))
        printf("%d is a Leap Year\\n", year);
    else
        printf("%d is NOT a Leap Year\\n", year);
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-4-loops',
    number: 4,
    title: 'Loops: for, while & do-while',
    level: 'Beginner',
    duration: '14 min',
    definition:
      'A loop repeats a block of code automatically until a condition becomes false — so you do not have to copy-paste the same code 100 times.',
    analogy:
      'Think of walking 10 stairs. Instead of writing "Step up 1, Step up 2... Step up 10", a loop simply says: "Start at stair 1; keep stepping up while stair <= 10; add 1 each step."',
    whyWeNeedIt:
      'Whenever you print multiplication tables, sum 100 bills, scan items in a cart, or inspect digits of a number, loops finish hours of manual work in 3 lines.',
    keyPoints: [
      'Use "for" loop when you know the exact count (e.g., 1 to 10).',
      'Use "while" loop when you repeat until something happens (e.g., until n becomes 0).',
      'Always update the loop variable (i++ or n /= 10) inside the loop so it does not run forever!',
      'do-while always runs at least ONCE before checking the condition.',
    ],
    syntaxTitle: 'for & while Loop Templates',
    syntax: `for (int i = 1; i <= n; i++) {
    // repeats for i = 1, 2, ..., n
}

int i = 1;
while (i <= n) {
    // body
    i++;  // IMPORTANT: move forward!
}`,
    syntaxBreakdown: [
      { token: 'int i = 1;', desc: 'Start counter at 1 (runs only once at start).' },
      { token: 'i <= n;', desc: 'Keep looping as long as this check is True.' },
      { token: 'i++', desc: 'Adds 1 to i after every round (i = i + 1).' },
      { token: 'break / continue', desc: 'break exits the loop immediately; continue skips straight to next round.' },
    ],
    commonErrors: [
      {
        mistake: 'while (i <= 5) { printf("%d", i); }  // forgot i++',
        why: 'Since i stays 1 forever, the loop never ends (Infinite Loop -> Time Limit Exceeded!).',
        fix: 'Always update your counter: i++;',
      },
      {
        mistake: 'for (int i = 1; i <= 5; i++);  // semicolon after for()',
        why: 'Loop spins 5 times doing nothing, then runs the printf only ONCE at i = 6.',
        fix: 'Never put ; right after for (...).',
      },
    ],
    exampleTitle: 'Multiplication Table of 5',
    exampleExplanation:
      'Uses a single for loop from 1 to 10 to print all 10 rows of the 5x table automatically.',
    exampleCode: `#include <stdio.h>

int main() {
    int n = 5;
    printf("Multiplication Table of %d:\\n", n);

    for (int i = 1; i <= 10; i++) {
        printf("%d x %d = %d\\n", n, i, n * i);
    }
    return 0;
}`,
    expectedOutput: `Multiplication Table of 5:
5 x 1 = 5
5 x 2 = 10
5 x 3 = 15
...
5 x 10 = 50`,
    lineByLine: [
      { line: 'int n = 5;', meaning: 'Sets the number whose table we want (5).' },
      { line: 'for (int i = 1; i <= 10; i++) {', meaning: 'Starts counter i at 1; loops while i <= 10; increases i by 1 each round.' },
      { line: '    printf("%d x %d = %d\\n", n, i, n * i);', meaning: 'Fills 3 boxes: first %d = n, second = i, third = n * i.' },
      { line: '}', meaning: 'End of one loop round — goes back to i++ and repeats until i reaches 11.' },
    ],
    dryRunSteps: [
      'Round 1: i = 1 (1 <= 10 True) -> prints 5 x 1 = 5, then i becomes 2.',
      'Round 2: i = 2 (2 <= 10 True) -> prints 5 x 2 = 10, then i becomes 3.',
      '...',
      'Round 10: i = 10 (True) -> prints 5 x 10 = 50, then i becomes 11.',
      '11 <= 10 is False -> loop exits cleanly!',
    ],
    practicePrograms: [
      {
        id: 'c-4-p1',
        title: 'Reverse a Number (While Loop)',
        difficulty: 'Medium',
        statement: 'Input an integer n and reverse its digits using a while loop (e.g., 1234 -> 4321).',
        sampleInput: '1234',
        sampleOutput: 'Reversed = 4321',
        stepsToSolve: [
          'Pick off the last digit using: int digit = n % 10; (1234 % 10 = 4).',
          'Attach it to reversed number: rev = rev * 10 + digit; (0*10 + 4 = 4).',
          'Remove last digit from n: n = n / 10; (1234 / 10 = 123).',
          'Repeat inside while (n > 0) and finally print rev!',
        ],
        hint: 'Inside while(n > 0): rev = rev * 10 + (n % 10); n = n / 10;',
        starterCode: `#include <stdio.h>

int main() {
    int n, rev = 0;
    printf("Enter an integer: ");
    scanf("%d", &n);
    // Step 1: Loop while (n > 0) to extract n % 10 and shrink n /= 10
    // Step 2: Print Reversed = rev

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int n, rev = 0;
    printf("Enter an integer: ");
    scanf("%d", &n);
    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n = n / 10;
    }
    printf("Reversed = %d\\n", rev);
    return 0;
}`,
      },
      {
        id: 'c-4-p2',
        title: 'Star Pyramid Pattern',
        difficulty: 'Medium',
        statement: 'Print a right-angled triangle of * with 5 rows using nested for loops.',
        sampleInput: '',
        sampleOutput: '*\n**\n***\n****\n*****',
        stepsToSolve: [
          'Outer loop counts rows from i = 1 to 5.',
          'Inner loop prints stars i times on that row (j = 1 to i).',
          'After inner loop finishes, call printf("\\n"); to jump to the next row!',
        ],
        hint: 'Outer loop: i = 1..5; Inner loop: j = 1..i printing "*"; then printf("\\n");',
        starterCode: `#include <stdio.h>

int main() {
    int rows = 5;
    // Step 1: Outer loop for rows 1..rows
    // Step 2: Inner loop prints * i times, then newline

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int rows = 5;
    for (int i = 1; i <= rows; i++) {
        for (int j = 1; j <= i; j++) {
            printf("*");
        }
        printf("\\n");
    }
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-5-arrays-strings',
    number: 5,
    title: 'Arrays & Strings',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'An Array stores a list of items of the SAME data type side-by-side under one variable name, accessed by slot numbers starting from 0. A String in C is simply an array of characters ending with a special null marker \\0.',
    analogy:
      'Imagine an apartment floor with 5 numbered mailboxes: Box[0], Box[1], Box[2], Box[3], Box[4]. Instead of inventing 5 separate variable names m1, m2, m3, m4, m5, you give the entire row one name: marks[5].',
    whyWeNeedIt:
      'What if a class has 60 students? Declaring marks1, marks2 ... marks60 is impossible to manage! One array marks[60] plus a 3-line loop handles all 60 easily.',
    keyPoints: [
      'Index ALWAYS starts at 0! For int arr[5], valid slots are arr[0] through arr[4].',
      'char name[20] = "Sankalp"; uses %s to print and automatically adds \\0 at the end.',
      'Common Bug: Accessing arr[5] on a size-5 array reads garbage outside your mailbox row.',
    ],
    syntaxTitle: 'Array & String Declaration',
    syntax: `int arr[5] = {10, 20, 30, 40, 50};
char name[20] = "Sankalp";  // print with %s

for (int i = 0; i < 5; i++) {
    printf("%d ", arr[i]);
}`,
    syntaxBreakdown: [
      { token: 'int arr[5]', desc: 'Creates 5 consecutive integer boxes numbered arr[0]..arr[4].' },
      { token: 'arr[i]', desc: 'Reads or updates the element at slot i.' },
      { token: 'char name[20]', desc: 'Text string holding up to 19 letters + terminating \\0.' },
    ],
    commonErrors: [
      {
        mistake: 'for (int i = 0; i <= 5; i++)  // <= 5 on size 5',
        why: 'Valid indices for size 5 are 0, 1, 2, 3, 4. Using i = 5 reads out-of-bounds memory!',
        fix: 'Always use strictly less than size: i < 5.',
      },
      {
        mistake: 'Trying to start array index at 1',
        why: 'C always assigns first slot to index 0 (arr[0]), NOT arr[1].',
        fix: 'Start array loops at i = 0.',
      },
    ],
    exampleTitle: 'Find Maximum Element in Array',
    exampleExplanation:
      'Assumes the first box holds the largest value, then checks every remaining box — replacing max whenever a larger number appears.',
    exampleCode: `#include <stdio.h>

int main() {
    int arr[5] = {12, 45, 7, 89, 23};
    int max = arr[0];

    for (int i = 1; i < 5; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }

    printf("Maximum Element: %d\\n", max);
    return 0;
}`,
    expectedOutput: 'Maximum Element: 89',
    lineByLine: [
      { line: 'int arr[5] = {12, 45, 7, 89, 23};', meaning: 'Creates 5 boxes: arr[0]=12, arr[1]=45, arr[2]=7, arr[3]=89, arr[4]=23.' },
      { line: 'int max = arr[0];', meaning: 'Starts assuming the 1st item (12) is the biggest.' },
      { line: 'for (int i = 1; i < 5; i++) {', meaning: 'Checks slots 1, 2, 3, 4 one by one.' },
      { line: '    if (arr[i] > max) max = arr[i];', meaning: 'If current slot beats current max, update max to this bigger value.' },
      { line: 'printf("Maximum Element: %d\\n", max);', meaning: 'Prints the champion: 89.' },
    ],
    dryRunSteps: [
      'Start: max = 12.',
      'i = 1: arr[1] is 45 > 12 -> max becomes 45.',
      'i = 2: arr[2] is 7 > 45? False -> max stays 45.',
      'i = 3: arr[3] is 89 > 45 -> max becomes 89.',
      'i = 4: arr[4] is 23 > 89? False -> max stays 89 -> prints 89!',
    ],
    practicePrograms: [
      {
        id: 'c-5-p1',
        title: 'Reverse an Array',
        difficulty: 'Easy',
        statement: 'Read n elements into an array and print them from last element down to the first.',
        sampleInput: '4\n10 20 30 40',
        sampleOutput: '40 30 20 10',
        stepsToSolve: [
          'Read elements into arr[0]..arr[n-1] using a for loop.',
          'Write a second for loop starting from last index i = n - 1 down to i >= 0 using i--.',
          'Print arr[i] at each step.',
        ],
        hint: 'for (int i = n - 1; i >= 0; i--) printf("%d ", arr[i]);',
        starterCode: `#include <stdio.h>

int main() {
    int n, arr[50];
    printf("Enter size: ");
    scanf("%d", &n);
    printf("Enter elements: ");
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    // Step 1: Loop from n - 1 down to 0 and print arr[i]

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int n, arr[50];
    printf("Enter size: ");
    scanf("%d", &n);
    printf("Enter elements: ");
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", arr[i]);
    }
    printf("\\n");
    return 0;
}`,
      },
      {
        id: 'c-5-p2',
        title: 'Linear Search in Array',
        difficulty: 'Easy',
        statement: 'Search for a key inside {11, 22, 33, 44, 55} and print its index or "Not Found".',
        sampleInput: '33',
        sampleOutput: 'Found at index 2',
        stepsToSolve: [
          'Keep a flag int found = 0; before the loop.',
          'Loop i = 0 to 4: if (arr[i] == key) print index i, set found = 1, and break;',
          'After loop finishes, if (!found) print "Not Found".',
        ],
        hint: 'Track found = 0; set found = 1 inside if (arr[i] == key).',
        starterCode: `#include <stdio.h>

int main() {
    int arr[5] = {11, 22, 33, 44, 55};
    int key, found = 0;
    printf("Enter key: ");
    scanf("%d", &key);
    // Step 1: Search array in loop and handle Not Found case

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int arr[5] = {11, 22, 33, 44, 55};
    int key, found = 0;
    printf("Enter key: ");
    scanf("%d", &key);
    for (int i = 0; i < 5; i++) {
        if (arr[i] == key) {
            printf("Found at index %d\\n", i);
            found = 1;
            break;
        }
    }
    if (!found) printf("Not Found\\n");
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-6-functions',
    number: 6,
    title: 'Functions & Recursion',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'A Function is a named mini-program that performs one specific job and can be reused anywhere by calling its name. Recursion happens when a function calls itself on a smaller piece until hitting a stopping rule (Base Case).',
    analogy:
      'Think of a "Make Tea" button on a vending machine. Inside the machine there are 10 steps, but you only press ONE button whenever you want tea! Functions give your code neat reusable buttons.',
    whyWeNeedIt:
      'Writing all 500 lines inside main() creates a giant mess. Functions split code into clean small workers like calculateTax(), printBill(), or factorial().',
    keyPoints: [
      'A function has 3 parts: Return Type (what answer comes back), Name, and Parameters (inputs it receives).',
      'Use "void" if a function only prints something and returns nothing.',
      'In Recursion, ALWAYS write the Base Case (stop rule) first — otherwise it repeats forever!',
    ],
    syntaxTitle: 'Function & Recursion Syntax',
    syntax: `return_type function_name(param_type param) {
    return value;
}

// Recursion template:
int fact(int n) {
    if (n <= 1) return 1;    // Base case (STOP!)
    return n * fact(n - 1);  // Smaller call
}`,
    syntaxBreakdown: [
      { token: 'long long factorial(int n)', desc: 'Accepts integer n and returns a large whole number.' },
      { token: 'if (n <= 1) return 1;', desc: 'Base case stops the chain at 1! = 1.' },
      { token: 'return n * factorial(n - 1);', desc: 'Calls itself with n - 1 and multiplies results backwards.' },
    ],
    commonErrors: [
      {
        mistake: 'Calling a function before declaring it in C',
        why: 'C reads strictly from top to bottom — if main() uses add() before C sees add(), compiler complains.',
        fix: 'Define your helper functions ABOVE main()!',
      },
      {
        mistake: 'Forgetting return value; in non-void function',
        why: 'Function promises an answer (like int) but ends empty-handed.',
        fix: 'End calculation functions with return result;',
      },
    ],
    exampleTitle: 'Factorial Using Recursion',
    exampleExplanation:
      'Calculates 5! = 5 x 4 x 3 x 2 x 1 = 120 using a function that shrinks n by 1 each call until n <= 1.',
    exampleCode: `#include <stdio.h>

long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main() {
    int num = 5;
    printf("Factorial of %d = %lld\\n", num, factorial(num));
    return 0;
}`,
    expectedOutput: 'Factorial of 5 = 120',
    lineByLine: [
      { line: 'long long factorial(int n) {', meaning: 'Defines reusable function taking int n.' },
      { line: '    if (n <= 1) return 1;', meaning: 'Stop rule: factorial of 1 or 0 is 1.' },
      { line: '    return n * factorial(n - 1);', meaning: 'Multiplies n by factorial of one smaller number.' },
      { line: 'int num = 5;', meaning: 'Inside main(), sets test value 5.' },
      { line: 'printf("Factorial of %d = %lld\\n", num, factorial(num));', meaning: 'Calls factorial(5) and prints returned answer 120.' },
    ],
    dryRunSteps: [
      'factorial(5) asks for 5 * factorial(4).',
      'factorial(4) -> 4 * factorial(3) -> 3 * factorial(2) -> 2 * factorial(1).',
      'factorial(1) hits Base Case -> returns 1.',
      'Multiplies back up: 2*1=2 -> 3*2=6 -> 4*6=24 -> 5*24=120!',
    ],
    practicePrograms: [
      {
        id: 'c-6-p1',
        title: 'Power Function (base^exp)',
        difficulty: 'Easy',
        statement: 'Write a function int power(int base, int exp) that calculates base raised to exp (e.g., 2^5 = 32).',
        sampleInput: '',
        sampleOutput: '2^5 = 32',
        stepsToSolve: [
          'Start int ans = 1; inside power().',
          'Loop i = 0; i < exp; i++ multiplying ans = ans * base;',
          'Return ans and print it inside main().',
        ],
        hint: 'int ans = 1; for (int i = 0; i < exp; i++) ans *= base; return ans;',
        starterCode: `#include <stdio.h>

int power(int base, int exp) {
    // Step 1: Multiply base exp times into ans and return ans
    return 0;
}

int main() {
    printf("2^5 = %d\\n", power(2, 5));
    return 0;
}`,
        solutionCode: `#include <stdio.h>

int power(int base, int exp) {
    int ans = 1;
    for (int i = 0; i < exp; i++) {
        ans *= base;
    }
    return ans;
}

int main() {
    printf("2^5 = %d\\n", power(2, 5));
    return 0;
}`,
      },
      {
        id: 'c-6-p2',
        title: 'Fibonacci Using Recursion',
        difficulty: 'Medium',
        statement: 'Write a recursive function fib(n) and print the first 7 Fibonacci numbers: 0 1 1 2 3 5 8.',
        sampleInput: '',
        sampleOutput: '0 1 1 2 3 5 8',
        stepsToSolve: [
          'Base case: if (n <= 1) return n; (fib(0)=0, fib(1)=1).',
          'Recursive rule: return fib(n - 1) + fib(n - 2);',
          'Inside main(), loop i = 0 to 6 and print fib(i).',
        ],
        hint: 'if (n <= 1) return n; return fib(n - 1) + fib(n - 2);',
        starterCode: `#include <stdio.h>

int fib(int n) {
    // Step 1: Handle base case n <= 1 and return fib(n-1) + fib(n-2)
    return 0;
}

int main() {
    for (int i = 0; i < 7; i++) {
        printf("%d ", fib(i));
    }
    printf("\\n");
    return 0;
}`,
        solutionCode: `#include <stdio.h>

int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    for (int i = 0; i < 7; i++) {
        printf("%d ", fib(i));
    }
    printf("\\n");
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-7-pointers-structs',
    number: 7,
    title: 'Pointers & Structures',
    level: 'Intermediate',
    duration: '16 min',
    definition:
      'A Pointer is a variable that stores the memory address of another variable instead of a regular value. A Structure (struct) groups multiple different properties (like name, roll no, marks) together into one custom record.',
    analogy:
      'A Pointer is like saving a friend\'s Google Maps home PIN instead of carrying their whole house around — *ptr visits that address to read or edit what is inside! A struct is an Admission Form holding Name + Age + Marks on one sheet.',
    whyWeNeedIt:
      'Normally functions only get a photocopy of your variables, so swapping inside a function fails! Passing &address via Pointers lets functions modify the ORIGINAL variables directly.',
    keyPoints: [
      '&var gets the memory address ("WHERE does var live?").',
      '*ptr reads/edits the value AT that address.',
      'Use dot (.) to access struct fields: s1.name, s1.marks.',
    ],
    syntaxTitle: 'Pointer & Struct Essentials',
    syntax: `int x = 10;
int *ptr = &x;   // ptr stores address of x
*ptr = 25;       // changes x to 25!

struct Student {
    char name[30];
    int marks;
};`,
    syntaxBreakdown: [
      { token: 'int *ptr = &x;', desc: 'Stores address of x inside pointer ptr.' },
      { token: '*ptr', desc: 'Dereference: reaches inside that address to read or modify x.' },
      { token: 'struct Student { ... };', desc: 'Blueprint bundling text and numbers into one unit (notice semicolon after }!).' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting semicolon after struct { ... };',
        why: 'C requires a semicolon after closing brace of a struct definition.',
        fix: 'End structs with };',
      },
      {
        mistake: 'Writing int *p; *p = 10; without pointing p anywhere',
        why: 'Uninitialized pointer points to a random unsafe address (crash!).',
        fix: 'Always point p to a real variable first: int *p = &a;',
      },
    ],
    exampleTitle: 'Swap Using Pointers & Student Struct',
    exampleExplanation:
      'Swaps real variables a and b using pointers, and creates a Student record cleanly.',
    exampleCode: `#include <stdio.h>

struct Student {
    char name[30];
    int marks;
};

void swap(int *x, int *y) {
    int temp = *x;
    *x = *y;
    *y = temp;
}

int main() {
    int a = 5, b = 10;
    swap(&a, &b);
    printf("Swapped via Pointer: a = %d, b = %d\\n", a, b);

    struct Student s1 = {"Riya", 92};
    printf("Student: %s, Marks: %d\\n", s1.name, s1.marks);
    return 0;
}`,
    expectedOutput: `Swapped via Pointer: a = 10, b = 5
Student: Riya, Marks: 92`,
    lineByLine: [
      { line: 'struct Student { char name[30]; int marks; };', meaning: 'Defines a custom Student card with name and marks.' },
      { line: 'void swap(int *x, int *y) { ... }', meaning: 'Takes two addresses and swaps values stored inside those addresses.' },
      { line: 'swap(&a, &b);', meaning: 'Sends addresses of main\'s a and b so swap changes them directly.' },
      { line: 'struct Student s1 = {"Riya", 92};', meaning: 'Fills one Student card s1.' },
      { line: 'printf("Student: %s, Marks: %d\\n", s1.name, s1.marks);', meaning: 'Reads s1 fields using dot notation (.) and prints them.' },
    ],
    dryRunSteps: [
      'a = 5, b = 10.',
      'swap(&a, &b) receives addresses -> *x is 5, *y is 10 -> swaps originals to a = 10, b = 5.',
      'Creates Student s1 ("Riya", 92) and prints both fields.',
    ],
    practicePrograms: [
      {
        id: 'c-7-p1',
        title: 'Add Two Numbers Using Pointers',
        difficulty: 'Easy',
        statement: 'Store two integers in a and b, create pointers p1 and p2 pointing to them, and calculate sum using *p1 + *p2.',
        sampleInput: '',
        sampleOutput: 'Sum = 45',
        stepsToSolve: [
          'Create int *p1 = &a; and int *p2 = &b;',
          'Add values via *p1 + *p2 and print inside printf().',
        ],
        hint: 'int *p1 = &a, *p2 = &b; printf("Sum = %d\\n", *p1 + *p2);',
        starterCode: `#include <stdio.h>

int main() {
    int a = 15, b = 30;
    // Step 1: Create pointers p1 -> &a and p2 -> &b
    // Step 2: Print Sum = *p1 + *p2

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int a = 15, b = 30;
    int *p1 = &a, *p2 = &b;
    printf("Sum = %d\\n", *p1 + *p2);
    return 0;
}`,
      },
      {
        id: 'c-7-p2',
        title: 'Employee Struct Details',
        difficulty: 'Easy',
        statement: 'Create a struct Employee with id, name, and salary. Initialize 2 employees and print the one with higher salary.',
        sampleInput: '',
        sampleOutput: 'Top Earner: Neha (Salary: 65000)',
        stepsToSolve: [
          'Compare e1.salary >= e2.salary using if-else.',
          'Print name (%s) and salary (%.0f) of whichever employee earns more.',
        ],
        hint: 'if (e1.salary >= e2.salary) print e1 else print e2.',
        starterCode: `#include <stdio.h>

struct Employee {
    int id;
    char name[30];
    float salary;
};

int main() {
    struct Employee e1 = {1, "Aman", 52000};
    struct Employee e2 = {2, "Neha", 65000};
    // Step 1: Compare e1.salary and e2.salary and print Top Earner

    return 0;
}`,
        solutionCode: `#include <stdio.h>

struct Employee {
    int id;
    char name[30];
    float salary;
};

int main() {
    struct Employee e1 = {1, "Aman", 52000};
    struct Employee e2 = {2, "Neha", 65000};

    if (e1.salary >= e2.salary)
        printf("Top Earner: %s (Salary: %.0f)\\n", e1.name, e1.salary);
    else
        printf("Top Earner: %s (Salary: %.0f)\\n", e2.name, e2.salary);
    return 0;
}`,
      },
    ],
  },

  {
    id: 'c-8-exam-programs',
    number: 8,
    title: 'Top Practical Exam Programs',
    level: 'Exam Prep',
    duration: '18 min',
    definition:
      'University C practical exams almost always ask combinations of Loops + Conditions + Arrays: Prime Number Check, Palindrome Number, and Bubble Sort.',
    analogy:
      'Checking if n is Prime is like testing whether any smaller key opens a locked door (2, 3, ... up to sqrt(n)). Even ONE clean division proves it is NOT prime!',
    whyWeNeedIt:
      'Practicing these 3 classics builds total confidence for lab viva and university coding exams.',
    keyPoints: [
      'Prime check only needs i from 2 up to i * i <= n (fast!).',
      'Palindrome saves original copy (original = n;) BEFORE shrinking n inside while loop.',
      'Bubble Sort compares side-by-side pairs and swaps if left > right.',
    ],
    syntaxTitle: 'Prime Check Logic',
    syntax: `int isPrime = 1;
if (n <= 1) isPrime = 0;
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) { isPrime = 0; break; }
}`,
    syntaxBreakdown: [
      { token: 'isPrime = 1', desc: 'Optimistically assume n IS prime unless we find a divisor.' },
      { token: 'i * i <= n', desc: 'Same as i <= sqrt(n) without needing extra math libraries.' },
      { token: 'if (n % i == 0)', desc: 'Found a clean divisor! Mark isPrime = 0 and stop.' },
    ],
    commonErrors: [
      {
        mistake: 'Comparing n == rev after while(n > 0) loop',
        why: 'The loop destroys n down to 0, so original number was lost!',
        fix: 'Save int original = n; BEFORE the while loop.',
      },
    ],
    exampleTitle: 'Check Whether a Number is Prime',
    exampleExplanation:
      'Tests divisors starting from 2 up to sqrt(29). Since none divide 29 evenly, declares it Prime.',
    exampleCode: `#include <stdio.h>

int main() {
    int n = 29, isPrime = 1;
    if (n <= 1) isPrime = 0;

    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            isPrime = 0;
            break;
        }
    }

    if (isPrime)
        printf("%d is a Prime Number\\n", n);
    else
        printf("%d is NOT a Prime Number\\n", n);
    return 0;
}`,
    expectedOutput: '29 is a Prime Number',
    lineByLine: [
      { line: 'int n = 29, isPrime = 1;', meaning: 'Sets test number 29 and starts flag isPrime = 1 (true).' },
      { line: 'if (n <= 1) isPrime = 0;', meaning: 'Numbers 1, 0, and negatives are never prime.' },
      { line: 'for (int i = 2; i * i <= n; i++) {', meaning: 'Tests divisors i = 2, 3, 4, 5 (since 5*5=25 <= 29, stops at 6).' },
      { line: '    if (n % i == 0) { isPrime = 0; break; }', meaning: 'If i divides n cleanly, mark false and stop early.' },
      { line: 'if (isPrime) ... else ...', meaning: 'Prints final Prime / NOT Prime answer.' },
    ],
    dryRunSteps: [
      'n = 29, isPrime = 1.',
      'i = 2..5: 29%2=1, 29%3=2, 29%4=1, 29%5=4 -> none equal 0.',
      'isPrime remains 1 -> prints "29 is a Prime Number".',
    ],
    practicePrograms: [
      {
        id: 'c-8-p1',
        title: 'Palindrome Number Check',
        difficulty: 'Medium',
        statement: 'Check whether an input integer is a Palindrome (reads the same forward and backward, like 121 or 1331).',
        sampleInput: '121',
        sampleOutput: '121 is a Palindrome',
        stepsToSolve: [
          'original already stores the backup of n.',
          'Reverse n into rev using while (n > 0) loop.',
          'Compare original == rev and print Palindrome or NOT.',
        ],
        hint: 'Save original = n; build rev in while loop; compare original == rev.',
        starterCode: `#include <stdio.h>

int main() {
    int n, original, rev = 0;
    printf("Enter a number: ");
    scanf("%d", &n);
    original = n;
    // Step 1: Build rev using while (n > 0)
    // Step 2: Compare original == rev

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int n, original, rev = 0;
    printf("Enter a number: ");
    scanf("%d", &n);
    original = n;

    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n /= 10;
    }
    if (original == rev)
        printf("%d is a Palindrome\\n", original);
    else
        printf("%d is NOT a Palindrome\\n", original);
    return 0;
}`,
      },
      {
        id: 'c-8-p2',
        title: 'Bubble Sort Array',
        difficulty: 'Medium',
        statement: 'Sort the array {64, 34, 25, 12, 22} in ascending order using Bubble Sort and print the sorted array.',
        sampleInput: '',
        sampleOutput: 'Sorted: 12 22 25 34 64',
        stepsToSolve: [
          'Outer loop runs passes: for (int i = 0; i < n - 1; i++).',
          'Inner loop compares arr[j] > arr[j + 1] for j = 0 to n - i - 2.',
          'Swap arr[j] and arr[j + 1] if left is bigger.',
          'Print sorted array in a loop.',
        ],
        hint: 'Swap arr[j] and arr[j+1] whenever arr[j] > arr[j+1].',
        starterCode: `#include <stdio.h>

int main() {
    int arr[5] = {64, 34, 25, 12, 22};
    int n = 5;
    // Step 1: Nested loop comparing arr[j] > arr[j + 1] and swapping
    // Step 2: Print array elements

    return 0;
}`,
        solutionCode: `#include <stdio.h>

int main() {
    int arr[5] = {64, 34, 25, 12, 22};
    int n = 5;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int t = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = t;
            }
        }
    }
    printf("Sorted: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");
    return 0;
}`,
      },
    ],
  },
];
