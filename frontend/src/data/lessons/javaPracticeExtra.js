export const javaExtraPracticeByLessonId = {
  'java-0-zero-start': [
    {
      id: 'java-0-p4',
      title: 'Print Small Star Box',
      difficulty: 'Easy',
      statement: 'Use three System.out.println() statements to print a 3-line star box.',
      sampleInput: '',
      sampleOutput: '***\n* *\n***',
      stepsToSolve: [
        'Keep public class Main wrapper.',
        'Call System.out.println("***"), "* *", and "***".',
      ],
      hint: 'Capital S in System!',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Print 3 box rows
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("***");
        System.out.println("* *");
        System.out.println("***");
    }
}`,
    },
    {
      id: 'java-0-p5',
      title: 'Print vs Println Side-by-Side',
      difficulty: 'Easy',
      statement: 'Use System.out.print("Hello ") followed by System.out.println("Java!") to output "Hello Java!" on one line.',
      sampleInput: '',
      sampleOutput: 'Hello Java!',
      stepsToSolve: [
        'print() keeps cursor on same line; println() adds newline at end.',
      ],
      hint: 'Write System.out.print("Hello "); then println("Java!");',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Use print() then println() on next line
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.print("Hello ");
        System.out.println("Java!");
    }
}`,
    },
    {
      id: 'java-0-p6',
      title: 'Subtract & Divide Inside println',
      difficulty: 'Easy',
      statement: 'Print 100 - 35 and 100 / 4 wrapped in parentheses.',
      sampleInput: '',
      sampleOutput: 'Diff = 65\nDiv = 25',
      stepsToSolve: [
        'Wrap math inside (100 - 35) and (100 / 4).',
      ],
      hint: 'Always put ( ) around arithmetic after + "text".',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Print Diff and Div cleanly
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Diff = " + (100 - 35));
        System.out.println("Div = " + (100 / 4));
    }
}`,
    },
    {
      id: 'java-0-p7',
      title: 'Escape Quotes Inside Java String',
      difficulty: 'Easy',
      statement: 'Print: Mentor said "Write clean code!" including quotation marks.',
      sampleInput: '',
      sampleOutput: 'Mentor said "Write clean code!"',
      stepsToSolve: [
        'Put \\" wherever literal quotes appear inside "...".',
      ],
      hint: 'System.out.println("Mentor said \\"Write clean code!\\"");',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Print sentence with escaped inner quotes
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Mentor said \\"Write clean code!\\"");
    }
}`,
    },
    {
      id: 'java-0-p8',
      title: 'Store Two Variables & Greet',
      difficulty: 'Easy',
      statement: 'Create String lang = "Java" and int ver = 17, then print "Running Java 17".',
      sampleInput: '',
      sampleOutput: 'Running Java 17',
      stepsToSolve: [
        'Declare String lang = "Java"; and int ver = 17;',
        'Join in println: "Running " + lang + " " + ver.',
      ],
      hint: 'String starts with capital S.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Declare lang and ver and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String lang = "Java";
        int ver = 17;
        System.out.println("Running " + lang + " " + ver);
    }
}`,
    },
  ],

  'java-1-basics': [
    {
      id: 'java-1-p3',
      title: 'Read Two Integers & Multiply',
      difficulty: 'Easy',
      statement: 'Use Scanner to read a and b and print their product.',
      sampleInput: '7\n8',
      sampleOutput: 'Product = 56',
      stepsToSolve: [
        'Read sc.nextInt() twice.',
        'Print "Product = " + (a * b).',
      ],
      hint: 'Wrap a * b in parentheses.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        // Step 1: Print Product
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println("Product = " + (a * b));
    }
}`,
    },
    {
      id: 'java-1-p4',
      title: 'Rectangle Area & Perimeter',
      difficulty: 'Easy',
      statement: 'Store double len = 6.5, wid = 4.0 and print Area and Perimeter.',
      sampleInput: '',
      sampleOutput: 'Area = 26.0 | Perimeter = 21.0',
      stepsToSolve: [
        'Area = len * wid; Perimeter = 2 * (len + wid).',
      ],
      hint: 'Wrap formulas in parentheses after +.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        double len = 6.5, wid = 4.0;
        // Step 1: Print Area and Perimeter
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        double len = 6.5, wid = 4.0;
        System.out.println("Area = " + (len * wid) + " | Perimeter = " + (2 * (len + wid)));
    }
}`,
    },
    {
      id: 'java-1-p5',
      title: 'Swap Two Numbers With Temp Variable',
      difficulty: 'Easy',
      statement: 'Swap a = 12 and b = 30 using temp and print before/after.',
      sampleInput: '',
      sampleOutput: 'After: a=30 b=12',
      stepsToSolve: [
        'int t = a; a = b; b = t;',
      ],
      hint: 'Save a first before overwriting it.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int a = 12, b = 30;
        // Step 1: Swap using temp and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int a = 12, b = 30;
        int t = a; a = b; b = t;
        System.out.println("After: a=" + a + " b=" + b);
    }
}`,
    },
    {
      id: 'java-1-p6',
      title: 'Formatted Decimal Using printf',
      difficulty: 'Easy',
      statement: 'Print price = 149.4567 rounded cleanly to 2 decimal places using System.out.printf.',
      sampleInput: '',
      sampleOutput: 'Price = 149.46',
      stepsToSolve: [
        'System.out.printf("Price = %.2f%n", price);',
      ],
      hint: 'Use %.2f and %n newline in Java printf.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        double price = 149.4567;
        // Step 1: Print using System.out.printf("%.2f%n", ...)
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        double price = 149.4567;
        System.out.printf("Price = %.2f%n", price);
    }
}`,
    },
    {
      id: 'java-1-p7',
      title: 'Read Full Line With sc.nextLine()',
      difficulty: 'Easy',
      statement: 'Read a full sentence from Scanner using sc.nextLine() and print its character count.',
      sampleInput: 'Learning Java Today',
      sampleOutput: 'Length = 19',
      stepsToSolve: [
        'String line = sc.nextLine();',
        'Print line.length().',
      ],
      hint: 'next() reads 1 word; nextLine() reads spaces too.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        // Step 1: Print Length = line.length()
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        System.out.println("Length = " + line.length());
    }
}`,
    },
    {
      id: 'java-1-p8',
      title: 'Celsius to Fahrenheit Converter',
      difficulty: 'Easy',
      statement: 'Convert 25.0 Celsius into Fahrenheit: F = (C * 9.0 / 5.0) + 32.',
      sampleInput: '',
      sampleOutput: 'F = 77.0',
      stepsToSolve: [
        'double f = (c * 9.0 / 5.0) + 32;',
      ],
      hint: 'Keep .0 for decimal division.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        double c = 25.0;
        // Step 1: Compute double f and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        double c = 25.0;
        double f = (c * 9.0 / 5.0) + 32;
        System.out.println("F = " + f);
    }
}`,
    },
  ],

  'java-2-types-strings': [
    {
      id: 'java-2-p3',
      title: 'Check Palindrome Ignoring Case',
      difficulty: 'Easy',
      statement: 'Check whether "Madam" reads the same backwards ignoring case.',
      sampleInput: '',
      sampleOutput: 'Palindrome',
      stepsToSolve: [
        'Build rev via loop, or compare s.equalsIgnoreCase(rev).',
      ],
      hint: 'Use .equalsIgnoreCase() — never ==!',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String s = "Madam", rev = "";
        // Step 1: Build rev and compare s.equalsIgnoreCase(rev)
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String s = "Madam", rev = "";
        for (int i = s.length() - 1; i >= 0; i--) rev += s.charAt(i);
        System.out.println(s.equalsIgnoreCase(rev) ? "Palindrome" : "Not Palindrome");
    }
}`,
    },
    {
      id: 'java-2-p4',
      title: 'Explicit Type Casting double -> int',
      difficulty: 'Easy',
      statement: 'Cast double d = 98.75 to int i using (int) d and print both.',
      sampleInput: '',
      sampleOutput: 'Double = 98.75 | Int = 98',
      stepsToSolve: [
        'int i = (int) d;',
      ],
      hint: '(int) chops off the fractional part.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        double d = 98.75;
        // Step 1: Cast (int) d and print both
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        double d = 98.75;
        int i = (int) d;
        System.out.println("Double = " + d + " | Int = " + i);
    }
}`,
    },
    {
      id: 'java-2-p5',
      title: 'Extract Substring With .substring()',
      difficulty: 'Easy',
      statement: 'Extract domain from "help@sankalp.ai" after "@".',
      sampleInput: '',
      sampleOutput: 'Domain: sankalp.ai',
      stepsToSolve: [
        'int at = email.indexOf("@");',
        'email.substring(at + 1)',
      ],
      hint: 'substring(startIndex) takes everything from startIndex to the end.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String email = "help@sankalp.ai";
        // Step 1: Extract part after @ and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String email = "help@sankalp.ai";
        System.out.println("Domain: " + email.substring(email.indexOf("@") + 1));
    }
}`,
    },
    {
      id: 'java-2-p6',
      title: 'Fast StringBuilder Reverse',
      difficulty: 'Easy',
      statement: 'Reverse "JavaWorld" using new StringBuilder(s).reverse().toString().',
      sampleInput: '',
      sampleOutput: 'dlroWavaJ',
      stepsToSolve: [
        'new StringBuilder("JavaWorld").reverse().toString()',
      ],
      hint: 'StringBuilder is much faster than += inside loops!',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String s = "JavaWorld";
        // Step 1: Reverse via StringBuilder and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String s = "JavaWorld";
        System.out.println(new StringBuilder(s).reverse().toString());
    }
}`,
    },
    {
      id: 'java-2-p7',
      title: 'Check Substring With .contains()',
      difficulty: 'Easy',
      statement: 'Verify whether "MCA Coding Lab" contains "Coding".',
      sampleInput: '',
      sampleOutput: 'Contains Coding: true',
      stepsToSolve: [
        'title.contains("Coding")',
      ],
      hint: 'String.contains() returns boolean true/false.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String title = "MCA Coding Lab";
        // Step 1: Check contains("Coding")
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String title = "MCA Coding Lab";
        System.out.println("Contains Coding: " + title.contains("Coding"));
    }
}`,
    },
    {
      id: 'java-2-p8',
      title: 'Split Sentence Into Words',
      difficulty: 'Medium',
      statement: 'Split "Learn Java Step By Step" on spaces and print total word count.',
      sampleInput: '',
      sampleOutput: 'Words = 5',
      stepsToSolve: [
        'String[] words = s.split(" ");',
        'Print words.length (no parentheses on array!).',
      ],
      hint: 'String uses .length(), arrays use .length!',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String s = "Learn Java Step By Step";
        // Step 1: Split and print words.length
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String s = "Learn Java Step By Step";
        String[] words = s.split(" ");
        System.out.println("Words = " + words.length);
    }
}`,
    },
  ],

  'java-3-control-flow': [
    {
      id: 'java-3-p3',
      title: 'Sum of Digits With While Loop',
      difficulty: 'Easy',
      statement: 'Compute sum of digits of 548 (5+4+8 = 17).',
      sampleInput: '',
      sampleOutput: 'Digit Sum = 17',
      stepsToSolve: [
        'while (n > 0) { sum += n % 10; n /= 10; }',
      ],
      hint: 'n % 10 picks last digit; n /= 10 removes it.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int n = 548, sum = 0;
        // Step 1: Sum digits in while loop
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int n = 548, sum = 0;
        while (n > 0) { sum += n % 10; n /= 10; }
        System.out.println("Digit Sum = " + sum);
    }
}`,
    },
    {
      id: 'java-3-p4',
      title: 'Fibonacci Sequence (First 8 Terms)',
      difficulty: 'Easy',
      statement: 'Print 0 1 1 2 3 5 8 13 using a for loop.',
      sampleInput: '',
      sampleOutput: '0 1 1 2 3 5 8 13',
      stepsToSolve: [
        'Start a = 0, b = 1; loop 8 times printing a and shifting a = b, b = next.',
      ],
      hint: 'Use System.out.print(a + " ");',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int a = 0, b = 1;
        // Step 1: Print 8 terms
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int a = 0, b = 1;
        for (int i = 0; i < 8; i++) {
            System.out.print(a + " ");
            int next = a + b;
            a = b;
            b = next;
        }
        System.out.println();
    }
}`,
    },
    {
      id: 'java-3-p5',
      title: 'Multiplication Table of 9',
      difficulty: 'Easy',
      statement: 'Print 9 x 1 = 9 up to 9 x 10 = 90.',
      sampleInput: '',
      sampleOutput: '9 x 1 = 9 ... 9 x 10 = 90',
      stepsToSolve: [
        'Loop i = 1..10 printing 9 + " x " + i + " = " + (9 * i).',
      ],
      hint: 'Put (9 * i) in parentheses.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Loop i = 1..10 for 9x table
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 10; i++) {
            System.out.println("9 x " + i + " = " + (9 * i));
        }
    }
}`,
    },
    {
      id: 'java-3-p6',
      title: 'Star Pyramid Triangle',
      difficulty: 'Medium',
      statement: 'Print 5 rows of * triangle.',
      sampleInput: '',
      sampleOutput: '*\n**\n***\n****\n*****',
      stepsToSolve: [
        'Outer i = 1..5; inner j = 1..i printing "*"; println() after each row.',
      ],
      hint: 'Outer loop = rows, inner loop = stars in that row.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Nested loops for 5-row triangle
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            for (int j = 1; j <= i; j++) System.out.print("*");
            System.out.println();
        }
    }
}`,
    },
    {
      id: 'java-3-p7',
      title: 'Palindrome Number Check',
      difficulty: 'Medium',
      statement: 'Verify whether 1331 reads same forward and backward.',
      sampleInput: '',
      sampleOutput: '1331 is Palindrome',
      stepsToSolve: [
        'Backup orig = n;',
        'Reverse n into rev; compare orig == rev.',
      ],
      hint: 'Keep original before modifying n.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int n = 1331, orig = n, rev = 0;
        // Step 1: Build rev and compare orig == rev
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int n = 1331, orig = n, rev = 0;
        while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }
        System.out.println(orig + (orig == rev ? " is Palindrome" : " is Not Palindrome"));
    }
}`,
    },
    {
      id: 'java-3-p8',
      title: 'Sum of Odd Numbers 1 to 19',
      difficulty: 'Easy',
      statement: 'Sum all odd numbers from 1 to 19 using step i += 2.',
      sampleInput: '',
      sampleOutput: 'Odd Sum = 100',
      stepsToSolve: [
        'Loop for (int i = 1; i <= 19; i += 2) sum += i;',
      ],
      hint: 'i += 2 visits 1, 3, 5, ..., 19.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int sum = 0;
        // Step 1: Sum odds 1..19 and print
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 19; i += 2) sum += i;
        System.out.println("Odd Sum = " + sum);
    }
}`,
    },
  ],

  'java-4-arrays-arraylist': [
    {
      id: 'java-4-p3',
      title: 'Linear Search in int[]',
      difficulty: 'Easy',
      statement: 'Search key = 40 inside {10, 20, 30, 40, 50} and print index.',
      sampleInput: '',
      sampleOutput: 'Found at index 3',
      stepsToSolve: [
        'Loop i = 0..arr.length - 1 checking arr[i] == key.',
      ],
      hint: 'Break early once found.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40, 50};
        int key = 40;
        // Step 1: Search arr and print index
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30, 40, 50};
        int key = 40, idx = -1;
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == key) { idx = i; break; }
        }
        System.out.println("Found at index " + idx);
    }
}`,
    },
    {
      id: 'java-4-p4',
      title: 'Reverse Array In-Place Method',
      difficulty: 'Easy',
      statement: 'Write static void reverse(int[] arr) using two pointers and print {1, 2, 3, 4, 5}.',
      sampleInput: '',
      sampleOutput: '[5, 4, 3, 2, 1]',
      stepsToSolve: [
        'Swap arr[l] and arr[r] while l < r; then Arrays.toString(arr).',
      ],
      hint: 'Arrays.toString(arr) prints cleanly.',
      starterCode: `import java.util.*;

public class Main {
    static void reverse(int[] arr) {
        // Step 1: Two-pointer swap l=0, r=arr.length-1
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        reverse(a);
        System.out.println(Arrays.toString(a));
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    static void reverse(int[] arr) {
        int l = 0, r = arr.length - 1;
        while (l < r) {
            int t = arr[l]; arr[l] = arr[r]; arr[r] = t;
            l++; r--;
        }
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        reverse(a);
        System.out.println(Arrays.toString(a));
    }
}`,
    },
    {
      id: 'java-4-p5',
      title: 'Remove Even Numbers From ArrayList',
      difficulty: 'Easy',
      statement: 'Use list.removeIf(x -> x % 2 == 0) on [1, 2, 3, 4, 5, 6] and print remaining odds.',
      sampleInput: '',
      sampleOutput: '[1, 3, 5]',
      stepsToSolve: [
        'Call nums.removeIf(x -> x % 2 == 0);',
      ],
      hint: 'ArrayList.removeIf removes safely without index errors!',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> nums = new ArrayList<>(Arrays.asList(1, 2, 3, 4, 5, 6));
        // Step 1: Call nums.removeIf(x -> x % 2 == 0) and print
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> nums = new ArrayList<>(Arrays.asList(1, 2, 3, 4, 5, 6));
        nums.removeIf(x -> x % 2 == 0);
        System.out.println(nums);
    }
}`,
    },
    {
      id: 'java-4-p6',
      title: '2D Matrix Sum in Java',
      difficulty: 'Easy',
      statement: 'Compute total sum of all integers inside 2x3 matrix {{1, 2, 3}, {4, 5, 6}}.',
      sampleInput: '',
      sampleOutput: 'Total = 21',
      stepsToSolve: [
        'Nested for-each: for (int[] row : mat) for (int val : row) sum += val;',
      ],
      hint: 'Enhanced for-each works great on 2D arrays!',
      starterCode: `public class Main {
    public static void main(String[] args) {
        int[][] mat = {{1, 2, 3}, {4, 5, 6}};
        int sum = 0;
        // Step 1: Sum all elements
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        int[][] mat = {{1, 2, 3}, {4, 5, 6}};
        int sum = 0;
        for (int[] row : mat) for (int val : row) sum += val;
        System.out.println("Total = " + sum);
    }
}`,
    },
    {
      id: 'java-4-p7',
      title: 'Overloaded Method sum()',
      difficulty: 'Easy',
      statement: 'Write static int sum(int a, int b) and static int sum(int a, int b, int c).',
      sampleInput: '',
      sampleOutput: '15\n30',
      stepsToSolve: [
        'Define both static sum() overloads above main().',
      ],
      hint: 'Same method name, different parameter count.',
      starterCode: `public class Main {
    // Step 1: Define sum(a, b) and sum(a, b, c)

    public static void main(String[] args) {
        // System.out.println(sum(5, 10));
        // System.out.println(sum(5, 10, 15));
    }
}`,
      solutionCode: `public class Main {
    static int sum(int a, int b) { return a + b; }
    static int sum(int a, int b, int c) { return a + b + c; }

    public static void main(String[] args) {
        System.out.println(sum(5, 10));
        System.out.println(sum(5, 10, 15));
    }
}`,
    },
    {
      id: 'java-4-p8',
      title: 'ArrayList Max Element With Collections.max',
      difficulty: 'Easy',
      statement: 'Find highest score inside [72, 95, 64, 88] using Collections.max().',
      sampleInput: '',
      sampleOutput: 'Highest = 95',
      stepsToSolve: [
        'Collections.max(scores)',
      ],
      hint: 'Import java.util.*; provides Collections.max().',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> scores = new ArrayList<>(Arrays.asList(72, 95, 64, 88));
        // Step 1: Print Collections.max(scores)
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> scores = new ArrayList<>(Arrays.asList(72, 95, 64, 88));
        System.out.println("Highest = " + Collections.max(scores));
    }
}`,
    },
  ],

  'java-5-oop-classes': [
    {
      id: 'java-5-p3',
      title: 'Rectangle Class Area & Perimeter',
      difficulty: 'Easy',
      statement: 'Create Rectangle class with constructor(len, wid), area(), perimeter().',
      sampleInput: '',
      sampleOutput: 'Area: 32, Perimeter: 24',
      stepsToSolve: [
        'Define non-public class Rectangle above public class Main.',
      ],
      hint: 'Only Main is marked public.',
      starterCode: `class Rectangle {
    int l, w;
    // Step 1: Constructor, int area(), int perimeter()
}

public class Main {
    public static void main(String[] args) {
        // Rectangle r = new Rectangle(8, 4);
        // System.out.println("Area: " + r.area() + ", Perimeter: " + r.perimeter());
    }
}`,
      solutionCode: `class Rectangle {
    int l, w;
    Rectangle(int l, int w) { this.l = l; this.w = w; }
    int area() { return l * w; }
    int perimeter() { return 2 * (l + w); }
}

public class Main {
    public static void main(String[] args) {
        Rectangle r = new Rectangle(8, 4);
        System.out.println("Area: " + r.area() + ", Perimeter: " + r.perimeter());
    }
}`,
    },
    {
      id: 'java-5-p4',
      title: 'Constructor Overloading',
      difficulty: 'Easy',
      statement: 'Create Box() setting side=1 and Box(int s) setting side=s, plus volume().',
      sampleInput: '',
      sampleOutput: '1\n27',
      stepsToSolve: [
        'Define both Box() and Box(int s).',
      ],
      hint: 'No-arg constructor defaults side to 1.',
      starterCode: `class Box {
    int s;
    // Step 1: Two constructors Box() and Box(int s), plus int volume()
}

public class Main {
    public static void main(String[] args) {
        // System.out.println(new Box().volume());
        // System.out.println(new Box(3).volume());
    }
}`,
      solutionCode: `class Box {
    int s;
    Box() { this.s = 1; }
    Box(int s) { this.s = s; }
    int volume() { return s * s * s; }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Box().volume());
        System.out.println(new Box(3).volume());
    }
}`,
    },
    {
      id: 'java-5-p5',
      title: 'BankAccount Deposit & Balance Check',
      difficulty: 'Easy',
      statement: 'Build BankAccount with private balance, deposit(amt), withdraw(amt), getBalance().',
      sampleInput: '',
      sampleOutput: 'Final Balance: 1300',
      stepsToSolve: [
        'Guard withdraw against insufficient balance.',
      ],
      hint: 'Private field accessed via getBalance().',
      starterCode: `class BankAccount {
    private int balance = 1000;
    // Step 1: Add deposit(amt), withdraw(amt), getBalance()
}

public class Main {
    public static void main(String[] args) {
        // BankAccount b = new BankAccount();
        // b.deposit(500); b.withdraw(200);
        // System.out.println("Final Balance: " + b.getBalance());
    }
}`,
      solutionCode: `class BankAccount {
    private int balance = 1000;
    void deposit(int amt) { balance += amt; }
    void withdraw(int amt) { if (amt <= balance) balance -= amt; }
    int getBalance() { return balance; }
}

public class Main {
    public static void main(String[] args) {
        BankAccount b = new BankAccount();
        b.deposit(500);
        b.withdraw(200);
        System.out.println("Final Balance: " + b.getBalance());
    }
}`,
    },
    {
      id: 'java-5-p6',
      title: 'Static Count Shared Across Objects',
      difficulty: 'Easy',
      statement: 'Count created User objects via static int count.',
      sampleInput: '',
      sampleOutput: 'Users Created = 2',
      stepsToSolve: [
        'Increment count++ inside constructor User().',
      ],
      hint: 'Access static field as User.count.',
      starterCode: `class User {
    static int count = 0;
    User() { count++; }
}

public class Main {
    public static void main(String[] args) {
        // Step 1: Create 2 User objects and print User.count
    }
}`,
      solutionCode: `class User {
    static int count = 0;
    User() { count++; }
}

public class Main {
    public static void main(String[] args) {
        new User();
        new User();
        System.out.println("Users Created = " + User.count);
    }
}`,
    },
    {
      id: 'java-5-p7',
      title: 'Override toString() for Clean Printing',
      difficulty: 'Medium',
      statement: 'Override public String toString() inside Book(title, price) so System.out.println(b) prints cleanly.',
      sampleInput: '',
      sampleOutput: 'Java Guide (Rs.499)',
      stepsToSolve: [
        'Add @Override public String toString() { return title + " (Rs." + price + ")"; }',
      ],
      hint: 'toString() MUST be public!',
      starterCode: `class Book {
    String title; int price;
    Book(String t, int p) { title = t; price = p; }
    // Step 1: Override public String toString()
}

public class Main {
    public static void main(String[] args) {
        Book b = new Book("Java Guide", 499);
        System.out.println(b);
    }
}`,
      solutionCode: `class Book {
    String title; int price;
    Book(String t, int p) { title = t; price = p; }
    @Override
    public String toString() { return title + " (Rs." + price + ")"; }
}

public class Main {
    public static void main(String[] args) {
        Book b = new Book("Java Guide", 499);
        System.out.println(b);
    }
}`,
    },
    {
      id: 'java-5-p8',
      title: 'Array of Employee Objects',
      difficulty: 'Easy',
      statement: 'Store 2 Employee objects in Employee[] and print highest salary name.',
      sampleInput: '',
      sampleOutput: 'Top: Neha',
      stepsToSolve: [
        'Create Employee[] team = { new Employee(...), new Employee(...) };',
      ],
      hint: 'Loop team to find highest salary.',
      starterCode: `class Employee {
    String name; int salary;
    Employee(String n, int s) { name = n; salary = s; }
}

public class Main {
    public static void main(String[] args) {
        Employee[] team = { new Employee("Aman", 45000), new Employee("Neha", 62000) };
        // Step 1: Print top paid employee name
    }
}`,
      solutionCode: `class Employee {
    String name; int salary;
    Employee(String n, int s) { name = n; salary = s; }
}

public class Main {
    public static void main(String[] args) {
        Employee[] team = { new Employee("Aman", 45000), new Employee("Neha", 62000) };
        Employee top = team[0].salary >= team[1].salary ? team[0] : team[1];
        System.out.println("Top: " + top.name);
    }
}`,
    },
  ],

  'java-6-inheritance-interfaces': [
    {
      id: 'java-6-p3',
      title: 'Abstract Shape With Circle Subclass',
      difficulty: 'Easy',
      statement: 'Define abstract class Shape with abstract double area(); implement it in Circle.',
      sampleInput: '',
      sampleOutput: 'Area = 78.50',
      stepsToSolve: [
        'abstract class Shape -> abstract double area();',
        'Circle extends Shape overrides area().',
      ],
      hint: 'Abstract class cannot be instantiated directly, only subclasses.',
      starterCode: `abstract class Shape {
    abstract double area();
}
// Step 1: Circle extends Shape

public class Main {
    public static void main(String[] args) {
        // Shape s = new Circle(5);
        // System.out.printf("Area = %.2f%n", s.area());
    }
}`,
      solutionCode: `abstract class Shape {
    abstract double area();
}
class Circle extends Shape {
    double r;
    Circle(double r) { this.r = r; }
    double area() { return 3.14 * r * r; }
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Circle(5);
        System.out.printf("Area = %.2f%n", s.area());
    }
}`,
    },
    {
      id: 'java-6-p4',
      title: 'Multiple Interfaces Implementation',
      difficulty: 'Easy',
      statement: 'Create interface Flyable and Swimmable; implement BOTH in class Duck.',
      sampleInput: '',
      sampleOutput: 'Flying\nSwimming',
      stepsToSolve: [
        'class Duck implements Flyable, Swimmable',
        'Mark both methods public void.',
      ],
      hint: 'Java allows multiple interfaces separated by commas.',
      starterCode: `interface Flyable { void fly(); }
interface Swimmable { void swim(); }
// Step 1: class Duck implements Flyable, Swimmable

public class Main {
    public static void main(String[] args) {
        // Duck d = new Duck(); d.fly(); d.swim();
    }
}`,
      solutionCode: `interface Flyable { void fly(); }
interface Swimmable { void swim(); }
class Duck implements Flyable, Swimmable {
    public void fly() { System.out.println("Flying"); }
    public void swim() { System.out.println("Swimming"); }
}

public class Main {
    public static void main(String[] args) {
        Duck d = new Duck();
        d.fly();
        d.swim();
    }
}`,
    },
    {
      id: 'java-6-p5',
      title: 'Multilevel Inheritance: A -> B -> C',
      difficulty: 'Easy',
      statement: 'Show constructor chaining from GrandParent -> Parent -> Child.',
      sampleInput: '',
      sampleOutput: 'GrandParent\nParent\nChild',
      stepsToSolve: [
        'Create empty constructors printing each name.',
      ],
      hint: 'Java automatically runs parent constructors top-down!',
      starterCode: `class GrandParent { GrandParent() { System.out.println("GrandParent"); } }
// Step 1: Parent extends GrandParent, Child extends Parent

public class Main {
    public static void main(String[] args) {
        // new Child();
    }
}`,
      solutionCode: `class GrandParent { GrandParent() { System.out.println("GrandParent"); } }
class Parent extends GrandParent { Parent() { System.out.println("Parent"); } }
class Child extends Parent { Child() { System.out.println("Child"); } }

public class Main {
    public static void main(String[] args) {
        new Child();
    }
}`,
    },
    {
      id: 'java-6-p6',
      title: 'Interface Default Method Feature',
      difficulty: 'Medium',
      statement: 'Define interface Logger with default void info(String msg) and override/use it in AppLogger.',
      sampleInput: '',
      sampleOutput: '[INFO] Server Ready',
      stepsToSolve: [
        'Use default void info(...) inside interface Logger.',
      ],
      hint: 'Java 8+ interfaces support default methods!',
      starterCode: `interface Logger {
    default void info(String msg) { System.out.println("[INFO] " + msg); }
}
class AppLogger implements Logger {}

public class Main {
    public static void main(String[] args) {
        // Step 1: Instantiate AppLogger and call .info("Server Ready")
    }
}`,
      solutionCode: `interface Logger {
    default void info(String msg) { System.out.println("[INFO] " + msg); }
}
class AppLogger implements Logger {}

public class Main {
    public static void main(String[] args) {
        Logger log = new AppLogger();
        log.info("Server Ready");
    }
}`,
    },
    {
      id: 'java-6-p7',
      title: 'Notification Interface Polymorphism',
      difficulty: 'Easy',
      statement: 'Interface Notifier with send(msg); implement EmailNotifier and SmsNotifier.',
      sampleInput: '',
      sampleOutput: 'Email: Hello\nSMS: Hello',
      stepsToSolve: [
        'Store both inside Notifier[] list and call n.send("Hello").',
      ],
      hint: 'Polymorphic loop works identically across implementations!',
      starterCode: `interface Notifier { void send(String msg); }
// Step 1: Implement EmailNotifier and SmsNotifier

public class Main {
    public static void main(String[] args) {
        // Call send("Hello") on both
    }
}`,
      solutionCode: `interface Notifier { void send(String msg); }
class EmailNotifier implements Notifier {
    public void send(String msg) { System.out.println("Email: " + msg); }
}
class SmsNotifier implements Notifier {
    public void send(String msg) { System.out.println("SMS: " + msg); }
}

public class Main {
    public static void main(String[] args) {
        Notifier[] list = { new EmailNotifier(), new SmsNotifier() };
        for (Notifier n : list) n.send("Hello");
    }
}`,
    },
    {
      id: 'java-6-p8',
      title: 'Lambda With Functional Interface Runnable',
      difficulty: 'Medium',
      statement: 'Create Runnable r = () -> System.out.println("Lambda Running!"); and invoke r.run().',
      sampleInput: '',
      sampleOutput: 'Lambda Running!',
      stepsToSolve: [
        'Assign lambda () -> System.out.println(...) to Runnable.',
        'Call r.run();',
      ],
      hint: 'Interfaces with 1 abstract method work with () -> lambdas.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Runnable r = () -> ...; r.run();
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        Runnable r = () -> System.out.println("Lambda Running!");
        r.run();
    }
}`,
    },
  ],

  'java-7-exceptions': [
    {
      id: 'java-7-p3',
      title: 'ArithmeticException (Division by Zero)',
      difficulty: 'Easy',
      statement: 'Catch ArithmeticException when computing 50 / 0.',
      sampleInput: '',
      sampleOutput: 'Cannot divide by zero',
      stepsToSolve: [
        'Wrap int ans = 50 / 0; in try/catch (ArithmeticException e).',
      ],
      hint: 'Division by zero throws ArithmeticException in Java.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Try 50 / 0 and catch ArithmeticException
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        try {
            int ans = 50 / 0;
            System.out.println(ans);
        } catch (ArithmeticException e) {
            System.out.println("Cannot divide by zero");
        }
    }
}`,
    },
    {
      id: 'java-7-p4',
      title: 'NullPointerException Guard',
      difficulty: 'Easy',
      statement: 'Catch NullPointerException when calling str.length() on null string.',
      sampleInput: '',
      sampleOutput: 'Null string safely handled',
      stepsToSolve: [
        'String str = null; try str.length() inside try/catch NullPointerException.',
      ],
      hint: 'Always guard nullable objects.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String str = null;
        // Step 1: Catch NullPointerException safely
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String str = null;
        try {
            System.out.println(str.length());
        } catch (NullPointerException e) {
            System.out.println("Null string safely handled");
        }
    }
}`,
    },
    {
      id: 'java-7-p5',
      title: 'Custom Exception Class',
      difficulty: 'Medium',
      statement: 'Create class LowBalanceException extends Exception and throw it when withdrawing > balance.',
      sampleInput: '',
      sampleOutput: 'Caught: Insufficient Balance!',
      stepsToSolve: [
        'class LowBalanceException extends Exception { LowBalanceException(String m) { super(m); } }',
      ],
      hint: 'Method throwing checked exception declares `throws LowBalanceException`.',
      starterCode: `class LowBalanceException extends Exception {
    LowBalanceException(String m) { super(m); }
}

public class Main {
    // Step 1: static void withdraw(int bal, int amt) throws LowBalanceException

    public static void main(String[] args) {
        // Test withdraw(500, 900) inside try-catch
    }
}`,
      solutionCode: `class LowBalanceException extends Exception {
    LowBalanceException(String m) { super(m); }
}

public class Main {
    static void withdraw(int bal, int amt) throws LowBalanceException {
        if (amt > bal) throw new LowBalanceException("Insufficient Balance!");
    }

    public static void main(String[] args) {
        try {
            withdraw(500, 900);
        } catch (LowBalanceException e) {
            System.out.println("Caught: " + e.getMessage());
        }
    }
}`,
    },
    {
      id: 'java-7-p6',
      title: 'Multiple Catch Blocks Order',
      difficulty: 'Easy',
      statement: 'Catch NumberFormatException specifically before general Exception.',
      sampleInput: '',
      sampleOutput: 'Not a number!',
      stepsToSolve: [
        'Put child exception catch first, parent Exception catch second.',
      ],
      hint: 'Java forbids catching general Exception BEFORE specific exceptions.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String x = "abc";
        // Step 1: try Integer.parseInt(x) with NumberFormatException catch then Exception catch
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        String x = "abc";
        try {
            int val = Integer.parseInt(x);
            System.out.println(val);
        } catch (NumberFormatException e) {
            System.out.println("Not a number!");
        } catch (Exception e) {
            System.out.println("Other error");
        }
    }
}`,
    },
    {
      id: 'java-7-p7',
      title: 'Finally Runs Even After Exception',
      difficulty: 'Easy',
      statement: 'Demonstrate finally running after ArithmeticException.',
      sampleInput: '',
      sampleOutput: 'Error handled\nCleanup executed',
      stepsToSolve: [
        'Add finally { System.out.println("Cleanup executed"); }.',
      ],
      hint: 'finally always runs.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Write try / catch / finally
    }
}`,
      solutionCode: `public class Main {
    public static void main(String[] args) {
        try {
            int a = 1 / 0;
            System.out.println(a);
        } catch (ArithmeticException e) {
            System.out.println("Error handled");
        } finally {
            System.out.println("Cleanup executed");
        }
    }
}`,
    },
    {
      id: 'java-7-p8',
      title: 'Throw On Negative Score',
      difficulty: 'Easy',
      statement: 'Throw IllegalArgumentException if score < 0 inside validate(int s).',
      sampleInput: '',
      sampleOutput: 'Blocked: Negative score',
      stepsToSolve: [
        'if (s < 0) throw new IllegalArgumentException("Negative score");',
      ],
      hint: 'Catch inside main().',
      starterCode: `public class Main {
    static void validate(int s) {
        // Step 1: throw if s < 0
    }

    public static void main(String[] args) {
        try {
            validate(-10);
        } catch (IllegalArgumentException e) {
            System.out.println("Blocked: " + e.getMessage());
        }
    }
}`,
      solutionCode: `public class Main {
    static void validate(int s) {
        if (s < 0) throw new IllegalArgumentException("Negative score");
    }

    public static void main(String[] args) {
        try {
            validate(-10);
        } catch (IllegalArgumentException e) {
            System.out.println("Blocked: " + e.getMessage());
        }
    }
}`,
    },
  ],

  'java-8-hashmap-exam': [
    {
      id: 'java-8-p3',
      title: 'Word Frequency With HashMap',
      difficulty: 'Easy',
      statement: 'Count word frequencies in "java is fun and java is powerful".',
      sampleInput: '',
      sampleOutput: 'java=2 ...',
      stepsToSolve: [
        'Split sentence on " " into String[].',
        'Use map.put(w, map.getOrDefault(w, 0) + 1);',
      ],
      hint: 'getOrDefault avoids null.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "java is fun and java is powerful";
        // Step 1: Count word frequencies in HashMap<String, Integer>
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "java is fun and java is powerful";
        HashMap<String, Integer> freq = new HashMap<>();
        for (String w : s.split(" ")) {
            freq.put(w, freq.getOrDefault(w, 0) + 1);
        }
        System.out.println(freq);
    }
}`,
    },
    {
      id: 'java-8-p4',
      title: 'Two Sum Using HashMap',
      difficulty: 'Medium',
      statement: 'Find 2 indices inside {2, 7, 11, 15} summing to target = 9.',
      sampleInput: '',
      sampleOutput: '[0, 1]',
      stepsToSolve: [
        'Map value -> index.',
        'Check map.containsKey(target - nums[i]).',
      ],
      hint: 'Single pass O(n).',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        // Step 1: Two Sum using HashMap<Integer, Integer>
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                System.out.println("[" + map.get(need) + ", " + i + "]");
                return;
            }
            map.put(nums[i], i);
        }
    }
}`,
    },
    {
      id: 'java-8-p5',
      title: 'Remove Duplicates Preserving Order (LinkedHashSet)',
      difficulty: 'Easy',
      statement: 'Deduplicate {4, 2, 4, 8, 2, 9} keeping original order using LinkedHashSet.',
      sampleInput: '',
      sampleOutput: '[4, 2, 8, 9]',
      stepsToSolve: [
        'Add elements into LinkedHashSet<Integer>.',
      ],
      hint: 'LinkedHashSet preserves insertion order!',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {4, 2, 4, 8, 2, 9};
        // Step 1: Add to LinkedHashSet and print
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {4, 2, 4, 8, 2, 9};
        LinkedHashSet<Integer> set = new LinkedHashSet<>();
        for (int x : nums) set.add(x);
        System.out.println(set);
    }
}`,
    },
    {
      id: 'java-8-p6',
      title: 'Valid Brackets Using ArrayDeque Stack',
      difficulty: 'Medium',
      statement: 'Check whether "({[]})" is balanced using ArrayDeque<Character>.',
      sampleInput: '',
      sampleOutput: 'Balanced',
      stepsToSolve: [
        'Push opening brackets; pop & compare closing brackets.',
      ],
      hint: 'ArrayDeque.push / pop acts as fast Stack.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "({[]})";
        // Step 1: Validate brackets with ArrayDeque<Character>
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "({[]})";
        ArrayDeque<Character> st = new ArrayDeque<>();
        boolean ok = true;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.isEmpty()) { ok = false; break; }
                char t = st.pop();
                if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) {
                    ok = false; break;
                }
            }
        }
        System.out.println(ok && st.isEmpty() ? "Balanced" : "Not Balanced");
    }
}`,
    },
    {
      id: 'java-8-p7',
      title: 'Anagram Check With Sorting',
      difficulty: 'Easy',
      statement: 'Check if "silent" and "listen" are anagrams via char[] Arrays.sort.',
      sampleInput: '',
      sampleOutput: 'Anagrams!',
      stepsToSolve: [
        'Convert to char[], Arrays.sort both, compare Arrays.equals(a, b).',
      ],
      hint: 'Arrays.equals checks element-by-element equality.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        char[] a = "silent".toCharArray();
        char[] b = "listen".toCharArray();
        // Step 1: Sort both and check Arrays.equals(a, b)
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        char[] a = "silent".toCharArray();
        char[] b = "listen".toCharArray();
        Arrays.sort(a);
        Arrays.sort(b);
        System.out.println(Arrays.equals(a, b) ? "Anagrams!" : "Not Anagrams");
    }
}`,
    },
    {
      id: 'java-8-p8',
      title: 'Bubble Sort Exam Program',
      difficulty: 'Medium',
      statement: 'Sort {64, 34, 25, 12, 22} ascending with Bubble Sort and print.',
      sampleInput: '',
      sampleOutput: '[12, 22, 25, 34, 64]',
      stepsToSolve: [
        'Outer i = 0..n-2; inner j = 0..n-i-2 swapping if arr[j] > arr[j+1].',
      ],
      hint: 'Use Arrays.toString(arr) to print.',
      starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] arr = {64, 34, 25, 12, 22};
        // Step 1: Implement Bubble Sort and print Arrays.toString(arr)
    }
}`,
      solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] arr = {64, 34, 25, 12, 22};
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
                }
            }
        }
        System.out.println(Arrays.toString(arr));
    }
}`,
    },
  ],
};
