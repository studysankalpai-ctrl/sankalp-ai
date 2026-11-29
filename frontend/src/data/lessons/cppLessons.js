export const cppLessons = [
  {
    id: 'cpp-0-zero-start',
    number: 0,
    title: 'How C++ Works & Your Very First Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'C++ runs instructions strictly from top to bottom inside main(). To display text onto the terminal screen, C++ uses cout << "message"; where << acts like arrows pushing your words onto the screen.',
    analogy:
      'Think of cout << like a conveyor belt leading straight to the monitor screen: whatever text or math you place after << rolls straight out onto the terminal!',
    whyWeNeedIt:
      'C++ powers fast games, browsers, and competitive programming because it runs very close to hardware. Once these 6 starter lines make sense, C++ stops looking scary!',
    keyPoints: [
      'Every statement ends with a semicolon ; (just like a full stop ".").',
      '<< points FROM your text TO cout (screen); endl drops down to a new line.',
      'Comments after // are notes for humans — C++ completely skips them.',
      'Code always begins running at int main() { ... }.',
    ],
    syntaxTitle: 'Minimal 6-Line C++ Skeleton',
    syntax: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello C++!" << endl;
    return 0;
}`,
    syntaxBreakdown: [
      { token: '#include <iostream>', desc: 'Opens input/output tools (cout and cin).' },
      { token: 'using namespace std;', desc: 'Lets you write short cout instead of std::cout.' },
      { token: 'int main() { ... }', desc: 'Starting doorway where execution begins.' },
      { token: 'cout << "..." << endl;', desc: 'Sends text to screen and presses Enter at the end.' },
      { token: 'return 0;', desc: 'Cleanly closes the program.' },
    ],
    commonErrors: [
      {
        mistake: 'cout >> "Hello";   // arrows pointing wrong way',
        why: 'cout sends data OUT so arrows point left <<. Only cin uses >>.',
        fix: 'Use left arrows for output: cout << "Hello";',
      },
      {
        mistake: 'Forgetting semicolon ; at line end',
        why: 'C++ compiler stops and complains "expected ; before return".',
        fix: 'End every command with ;',
      },
    ],
    exampleTitle: 'Three Starter Messages & Quick Math',
    exampleExplanation:
      'Shows how C++ prints words inside quotes and calculates math expressions outside quotes.',
    exampleCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Welcome to C++!" << endl;
    cout << "Math outside quotes: 12 + 8 = " << (12 + 8) << endl;
    cout << "You can chain multiple << arrows!" << endl;
    return 0;
}`,
    expectedOutput: `Welcome to C++!
Math outside quotes: 12 + 8 = 20
You can chain multiple << arrows!`,
    lineByLine: [
      { line: '#include <iostream>', meaning: 'Loads C++ screen printing and keyboard tools.' },
      { line: 'using namespace std;', meaning: 'Allows writing short cout and endl names.' },
      { line: 'int main() {', meaning: 'Program execution begins here.' },
      { line: '    cout << "Welcome to C++!" << endl;', meaning: 'Prints text and jumps to a fresh line.' },
      { line: '    cout << "Math outside quotes: 12 + 8 = " << (12 + 8) << endl;', meaning: 'Prints text label first, then computes 20 and prints it right beside it.' },
      { line: '    return 0;', meaning: 'Signals clean exit.' },
    ],
    dryRunSteps: [
      'Program starts at int main().',
      'First cout prints: Welcome to C++!',
      'Second cout computes 12 + 8 = 20 and prints: Math outside quotes: 12 + 8 = 20.',
      'Third cout prints final line -> return 0 ends cleanly.',
    ],
    practicePrograms: [
      {
        id: 'cpp-0-p1',
        title: 'Warm-Up: Print Your Name',
        difficulty: 'Easy',
        statement: 'Replace Friend inside quotes with your own name and hit Run Code.',
        sampleInput: '',
        sampleOutput: 'Hello Aarav! Ready for C++.',
        stepsToSolve: [
          'Click Solve in Editor.',
          'Edit ONLY the word Friend inside quotes "...".',
          'Press Run Code and view your output!',
        ],
        hint: 'Leave <<, double quotes, and ; untouched.',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Replace Friend with your own name
    cout << "Hello Friend! Ready for C++." << endl;
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello Aarav! Ready for C++." << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-0-p2',
        title: 'Add a Second Print Line',
        difficulty: 'Easy',
        statement: 'Print two separate lines: first "Step 1: Learn C++", then "Step 2: Practice Daily".',
        sampleInput: '',
        sampleOutput: 'Step 1: Learn C++\nStep 2: Practice Daily',
        stepsToSolve: [
          'First line is already done.',
          'Add cout << "Step 2: Practice Daily" << endl; on the next line.',
        ],
        hint: 'Use cout << "..." << endl; and end with semicolon ;',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Step 1: Learn C++" << endl;
    // Step 2: Print "Step 2: Practice Daily" below
    

    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Step 1: Learn C++" << endl;
    cout << "Step 2: Practice Daily" << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-0-p3',
        title: 'Multiply Numbers in cout',
        difficulty: 'Easy',
        statement: 'Print the answer to 6 * 7 right after "Answer = ".',
        sampleInput: '',
        sampleOutput: 'Answer = 42',
        stepsToSolve: [
          'Replace 0 inside (0) with 6 * 7.',
          'Run code to verify 42 prints!',
        ],
        hint: 'cout << "Answer = " << (6 * 7) << endl;',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Replace 0 with 6 * 7
    cout << "Answer = " << (0) << endl;
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Answer = " << (6 * 7) << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-1-basics',
    number: 1,
    title: 'C++ Structure, cin & cout',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'C++ builds upon C with safer streams: cout << sends formatted values to screen, and cin >> reads keyboard input straight into variables without needing format tags like %d!',
    analogy:
      'Think of arrows telling data which direction to travel: cout << pushes data OUT to screen; cin >> pulls typed data IN into a variable.',
    whyWeNeedIt:
      'You never have to memorize %d or %lf like C — cin and cout automatically detect whether your box holds a whole number, decimal, or word.',
    keyPoints: [
      'cout << moves output outward; cin >> receives keyboard input inward.',
      'Chaining works cleanly: cin >> a >> b; reads two numbers in one line.',
      'Unlike C scanf(), cin does NOT need & before the variable name!',
    ],
    syntaxTitle: 'Clean C++ I/O Template',
    syntax: `#include <iostream>
using namespace std;

int main() {
    int x;
    cout << "Enter x: ";
    cin >> x;
    cout << "Double = " << (2 * x) << endl;
    return 0;
}`,
    syntaxBreakdown: [
      { token: 'cin >> x;', desc: 'Reads user input into variable x (no & needed).' },
      { token: 'cout << ... << endl;', desc: 'Chains multiple pieces of text/values onto screen.' },
      { token: '#include <string>', desc: 'Header needed whenever using string text variables.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting parentheses around math like a + b if mixing operators',
        why: 'Operator order can surprise you when printing expressions.',
        fix: 'Wrap math safely in parentheses: cout << (a + b) << endl;',
      },
    ],
    exampleTitle: 'C++ Arithmetic & Formatting',
    exampleExplanation:
      'Stores two numbers a and b and prints them along with their sum and product.',
    exampleCode: `#include <iostream>
using namespace std;

int main() {
    int a = 18, b = 24;
    cout << "A = " << a << ", B = " << b << endl;
    cout << "Sum = " << (a + b) << endl;
    cout << "Product = " << (a * b) << endl;
    return 0;
}`,
    expectedOutput: `A = 18, B = 24
Sum = 42
Product = 432`,
    lineByLine: [
      { line: 'int a = 18, b = 24;', meaning: 'Creates integer containers a=18 and b=24.' },
      { line: 'cout << "A = " << a << ", B = " << b << endl;', meaning: 'Prints labels mixed smoothly with values of a and b.' },
      { line: 'cout << "Sum = " << (a + b) << endl;', meaning: 'Adds 18 + 24 = 42 and prints it.' },
      { line: 'cout << "Product = " << (a * b) << endl;', meaning: 'Multiplies 18 * 24 = 432 and prints it.' },
    ],
    dryRunSteps: [
      'Memory: a = 18, b = 24.',
      'Line 1 outputs: A = 18, B = 24.',
      'Line 2 outputs: Sum = 42.',
      'Line 3 outputs: Product = 432.',
    ],
    practicePrograms: [
      {
        id: 'cpp-1-p1',
        title: 'Greet Student by Name',
        difficulty: 'Easy',
        statement: 'Read a student’s first name (string) and semester (int) using cin, then print a welcome message.',
        sampleInput: 'Aarav\n1',
        sampleOutput: 'Welcome Aarav to Semester 1!',
        stepsToSolve: [
          'name and sem are already read via cin >>.',
          'Chain them in cout: cout << "Welcome " << name << " to Semester " << sem << "!" << endl;',
        ],
        hint: 'Chain strings and variables with <<.',
        starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int sem;
    cout << "Enter name: ";
    cin >> name;
    cout << "Enter semester: ";
    cin >> sem;
    // Step 1: Print "Welcome <name> to Semester <sem>!"

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int sem;
    cout << "Enter name: ";
    cin >> name;
    cout << "Enter semester: ";
    cin >> sem;
    cout << "Welcome " << name << " to Semester " << sem << "!" << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-1-p2',
        title: 'Rectangle Area & Perimeter',
        difficulty: 'Easy',
        statement: 'Read length and width (double) and output both Area and Perimeter.',
        sampleInput: '6 4',
        sampleOutput: 'Area = 24\nPerimeter = 20',
        stepsToSolve: [
          'l and w are read via cin >> l >> w.',
          'Print Area = (l * w).',
          'Print Perimeter = (2 * (l + w)).',
        ],
        hint: 'Area = l * w; Perimeter = 2 * (l + w).',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    double l, w;
    cout << "Enter length and width: ";
    cin >> l >> w;
    // Step 1: Print Area = ...
    // Step 2: Print Perimeter = ...

    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    double l, w;
    cout << "Enter length and width: ";
    cin >> l >> w;
    cout << "Area = " << (l * w) << endl;
    cout << "Perimeter = " << (2 * (l + w)) << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-2-types-strings',
    number: 2,
    title: 'Data Types, bool, string & auto',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Modern C++ includes real bool (true/false), easy string text with + joining and .length(), plus auto which lets the compiler guess the right type for you.',
    analogy:
      'Unlike old C character arrays where joining words needed complicated functions, C++ string works like snapping Lego blocks together using +!',
    whyWeNeedIt:
      'Handling usernames, checking True/False flags, and reading string lengths cleanly saves tons of bugs compared to old C char arrays.',
    keyPoints: [
      'Include <string> header before using std::string.',
      'Join two strings cleanly using + (e.g., first + " " + last).',
      'boolalpha tells cout to print "true"/"false" words instead of 1/0.',
    ],
    syntaxTitle: 'C++ string, bool & auto',
    syntax: `string s = "Sankalp";
s.length();           // count characters
bool ok = true;       // true or false
auto total = 42.5;    // compiler picks double`,
    syntaxBreakdown: [
      { token: 'first + " " + last', desc: 'Concatenates strings with a space in between.' },
      { token: '.length()', desc: 'Returns number of characters in string.' },
      { token: 'boolalpha', desc: 'Makes cout print true/false instead of 1/0.' },
    ],
    commonErrors: [
      {
        mistake: 'Trying to print a whole sentence with spaces using cin >> line',
        why: 'cin >> stops reading at the first space! Use getline(cin, line) for sentences with spaces.',
        fix: 'cin >> works for 1 word; getline(cin, s) reads full lines.',
      },
    ],
    exampleTitle: 'String Joining, Length & Boolean Flag',
    exampleExplanation:
      'Joins two strings, reads length, and prints a true/false check neatly.',
    exampleCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string first = "Sankalp", last = "AI";
    string full = first + " " + last;

    cout << "Platform: " << full << endl;
    cout << "Length  : " << full.length() << endl;

    bool isActive = (full.length() > 5);
    cout << "Active? : " << boolalpha << isActive << endl;
    return 0;
}`,
    expectedOutput: `Platform: Sankalp AI
Length  : 10
Active? : true`,
    lineByLine: [
      { line: 'string first = "Sankalp", last = "AI";', meaning: 'Creates two string words.' },
      { line: 'string full = first + " " + last;', meaning: 'Joins them with a space -> "Sankalp AI".' },
      { line: 'full.length()', meaning: 'Counts 10 characters (including the space!).' },
      { line: 'bool isActive = (full.length() > 5);', meaning: 'Checks if 10 > 5 -> saves true.' },
    ],
    dryRunSteps: [
      'full = "Sankalp AI", length = 10.',
      'isActive evaluates 10 > 5 -> true.',
      'boolalpha outputs true cleanly.',
    ],
    practicePrograms: [
      {
        id: 'cpp-2-p1',
        title: 'Vowel or Consonant Checker',
        difficulty: 'Easy',
        statement: 'Take a character ch and print whether it is a Vowel or Consonant.',
        sampleInput: 'e',
        sampleOutput: 'e is a Vowel',
        stepsToSolve: [
          'Check if ch equals a, e, i, o, u (lowercase or uppercase) joined with ||.',
          'Otherwise print Consonant.',
        ],
        hint: 'Use == and || inside if (...).',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    char ch;
    cout << "Enter letter: ";
    cin >> ch;
    // Step 1: Check vowels a, e, i, o, u (upper/lower) with if-else

    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    char ch;
    cout << "Enter letter: ";
    cin >> ch;
    if (ch=='a'||ch=='e'||ch=='i'||ch=='o'||ch=='u'||ch=='A'||ch=='E'||ch=='I'||ch=='O'||ch=='U')
        cout << ch << " is a Vowel" << endl;
    else
        cout << ch << " is a Consonant" << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-2-p2',
        title: 'String Palindrome Check',
        difficulty: 'Easy',
        statement: 'Read a word and check if it is a palindrome (same forward & backward, e.g. "madam").',
        sampleInput: 'madam',
        sampleOutput: 'madam is a Palindrome',
        stepsToSolve: [
          'Set left index l = 0, right index r = s.length() - 1, and bool ok = true.',
          'While l < r: if s[l] != s[r], set ok = false and break; else move l++, r--.',
        ],
        hint: 'Compare s[l] with s[r] moving inward toward the center.',
        starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cout << "Enter word: ";
    cin >> s;
    // Step 1: Use two pointers l = 0 and r = s.length() - 1 to check palindrome

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cout << "Enter word: ";
    cin >> s;
    bool ok = true;
    int l = 0, r = (int)s.length() - 1;
    while (l < r) {
        if (s[l] != s[r]) { ok = false; break; }
        l++; r--;
    }
    cout << s << (ok ? " is a Palindrome" : " is NOT a Palindrome") << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-3-conditions-loops',
    number: 3,
    title: 'Conditionals, Loops & Range-Based for',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Along with standard if-else, for, and while loops, C++11 lets you read every element in an array directly via "for (int x : nums)" without worrying about array indices!',
    analogy:
      'Think of "for (int x : nums)" like taking one candy after another out of a bowl until the bowl is empty — zero counting mistakes!',
    whyWeNeedIt:
      'Range-based loops prevent classic off-by-one array bugs while summing, filtering, or searching collections.',
    keyPoints: [
      'for (int x : nums) automatically visits every item from start to end.',
      'Conditionals use ==, !=, &&, || just like C.',
      'Always use while (n > 0) carefully with n /= 10 when scanning digits.',
    ],
    syntaxTitle: 'Range-Based Loop Syntax',
    syntax: `int nums[] = {2, 5, 8};
for (int x : nums) {
    cout << x << " ";
}`,
    syntaxBreakdown: [
      { token: 'for (int x : nums)', desc: 'Reads: "For every integer x inside nums".' },
      { token: 'x % 2 == 0', desc: 'Even-number test (remainder after dividing by 2 is zero).' },
    ],
    commonErrors: [
      {
        mistake: 'Trying to find array length when modifying items without &',
        why: 'for (int x : nums) copies each item; use for (int &x : nums) if you want to modify original elements!',
        fix: 'Plain x to read, &x to edit in-place.',
      },
    ],
    exampleTitle: 'Sum of Even Numbers via Range Loop',
    exampleExplanation:
      'Loops through {2, 5, 8, 11, 14} and adds only even numbers.',
    exampleCode: `#include <iostream>
using namespace std;

int main() {
    int nums[] = {2, 5, 8, 11, 14};
    int evenSum = 0;

    for (int x : nums) {
        if (x % 2 == 0) evenSum += x;
    }

    cout << "Sum of even numbers = " << evenSum << endl;
    return 0;
}`,
    expectedOutput: 'Sum of even numbers = 24',
    lineByLine: [
      { line: 'int nums[] = {2, 5, 8, 11, 14};', meaning: 'List of 5 numbers.' },
      { line: 'int evenSum = 0;', meaning: 'Running sum initialized at 0.' },
      { line: 'for (int x : nums)', meaning: 'Picks x = 2, then 5, 8, 11, 14.' },
      { line: '    if (x % 2 == 0) evenSum += x;', meaning: 'Only adds x when remainder by 2 equals 0.' },
    ],
    dryRunSteps: [
      'x=2 (even) -> evenSum=2.',
      'x=5 (odd) -> skipped.',
      'x=8 (even) -> evenSum=10.',
      'x=11 (odd) -> skipped.',
      'x=14 (even) -> evenSum=24 -> prints 24.',
    ],
    practicePrograms: [
      {
        id: 'cpp-3-p1',
        title: 'Sum of Digits of a Number',
        difficulty: 'Easy',
        statement: 'Read an integer n and calculate the sum of all its digits (e.g., 456 -> 15).',
        sampleInput: '456',
        sampleOutput: 'Sum of digits = 15',
        stepsToSolve: [
          'While n > 0: add last digit (n % 10) to sum.',
          'Chop last digit via n /= 10.',
          'Print sum after loop.',
        ],
        hint: 'sum += n % 10; n /= 10; inside while (n > 0).',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    int n, sum = 0;
    cout << "Enter integer: ";
    cin >> n;
    // Step 1: Loop while n > 0 to extract n % 10 and shrink n /= 10
    // Step 2: Print Sum of digits

    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    int n, sum = 0;
    cout << "Enter integer: ";
    cin >> n;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    cout << "Sum of digits = " << sum << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-3-p2',
        title: 'Prime Numbers from 2 to 30',
        difficulty: 'Medium',
        statement: 'Print all prime numbers between 2 and 30 using nested loops.',
        sampleInput: '',
        sampleOutput: '2 3 5 7 11 13 17 19 23 29',
        stepsToSolve: [
          'Outer loop tests each candidate num from 2 to 30.',
          'Inner loop tests divisors d from 2 while d * d <= num.',
          'If num % d == 0, prime = false and break. If prime stays true, print num!',
        ],
        hint: 'Test divisors d from 2 while d*d <= num.',
        starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Outer loop num = 2..30
    // Step 2: Inner loop check divisibility and print primes

    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int main() {
    for (int num = 2; num <= 30; num++) {
        bool prime = true;
        for (int d = 2; d * d <= num; d++) {
            if (num % d == 0) { prime = false; break; }
        }
        if (prime) cout << num << " ";
    }
    cout << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-4-functions-refs',
    number: 4,
    title: 'Functions, Overloading & References',
    level: 'Intermediate',
    duration: '14 min',
    definition:
      'C++ supports Function Overloading (two functions sharing the same name with different inputs) and References (int &x — an easier, safer alias to modify the original variable directly without pointer * syntax).',
    analogy:
      'A Reference (int &x) is a nickname for the exact same person — call "Rohan" or his nickname "Sunny", both update the exact same variable!',
    whyWeNeedIt:
      'You can create clean area(side) and area(l, w) under one memorable name, and swap variables cleanly with void swap(int &x, int &y).',
    keyPoints: [
      'References (int &ref) MUST bind cleanly to real variables — no * dereferencing needed!',
      'Default parameters like bonus = 5 work automatically when omitted by caller.',
      'Overloaded functions must differ in parameter count or parameter types.',
    ],
    syntaxTitle: 'Overloading & Reference Syntax',
    syntax: `int area(int s) { return s * s; }
int area(int l, int w) { return l * w; }

void update(int &x) { x += 10; } // edits original!`,
    syntaxBreakdown: [
      { token: 'int &x', desc: 'Reference parameter: directly aliases caller\'s variable.' },
      { token: 'area(s) vs area(l, w)', desc: 'Compiler automatically picks matching version by argument count.' },
    ],
    commonErrors: [
      {
        mistake: 'Trying to overload two functions differing ONLY in return type',
        why: 'Compiler cannot tell which version to call from arguments alone.',
        fix: 'Vary parameter count or parameter types.',
      },
    ],
    exampleTitle: 'Area Overloading & Reference Swap',
    exampleExplanation:
      'Uses two area() functions cleanly and swaps main() variables using references.',
    exampleCode: `#include <iostream>
using namespace std;

int area(int side) { return side * side; }
int area(int l, int w) { return l * w; }

void swapRef(int &x, int &y) {
    int temp = x; x = y; y = temp;
}

int main() {
    cout << "Square Area    : " << area(5) << endl;
    cout << "Rectangle Area : " << area(6, 4) << endl;

    int a = 10, b = 20;
    swapRef(a, b);
    cout << "After swapRef  : a=" << a << " b=" << b << endl;
    return 0;
}`,
    expectedOutput: `Square Area    : 25
Rectangle Area : 24
After swapRef  : a=20 b=10`,
    lineByLine: [
      { line: 'int area(int side)', meaning: 'Called when 1 integer is passed (area(5) -> 25).' },
      { line: 'int area(int l, int w)', meaning: 'Called when 2 integers are passed (area(6, 4) -> 24).' },
      { line: 'void swapRef(int &x, int &y)', meaning: 'x refers directly to main\'s a, y refers to main\'s b.' },
      { line: 'swapRef(a, b);', meaning: 'Swaps real values inside main() cleanly!' },
    ],
    dryRunSteps: [
      'area(5) calls 1-arg version -> returns 25.',
      'area(6, 4) calls 2-arg version -> returns 24.',
      'swapRef(a, b) swaps a and b in place -> a=20, b=10.',
    ],
    practicePrograms: [
      {
        id: 'cpp-4-p1',
        title: 'GCD Using Recursion',
        difficulty: 'Easy',
        statement: 'Write a recursive function int gcd(int a, int b) using Euclid’s algorithm.',
        sampleInput: '',
        sampleOutput: 'GCD = 6',
        stepsToSolve: [
          'Base case: if (b == 0) return a;',
          'Recursive step: return gcd(b, a % b);',
        ],
        hint: 'if (b == 0) return a; return gcd(b, a % b);',
        starterCode: `#include <iostream>
using namespace std;

int gcd(int a, int b) {
    // Step 1: Return a if b == 0, else gcd(b, a % b)
    return 0;
}

int main() {
    int a = 48, b = 18;
    cout << "GCD = " << gcd(a, b) << endl;
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int main() {
    int a = 48, b = 18;
    cout << "GCD = " << gcd(a, b) << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-4-p2',
        title: 'Update Variable via Reference',
        difficulty: 'Easy',
        statement: 'Write void applyBonus(int &marks, int bonus = 5) using default arguments and references.',
        sampleInput: '',
        sampleOutput: 'Updated Marks: 85',
        stepsToSolve: [
          'Inside applyBonus(int &marks, int bonus = 5), write marks += bonus;',
          'In main(), uncomment applyBonus(marks); and print marks.',
        ],
        hint: 'Default argument bonus = 5 automatically adds 5 when omitted.',
        starterCode: `#include <iostream>
using namespace std;

// Step 1: Define void applyBonus(int &marks, int bonus = 5)

int main() {
    int marks = 80;
    // applyBonus(marks);
    // cout << "Updated Marks: " << marks << endl;
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

void applyBonus(int &marks, int bonus = 5) {
    marks += bonus;
}

int main() {
    int marks = 80;
    applyBonus(marks);
    cout << "Updated Marks: " << marks << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-5-stl-vectors',
    number: 5,
    title: 'STL Vectors & Sorting',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'std::vector is C++’s automatic expandable array that grows when you call .push_back(), knows its size with .size(), and sorts cleanly with sort(v.begin(), v.end()).',
    analogy:
      'Normal int arr[5] is a rigid 5-seat bench. A vector<int> is a magic expandable sofa that adds seats automatically whenever push_back() arrives!',
    whyWeNeedIt:
      'Vectors + STL sort() eliminate manual memory allocation and solve 80% of coding interview array problems cleanly.',
    keyPoints: [
      'Include <vector> for vector and <algorithm> for sort()/reverse().',
      'v.push_back(x) adds at the end; v.back() reads the last element.',
      'sort(v.begin(), v.end()) sorts in ascending order instantly!',
    ],
    syntaxTitle: 'STL Vector & Sort Essentials',
    syntax: `#include <vector>
#include <algorithm>

vector<int> v = {30, 10, 20};
v.push_back(40);
sort(v.begin(), v.end());`,
    syntaxBreakdown: [
      { token: 'vector<int> v', desc: 'Resizable list of integers.' },
      { token: 'v.push_back(x)', desc: 'Appends x to the end.' },
      { token: 'sort(v.begin(), v.end())', desc: 'Fast built-in sorting in ascending order.' },
    ],
    commonErrors: [
      {
        mistake: 'Using sort() without #include <algorithm>',
        why: 'Compiler says "sort was not declared in this scope".',
        fix: 'Include #include <algorithm> at top.',
      },
    ],
    exampleTitle: 'Push, Sort & Print Vector',
    exampleExplanation:
      'Creates a vector, appends 30, sorts ascending, and prints size and items.',
    exampleCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> nums = {40, 10, 50, 20};
    nums.push_back(30);

    sort(nums.begin(), nums.end());

    cout << "Sorted Vector (" << nums.size() << "): ";
    for (int x : nums) cout << x << " ";
    cout << endl;
    return 0;
}`,
    expectedOutput: 'Sorted Vector (5): 10 20 30 40 50',
    lineByLine: [
      { line: 'vector<int> nums = {40, 10, 50, 20};', meaning: 'Starts with 4 integers.' },
      { line: 'nums.push_back(30);', meaning: 'Appends 30 -> now 5 items.' },
      { line: 'sort(nums.begin(), nums.end());', meaning: 'Sorts into {10, 20, 30, 40, 50}.' },
      { line: 'for (int x : nums) cout << x << " ";', meaning: 'Prints every item separated by space.' },
    ],
    dryRunSteps: [
      'Initial size 4 -> after push_back(30), size becomes 5.',
      'sort arranges items ascending: 10 20 30 40 50.',
      'Range loop prints all 5 values.',
    ],
    practicePrograms: [
      {
        id: 'cpp-5-p1',
        title: 'Second Largest Element Using Vector',
        difficulty: 'Medium',
        statement: 'Given vector {12, 35, 1, 10, 34, 1}, find and print the second largest unique element.',
        sampleInput: '',
        sampleOutput: 'Second Largest = 34',
        stepsToSolve: [
          'Sort vector v ascending using sort(v.begin(), v.end()).',
          'Largest is v.back(). Walk backwards from size - 2 down to 0 to find first v[i] < largest.',
        ],
        hint: 'Sort v, take largest = v.back(), loop backwards until v[i] < largest.',
        starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {12, 35, 1, 10, 34, 1};
    // Step 1: sort(v.begin(), v.end())
    // Step 2: Walk backwards from size - 2 to find first item < v.back()

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {12, 35, 1, 10, 34, 1};
    sort(v.begin(), v.end());
    int largest = v.back();
    int second = -1;
    for (int i = (int)v.size() - 2; i >= 0; i--) {
        if (v[i] < largest) { second = v[i]; break; }
    }
    cout << "Second Largest = " << second << endl;
    return 0;
}`,
      },
      {
        id: 'cpp-5-p2',
        title: 'Reverse Vector In-Place',
        difficulty: 'Easy',
        statement: 'Use std::reverse(v.begin(), v.end()) to reverse {1, 2, 3, 4, 5}.',
        sampleInput: '',
        sampleOutput: '5 4 3 2 1',
        stepsToSolve: [
          'Call reverse(v.begin(), v.end());',
          'Print items with for (int x : v).',
        ],
        hint: 'reverse(v.begin(), v.end()); reverses in one line.',
        starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3, 4, 5};
    // Step 1: Call reverse(v.begin(), v.end());
    // Step 2: Print vector elements

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {1, 2, 3, 4, 5};
    reverse(v.begin(), v.end());
    for (int x : v) cout << x << " ";
    cout << endl;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-6-classes',
    number: 6,
    title: 'OOP: Classes, Objects & Constructors',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'A Class bundles related data (private fields) and actions (public methods) together. A Constructor automatically initializes an object when created, and Encapsulation protects private data from careless edits.',
    analogy:
      'Think of a BankAccount: your balance is PRIVATE (strangers cannot write acc.balance = 0 directly!), so they must go through official PUBLIC buttons like deposit() or show().',
    whyWeNeedIt:
      'OOP keeps big applications clean, modular, and bug-safe across teams.',
    keyPoints: [
      'C++ class members default to PRIVATE unless marked public:.',
      'Always end a class definition with }; semicolon!',
      'Initializer lists Class(int x) : field(x) {} are fast and clean.',
    ],
    syntaxTitle: 'Class With Private Fields & Constructor',
    syntax: `class Demo {
private:
    int val;
public:
    Demo(int v) : val(v) {}
    void show() { cout << val << endl; }
};`,
    syntaxBreakdown: [
      { token: 'private: vs public:', desc: 'Controls who can touch class data/methods.' },
      { token: 'BankAccount(o, b) : owner(o), balance(b) {}', desc: 'Constructor initializing fields right when created.' },
      { token: '};', desc: 'Closing brace + semicolon required at end of class.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting public: inside class { ... };',
        why: 'By default everything in a C++ class is private, so main() gets "is private within this context"!',
        fix: 'Put public: right above your constructors and methods.',
      },
      {
        mistake: 'Forgetting }; semicolon after closing class brace',
        why: 'C++ compiler throws syntax error at main()!',
        fix: 'Always close class with };',
      },
    ],
    exampleTitle: 'BankAccount Class with Deposit',
    exampleExplanation:
      'Protects owner and balance privately while exposing deposit() and show() publicly.',
    exampleCode: `#include <iostream>
#include <string>
using namespace std;

class BankAccount {
private:
    string owner;
    double balance;
public:
    BankAccount(string o, double b) : owner(o), balance(b) {}

    void deposit(double amt) { balance += amt; }
    void show() {
        cout << owner << " Balance: Rs. " << balance << endl;
    }
};

int main() {
    BankAccount acc("Ananya", 5000);
    acc.deposit(1500);
    acc.show();
    return 0;
}`,
    expectedOutput: 'Ananya Balance: Rs. 6500',
    lineByLine: [
      { line: 'private: string owner; double balance;', meaning: 'Hides internal fields safely inside class.' },
      { line: 'BankAccount(string o, double b) : owner(o), balance(b) {}', meaning: 'Runs automatically on BankAccount acc("Ananya", 5000).' },
      { line: 'acc.deposit(1500);', meaning: 'Adds 1500 -> balance becomes 6500.' },
      { line: 'acc.show();', meaning: 'Displays updated balance.' },
    ],
    dryRunSteps: [
      'acc created with owner="Ananya", balance=5000.',
      'deposit(1500) updates balance -> 6500.',
      'show() prints Ananya Balance: Rs. 6500.',
    ],
    practicePrograms: [
      {
        id: 'cpp-6-p1',
        title: 'Book Class with Discount Method',
        difficulty: 'Easy',
        statement: 'Create a Book class with title and price, a constructor, and applyDiscount(pct) reducing price.',
        sampleInput: '',
        sampleOutput: 'C++ Primer -> Price: 450',
        stepsToSolve: [
          'Define class Book with public string title and double price.',
          'Add constructor Book(string t, double p) : title(t), price(p) {}.',
          'Add applyDiscount(double pct) doing price -= (price * pct / 100.0); and show().',
        ],
        hint: 'Remember public: and ending semicolon };',
        starterCode: `#include <iostream>
#include <string>
using namespace std;

// Step 1: Define class Book with title, price, constructor, applyDiscount(pct), and show()

int main() {
    // Book b("C++ Primer", 500);
    // b.applyDiscount(10);
    // b.show();
    return 0;
}`,
        solutionCode: `#include <iostream>
#include <string>
using namespace std;

class Book {
public:
    string title;
    double price;
    Book(string t, double p) : title(t), price(p) {}
    void applyDiscount(double pct) { price -= (price * pct / 100.0); }
    void show() { cout << title << " -> Price: " << price << endl; }
};

int main() {
    Book b("C++ Primer", 500);
    b.applyDiscount(10);
    b.show();
    return 0;
}`,
      },
      {
        id: 'cpp-6-p2',
        title: 'Complex Number Addition Using Class',
        difficulty: 'Medium',
        statement: 'Create a Complex class (real, imag) and add(Complex other) returning a new Complex sum.',
        sampleInput: '',
        sampleOutput: 'Sum = 4 + 6i',
        stepsToSolve: [
          'Method Complex add(Complex c) returns Complex(real + c.real, imag + c.imag).',
          'Method void show() prints "Sum = " << real << " + " << imag << "i".',
        ],
        hint: 'Return a fresh Complex(real + c.real, imag + c.imag) from add().',
        starterCode: `#include <iostream>
using namespace std;

class Complex {
public:
    int real, imag;
    Complex(int r = 0, int i = 0) : real(r), imag(i) {}
    // Step 1: Add Complex add(Complex c) and void show()
};

int main() {
    Complex c1(1, 2), c2(3, 4);
    // Complex res = c1.add(c2);
    // res.show();
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

class Complex {
public:
    int real, imag;
    Complex(int r = 0, int i = 0) : real(r), imag(i) {}
    Complex add(Complex c) { return Complex(real + c.real, imag + c.imag); }
    void show() { cout << "Sum = " << real << " + " << imag << "i" << endl; }
};

int main() {
    Complex c1(1, 2), c2(3, 4);
    Complex res = c1.add(c2);
    res.show();
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-7-inheritance-poly',
    number: 7,
    title: 'Inheritance & Polymorphism',
    level: 'Exam Prep',
    duration: '15 min',
    definition:
      'Inheritance lets a Child class reuse fields/methods of a Parent class ("class Circle : public Shape"). Polymorphism uses virtual methods so a Shape* pointer automatically calls Circle’s specific version at runtime.',
    analogy:
      'Inheritance: Child inherits surname/properties from Parent and adds new skills. Polymorphism: Pressing "Play" triggers music on a Speaker OR video on a TV depending on which device is plugged in!',
    whyWeNeedIt:
      'Essential for OOP exams, interview design questions, and clean extensible systems.',
    keyPoints: [
      'Mark parent method "virtual" so child override gets picked through base pointers!',
      'Use "override" keyword in child class to catch typos.',
      'protected: lets child classes access parent fields while keeping outsiders out.',
    ],
    syntaxTitle: 'Inheritance & Virtual Override',
    syntax: `class Base {
public:
    virtual void speak() { cout << "Base"; }
};
class Child : public Base {
public:
    void speak() override { cout << "Child"; }
};`,
    syntaxBreakdown: [
      { token: ': public Shape', desc: 'Circle inherits public/protected members of Shape.' },
      { token: 'virtual void area()', desc: 'Enables runtime polymorphism via base pointers.' },
      { token: 's->area()', desc: 'Arrow -> calls method through a pointer.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting "virtual" on parent method when calling through Base*',
        why: 'Without virtual, C++ calls the generic Base version instead of Child!',
        fix: 'Write virtual before the base class method.',
      },
    ],
    exampleTitle: 'Shape Pointer Calling Circle::area()',
    exampleExplanation:
      'Base pointer Shape *s holds a Circle object and dynamically invokes Circle\'s area().',
    exampleCode: `#include <iostream>
using namespace std;

class Shape {
public:
    virtual void area() { cout << "Generic Shape" << endl; }
};

class Circle : public Shape {
    double r;
public:
    Circle(double radius) : r(radius) {}
    void area() override { cout << "Circle Area: " << 3.14 * r * r << endl; }
};

int main() {
    Shape *s = new Circle(5);
    s->area();
    delete s;
    return 0;
}`,
    expectedOutput: 'Circle Area: 78.5',
    lineByLine: [
      { line: 'virtual void area()', meaning: 'Marks area() overridable by subclasses.' },
      { line: 'class Circle : public Shape', meaning: 'Circle inherits from Shape.' },
      { line: 'Shape *s = new Circle(5);', meaning: 'Base Shape pointer holds a Circle of radius 5.' },
      { line: 's->area();', meaning: 'Calls Circle\'s override -> 78.5.' },
    ],
    dryRunSteps: [
      'new Circle(5) allocates Circle with r = 5.',
      's->area() sees virtual -> runs Circle::area() -> prints 78.5.',
      'delete s frees allocated memory.',
    ],
    practicePrograms: [
      {
        id: 'cpp-7-p1',
        title: 'Person -> Student Single Inheritance',
        difficulty: 'Easy',
        statement: 'Create base class Person (name) and derived class Student (rollNo). Display both from Student.',
        sampleInput: '',
        sampleOutput: 'Name: Rohan, Roll No: 42',
        stepsToSolve: [
          'Put protected string name; and constructor Person(string n) in Person.',
          'Student : public Person passes name up via : Person(n), rollNo(r).',
          'Add show() printing name and rollNo.',
        ],
        hint: 'Define protected string name; inside Person so Student reads it directly.',
        starterCode: `#include <iostream>
#include <string>
using namespace std;

// Step 1: Define Person and derived Student class

int main() {
    // Student s("Rohan", 42);
    // s.show();
    return 0;
}`,
        solutionCode: `#include <iostream>
#include <string>
using namespace std;

class Person {
protected:
    string name;
public:
    Person(string n) : name(n) {}
};

class Student : public Person {
    int rollNo;
public:
    Student(string n, int r) : Person(n), rollNo(r) {}
    void show() { cout << "Name: " << name << ", Roll No: " << rollNo << endl; }
};

int main() {
    Student s("Rohan", 42);
    s.show();
    return 0;
}`,
      },
      {
        id: 'cpp-7-p2',
        title: 'Employee Bonus Polymorphism',
        difficulty: 'Medium',
        statement: 'Create Employee with virtual int bonus(), overridden by Manager (10000) and Developer (5000).',
        sampleInput: '',
        sampleOutput: 'Manager Bonus: 10000\nDeveloper Bonus: 5000',
        stepsToSolve: [
          'Employee defines virtual int bonus() { return 2000; }.',
          'Manager and Developer inherit Employee and override bonus().',
          'Create Employee pointers in main(), print ->bonus(), and delete.',
        ],
        hint: 'Use virtual on Employee::bonus() and override in Manager/Developer.',
        starterCode: `#include <iostream>
using namespace std;

// Step 1: Employee, Manager, Developer classes

int main() {
    return 0;
}`,
        solutionCode: `#include <iostream>
using namespace std;

class Employee {
public:
    virtual int bonus() { return 2000; }
};

class Manager : public Employee {
public:
    int bonus() override { return 10000; }
};

class Developer : public Employee {
public:
    int bonus() override { return 5000; }
};

int main() {
    Employee *e1 = new Manager();
    Employee *e2 = new Developer();
    cout << "Manager Bonus: " << e1->bonus() << endl;
    cout << "Developer Bonus: " << e2->bonus() << endl;
    delete e1; delete e2;
    return 0;
}`,
      },
    ],
  },

  {
    id: 'cpp-8-exam-stl',
    number: 8,
    title: 'STL Map & Frequency Counting',
    level: 'Exam Prep',
    duration: '15 min',
    definition:
      'map<Key, Value> stores sorted key-value pairs, while unordered_map<Key, Value> gives blazing-fast O(1) lookups — perfect for counting frequencies and Two-Sum interview problems!',
    analogy:
      'Counting letters with freq[ch]++ is like keeping tally marks beside each letter on a chalkboard — if the letter was never seen before, C++ automatically starts it at 0 then adds 1!',
    whyWeNeedIt:
      'Hash maps turn slow O(n^2) nested loops into clean single-pass O(n) solutions.',
    keyPoints: [
      'freq[key]++ automatically defaults unseen integer values to 0 first!',
      'mp.count(need) checks cleanly whether key "need" exists.',
      'map keeps keys sorted alphabetically/numerically; unordered_map is faster.',
    ],
    syntaxTitle: 'STL Map Frequency & Lookup',
    syntax: `#include <unordered_map>
unordered_map<int, int> mp;
mp[key]++;
if (mp.count(target)) { /* exists */ }`,
    syntaxBreakdown: [
      { token: 'map<char, int> freq;', desc: 'Sorted table mapping character -> count.' },
      { token: 'freq[ch]++;', desc: 'Increments tally for ch automatically.' },
      { token: 'p.first / p.second', desc: 'Key and value inside map entry pair.' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting #include <map> or <unordered_map>',
        why: 'Compiler does not recognize map/unordered_map without their header.',
        fix: 'Add #include <map> or #include <unordered_map>.',
      },
    ],
    exampleTitle: 'Character Frequency Counter',
    exampleExplanation:
      'Counts how many times every letter appears in "programming" in sorted order.',
    exampleCode: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    string word = "programming";
    map<char, int> freq;

    for (char ch : word) {
        freq[ch]++;
    }

    for (auto &p : freq) {
        cout << p.first << " : " << p.second << endl;
    }
    return 0;
}`,
    expectedOutput: `a : 1
g : 2
i : 1
m : 2
n : 1
o : 1
p : 1
r : 2`,
    lineByLine: [
      { line: 'map<char, int> freq;', meaning: 'Creates empty sorted dictionary char -> int.' },
      { line: 'for (char ch : word) freq[ch]++;', meaning: 'Increments count for every letter.' },
      { line: 'for (auto &p : freq)', meaning: 'Visits every key-value pair sorted from a to r.' },
    ],
    dryRunSteps: [
      'Loops p,r,o,g,r,a,m,m,i,n,g incrementing counts.',
      'g, m, r reach count 2; others reach 1.',
      'Second loop prints them in alphabetical order.',
    ],
    practicePrograms: [
      {
        id: 'cpp-8-p1',
        title: 'Two Sum Using Hash Map',
        difficulty: 'Medium',
        statement: 'Given nums = {2, 7, 11, 15} and target = 9, print indexes of the two numbers summing to 9.',
        sampleInput: '',
        sampleOutput: 'Indices: 0 and 1',
        stepsToSolve: [
          'Keep unordered_map<int, int> mp mapping value -> index.',
          'At index i: compute need = target - nums[i].',
          'If mp.count(need) -> print mp[need] and i and return 0! Otherwise save mp[nums[i]] = i.',
        ],
        hint: 'Check mp.count(target - nums[i]) BEFORE saving mp[nums[i]] = i.',
        starterCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    // Step 1: Use unordered_map<int, int> mp to find partner (target - nums[i])

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    unordered_map<int, int> mp;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (mp.count(need)) {
            cout << "Indices: " << mp[need] << " and " << i << endl;
            return 0;
        }
        mp[nums[i]] = i;
    }
    return 0;
}`,
      },
      {
        id: 'cpp-8-p2',
        title: 'Most Frequent Element in Array',
        difficulty: 'Medium',
        statement: 'Find the number that appears the most times in {4, 2, 4, 5, 4, 2, 1}.',
        sampleInput: '',
        sampleOutput: 'Most Frequent: 4 (3 times)',
        stepsToSolve: [
          'Count frequencies in unordered_map<int, int> freq.',
          'Loop entries and track maxCount and corresponding key best.',
        ],
        hint: 'Fill freq[x]++ first, then find pair with highest p.second.',
        starterCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<int> arr = {4, 2, 4, 5, 4, 2, 1};
    // Step 1: Count with unordered_map<int, int> freq
    // Step 2: Find entry with highest count and print

    return 0;
}`,
        solutionCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<int> arr = {4, 2, 4, 5, 4, 2, 1};
    unordered_map<int, int> freq;
    for (int x : arr) freq[x]++;

    int best = arr[0], maxCount = 0;
    for (auto &p : freq) {
        if (p.second > maxCount) {
            maxCount = p.second;
            best = p.first;
        }
    }
    cout << "Most Frequent: " << best << " (" << maxCount << " times)" << endl;
    return 0;
}`,
      },
    ],
  },
];
