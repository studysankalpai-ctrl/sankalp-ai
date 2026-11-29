export const cExtraPracticeByLessonId = {
  'c-0-zero-start': [
    {
      id: 'c-0-p4',
      title: 'Print a Small Box Pattern',
      difficulty: 'Easy',
      statement: 'Print a 3-line star box using three printf() statements.',
      sampleInput: '',
      sampleOutput: '***\n* *\n***',
      stepsToSolve: [
        'Line 1 prints "***\\n".',
        'Line 2 prints "* *\\n".',
        'Line 3 prints "***\\n".',
      ],
      hint: 'Each printf prints one horizontal row ending with \\n.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Print "***\\n", "* *\\n", and "***\\n" using 3 printf calls
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("***\\n");
    printf("* *\\n");
    printf("***\\n");
    return 0;
}`,
    },
    {
      id: 'c-0-p5',
      title: 'Subtract & Multiply Two Numbers',
      difficulty: 'Easy',
      statement: 'Use two %d placeholders in printf() to display 50 - 18 and 9 * 8.',
      sampleInput: '',
      sampleOutput: '50 - 18 = 32\n9 x 8 = 72',
      stepsToSolve: [
        'Write printf("50 - 18 = %d\\n", 50 - 18);',
        'Write printf("9 x 8 = %d\\n", 9 * 8);',
      ],
      hint: 'Put the math expression right after the comma.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Print 50 - 18 = %d and 9 x 8 = %d
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("50 - 18 = %d\\n", 50 - 18);
    printf("9 x 8 = %d\\n", 9 * 8);
    return 0;
}`,
    },
    {
      id: 'c-0-p6',
      title: 'Print Quote Marks Inside Text',
      difficulty: 'Easy',
      statement: 'Print the sentence: Teacher said "Practice daily!" including quotes.',
      sampleInput: '',
      sampleOutput: 'Teacher said "Practice daily!"',
      stepsToSolve: [
        'Use \\" inside printf quotes so C prints a literal double quote.',
      ],
      hint: 'Write \\" wherever you want " to show on screen.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Escape inner quotes with \\"
    printf("Teacher said \\"Practice daily!\\"\\n");
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("Teacher said \\"Practice daily!\\"\\n");
    return 0;
}`,
    },
    {
      id: 'c-0-p7',
      title: 'Align Columns Using \\t Tab',
      difficulty: 'Easy',
      statement: 'Print Subject and Marks aligned cleanly using \\t tab spacing.',
      sampleInput: '',
      sampleOutput: 'Subject\tMarks\nC Lang\t95',
      stepsToSolve: [
        'Use \\t between Subject and Marks.',
        'Repeat on the second line for C Lang and 95.',
      ],
      hint: '\\t inserts a horizontal tab space.',
      starterCode: `#include <stdio.h>

int main() {
    printf("Subject\\tMarks\\n");
    // Step 1: Print C Lang and 95 separated by \\t
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("Subject\\tMarks\\n");
    printf("C Lang\\t95\\n");
    return 0;
}`,
    },
    {
      id: 'c-0-p8',
      title: 'Find Remainder Without Variables',
      difficulty: 'Easy',
      statement: 'Print remainder when 17 is divided by 5 using % operator.',
      sampleInput: '',
      sampleOutput: 'Remainder = 2',
      stepsToSolve: [
        'Use 17 % 5 after comma in printf("Remainder = %d\\n", ...).',
      ],
      hint: '% gives remainder (17 = 5*3 + 2).',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Print Remainder = %d for 17 % 5
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("Remainder = %d\\n", 17 % 5);
    return 0;
}`,
    },
  ],

  'c-1-basics': [
    {
      id: 'c-1-p3',
      title: 'Read & Subtract Two Numbers',
      difficulty: 'Easy',
      statement: 'Read integers a and b using scanf() and print a - b.',
      sampleInput: '45 19',
      sampleOutput: 'Difference = 26',
      stepsToSolve: [
        'Declare int a, b;',
        'Read both with scanf("%d %d", &a, &b);',
        'Print Difference = %d with a - b.',
      ],
      hint: 'Always put & before variable names in scanf().',
      starterCode: `#include <stdio.h>

int main() {
    int a, b;
    printf("Enter two numbers: ");
    scanf("%d %d", &a, &b);
    // Step 1: Print Difference = a - b
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a, b;
    printf("Enter two numbers: ");
    scanf("%d %d", &a, &b);
    printf("Difference = %d\\n", a - b);
    return 0;
}`,
    },
    {
      id: 'c-1-p4',
      title: 'Perimeter of Square',
      difficulty: 'Easy',
      statement: 'Read side length of a square and print its perimeter (4 * side).',
      sampleInput: '7',
      sampleOutput: 'Perimeter = 28',
      stepsToSolve: [
        'Read int side with scanf("%d", &side);',
        'Print 4 * side.',
      ],
      hint: 'Perimeter of square = 4 * side.',
      starterCode: `#include <stdio.h>

int main() {
    int side;
    printf("Enter side: ");
    scanf("%d", &side);
    // Step 1: Print Perimeter = 4 * side
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int side;
    printf("Enter side: ");
    scanf("%d", &side);
    printf("Perimeter = %d\\n", 4 * side);
    return 0;
}`,
    },
    {
      id: 'c-1-p5',
      title: 'Read Single Word Name With scanf',
      difficulty: 'Easy',
      statement: 'Read a user first name using char name[30] and %s, then greet them.',
      sampleInput: 'Kabir',
      sampleOutput: 'Welcome, Kabir!',
      stepsToSolve: [
        'Declare char name[30];',
        'Notice char arrays do NOT need & in scanf("%s", name);',
        'Print Welcome, %s!\\n.',
      ],
      hint: 'Use scanf("%s", name); without &.',
      starterCode: `#include <stdio.h>

int main() {
    char name[30];
    printf("Enter first name: ");
    scanf("%s", name);
    // Step 1: Print Welcome, name!
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    char name[30];
    printf("Enter first name: ");
    scanf("%s", name);
    printf("Welcome, %s!\\n", name);
    return 0;
}`,
    },
    {
      id: 'c-1-p6',
      title: 'Swap Without Third Variable',
      difficulty: 'Medium',
      statement: 'Read a and b and swap them using arithmetic (+ and -) without temp.',
      sampleInput: '10 25',
      sampleOutput: 'After Swap: a = 25, b = 10',
      stepsToSolve: [
        'a = a + b;',
        'b = a - b;',
        'a = a - b;',
        'Print a and b.',
      ],
      hint: 'a = a + b; b = a - b; a = a - b;',
      starterCode: `#include <stdio.h>

int main() {
    int a, b;
    printf("Enter a and b: ");
    scanf("%d %d", &a, &b);
    // Step 1: Swap without temp variable and print
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a, b;
    printf("Enter a and b: ");
    scanf("%d %d", &a, &b);
    a = a + b;
    b = a - b;
    a = a - b;
    printf("After Swap: a = %d, b = %d\\n", a, b);
    return 0;
}`,
    },
    {
      id: 'c-1-p7',
      title: 'Hours to Minutes & Seconds',
      difficulty: 'Easy',
      statement: 'Input whole hours h and print total minutes (h * 60) and seconds (h * 3600).',
      sampleInput: '2',
      sampleOutput: 'Minutes = 120, Seconds = 7200',
      stepsToSolve: [
        'Read int h;',
        'Compute h * 60 and h * 3600 inside printf.',
      ],
      hint: '1 hour = 60 minutes = 3600 seconds.',
      starterCode: `#include <stdio.h>

int main() {
    int h;
    printf("Enter hours: ");
    scanf("%d", &h);
    // Step 1: Print Minutes and Seconds
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int h;
    printf("Enter hours: ");
    scanf("%d", &h);
    printf("Minutes = %d, Seconds = %d\\n", h * 60, h * 3600);
    return 0;
}`,
    },
    {
      id: 'c-1-p8',
      title: 'Quotient & Remainder Together',
      difficulty: 'Easy',
      statement: 'Read dividend and divisor and print both Quotient (/) and Remainder (%).',
      sampleInput: '23 5',
      sampleOutput: 'Quotient = 4, Remainder = 3',
      stepsToSolve: [
        'Read x and y.',
        'Print x / y and x % y.',
      ],
      hint: 'Use / for quotient and % for remainder.',
      starterCode: `#include <stdio.h>

int main() {
    int x, y;
    printf("Enter dividend and divisor: ");
    scanf("%d %d", &x, &y);
    // Step 1: Print Quotient and Remainder
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int x, y;
    printf("Enter dividend and divisor: ");
    scanf("%d %d", &x, &y);
    printf("Quotient = %d, Remainder = %d\\n", x / y, x % y);
    return 0;
}`,
    },
  ],

  'c-2-datatypes': [
    {
      id: 'c-2-p3',
      title: 'Average of 3 Marks With Decimals',
      difficulty: 'Easy',
      statement: 'Store 3 integer marks (75, 82, 91) and print exact average with 2 decimals.',
      sampleInput: '',
      sampleOutput: 'Average = 82.67',
      stepsToSolve: [
        'Compute float avg = (m1 + m2 + m3) / 3.0;',
        'Divide by 3.0 (not 3) to keep decimal part!',
      ],
      hint: 'Divide by 3.0 instead of integer 3.',
      starterCode: `#include <stdio.h>

int main() {
    int m1 = 75, m2 = 82, m3 = 91;
    // Step 1: Compute float avg and print with %.2f
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int m1 = 75, m2 = 82, m3 = 91;
    float avg = (m1 + m2 + m3) / 3.0;
    printf("Average = %.2f\\n", avg);
    return 0;
}`,
    },
    {
      id: 'c-2-p4',
      title: 'Print ASCII Code of a Character',
      difficulty: 'Easy',
      statement: 'Print character \'A\' using %c and its numeric ASCII value using %d.',
      sampleInput: '',
      sampleOutput: 'Char = A, ASCII = 65',
      stepsToSolve: [
        'Store char ch = \'A\';',
        'Print ch with %c and ch with %d.',
      ],
      hint: 'In C, %d on a char prints its ASCII integer value!',
      starterCode: `#include <stdio.h>

int main() {
    char ch = 'A';
    // Step 1: Print Char = %c, ASCII = %d
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    char ch = 'A';
    printf("Char = %c, ASCII = %d\\n", ch, ch);
    return 0;
}`,
    },
    {
      id: 'c-2-p5',
      title: 'Kilometers to Meters & Centimeters',
      difficulty: 'Easy',
      statement: 'Input distance in km (float) and display in meters (km * 1000) and cm (km * 100000).',
      sampleInput: '2.5',
      sampleOutput: 'Meters = 2500.00, CM = 250000.00',
      stepsToSolve: [
        'Read float km;',
        'Print km * 1000 and km * 100000 using %.2f.',
      ],
      hint: '1 km = 1000 m = 100000 cm.',
      starterCode: `#include <stdio.h>

int main() {
    float km;
    printf("Enter km: ");
    scanf("%f", &km);
    // Step 1: Print Meters and CM
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    float km;
    printf("Enter km: ");
    scanf("%f", &km);
    printf("Meters = %.2f, CM = %.2f\\n", km * 1000, km * 100000);
    return 0;
}`,
    },
    {
      id: 'c-2-p6',
      title: 'Check Memory Size Using sizeof()',
      difficulty: 'Easy',
      statement: 'Use sizeof() to print byte sizes of int, float, double, and char.',
      sampleInput: '',
      sampleOutput: 'int=4 float=4 double=8 char=1',
      stepsToSolve: [
        'Use (int)sizeof(type) inside printf with %d.',
      ],
      hint: 'Cast sizeof(...) to (int) for %d formatting.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Print byte sizes of int, float, double, char
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    printf("int=%d float=%d double=%d char=%d\\n",
        (int)sizeof(int), (int)sizeof(float), (int)sizeof(double), (int)sizeof(char));
    return 0;
}`,
    },
    {
      id: 'c-2-p7',
      title: 'Extract Last Digit of Number',
      difficulty: 'Easy',
      statement: 'Read an integer n and print its last digit using n % 10.',
      sampleInput: '489',
      sampleOutput: 'Last digit = 9',
      stepsToSolve: [
        'Read int n;',
        'Print n % 10.',
      ],
      hint: 'Any integer % 10 gives its rightmost digit.',
      starterCode: `#include <stdio.h>

int main() {
    int n;
    printf("Enter integer: ");
    scanf("%d", &n);
    // Step 1: Print n % 10
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n;
    printf("Enter integer: ");
    scanf("%d", &n);
    printf("Last digit = %d\\n", n % 10);
    return 0;
}`,
    },
    {
      id: 'c-2-p8',
      title: 'Discount Bill Calculator',
      difficulty: 'Medium',
      statement: 'Given price = 850.0 and discount = 12%, calculate and print Net Payable with %.2f.',
      sampleInput: '',
      sampleOutput: 'Net Payable = 748.00',
      stepsToSolve: [
        'Compute disc = price * 0.12;',
        'Compute net = price - disc; and print %.2f.',
      ],
      hint: 'net = price - (price * discount / 100.0).',
      starterCode: `#include <stdio.h>

int main() {
    float price = 850.0, discount = 12.0;
    // Step 1: Compute net payable and print %.2f
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    float price = 850.0, discount = 12.0;
    float net = price - (price * discount / 100.0);
    printf("Net Payable = %.2f\\n", net);
    return 0;
}`,
    },
  ],

  'c-3-conditions': [
    {
      id: 'c-3-p3',
      title: 'Even or Odd Checker',
      difficulty: 'Easy',
      statement: 'Read an integer n and print whether it is Even or Odd.',
      sampleInput: '14',
      sampleOutput: '14 is Even',
      stepsToSolve: [
        'Check if (n % 2 == 0).',
        'Print Even if true, else Odd.',
      ],
      hint: 'Even numbers leave 0 remainder when divided by 2.',
      starterCode: `#include <stdio.h>

int main() {
    int n;
    printf("Enter number: ");
    scanf("%d", &n);
    // Step 1: Use if (n % 2 == 0)
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n;
    printf("Enter number: ");
    scanf("%d", &n);
    if (n % 2 == 0) printf("%d is Even\\n", n);
    else printf("%d is Odd\\n", n);
    return 0;
}`,
    },
    {
      id: 'c-3-p4',
      title: 'Positive, Negative or Zero',
      difficulty: 'Easy',
      statement: 'Classify input integer n as Positive, Negative, or Zero.',
      sampleInput: '-8',
      sampleOutput: 'Negative',
      stepsToSolve: [
        'if (n > 0) Positive; else if (n < 0) Negative; else Zero.',
      ],
      hint: 'Use if -> else if -> else.',
      starterCode: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    // Step 1: Classify n
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    if (n > 0) printf("Positive\\n");
    else if (n < 0) printf("Negative\\n");
    else printf("Zero\\n");
    return 0;
}`,
    },
    {
      id: 'c-3-p5',
      title: 'Voting Eligibility Check',
      difficulty: 'Easy',
      statement: 'Read age and print "Eligible to Vote" if age >= 18 else "Not Eligible".',
      sampleInput: '17',
      sampleOutput: 'Not Eligible',
      stepsToSolve: [
        'Compare age >= 18 using if-else.',
      ],
      hint: 'Remember >= includes 18 itself.',
      starterCode: `#include <stdio.h>

int main() {
    int age;
    printf("Enter age: ");
    scanf("%d", &age);
    // Step 1: Check age >= 18
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int age;
    printf("Enter age: ");
    scanf("%d", &age);
    if (age >= 18) printf("Eligible to Vote\\n");
    else printf("Not Eligible\\n");
    return 0;
}`,
    },
    {
      id: 'c-3-p6',
      title: 'Simple Switch Calculator',
      difficulty: 'Medium',
      statement: 'Use switch on char op (+, -, *, /) for two numbers a = 12, b = 4.',
      sampleInput: '*',
      sampleOutput: 'Result = 48',
      stepsToSolve: [
        'Read char op with scanf(" %c", &op); (space skips newline!).',
        'Handle cases +, -, *, / inside switch(op) with break;.',
      ],
      hint: 'Write scanf(" %c", &op); with a space before %c.',
      starterCode: `#include <stdio.h>

int main() {
    int a = 12, b = 4;
    char op;
    printf("Enter operator (+ - * /): ");
    scanf(" %c", &op);
    // Step 1: Write switch (op)
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a = 12, b = 4;
    char op;
    printf("Enter operator (+ - * /): ");
    scanf(" %c", &op);
    switch (op) {
        case '+': printf("Result = %d\\n", a + b); break;
        case '-': printf("Result = %d\\n", a - b); break;
        case '*': printf("Result = %d\\n", a * b); break;
        case '/': printf("Result = %d\\n", a / b); break;
        default: printf("Invalid Operator\\n");
    }
    return 0;
}`,
    },
    {
      id: 'c-3-p7',
      title: 'Valid Triangle Angles Checker',
      difficulty: 'Easy',
      statement: 'Read 3 angles and check if they form a valid triangle (all > 0 and sum == 180).',
      sampleInput: '60 60 60',
      sampleOutput: 'Valid Triangle',
      stepsToSolve: [
        'Check a > 0 && b > 0 && c > 0 && (a + b + c == 180).',
      ],
      hint: 'Triangle sum must equal 180 and each angle > 0.',
      starterCode: `#include <stdio.h>

int main() {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    // Step 1: Validate triangle angles
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    if (a > 0 && b > 0 && c > 0 && (a + b + c == 180))
        printf("Valid Triangle\\n");
    else
        printf("Invalid Triangle\\n");
    return 0;
}`,
    },
    {
      id: 'c-3-p8',
      title: 'Divisible by Both 5 and 11',
      difficulty: 'Easy',
      statement: 'Read n and check whether it is divisible by BOTH 5 and 11.',
      sampleInput: '55',
      sampleOutput: '55 is divisible by 5 and 11',
      stepsToSolve: [
        'Use if (n % 5 == 0 && n % 11 == 0).',
      ],
      hint: 'Both remainders must equal 0.',
      starterCode: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    // Step 1: Check n % 5 == 0 && n % 11 == 0
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    if (n % 5 == 0 && n % 11 == 0)
        printf("%d is divisible by 5 and 11\\n", n);
    else
        printf("%d is NOT divisible by both\\n", n);
    return 0;
}`,
    },
  ],

  'c-4-loops': [
    {
      id: 'c-4-p3',
      title: 'Print Numbers 1 to 10',
      difficulty: 'Easy',
      statement: 'Use a for loop to print 1 2 3 ... 10 on one line.',
      sampleInput: '',
      sampleOutput: '1 2 3 4 5 6 7 8 9 10',
      stepsToSolve: [
        'for (int i = 1; i <= 10; i++) printf("%d ", i);',
      ],
      hint: 'Start i at 1, stop when i > 10.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Loop i from 1 to 10 and print
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    for (int i = 1; i <= 10; i++) {
        printf("%d ", i);
    }
    printf("\\n");
    return 0;
}`,
    },
    {
      id: 'c-4-p4',
      title: 'Sum of First N Natural Numbers',
      difficulty: 'Easy',
      statement: 'Read n and print sum 1 + 2 + ... + n using a loop.',
      sampleInput: '10',
      sampleOutput: 'Sum = 55',
      stepsToSolve: [
        'Keep int sum = 0;',
        'Add i to sum for i = 1..n.',
      ],
      hint: 'sum += i inside the for loop.',
      starterCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    scanf("%d", &n);
    // Step 1: Add 1..n into sum and print
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n, sum = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) sum += i;
    printf("Sum = %d\\n", sum);
    return 0;
}`,
    },
    {
      id: 'c-4-p5',
      title: 'Print Even Numbers Up to 20',
      difficulty: 'Easy',
      statement: 'Print all even numbers from 2 to 20 using step i += 2.',
      sampleInput: '',
      sampleOutput: '2 4 6 8 10 12 14 16 18 20',
      stepsToSolve: [
        'Start i = 2; condition i <= 20; increment i += 2.',
      ],
      hint: 'Increment by 2 each round: i += 2.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Loop i = 2 to 20 by 2
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    for (int i = 2; i <= 20; i += 2) {
        printf("%d ", i);
    }
    printf("\\n");
    return 0;
}`,
    },
    {
      id: 'c-4-p6',
      title: 'Count Digits in an Integer',
      difficulty: 'Easy',
      statement: 'Read positive integer n and count how many digits it has using while loop.',
      sampleInput: '54821',
      sampleOutput: 'Digits = 5',
      stepsToSolve: [
        'If n == 0, count is 1; otherwise loop while (n > 0) doing count++ and n /= 10.',
      ],
      hint: 'Each division n /= 10 removes 1 digit.',
      starterCode: `#include <stdio.h>

int main() {
    int n, count = 0;
    scanf("%d", &n);
    // Step 1: Count digits cleanly
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n, count = 0;
    scanf("%d", &n);
    if (n == 0) count = 1;
    while (n > 0) {
        count++;
        n /= 10;
    }
    printf("Digits = %d\\n", count);
    return 0;
}`,
    },
    {
      id: 'c-4-p7',
      title: 'Iterative Factorial (Loop)',
      difficulty: 'Easy',
      statement: 'Compute n! using a for loop (e.g., 6! = 720).',
      sampleInput: '6',
      sampleOutput: 'Factorial = 720',
      stepsToSolve: [
        'Initialize long long fact = 1;',
        'Multiply fact *= i for i = 1..n.',
      ],
      hint: 'Start fact at 1 (never 0!).',
      starterCode: `#include <stdio.h>

int main() {
    int n;
    long long fact = 1;
    scanf("%d", &n);
    // Step 1: Multiply fact by i = 1..n
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n;
    long long fact = 1;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) fact *= i;
    printf("Factorial = %lld\\n", fact);
    return 0;
}`,
    },
    {
      id: 'c-4-p8',
      title: 'Number Triangle Pattern',
      difficulty: 'Medium',
      statement: 'Print 4 rows: 1 / 1 2 / 1 2 3 / 1 2 3 4.',
      sampleInput: '',
      sampleOutput: '1\n1 2\n1 2 3\n1 2 3 4',
      stepsToSolve: [
        'Outer loop row i = 1..4.',
        'Inner loop j = 1..i printing j.',
      ],
      hint: 'Print %d with j inside inner loop, then \\n after.',
      starterCode: `#include <stdio.h>

int main() {
    // Step 1: Nested loops for i = 1..4 and j = 1..i
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    for (int i = 1; i <= 4; i++) {
        for (int j = 1; j <= i; j++) {
            printf("%d ", j);
        }
        printf("\\n");
    }
    return 0;
}`,
    },
  ],

  'c-5-arrays-strings': [
    {
      id: 'c-5-p3',
      title: 'Sum & Average of Array Elements',
      difficulty: 'Easy',
      statement: 'Compute total sum and decimal average of {10, 20, 30, 40, 50}.',
      sampleInput: '',
      sampleOutput: 'Sum = 150, Average = 30.00',
      stepsToSolve: [
        'Sum all 5 items in a for loop.',
        'Divide sum by 5.0 for float average.',
      ],
      hint: 'Use sum / 5.0 so division keeps decimals.',
      starterCode: `#include <stdio.h>

int main() {
    int arr[5] = {10, 20, 30, 40, 50}, sum = 0;
    // Step 1: Loop i = 0..4 and print Sum & Average
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[5] = {10, 20, 30, 40, 50}, sum = 0;
    for (int i = 0; i < 5; i++) sum += arr[i];
    printf("Sum = %d, Average = %.2f\\n", sum, sum / 5.0);
    return 0;
}`,
    },
    {
      id: 'c-5-p4',
      title: 'Count Even & Odd in Array',
      difficulty: 'Easy',
      statement: 'Count how many numbers are Even and Odd in {3, 8, 11, 14, 20, 7}.',
      sampleInput: '',
      sampleOutput: 'Even = 3, Odd = 3',
      stepsToSolve: [
        'Loop i = 0..5.',
        'If arr[i] % 2 == 0 increment even++, else odd++.',
      ],
      hint: 'Check arr[i] % 2 == 0.',
      starterCode: `#include <stdio.h>

int main() {
    int arr[6] = {3, 8, 11, 14, 20, 7};
    int even = 0, odd = 0;
    // Step 1: Count even & odd and print
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[6] = {3, 8, 11, 14, 20, 7};
    int even = 0, odd = 0;
    for (int i = 0; i < 6; i++) {
        if (arr[i] % 2 == 0) even++;
        else odd++;
    }
    printf("Even = %d, Odd = %d\\n", even, odd);
    return 0;
}`,
    },
    {
      id: 'c-5-p5',
      title: 'String Length Without strlen()',
      difficulty: 'Easy',
      statement: 'Find length of "Sankalp" by counting characters until null byte \\0.',
      sampleInput: '',
      sampleOutput: 'Length = 7',
      stepsToSolve: [
        'Start int len = 0;',
        'Loop while (str[len] != \'\\0\') len++;',
      ],
      hint: 'Every C string ends with \'\\0\'.',
      starterCode: `#include <stdio.h>

int main() {
    char str[] = "Sankalp";
    int len = 0;
    // Step 1: Loop until str[len] == '\\0'
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    char str[] = "Sankalp";
    int len = 0;
    while (str[len] != '\\0') len++;
    printf("Length = %d\\n", len);
    return 0;
}`,
    },
    {
      id: 'c-5-p6',
      title: 'Find Minimum Element in Array',
      difficulty: 'Easy',
      statement: 'Find the smallest element inside {42, 19, 88, 7, 31}.',
      sampleInput: '',
      sampleOutput: 'Minimum = 7',
      stepsToSolve: [
        'Set min = arr[0].',
        'If arr[i] < min, update min = arr[i].',
      ],
      hint: 'Same logic as Maximum, just flip > to <.',
      starterCode: `#include <stdio.h>

int main() {
    int arr[5] = {42, 19, 88, 7, 31};
    // Step 1: Find min and print
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[5] = {42, 19, 88, 7, 31};
    int min = arr[0];
    for (int i = 1; i < 5; i++) {
        if (arr[i] < min) min = arr[i];
    }
    printf("Minimum = %d\\n", min);
    return 0;
}`,
    },
    {
      id: 'c-5-p7',
      title: 'Copy Elements to Second Array',
      difficulty: 'Easy',
      statement: 'Copy all 4 items of src = {5, 10, 15, 20} into dest[4] and print dest.',
      sampleInput: '',
      sampleOutput: '5 10 15 20',
      stepsToSolve: [
        'Assign dest[i] = src[i] inside a loop i = 0..3.',
      ],
      hint: 'You cannot copy arrays with dest = src; copy element by element.',
      starterCode: `#include <stdio.h>

int main() {
    int src[4] = {5, 10, 15, 20}, dest[4];
    // Step 1: Copy src[i] to dest[i] and print dest
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int src[4] = {5, 10, 15, 20}, dest[4];
    for (int i = 0; i < 4; i++) dest[i] = src[i];
    for (int i = 0; i < 4; i++) printf("%d ", dest[i]);
    printf("\\n");
    return 0;
}`,
    },
    {
      id: 'c-5-p8',
      title: 'Count Vowels in String',
      difficulty: 'Medium',
      statement: 'Count vowels (a,e,i,o,u) in "computer".',
      sampleInput: '',
      sampleOutput: 'Vowels = 3',
      stepsToSolve: [
        'Loop while s[i] != \'\\0\'.',
        'Check if s[i] matches a/e/i/o/u.',
      ],
      hint: 'Use == and || inside if.',
      starterCode: `#include <stdio.h>

int main() {
    char s[] = "computer";
    int vowels = 0;
    // Step 1: Loop characters until '\\0' and count vowels
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    char s[] = "computer";
    int vowels = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c=='a'||c=='e'||c=='i'||c=='o'||c=='u') vowels++;
    }
    printf("Vowels = %d\\n", vowels);
    return 0;
}`,
    },
  ],

  'c-6-functions': [
    {
      id: 'c-6-p3',
      title: 'Add Function Helper',
      difficulty: 'Easy',
      statement: 'Write int add(int a, int b) returning a + b and call it for 14 and 26.',
      sampleInput: '',
      sampleOutput: 'Sum = 40',
      stepsToSolve: [
        'Return a + b inside add().',
        'Print add(14, 26) inside main().',
      ],
      hint: 'return a + b;',
      starterCode: `#include <stdio.h>

int add(int a, int b) {
    // Step 1: Return sum
    return 0;
}

int main() {
    printf("Sum = %d\\n", add(14, 26));
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int main() {
    printf("Sum = %d\\n", add(14, 26));
    return 0;
}`,
    },
    {
      id: 'c-6-p4',
      title: 'Square & Cube Helper Functions',
      difficulty: 'Easy',
      statement: 'Write int square(int n) and print square(7).',
      sampleInput: '',
      sampleOutput: 'Square = 49',
      stepsToSolve: [
        'Return n * n inside square(n).',
      ],
      hint: 'return n * n;',
      starterCode: `#include <stdio.h>

int square(int n) {
    // Step 1: Return n * n
    return 0;
}

int main() {
    printf("Square = %d\\n", square(7));
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int square(int n) {
    return n * n;
}

int main() {
    printf("Square = %d\\n", square(7));
    return 0;
}`,
    },
    {
      id: 'c-6-p5',
      title: 'isEven Boolean Function',
      difficulty: 'Easy',
      statement: 'Write int isEven(int n) returning 1 if even and 0 if odd.',
      sampleInput: '',
      sampleOutput: '18 is Even',
      stepsToSolve: [
        'Return n % 2 == 0;',
      ],
      hint: 'n % 2 == 0 already evaluates to 1 or 0 in C!',
      starterCode: `#include <stdio.h>

int isEven(int n) {
    // Step 1: Return 1 if even else 0
    return 0;
}

int main() {
    if (isEven(18)) printf("18 is Even\\n");
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int isEven(int n) {
    return n % 2 == 0;
}

int main() {
    if (isEven(18)) printf("18 is Even\\n");
    return 0;
}`,
    },
    {
      id: 'c-6-p6',
      title: 'Maximum of Two Function',
      difficulty: 'Easy',
      statement: 'Write int maxTwo(int a, int b) returning the greater integer.',
      sampleInput: '',
      sampleOutput: 'Max = 45',
      stepsToSolve: [
        'Return (a > b) ? a : b;',
      ],
      hint: 'Use if (a > b) return a; else return b;',
      starterCode: `#include <stdio.h>

int maxTwo(int a, int b) {
    // Step 1: Return greater value
    return 0;
}

int main() {
    printf("Max = %d\\n", maxTwo(29, 45));
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int maxTwo(int a, int b) {
    return (a > b) ? a : b;
}

int main() {
    printf("Max = %d\\n", maxTwo(29, 45));
    return 0;
}`,
    },
    {
      id: 'c-6-p7',
      title: 'Recursive Sum 1 to N',
      difficulty: 'Medium',
      statement: 'Write recursive int sumN(int n) computing 1 + 2 + ... + n for n = 5.',
      sampleInput: '',
      sampleOutput: 'Sum(5) = 15',
      stepsToSolve: [
        'Base case: if (n <= 0) return 0;',
        'Recursive call: return n + sumN(n - 1);',
      ],
      hint: 'Like factorial, replace * with + and base case 0.',
      starterCode: `#include <stdio.h>

int sumN(int n) {
    // Step 1: Base case n <= 0 returns 0; else n + sumN(n - 1)
    return 0;
}

int main() {
    printf("Sum(5) = %d\\n", sumN(5));
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int sumN(int n) {
    if (n <= 0) return 0;
    return n + sumN(n - 1);
}

int main() {
    printf("Sum(5) = %d\\n", sumN(5));
    return 0;
}`,
    },
    {
      id: 'c-6-p8',
      title: 'GCD Using Recursive Euclid Algorithm',
      difficulty: 'Medium',
      statement: 'Write recursive int gcd(int a, int b) and test gcd(48, 18).',
      sampleInput: '',
      sampleOutput: 'GCD = 6',
      stepsToSolve: [
        'Base case: if (b == 0) return a;',
        'Return gcd(b, a % b);',
      ],
      hint: 'if (b == 0) return a; return gcd(b, a % b);',
      starterCode: `#include <stdio.h>

int gcd(int a, int b) {
    // Step 1: Recursive GCD logic
    return 0;
}

int main() {
    printf("GCD = %d\\n", gcd(48, 18));
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int main() {
    printf("GCD = %d\\n", gcd(48, 18));
    return 0;
}`,
    },
  ],

  'c-7-pointers-structs': [
    {
      id: 'c-7-p3',
      title: 'Modify Variable via Pointer',
      difficulty: 'Easy',
      statement: 'Point *p to x = 10, triple x by assigning *p = *p * 3, and print x.',
      sampleInput: '',
      sampleOutput: 'x = 30',
      stepsToSolve: [
        'Declare int *p = &x;',
        'Update *p = *p * 3;',
        'Print x.',
      ],
      hint: '*p reaches inside x directly.',
      starterCode: `#include <stdio.h>

int main() {
    int x = 10;
    // Step 1: Create pointer p -> &x, triple *p, print x
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int x = 10;
    int *p = &x;
    *p = *p * 3;
    printf("x = %d\\n", x);
    return 0;
}`,
    },
    {
      id: 'c-7-p4',
      title: 'Traverse Array With Pointer',
      difficulty: 'Easy',
      statement: 'Use pointer int *p = arr to print all 4 elements via *(p + i).',
      sampleInput: '',
      sampleOutput: '10 20 30 40',
      stepsToSolve: [
        'Point int *p = arr;',
        'Loop i = 0..3 printing *(p + i).',
      ],
      hint: 'Array name arr automatically points to element 0!',
      starterCode: `#include <stdio.h>

int main() {
    int arr[4] = {10, 20, 30, 40};
    int *p = arr;
    // Step 1: Print *(p + i) for i = 0..3
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[4] = {10, 20, 30, 40};
    int *p = arr;
    for (int i = 0; i < 4; i++) printf("%d ", *(p + i));
    printf("\\n");
    return 0;
}`,
    },
    {
      id: 'c-7-p5',
      title: 'Book Structure Display',
      difficulty: 'Easy',
      statement: 'Define struct Book (title, pages, price), create b1, and print its fields.',
      sampleInput: '',
      sampleOutput: 'Let Us C | 450 pages | Rs.399.00',
      stepsToSolve: [
        'Define struct Book { char title[40]; int pages; float price; };',
        'Initialize b1 and print with b1.title, b1.pages, b1.price.',
      ],
      hint: 'Use dot (.) to access struct fields.',
      starterCode: `#include <stdio.h>

struct Book {
    char title[40];
    int pages;
    float price;
};

int main() {
    struct Book b1 = {"Let Us C", 450, 399.0};
    // Step 1: Print b1 fields cleanly
    return 0;
}`,
      solutionCode: `#include <stdio.h>

struct Book {
    char title[40];
    int pages;
    float price;
};

int main() {
    struct Book b1 = {"Let Us C", 450, 399.0};
    printf("%s | %d pages | Rs.%.2f\\n", b1.title, b1.pages, b1.price);
    return 0;
}`,
    },
    {
      id: 'c-7-p6',
      title: 'Arrow Operator (->) on Struct Pointer',
      difficulty: 'Medium',
      statement: 'Use pointer struct Point *ptr = &p1 to print coordinates using ptr->x and ptr->y.',
      sampleInput: '',
      sampleOutput: 'Point: (4, 9)',
      stepsToSolve: [
        'Point ptr = &p1.',
        'Read fields with ptr->x and ptr->y.',
      ],
      hint: 'Struct pointers use -> instead of dot (.).',
      starterCode: `#include <stdio.h>

struct Point { int x, y; };

int main() {
    struct Point p1 = {4, 9};
    struct Point *ptr = &p1;
    // Step 1: Print ptr->x and ptr->y
    return 0;
}`,
      solutionCode: `#include <stdio.h>

struct Point { int x, y; };

int main() {
    struct Point p1 = {4, 9};
    struct Point *ptr = &p1;
    printf("Point: (%d, %d)\\n", ptr->x, ptr->y);
    return 0;
}`,
    },
    {
      id: 'c-7-p7',
      title: 'Find Max Using Pointer Function',
      difficulty: 'Easy',
      statement: 'Write void findMax(int *a, int *b, int *res) storing larger value inside *res.',
      sampleInput: '',
      sampleOutput: 'Max = 88',
      stepsToSolve: [
        'Compare *a > *b and assign *res = (*a > *b) ? *a : *b;',
      ],
      hint: 'Pass &res into findMax(&x, &y, &res).',
      starterCode: `#include <stdio.h>

void findMax(int *a, int *b, int *res) {
    // Step 1: Store larger value in *res
}

int main() {
    int x = 35, y = 88, res = 0;
    findMax(&x, &y, &res);
    printf("Max = %d\\n", res);
    return 0;
}`,
      solutionCode: `#include <stdio.h>

void findMax(int *a, int *b, int *res) {
    *res = (*a > *b) ? *a : *b;
}

int main() {
    int x = 35, y = 88, res = 0;
    findMax(&x, &y, &res);
    printf("Max = %d\\n", res);
    return 0;
}`,
    },
    {
      id: 'c-7-p8',
      title: 'Average Marks of 3 Struct Students',
      difficulty: 'Medium',
      statement: 'Store 3 Student structs inside array s[3] and compute class average.',
      sampleInput: '',
      sampleOutput: 'Average Marks = 85.00',
      stepsToSolve: [
        'Initialize array of 3 structs.',
        'Sum s[i].marks in a loop i = 0..2 and divide by 3.0.',
      ],
      hint: 'Access s[i].marks inside for loop.',
      starterCode: `#include <stdio.h>

struct Student { char name[20]; int marks; };

int main() {
    struct Student s[3] = {{"A", 80}, {"B", 90}, {"C", 85}};
    // Step 1: Loop s[0..2] and print Average Marks
    return 0;
}`,
      solutionCode: `#include <stdio.h>

struct Student { char name[20]; int marks; };

int main() {
    struct Student s[3] = {{"A", 80}, {"B", 90}, {"C", 85}};
    int total = 0;
    for (int i = 0; i < 3; i++) total += s[i].marks;
    printf("Average Marks = %.2f\\n", total / 3.0);
    return 0;
}`,
    },
  ],

  'c-8-exam-programs': [
    {
      id: 'c-8-p3',
      title: 'Armstrong Number Check (3 Digits)',
      difficulty: 'Medium',
      statement: 'Check whether 153 equals sum of cubes of its digits (1^3 + 5^3 + 3^3).',
      sampleInput: '',
      sampleOutput: '153 is Armstrong',
      stepsToSolve: [
        'Copy original = n;',
        'Loop while n > 0: d = n % 10; sum += d * d * d; n /= 10;',
        'Compare sum == original.',
      ],
      hint: 'Backup n before the while loop!',
      starterCode: `#include <stdio.h>

int main() {
    int n = 153, original = n, sum = 0;
    // Step 1: Extract digits and cube each into sum
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n = 153, original = n, sum = 0;
    while (n > 0) {
        int d = n % 10;
        sum += d * d * d;
        n /= 10;
    }
    if (sum == original) printf("%d is Armstrong\\n", original);
    else printf("%d is NOT Armstrong\\n", original);
    return 0;
}`,
    },
    {
      id: 'c-8-p4',
      title: 'Binary Search in Sorted Array',
      difficulty: 'Medium',
      statement: 'Search key = 23 inside {2, 5, 8, 12, 16, 23, 38} using binary search.',
      sampleInput: '',
      sampleOutput: 'Found at index 5',
      stepsToSolve: [
        'Keep lo = 0, hi = 6.',
        'While lo <= hi compute mid = (lo + hi) / 2.',
        'If arr[mid] == key print index and break; adjust lo/hi otherwise.',
      ],
      hint: 'Shrink search space in half every iteration!',
      starterCode: `#include <stdio.h>

int main() {
    int arr[7] = {2, 5, 8, 12, 16, 23, 38}, key = 23;
    int lo = 0, hi = 6, idx = -1;
    // Step 1: Binary search loop
    printf("Found at index %d\\n", idx);
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[7] = {2, 5, 8, 12, 16, 23, 38}, key = 23;
    int lo = 0, hi = 6, idx = -1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (arr[mid] == key) { idx = mid; break; }
        if (arr[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    printf("Found at index %d\\n", idx);
    return 0;
}`,
    },
    {
      id: 'c-8-p5',
      title: '2x2 Matrix Addition',
      difficulty: 'Medium',
      statement: 'Add two 2x2 matrices A and B and print the resulting matrix C.',
      sampleInput: '',
      sampleOutput: '6 8\n10 12',
      stepsToSolve: [
        'Nested loops i = 0..1, j = 0..1.',
        'c[i][j] = a[i][j] + b[i][j].',
      ],
      hint: 'Print newline after inner row loop completes.',
      starterCode: `#include <stdio.h>

int main() {
    int a[2][2] = {{1, 2}, {3, 4}};
    int b[2][2] = {{5, 6}, {7, 8}};
    // Step 1: Add and print matrix
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a[2][2] = {{1, 2}, {3, 4}};
    int b[2][2] = {{5, 6}, {7, 8}};
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            printf("%d ", a[i][j] + b[i][j]);
        }
        printf("\\n");
    }
    return 0;
}`,
    },
    {
      id: 'c-8-p6',
      title: 'Sum of Digits Until Single Digit',
      difficulty: 'Easy',
      statement: 'Compute simple digit sum of 9875 (9+8+7+5 = 29).',
      sampleInput: '',
      sampleOutput: 'Digit Sum = 29',
      stepsToSolve: [
        'Use while (n > 0) doing sum += n % 10; n /= 10;',
      ],
      hint: 'Classic % 10 and /= 10 pattern.',
      starterCode: `#include <stdio.h>

int main() {
    int n = 9875, sum = 0;
    // Step 1: Sum all digits of n
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int n = 9875, sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    printf("Digit Sum = %d\\n", sum);
    return 0;
}`,
    },
    {
      id: 'c-8-p7',
      title: 'Selection Sort Array',
      difficulty: 'Medium',
      statement: 'Sort {29, 10, 14, 37, 13} ascending using Selection Sort.',
      sampleInput: '',
      sampleOutput: '10 13 14 29 37',
      stepsToSolve: [
        'For i = 0 to n - 2: find minIdx from i + 1 to n - 1.',
        'Swap arr[i] and arr[minIdx].',
      ],
      hint: 'Select minimum remaining item and place at position i.',
      starterCode: `#include <stdio.h>

int main() {
    int arr[5] = {29, 10, 14, 37, 13}, n = 5;
    // Step 1: Selection Sort and print sorted array
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int arr[5] = {29, 10, 14, 37, 13}, n = 5;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        int t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
    }
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");
    return 0;
}`,
    },
    {
      id: 'c-8-p8',
      title: 'Fibonacci Iterative Exam Question',
      difficulty: 'Easy',
      statement: 'Print first 8 Fibonacci terms iteratively without recursion.',
      sampleInput: '',
      sampleOutput: '0 1 1 2 3 5 8 13',
      stepsToSolve: [
        'Start a = 0, b = 1.',
        'Loop 8 times printing a, then next = a + b; a = b; b = next;',
      ],
      hint: 'Shift a = b; b = next each iteration.',
      starterCode: `#include <stdio.h>

int main() {
    int a = 0, b = 1;
    // Step 1: Loop 8 times printing a and advancing a, b
    return 0;
}`,
      solutionCode: `#include <stdio.h>

int main() {
    int a = 0, b = 1;
    for (int i = 0; i < 8; i++) {
        printf("%d ", a);
        int next = a + b;
        a = b;
        b = next;
    }
    printf("\\n");
    return 0;
}`,
    },
  ],
};
