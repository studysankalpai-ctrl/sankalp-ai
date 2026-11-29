export const cppExtraPracticeByLessonId = {
  'cpp-0-zero-start': [
    {
      id: 'cpp-0-p4',
      title: 'Print Small Box Pattern',
      difficulty: 'Easy',
      statement: 'Print a 3-line star box using cout.',
      sampleInput: '',
      sampleOutput: '***\n* *\n***',
      stepsToSolve: [
        'Print "***", "* *", and "***" using << endl.',
      ],
      hint: 'Each cout ends with << endl;',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Print 3 box rows
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "***" << endl;
    cout << "* *" << endl;
    cout << "***" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-0-p5',
      title: 'Quick Division & Remainder',
      difficulty: 'Easy',
      statement: 'Print 29 / 6 and 29 % 6 using cout.',
      sampleInput: '',
      sampleOutput: 'Quotient = 4, Remainder = 5',
      stepsToSolve: [
        'Chain labels and (29 / 6) and (29 % 6) with <<.',
      ],
      hint: 'cout << "Quotient = " << (29 / 6) ...',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Print Quotient and Remainder of 29 and 6
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Quotient = " << (29 / 6) << ", Remainder = " << (29 % 6) << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-0-p6',
      title: 'Print Quotes Using Escapes',
      difficulty: 'Easy',
      statement: 'Print: C++ says "Keep building!" with double quotes shown.',
      sampleInput: '',
      sampleOutput: 'C++ says "Keep building!"',
      stepsToSolve: [
        'Use \\" for inner quotes.',
      ],
      hint: 'cout << "C++ says \\"Keep building!\\"" << endl;',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Print sentence with escaped quotes
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "C++ says \\"Keep building!\\"" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-0-p7',
      title: 'Chain Text & Numbers in One cout',
      difficulty: 'Easy',
      statement: 'Display "Marks: 95 / 100" by chaining string and integers.',
      sampleInput: '',
      sampleOutput: 'Marks: 95 / 100',
      stepsToSolve: [
        'Combine "Marks: " << 95 << " / " << 100.',
      ],
      hint: 'Separate pieces with <<.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Print Marks: 95 / 100
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Marks: " << 95 << " / " << 100 << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-0-p8',
      title: 'Use Tab Spacing \\t in Table',
      difficulty: 'Easy',
      statement: 'Print header Item\\tPrice and Notebook\\t50.',
      sampleInput: '',
      sampleOutput: 'Item\tPrice\nNotebook\t50',
      stepsToSolve: [
        'Insert \\t inside quotes between columns.',
      ],
      hint: '\\t aligns columns cleanly.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Print Item Price table with \\t
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    cout << "Item\\tPrice" << endl;
    cout << "Notebook\\t" << 50 << endl;
    return 0;
}`,
    },
  ],

  'cpp-1-basics': [
    {
      id: 'cpp-1-p3',
      title: 'Simple Interest With cin',
      difficulty: 'Easy',
      statement: 'Read p, r, t (double) and output SI = (p * r * t) / 100.0.',
      sampleInput: '1000 5 2',
      sampleOutput: 'SI = 100',
      stepsToSolve: [
        'Read cin >> p >> r >> t;',
        'Print (p * r * t) / 100.0.',
      ],
      hint: 'Chain inputs cleanly with cin >> p >> r >> t;',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    double p, r, t;
    cin >> p >> r >> t;
    // Step 1: Print SI = ...
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    double p, r, t;
    cin >> p >> r >> t;
    cout << "SI = " << (p * r * t) / 100.0 << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-1-p4',
      title: 'Celsius to Fahrenheit',
      difficulty: 'Easy',
      statement: 'Read Celsius c (double) and output F = (c * 9.0 / 5.0) + 32.',
      sampleInput: '37',
      sampleOutput: 'F = 98.6',
      stepsToSolve: [
        'Compute f = (c * 9.0 / 5.0) + 32.',
      ],
      hint: 'Keep .0 in 9.0 / 5.0.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    double c;
    cin >> c;
    // Step 1: Print F = ...
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    double c;
    cin >> c;
    cout << "F = " << ((c * 9.0 / 5.0) + 32) << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-1-p5',
      title: 'Swap Using std::swap',
      difficulty: 'Easy',
      statement: 'Use C++ built-in swap(a, b) to swap 15 and 99 and print.',
      sampleInput: '',
      sampleOutput: 'a = 99, b = 15',
      stepsToSolve: [
        'Call swap(a, b); directly.',
      ],
      hint: 'C++ includes built-in swap(x, y)!',
      starterCode: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int a = 15, b = 99;
    // Step 1: Call swap(a, b) and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int a = 15, b = 99;
    swap(a, b);
    cout << "a = " << a << ", b = " << b << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-1-p6',
      title: 'Average of 3 Numbers Using fixed & setprecision',
      difficulty: 'Medium',
      statement: 'Compute average of 81, 90, 86 formatted to 2 decimal places using <iomanip>.',
      sampleInput: '',
      sampleOutput: 'Average = 85.67',
      stepsToSolve: [
        'Divide sum by 3.0.',
        'Use cout << fixed << setprecision(2) << avg.',
      ],
      hint: '#include <iomanip> provides setprecision(2).',
      starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double avg = (81 + 90 + 86) / 3.0;
    // Step 1: Print formatted to 2 decimals
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double avg = (81 + 90 + 86) / 3.0;
    cout << "Average = " << fixed << setprecision(2) << avg << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-1-p7',
      title: 'Minutes Into Hours & Leftover Minutes',
      difficulty: 'Easy',
      statement: 'Convert 135 minutes into "2 hr 15 min".',
      sampleInput: '',
      sampleOutput: '2 hr 15 min',
      stepsToSolve: [
        'hrs = mins / 60; rem = mins % 60;',
      ],
      hint: 'Use / 60 and % 60.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int mins = 135;
    // Step 1: Print hours and remaining minutes
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int mins = 135;
    cout << (mins / 60) << " hr " << (mins % 60) << " min" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-1-p8',
      title: 'Cube of an Input Integer',
      difficulty: 'Easy',
      statement: 'Read n and output n * n * n.',
      sampleInput: '4',
      sampleOutput: 'Cube = 64',
      stepsToSolve: [
        'cin >> n; print n * n * n.',
      ],
      hint: 'Multiply n three times.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // Step 1: Print Cube
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    cout << "Cube = " << (n * n * n) << endl;
    return 0;
}`,
    },
  ],

  'cpp-2-types-strings': [
    {
      id: 'cpp-2-p3',
      title: 'Upper & Lower First Letter Check',
      difficulty: 'Easy',
      statement: 'Compare ASCII characters: check if ch = \'G\' is uppercase (\'A\'..\'Z\').',
      sampleInput: '',
      sampleOutput: 'G is Uppercase',
      stepsToSolve: [
        'Check ch >= \'A\' && ch <= \'Z\'.',
      ],
      hint: 'Chars compare cleanly by ASCII range.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    char ch = 'G';
    // Step 1: Check uppercase range
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    char ch = 'G';
    if (ch >= 'A' && ch <= 'Z') cout << ch << " is Uppercase" << endl;
    else cout << ch << " is Not Uppercase" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-2-p4',
      title: 'Extract Substring With .substr()',
      difficulty: 'Easy',
      statement: 'Extract "Sankalp" from "Sankalp AI Lab" using .substr(0, 7).',
      sampleInput: '',
      sampleOutput: 'Sankalp',
      stepsToSolve: [
        'Call s.substr(0, 7).',
      ],
      hint: 's.substr(startIndex, length)',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "Sankalp AI Lab";
    // Step 1: Print s.substr(0, 7)
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "Sankalp AI Lab";
    cout << s.substr(0, 7) << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-2-p5',
      title: 'Count Words or Spaces in String',
      difficulty: 'Easy',
      statement: 'Count spaces inside "Code Practice Daily" using range-for over characters.',
      sampleInput: '',
      sampleOutput: 'Spaces = 2',
      stepsToSolve: [
        'Loop for (char c : s): if (c == \' \') count++;',
      ],
      hint: 'Single quotes around space \' \'.',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "Code Practice Daily";
    int spaces = 0;
    // Step 1: Count spaces and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "Code Practice Daily";
    int spaces = 0;
    for (char c : s) {
        if (c == ' ') spaces++;
    }
    cout << "Spaces = " << spaces << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-2-p6',
      title: 'Reverse String Using std::reverse',
      difficulty: 'Easy',
      statement: 'Reverse "Coding" in-place with reverse(s.begin(), s.end()).',
      sampleInput: '',
      sampleOutput: 'gnidoC',
      stepsToSolve: [
        'Include <algorithm> and call reverse(s.begin(), s.end());.',
      ],
      hint: 'Strings support begin()/end() just like vectors!',
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s = "Coding";
    // Step 1: Reverse s and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s = "Coding";
    reverse(s.begin(), s.end());
    cout << s << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-2-p7',
      title: 'Using auto Keyword Safely',
      difficulty: 'Easy',
      statement: 'Declare auto name = string("Sankalp"), auto score = 95, auto gpa = 9.4 and print.',
      sampleInput: '',
      sampleOutput: 'Sankalp | 95 | 9.4',
      stepsToSolve: [
        'Use auto before each variable and print.',
      ],
      hint: 'Compiler infers string, int, double automatically.',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    // Step 1: Declare auto variables and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    auto name = string("Sankalp");
    auto score = 95;
    auto gpa = 9.4;
    cout << name << " | " << score << " | " << gpa << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-2-p8',
      title: 'Convert Lowercase String to Uppercase',
      difficulty: 'Medium',
      statement: 'Convert "hello" to "HELLO" using toupper(ch) inside a range-ref loop.',
      sampleInput: '',
      sampleOutput: 'HELLO',
      stepsToSolve: [
        'Loop for (char &ch : s) ch = toupper(ch);',
      ],
      hint: 'Remember &ch so it modifies the string in place!',
      starterCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s = "hello";
    // Step 1: Convert each char using &ch and toupper
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s = "hello";
    for (char &ch : s) ch = toupper(ch);
    cout << s << endl;
    return 0;
}`,
    },
  ],

  'cpp-3-conditions-loops': [
    {
      id: 'cpp-3-p3',
      title: 'Largest of Three Using Ternary/if',
      difficulty: 'Easy',
      statement: 'Find largest of 18, 42, 31.',
      sampleInput: '',
      sampleOutput: 'Max = 42',
      stepsToSolve: [
        'Compare a, b, c with if-else if-else or max({a, b, c}).',
      ],
      hint: 'if (a >= b && a >= c) ...',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int a = 18, b = 42, c = 31;
    // Step 1: Print largest
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int a = 18, b = 42, c = 31;
    int ans = (a >= b && a >= c) ? a : (b >= c ? b : c);
    cout << "Max = " << ans << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-3-p4',
      title: 'Factorial Loop in C++',
      difficulty: 'Easy',
      statement: 'Compute factorial of 7 = 5040 using a for loop.',
      sampleInput: '',
      sampleOutput: '7! = 5040',
      stepsToSolve: [
        'long long f = 1; loop i = 1..7 multiplying f *= i.',
      ],
      hint: 'Start f at 1.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    long long f = 1;
    // Step 1: Loop i = 1..7 and print 7!
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    long long f = 1;
    for (int i = 1; i <= 7; i++) f *= i;
    cout << "7! = " << f << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-3-p5',
      title: 'Count Odd Numbers in Range-Loop',
      difficulty: 'Easy',
      statement: 'Count odd items inside {1, 4, 7, 10, 13, 15}.',
      sampleInput: '',
      sampleOutput: 'Odd Count = 4',
      stepsToSolve: [
        'for (int x : arr) if (x % 2 != 0) cnt++;',
      ],
      hint: 'Odd means x % 2 != 0.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {1, 4, 7, 10, 13, 15};
    int cnt = 0;
    // Step 1: Count odd numbers
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {1, 4, 7, 10, 13, 15};
    int cnt = 0;
    for (int x : arr) if (x % 2 != 0) cnt++;
    cout << "Odd Count = " << cnt << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-3-p6',
      title: 'Reverse an Integer',
      difficulty: 'Easy',
      statement: 'Reverse 9872 -> 2789 with while loop.',
      sampleInput: '',
      sampleOutput: 'Reversed = 2789',
      stepsToSolve: [
        'while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }',
      ],
      hint: 'Extract last digit via n % 10.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int n = 9872, rev = 0;
    // Step 1: Build rev and print
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int n = 9872, rev = 0;
    while (n > 0) {
        rev = rev * 10 + (n % 10);
        n /= 10;
    }
    cout << "Reversed = " << rev << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-3-p7',
      title: 'Right-Aligned Triangle Pattern',
      difficulty: 'Medium',
      statement: 'Print a 4-row * triangle growing 1 to 4.',
      sampleInput: '',
      sampleOutput: '*\n**\n***\n****',
      stepsToSolve: [
        'Outer i = 1..4; inner j = 1..i printing *.',
      ],
      hint: 'Print endl after each row.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    // Step 1: Nested loop printing star pattern
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 4; i++) {
        for (int j = 1; j <= i; j++) cout << "*";
        cout << endl;
    }
    return 0;
}`,
    },
    {
      id: 'cpp-3-p8',
      title: 'Find Min & Max Using Range Loop',
      difficulty: 'Easy',
      statement: 'Find minimum and maximum inside {19, 4, 62, 11, 35}.',
      sampleInput: '',
      sampleOutput: 'Min = 4, Max = 62',
      stepsToSolve: [
        'Initialize mn = nums[0], mx = nums[0].',
        'Use min(mn, x) and max(mx, x).',
      ],
      hint: '<algorithm> gives min/max helpers.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    int nums[] = {19, 4, 62, 11, 35};
    int mn = nums[0], mx = nums[0];
    // Step 1: Find mn and mx
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int main() {
    int nums[] = {19, 4, 62, 11, 35};
    int mn = nums[0], mx = nums[0];
    for (int x : nums) {
        if (x < mn) mn = x;
        if (x > mx) mx = x;
    }
    cout << "Min = " << mn << ", Max = " << mx << endl;
    return 0;
}`,
    },
  ],

  'cpp-4-functions-refs': [
    {
      id: 'cpp-4-p3',
      title: 'Overloaded print() Function',
      difficulty: 'Easy',
      statement: 'Write two display() functions: one taking int and one taking string.',
      sampleInput: '',
      sampleOutput: 'Int: 100\nText: Sankalp',
      stepsToSolve: [
        'void display(int x) and void display(string s).',
      ],
      hint: 'Compiler picks matching overload by parameter type.',
      starterCode: `#include <iostream>
#include <string>
using namespace std;

// Step 1: Write display(int) and display(string)

int main() {
    // display(100);
    // display("Sankalp");
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
using namespace std;

void display(int x) { cout << "Int: " << x << endl; }
void display(string s) { cout << "Text: " << s << endl; }

int main() {
    display(100);
    display("Sankalp");
    return 0;
}`,
    },
    {
      id: 'cpp-4-p4',
      title: 'Double Value In-Place via Reference',
      difficulty: 'Easy',
      statement: 'Write void makeDouble(int &n) modifying n directly to n * 2.',
      sampleInput: '',
      sampleOutput: 'Val = 50',
      stepsToSolve: [
        'void makeDouble(int &n) { n *= 2; }',
      ],
      hint: 'Reference & edits caller variable.',
      starterCode: `#include <iostream>
using namespace std;

void makeDouble(int &n) {
    // Step 1: Double n
}

int main() {
    int val = 25;
    makeDouble(val);
    cout << "Val = " << val << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

void makeDouble(int &n) {
    n *= 2;
}

int main() {
    int val = 25;
    makeDouble(val);
    cout << "Val = " << val << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-4-p5',
      title: 'Default Argument Power Helper',
      difficulty: 'Easy',
      statement: 'Write int power(int base, int exp = 2) returning base squared by default.',
      sampleInput: '',
      sampleOutput: '25\n8',
      stepsToSolve: [
        'Multiply ans *= base exp times.',
        'Call power(5) and power(2, 3).',
      ],
      hint: 'exp defaults to 2 when omitted.',
      starterCode: `#include <iostream>
using namespace std;

int power(int base, int exp = 2) {
    // Step 1: Return base^exp
    return 1;
}

int main() {
    cout << power(5) << endl;
    cout << power(2, 3) << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int power(int base, int exp = 2) {
    int ans = 1;
    for (int i = 0; i < exp; i++) ans *= base;
    return ans;
}

int main() {
    cout << power(5) << endl;
    cout << power(2, 3) << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-4-p6',
      title: 'Check Prime Helper Function',
      difficulty: 'Easy',
      statement: 'Write bool isPrime(int n) returning true for primes.',
      sampleInput: '',
      sampleOutput: '29 is Prime',
      stepsToSolve: [
        'If n <= 1 return false; loop i = 2 while i * i <= n.',
      ],
      hint: 'Return false as soon as any divisor divides cleanly.',
      starterCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    // Step 1: Return true if prime else false
    return false;
}

int main() {
    if (isPrime(29)) cout << "29 is Prime" << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n <= 1) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    if (isPrime(29)) cout << "29 is Prime" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-4-p7',
      title: 'Recursive Fibonacci',
      difficulty: 'Medium',
      statement: 'Write int fib(int n) recursively and print first 7 terms.',
      sampleInput: '',
      sampleOutput: '0 1 1 2 3 5 8',
      stepsToSolve: [
        'if (n <= 1) return n; return fib(n - 1) + fib(n - 2);',
      ],
      hint: 'Call fib(i) for i = 0..6.',
      starterCode: `#include <iostream>
using namespace std;

int fib(int n) {
    // Step 1: Recursive Fibonacci
    return 0;
}

int main() {
    for (int i = 0; i < 7; i++) cout << fib(i) << " ";
    cout << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    for (int i = 0; i < 7; i++) cout << fib(i) << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-4-p8',
      title: 'Const Reference Read-Only Vector Sum',
      difficulty: 'Medium',
      statement: 'Write int sumVec(const vector<int> &v) to sum without copying the vector.',
      sampleInput: '',
      sampleOutput: 'Sum = 60',
      stepsToSolve: [
        'Pass const vector<int> &v so no copy happens and v cannot be modified.',
      ],
      hint: 'const T& is best practice in C++ for large parameters.',
      starterCode: `#include <iostream>
#include <vector>
using namespace std;

int sumVec(const vector<int> &v) {
    // Step 1: Sum items and return
    return 0;
}

int main() {
    vector<int> v = {10, 20, 30};
    cout << "Sum = " << sumVec(v) << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int sumVec(const vector<int> &v) {
    int s = 0;
    for (int x : v) s += x;
    return s;
}

int main() {
    vector<int> v = {10, 20, 30};
    cout << "Sum = " << sumVec(v) << endl;
    return 0;
}`,
    },
  ],

  'cpp-5-stl-vectors': [
    {
      id: 'cpp-5-p3',
      title: 'Push Back 1 to 5 Into Vector',
      difficulty: 'Easy',
      statement: 'Start with empty vector<int> v, push 1..5 in a loop, and print them.',
      sampleInput: '',
      sampleOutput: '1 2 3 4 5',
      stepsToSolve: [
        'for (int i = 1; i <= 5; i++) v.push_back(i);',
      ],
      hint: 'Use push_back(i).',
      starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v;
    // Step 1: Push 1..5 and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> v;
    for (int i = 1; i <= 5; i++) v.push_back(i);
    for (int x : v) cout << x << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-5-p4',
      title: 'Sort Descending With greater<int>()',
      difficulty: 'Easy',
      statement: 'Sort {15, 92, 4, 38, 70} in descending order.',
      sampleInput: '',
      sampleOutput: '92 70 38 15 4',
      stepsToSolve: [
        'Call sort(v.begin(), v.end(), greater<int>());',
      ],
      hint: 'Pass greater<int>() as 3rd argument to sort.',
      starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {15, 92, 4, 38, 70};
    // Step 1: Sort descending and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {15, 92, 4, 38, 70};
    sort(v.begin(), v.end(), greater<int>());
    for (int x : v) cout << x << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-5-p5',
      title: 'Sum Vector With accumulate()',
      difficulty: 'Easy',
      statement: 'Use std::accumulate from <numeric> to sum {5, 10, 15, 20}.',
      sampleInput: '',
      sampleOutput: 'Total = 50',
      stepsToSolve: [
        'Include <numeric> and call accumulate(v.begin(), v.end(), 0).',
      ],
      hint: 'accumulate(v.begin(), v.end(), 0)',
      starterCode: `#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

int main() {
    vector<int> v = {5, 10, 15, 20};
    // Step 1: Compute accumulate sum
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

int main() {
    vector<int> v = {5, 10, 15, 20};
    int sum = accumulate(v.begin(), v.end(), 0);
    cout << "Total = " << sum << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-5-p6',
      title: 'Max Element With *max_element',
      difficulty: 'Easy',
      statement: 'Find highest number in {11, 77, 34, 98, 25} using *max_element.',
      sampleInput: '',
      sampleOutput: 'Max = 98',
      stepsToSolve: [
        'Call *max_element(v.begin(), v.end()).',
      ],
      hint: 'Remember * before max_element because it returns an iterator!',
      starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {11, 77, 34, 98, 25};
    // Step 1: Print *max_element(...)
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {11, 77, 34, 98, 25};
    cout << "Max = " << *max_element(v.begin(), v.end()) << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-5-p7',
      title: 'Remove Duplicates After Sorting',
      difficulty: 'Medium',
      statement: 'Remove duplicates from {4, 2, 4, 1, 2, 5} using sort + unique + erase.',
      sampleInput: '',
      sampleOutput: '1 2 4 5',
      stepsToSolve: [
        'Sort v.',
        'Call v.erase(unique(v.begin(), v.end()), v.end());',
      ],
      hint: 'Classic C++ STL unique idiom.',
      starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {4, 2, 4, 1, 2, 5};
    // Step 1: Sort, deduplicate, and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {4, 2, 4, 1, 2, 5};
    sort(v.begin(), v.end());
    v.erase(unique(v.begin(), v.end()), v.end());
    for (int x : v) cout << x << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-5-p8',
      title: 'Binary Search With STL binary_search',
      difficulty: 'Easy',
      statement: 'Sort {10, 40, 20, 30} and check if 30 exists using binary_search().',
      sampleInput: '',
      sampleOutput: '30 Found!',
      stepsToSolve: [
        'sort first; then binary_search(v.begin(), v.end(), 30).',
      ],
      hint: 'binary_search returns true/false.',
      starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {10, 40, 20, 30};
    // Step 1: Sort and check binary_search for 30
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {10, 40, 20, 30};
    sort(v.begin(), v.end());
    if (binary_search(v.begin(), v.end(), 30)) cout << "30 Found!" << endl;
    return 0;
}`,
    },
  ],

  'cpp-6-classes': [
    {
      id: 'cpp-6-p3',
      title: 'Rectangle Class Area & Perimeter',
      difficulty: 'Easy',
      statement: 'Create Rectangle(w, h) with area() and perimeter() methods.',
      sampleInput: '',
      sampleOutput: 'Area: 24, Perimeter: 20',
      stepsToSolve: [
        'Constructor sets w and h.',
        'area() returns w * h; perimeter() returns 2 * (w + h).',
      ],
      hint: 'End class with };',
      starterCode: `#include <iostream>
using namespace std;

class Rectangle {
public:
    int w, h;
    Rectangle(int width, int height) : w(width), h(height) {}
    // Step 1: Add int area() and int perimeter()
};

int main() {
    // Rectangle r(6, 4);
    // cout << "Area: " << r.area() << ", Perimeter: " << r.perimeter() << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Rectangle {
public:
    int w, h;
    Rectangle(int width, int height) : w(width), h(height) {}
    int area() { return w * h; }
    int perimeter() { return 2 * (w + h); }
};

int main() {
    Rectangle r(6, 4);
    cout << "Area: " << r.area() << ", Perimeter: " << r.perimeter() << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-6-p4',
      title: 'Student Marks With Getter/Setter',
      difficulty: 'Easy',
      statement: 'Protect private marks inside Student with setMarks(m) rejecting values > 100.',
      sampleInput: '',
      sampleOutput: 'Valid Marks: 92',
      stepsToSolve: [
        'Only update marks if m >= 0 && m <= 100.',
      ],
      hint: 'Encapsulation protects invalid writes!',
      starterCode: `#include <iostream>
using namespace std;

class Student {
private:
    int marks = 0;
public:
    void setMarks(int m) { if (m >= 0 && m <= 100) marks = m; }
    int getMarks() { return marks; }
};

int main() {
    Student s;
    // Step 1: Try setting 150 (ignored) then 92, and print getMarks()
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Student {
private:
    int marks = 0;
public:
    void setMarks(int m) { if (m >= 0 && m <= 100) marks = m; }
    int getMarks() { return marks; }
};

int main() {
    Student s;
    s.setMarks(150);
    s.setMarks(92);
    cout << "Valid Marks: " << s.getMarks() << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-6-p5',
      title: 'Static Counter Across Objects',
      difficulty: 'Medium',
      statement: 'Count how many Item objects are created using a static counter.',
      sampleInput: '',
      sampleOutput: 'Total Objects = 3',
      stepsToSolve: [
        'static int count; inside class, increment inside Item() constructor.',
        'Initialize int Item::count = 0; outside class.',
      ],
      hint: 'Static class variable needs definition outside class body.',
      starterCode: `#include <iostream>
using namespace std;

class Item {
public:
    static int count;
    Item() { count++; }
};
int Item::count = 0;

int main() {
    // Step 1: Create 3 Item objects and print Item::count
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Item {
public:
    static int count;
    Item() { count++; }
};
int Item::count = 0;

int main() {
    Item a, b, c;
    cout << "Total Objects = " << Item::count << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-6-p6',
      title: 'Destructor Execution Demo',
      difficulty: 'Easy',
      statement: 'Print messages in constructor Timer() and destructor ~Timer() when object goes out of scope.',
      sampleInput: '',
      sampleOutput: 'Started\nDestroyed',
      stepsToSolve: [
        '~Timer() runs automatically at closing }.',
      ],
      hint: 'Prefix class name with ~ for destructor.',
      starterCode: `#include <iostream>
using namespace std;

class Timer {
public:
    Timer() { cout << "Started" << endl; }
    // Step 1: Add ~Timer() printing Destroyed
};

int main() {
    { Timer t; }
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Timer {
public:
    Timer() { cout << "Started" << endl; }
    ~Timer() { cout << "Destroyed" << endl; }
};

int main() {
    { Timer t; }
    return 0;
}`,
    },
    {
      id: 'cpp-6-p7',
      title: 'Method Returning "this" Chaining Counter',
      difficulty: 'Medium',
      statement: 'Write Counter& inc() returning *this so c.inc().inc().inc() increments 3 times.',
      sampleInput: '',
      sampleOutput: 'Count = 3',
      stepsToSolve: [
        'n++; return *this;',
      ],
      hint: 'Return Counter& (*this).',
      starterCode: `#include <iostream>
using namespace std;

class Counter {
public:
    int n = 0;
    // Step 1: Write Counter& inc() returning *this
};

int main() {
    Counter c;
    // c.inc().inc().inc();
    cout << "Count = " << c.n << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Counter {
public:
    int n = 0;
    Counter& inc() { n++; return *this; }
};

int main() {
    Counter c;
    c.inc().inc().inc();
    cout << "Count = " << c.n << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-6-p8',
      title: 'Circle Class Area Method',
      difficulty: 'Easy',
      statement: 'Define Circle(radius) returning area = 3.14 * r * r.',
      sampleInput: '',
      sampleOutput: 'Area = 314',
      stepsToSolve: [
        'double area() { return 3.14 * r * r; }',
      ],
      hint: 'Create Circle c(10) and call c.area().',
      starterCode: `#include <iostream>
using namespace std;

// Step 1: Define class Circle(double radius) with double area()

int main() {
    // Circle c(10);
    // cout << "Area = " << c.area() << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Circle {
    double r;
public:
    Circle(double rad) : r(rad) {}
    double area() { return 3.14 * r * r; }
};

int main() {
    Circle c(10);
    cout << "Area = " << c.area() << endl;
    return 0;
}`,
    },
  ],

  'cpp-7-inheritance-poly': [
    {
      id: 'cpp-7-p3',
      title: 'Animal -> Dog Virtual Sound',
      difficulty: 'Easy',
      statement: 'Define Animal with virtual void sound() and Dog overriding it.',
      sampleInput: '',
      sampleOutput: 'Woof!',
      stepsToSolve: [
        'Animal *a = new Dog(); a->sound(); delete a;',
      ],
      hint: 'Use virtual in base class.',
      starterCode: `#include <iostream>
using namespace std;

class Animal {
public:
    virtual void sound() { cout << "Sound" << endl; }
};
// Step 1: Dog : public Animal overriding sound() -> "Woof!"

int main() {
    // Animal *a = new Dog();
    // a->sound(); delete a;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Animal {
public:
    virtual void sound() { cout << "Sound" << endl; }
};
class Dog : public Animal {
public:
    void sound() override { cout << "Woof!" << endl; }
};

int main() {
    Animal *a = new Dog();
    a->sound();
    delete a;
    return 0;
}`,
    },
    {
      id: 'cpp-7-p4',
      title: 'Pure Virtual Abstract Class',
      difficulty: 'Medium',
      statement: 'Create abstract Shape with virtual int area() = 0, implemented by Square(side).',
      sampleInput: '',
      sampleOutput: 'Square Area = 36',
      stepsToSolve: [
        'virtual int area() = 0; makes Shape abstract.',
        'Square overrides area() returning side * side.',
      ],
      hint: '= 0 turns virtual method into pure virtual.',
      starterCode: `#include <iostream>
using namespace std;

class Shape {
public:
    virtual int area() = 0;
};
// Step 1: Define class Square : public Shape

int main() {
    // Square sq(6); cout << "Square Area = " << sq.area() << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Shape {
public:
    virtual int area() = 0;
};
class Square : public Shape {
    int side;
public:
    Square(int s) : side(s) {}
    int area() override { return side * side; }
};

int main() {
    Square sq(6);
    cout << "Square Area = " << sq.area() << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-7-p5',
      title: 'Operator Overloading (+) for Vector2D',
      difficulty: 'Medium',
      statement: 'Overload operator+ on Vector2D (x, y) to add (2, 3) + (4, 5) = (6, 8).',
      sampleInput: '',
      sampleOutput: '(6, 8)',
      stepsToSolve: [
        'Vector2D operator+(const Vector2D &o) { return Vector2D(x + o.x, y + o.y); }',
      ],
      hint: 'Allows writing v1 + v2 just like numbers!',
      starterCode: `#include <iostream>
using namespace std;

class Vector2D {
public:
    int x, y;
    Vector2D(int a, int b) : x(a), y(b) {}
    // Step 1: Add operator+
};

int main() {
    Vector2D a(2, 3), b(4, 5);
    // Vector2D c = a + b;
    // cout << "(" << c.x << ", " << c.y << ")" << endl;
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Vector2D {
public:
    int x, y;
    Vector2D(int a, int b) : x(a), y(b) {}
    Vector2D operator+(const Vector2D &o) { return Vector2D(x + o.x, y + o.y); }
};

int main() {
    Vector2D a(2, 3), b(4, 5);
    Vector2D c = a + b;
    cout << "(" << c.x << ", " << c.y << ")" << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-7-p6',
      title: 'Multilevel Inheritance Chain',
      difficulty: 'Easy',
      statement: 'Living -> Animal -> Cat: call breath(), eat(), meow() on a Cat object.',
      sampleInput: '',
      sampleOutput: 'Breathing\nEating\nMeow',
      stepsToSolve: [
        'Each child inherits public methods of all ancestors above it.',
      ],
      hint: 'Cat : public Animal, Animal : public Living.',
      starterCode: `#include <iostream>
using namespace std;

class Living { public: void breath() { cout << "Breathing" << endl; } };
// Step 1: Add Animal : public Living and Cat : public Animal

int main() {
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Living { public: void breath() { cout << "Breathing" << endl; } };
class Animal : public Living { public: void eat() { cout << "Eating" << endl; } };
class Cat : public Animal { public: void meow() { cout << "Meow" << endl; } };

int main() {
    Cat c;
    c.breath();
    c.eat();
    c.meow();
    return 0;
}`,
    },
    {
      id: 'cpp-7-p7',
      title: 'Multiple Inheritance Example',
      difficulty: 'Easy',
      statement: 'Create Printable and Scannable base classes, inherited together by Printer.',
      sampleInput: '',
      sampleOutput: 'Printing...\nScanning...',
      stepsToSolve: [
        'class Printer : public Printable, public Scannable {};',
      ],
      hint: 'C++ separates multiple base classes with commas.',
      starterCode: `#include <iostream>
using namespace std;

class Printable { public: void print() { cout << "Printing..." << endl; } };
class Scannable { public: void scan() { cout << "Scanning..." << endl; } };
// Step 1: class Printer inheriting both

int main() {
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Printable { public: void print() { cout << "Printing..." << endl; } };
class Scannable { public: void scan() { cout << "Scanning..." << endl; } };
class Printer : public Printable, public Scannable {};

int main() {
    Printer p;
    p.print();
    p.scan();
    return 0;
}`,
    },
    {
      id: 'cpp-7-p8',
      title: 'Virtual Destructor Safety',
      difficulty: 'Medium',
      statement: 'Define virtual ~Base() so deleting Base* pointing to Derived calls Derived\'s destructor too.',
      sampleInput: '',
      sampleOutput: 'Derived destroyed\nBase destroyed',
      stepsToSolve: [
        'virtual ~Base() { cout << "Base destroyed" << endl; }',
      ],
      hint: 'Always make base destructors virtual when using polymorphism.',
      starterCode: `#include <iostream>
using namespace std;

class Base { public: virtual ~Base() { cout << "Base destroyed" << endl; } };
class Derived : public Base { public: ~Derived() { cout << "Derived destroyed" << endl; } };

int main() {
    // Step 1: Allocate Derived via Base* and delete it
    return 0;
}`,
      solutionCode: `#include <iostream>
using namespace std;

class Base { public: virtual ~Base() { cout << "Base destroyed" << endl; } };
class Derived : public Base { public: ~Derived() { cout << "Derived destroyed" << endl; } };

int main() {
    Base *b = new Derived();
    delete b;
    return 0;
}`,
    },
  ],

  'cpp-8-exam-stl': [
    {
      id: 'cpp-8-p3',
      title: 'Word Frequency Map',
      difficulty: 'Easy',
      statement: 'Count word frequencies in vector {"ai", "code", "ai", "learn", "code", "ai"}.',
      sampleInput: '',
      sampleOutput: 'ai:3 code:2 learn:1',
      stepsToSolve: [
        'Use map<string, int> freq; for (auto &w : words) freq[w]++;',
      ],
      hint: 'freq[w]++ starts unseen keys at 0 automatically.',
      starterCode: `#include <iostream>
#include <map>
#include <vector>
#include <string>
using namespace std;

int main() {
    vector<string> words = {"ai", "code", "ai", "learn", "code", "ai"};
    // Step 1: Count with map<string, int> and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <map>
#include <vector>
#include <string>
using namespace std;

int main() {
    vector<string> words = {"ai", "code", "ai", "learn", "code", "ai"};
    map<string, int> freq;
    for (auto &w : words) freq[w]++;
    for (auto &p : freq) cout << p.first << ":" << p.second << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-8-p4',
      title: 'Unique Sorted Numbers With std::set',
      difficulty: 'Easy',
      statement: 'Insert {5, 1, 5, 3, 1, 9} into set<int> to automatically deduplicate and sort.',
      sampleInput: '',
      sampleOutput: '1 3 5 9',
      stepsToSolve: [
        'set<int> s = {5, 1, 5, 3, 1, 9};',
      ],
      hint: 'std::set keeps unique items in sorted order automatically.',
      starterCode: `#include <iostream>
#include <set>
using namespace std;

int main() {
    // Step 1: Create set<int> s and print its elements
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <set>
using namespace std;

int main() {
    set<int> s = {5, 1, 5, 3, 1, 9};
    for (int x : s) cout << x << " ";
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-8-p5',
      title: 'Check Anagrams Using Frequency Map',
      difficulty: 'Easy',
      statement: 'Verify whether "listen" and "silent" are anagrams using map or sort.',
      sampleInput: '',
      sampleOutput: 'Anagrams!',
      stepsToSolve: [
        'Sort both strings or compare freq arrays.',
      ],
      hint: 'sort(a.begin(), a.end()); sort(b.begin(), b.end()); a == b.',
      starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string a = "listen", b = "silent";
    // Step 1: Check anagram and print
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string a = "listen", b = "silent";
    sort(a.begin(), a.end());
    sort(b.begin(), b.end());
    cout << (a == b ? "Anagrams!" : "Not Anagrams") << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-8-p6',
      title: 'Find All Duplicates With unordered_set',
      difficulty: 'Medium',
      statement: 'Print elements appearing more than once in {3, 1, 4, 2, 3, 5, 1}.',
      sampleInput: '',
      sampleOutput: '3 1',
      stepsToSolve: [
        'unordered_set<int> seen;',
        'If seen.count(x), print x; else seen.insert(x).',
      ],
      hint: 'seen.insert(x).second is false if already present!',
      starterCode: `#include <iostream>
#include <vector>
#include <unordered_set>
using namespace std;

int main() {
    vector<int> nums = {3, 1, 4, 2, 3, 5, 1};
    // Step 1: Find duplicates using unordered_set
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <vector>
#include <unordered_set>
using namespace std;

int main() {
    vector<int> nums = {3, 1, 4, 2, 3, 5, 1};
    unordered_set<int> seen;
    for (int x : nums) {
        if (!seen.insert(x).second) cout << x << " ";
    }
    cout << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-8-p7',
      title: 'Valid Parentheses With std::stack',
      difficulty: 'Medium',
      statement: 'Verify whether "({[]})" is balanced using stack<char>.',
      sampleInput: '',
      sampleOutput: 'Balanced',
      stepsToSolve: [
        'Push opening brackets; on closing bracket check top matches.',
      ],
      hint: '#include <stack> gives push/top/pop/empty.',
      starterCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s = "({[]})";
    // Step 1: Validate brackets using stack<char>
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    string s = "({[]})";
    stack<char> st;
    bool ok = true;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) { ok = false; break; }
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) {
                ok = false; break;
            }
        }
    }
    cout << (ok && st.empty() ? "Balanced" : "Not Balanced") << endl;
    return 0;
}`,
    },
    {
      id: 'cpp-8-p8',
      title: 'Top K Frequent Idea: Priority Queue Max',
      difficulty: 'Easy',
      statement: 'Push {12, 45, 7, 89, 23} into priority_queue<int> and print top 2 largest values.',
      sampleInput: '',
      sampleOutput: '89 45',
      stepsToSolve: [
        'Create priority_queue<int> pq.',
        'Push all numbers, then print pq.top() and pq.pop() twice.',
      ],
      hint: '#include <queue> provides priority_queue (max-heap by default!).',
      starterCode: `#include <iostream>
#include <queue>
using namespace std;

int main() {
    int arr[] = {12, 45, 7, 89, 23};
    // Step 1: Push into priority_queue and pop top 2
    return 0;
}`,
      solutionCode: `#include <iostream>
#include <queue>
using namespace std;

int main() {
    int arr[] = {12, 45, 7, 89, 23};
    priority_queue<int> pq;
    for (int x : arr) pq.push(x);
    cout << pq.top() << " "; pq.pop();
    cout << pq.top() << endl;
    return 0;
}`,
    },
  ],
};
