export const javaLessons = [
  {
    id: 'java-0-zero-start',
    number: 0,
    title: 'How Java Works & Your Very First Line',
    level: 'Beginner',
    duration: '8 min',
    definition:
      'In Java, ALL code lives inside a Class (like a neat labeled folder), and our coding lab runs the class named "public class Main". Inside Main, Java starts running strictly at main() and prints with System.out.println(...).',
    analogy:
      'Think of "public class Main" like your school notebook cover, and "public static void main" like Page 1 where reading begins! Only change lines INSIDE main — leave the outer 2 wrapper lines just as they are.',
    whyWeNeedIt:
      'Java runs Android apps, banking servers, and enterprise backends reliably everywhere ("Write Once, Run Anywhere"). Understanding its wrapper removes 100% of beginner confusion!',
    keyPoints: [
      'In this Coding Lab, ALWAYS keep "public class Main" with capital M!',
      'System starts with a capital S; String starts with a capital S.',
      'System.out.println(...) prints and adds a new line; System.out.print(...) stays on the same line.',
      'Every instruction line ends with a semicolon ;.',
    ],
    syntaxTitle: 'Minimum Java Wrapper Skeleton',
    syntax: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello Java!");
    }
}`,
    syntaxBreakdown: [
      { token: 'public class Main', desc: 'Outer folder required by our online runner (capital M!).' },
      { token: 'public static void main(String[] args)', desc: 'Exact starting gate where Java begins executing lines.' },
      { token: 'System.out.println("...")', desc: 'Prints words in quotes and jumps to a fresh line.' },
      { token: ';', desc: 'Semicolon finishes each command.' },
    ],
    commonErrors: [
      {
        mistake: 'system.out.println("Hi");   // small s in System',
        why: 'Java is strictly case-sensitive — System MUST begin with capital S.',
        fix: 'Write capital S: System.out.println("Hi");',
      },
      {
        mistake: 'Renaming class Main to class Test',
        why: 'Judge0 saves files as Main.java, so renaming public class Main stops compilation.',
        fix: 'Always keep "public class Main" in SANKALP Coding Lab.',
      },
    ],
    exampleTitle: 'Java Greetings & Plus (+) Joining',
    exampleExplanation:
      'Shows how + adds numbers together, OR joins text smoothly when next to double quotes.',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Welcome to Java!");
        System.out.println("Math 10 + 5 = " + (10 + 5));
        System.out.println("Java is structured & strong!");
    }
}`,
    expectedOutput: `Welcome to Java!
Math 10 + 5 = 15
Java is structured & strong!`,
    lineByLine: [
      { line: 'public class Main {', meaning: 'Declares our Main container matching Main.java.' },
      { line: '    public static void main(String[] args) {', meaning: 'Entry door where Java begins.' },
      { line: '        System.out.println("Welcome to Java!");', meaning: 'Prints Welcome to Java! on line 1.' },
      { line: '        System.out.println("Math 10 + 5 = " + (10 + 5));', meaning: 'Adds 10 + 5 = 15 inside parentheses and joins it onto the text.' },
      { line: '        System.out.println("Java is structured & strong!");', meaning: 'Prints the third sentence.' },
    ],
    dryRunSteps: [
      'JVM enters Main.main().',
      'Line 1 prints: Welcome to Java!',
      'Line 2 evaluates (10 + 5) = 15, prints: Math 10 + 5 = 15.',
      'Line 3 prints final greeting cleanly.',
    ],
    practicePrograms: [
      {
        id: 'java-0-p1',
        title: 'Warm-Up: Print Your Name',
        difficulty: 'Easy',
        statement: 'Replace Friend with your own name inside quotes and run your first Java program.',
        sampleInput: '',
        sampleOutput: 'Hello Rohan! I am coding in Java.',
        stepsToSolve: [
          'Click Solve in Editor.',
          'Edit ONLY Friend inside "..." quotes.',
          'Press Run Code!',
        ],
        hint: 'Do not rename public class Main or delete quotes/semicolon.',
        starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Replace Friend with your name
        System.out.println("Hello Friend! I am coding in Java.");
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello Rohan! I am coding in Java.");
    }
}`,
      },
      {
        id: 'java-0-p2',
        title: 'Two Lines With println',
        difficulty: 'Easy',
        statement: 'Print "Line 1: Java Basics" and "Line 2: Strong OOP" on separate lines.',
        sampleInput: '',
        sampleOutput: 'Line 1: Java Basics\nLine 2: Strong OOP',
        stepsToSolve: [
          'Add one more System.out.println("Line 2: Strong OOP"); right below line 1.',
        ],
        hint: 'Capital S on System, semicolon ; at the end.',
        starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Line 1: Java Basics");
        // Step 2: Add second System.out.println() below
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Line 1: Java Basics");
        System.out.println("Line 2: Strong OOP");
    }
}`,
      },
      {
        id: 'java-0-p3',
        title: 'Calculate Bill Total in Print',
        difficulty: 'Easy',
        statement: 'Print "Total = " followed by 5 * 20 using parentheses (5 * 20).',
        sampleInput: '',
        sampleOutput: 'Total = 100',
        stepsToSolve: [
          'Replace (0) with (5 * 20) inside println.',
        ],
        hint: 'System.out.println("Total = " + (5 * 20));',
        starterCode: `public class Main {
    public static void main(String[] args) {
        // Step 1: Replace (0) with (5 * 20)
        System.out.println("Total = " + (0));
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Total = " + (5 * 20));
    }
}`,
      },
    ],
  },

  {
    id: 'java-1-basics',
    number: 1,
    title: 'Java Structure, System.out & Scanner',
    level: 'Beginner',
    duration: '10 min',
    definition:
      'Scanner reads keyboard input in Java (sc.nextInt() for integers, sc.nextDouble() for decimals, sc.next() for one word). System.out.println prints formatted results.',
    analogy:
      'Scanner is like a friendly reception clerk asking you questions via sc.next() / sc.nextInt() and handing those answers straight into your program boxes.',
    whyWeNeedIt:
      'Once you know Scanner + System.out, you can build interactive Java calculators, forms, and practical exam programs.',
    keyPoints: [
      'Always keep public class Main in Judge0/online compilers.',
      'import java.util.*; at the very top unlocks Scanner, ArrayList, HashMap, and more.',
      'Wrap math inside parentheses when joining strings: "Sum = " + (a + b).',
    ],
    syntaxTitle: 'Java Input & Output Template',
    syntax: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int x = sc.nextInt();
        System.out.println("Value: " + x);
    }
}`,
    syntaxBreakdown: [
      { token: 'import java.util.*;', desc: 'Loads Scanner and Collection utilities.' },
      { token: 'Scanner sc = new Scanner(System.in);', desc: 'Connects keyboard input stream.' },
      { token: 'sc.nextInt() / sc.next()', desc: 'Reads next integer / next single word.' },
    ],
    commonErrors: [
      {
        mistake: '"Sum = " + a + b   // without parentheses',
        why: 'Java joins text left-to-right: "Sum = " + 10 gives "Sum = 10", then + 20 gives "Sum = 1020"!',
        fix: 'Put math in parentheses: "Sum = " + (a + b)',
      },
    ],
    exampleTitle: 'Course Details & Basic Math',
    exampleExplanation:
      'Declares String and int variables and prints formatted calculations.',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        String course = "MCA";
        int a = 12, b = 8;

        System.out.println("Course  : " + course);
        System.out.println("Sum     : " + (a + b));
        System.out.println("Product : " + (a * b));
    }
}`,
    expectedOutput: `Course  : MCA
Sum     : 20
Product : 96`,
    lineByLine: [
      { line: 'String course = "MCA";', meaning: 'Creates text variable course holding "MCA".' },
      { line: 'int a = 12, b = 8;', meaning: 'Creates two integers a=12, b=8.' },
      { line: 'System.out.println("Sum     : " + (a + b));', meaning: 'Adds (12 + 8) = 20 first, then appends to label.' },
      { line: 'System.out.println("Product : " + (a * b));', meaning: 'Computes 12 * 8 = 96 and prints.' },
    ],
    dryRunSteps: [
      'course = "MCA", a = 12, b = 8.',
      'Prints Course  : MCA.',
      'Prints Sum     : 20 and Product : 96.',
    ],
    practicePrograms: [
      {
        id: 'java-1-p1',
        title: 'Read Name & Age with Scanner',
        difficulty: 'Easy',
        statement: 'Read a user’s first name using sc.next() and age using sc.nextInt(), then print a greeting.',
        sampleInput: 'Aarav\n21',
        sampleOutput: 'Hello Aarav, you are 21 years old!',
        stepsToSolve: [
          'name and age are already read from Scanner.',
          'Print "Hello " + name + ", you are " + age + " years old!" using System.out.println().',
        ],
        hint: 'Join strings and variables cleanly with +.',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter name: ");
        String name = sc.next();
        System.out.print("Enter age: ");
        int age = sc.nextInt();
        // Step 1: Print "Hello <name>, you are <age> years old!"
    }
}`,
        solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter name: ");
        String name = sc.next();
        System.out.print("Enter age: ");
        int age = sc.nextInt();
        System.out.println("Hello " + name + ", you are " + age + " years old!");
    }
}`,
      },
      {
        id: 'java-1-p2',
        title: 'Simple Average of 3 Marks',
        difficulty: 'Easy',
        statement: 'Declare three integer marks m1=78, m2=85, m3=91 and print their exact double average.',
        sampleInput: '',
        sampleOutput: 'Average = 84.66666666666667',
        stepsToSolve: [
          'Sum marks (m1 + m2 + m3).',
          'Divide by 3.0 (not 3!) so decimals are preserved into double avg.',
        ],
        hint: 'double avg = (m1 + m2 + m3) / 3.0;',
        starterCode: `public class Main {
    public static void main(String[] args) {
        int m1 = 78, m2 = 85, m3 = 91;
        // Step 1: Compute double avg = (m1 + m2 + m3) / 3.0
        // Step 2: Print Average = avg
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        int m1 = 78, m2 = 85, m3 = 91;
        double avg = (m1 + m2 + m3) / 3.0;
        System.out.println("Average = " + avg);
    }
}`,
      },
    ],
  },

  {
    id: 'java-2-types-strings',
    number: 2,
    title: 'Data Types, String Methods & Type Casting',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Java has strict primitive types (int, double, char, boolean) plus rich String helper methods like .length(), .charAt(i), .toUpperCase(), and .equals().',
    analogy:
      'In Java, never compare two String words with == (that checks whether they sit in the same box in memory!). Use s1.equals(s2) — like checking whether two sealed envelopes contain the exact same text inside!',
    whyWeNeedIt:
      'String traversal and .equals() prevent the most famous Java beginner bug ("why didn\'t s == "yes" work?!").',
    keyPoints: [
      'Always compare Strings with .equals() or .equalsIgnoreCase(), NEVER ==.',
      's.charAt(i) fetches the i-th character (starting at index 0).',
      'String.length() uses parentheses (), unlike array.length without ().',
    ],
    syntaxTitle: 'Java String Methods',
    syntax: `String s = "Sankalp";
int len = s.length();
char first = s.charAt(0);
boolean same = s.equalsIgnoreCase("sankalp");`,
    syntaxBreakdown: [
      { token: '.toUpperCase() / .toLowerCase()', desc: 'Returns copy in all uppercase/lowercase.' },
      { token: '.charAt(i)', desc: 'Reads single char at position i.' },
      { token: '.equalsIgnoreCase(other)', desc: 'Checks equal text ignoring uppercase/lowercase.' },
    ],
    commonErrors: [
      {
        mistake: 'if (word == "yes")',
        why: '== compares object references in Java, not letters!',
        fix: 'Use: if (word.equals("yes"))',
      },
    ],
    exampleTitle: 'String Inspection Tools',
    exampleExplanation:
      'Converts string case, reads length, picks character 0, and compares case-insensitively.',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        String lang = "Java";
        System.out.println("Upper  : " + lang.toUpperCase());
        System.out.println("Length : " + lang.length());
        System.out.println("First  : " + lang.charAt(0));
        System.out.println("Equal? : " + lang.equalsIgnoreCase("java"));
    }
}`,
    expectedOutput: `Upper  : JAVA
Length : 4
First  : J
Equal? : true`,
    lineByLine: [
      { line: 'lang.toUpperCase()', meaning: 'Produces "JAVA".' },
      { line: 'lang.length()', meaning: 'Counts 4 letters.' },
      { line: 'lang.charAt(0)', meaning: 'Reads letter at index 0 (\'J\').' },
      { line: 'lang.equalsIgnoreCase("java")', meaning: 'Compares "Java" vs "java" -> true.' },
    ],
    dryRunSteps: [
      'lang = "Java".',
      'Prints Upper=JAVA, Length=4, First=J, Equal?=true.',
    ],
    practicePrograms: [
      {
        id: 'java-2-p1',
        title: 'Reverse a String Using Loop',
        difficulty: 'Easy',
        statement: 'Reverse the string "SANKALP" using a loop and .charAt() without StringBuilder.reverse().',
        sampleInput: '',
        sampleOutput: 'Reversed: PLAKNAS',
        stepsToSolve: [
          'Loop i backwards from s.length() - 1 down to 0.',
          'Append s.charAt(i) onto rev.',
          'Print Reversed: + rev.',
        ],
        hint: 'for (int i = s.length() - 1; i >= 0; i--) rev += s.charAt(i);',
        starterCode: `public class Main {
    public static void main(String[] args) {
        String s = "SANKALP";
        String rev = "";
        // Step 1: Loop backwards from s.length() - 1 down to 0 adding s.charAt(i)
        // Step 2: Print rev
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        String s = "SANKALP";
        String rev = "";
        for (int i = s.length() - 1; i >= 0; i--) {
            rev += s.charAt(i);
        }
        System.out.println("Reversed: " + rev);
    }
}`,
      },
      {
        id: 'java-2-p2',
        title: 'Count Vowels in String',
        difficulty: 'Easy',
        statement: 'Count total vowels (a, e, i, o, u) inside "University Examination".',
        sampleInput: '',
        sampleOutput: 'Total Vowels = 10',
        stepsToSolve: [
          'Convert text to lowercase first using .toLowerCase().',
          'Loop i = 0 to text.length() - 1, get char c = text.charAt(i).',
          'If c equals a/e/i/o/u, do count++.',
        ],
        hint: 'Lowercase the string first so you only check small a,e,i,o,u.',
        starterCode: `public class Main {
    public static void main(String[] args) {
        String text = "University Examination".toLowerCase();
        int count = 0;
        // Step 1: Loop characters using text.charAt(i) and increment count for vowels
        // Step 2: Print Total Vowels
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        String text = "University Examination".toLowerCase();
        int count = 0;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c=='a' || c=='e' || c=='i' || c=='o' || c=='u') count++;
        }
        System.out.println("Total Vowels = " + count);
    }
}`,
      },
    ],
  },

  {
    id: 'java-3-control-flow',
    number: 3,
    title: 'Conditionals & Loops in Java',
    level: 'Beginner',
    duration: '12 min',
    definition:
      'Java supports classic for/while loops, switch statements, and the cleaner enhanced for-each loop "for (int m : marks)" to walk over arrays effortlessly.',
    analogy:
      'Enhanced for-each is like reading names off an attendance sheet top-to-bottom — zero manual row counter needed.',
    whyWeNeedIt:
      'Powers menus, factorial/prime loops, and clean array summation.',
    keyPoints: [
      'Always add break; inside switch cases.',
      'Java conditionals REQUIRE a true boolean (you CANNOT write if (1) like C!).',
    ],
    syntaxTitle: 'Java Loops & For-Each Syntax',
    syntax: `for (int i = 1; i <= n; i++) { ... }
for (int x : arr) { sum += x; }`,
    syntaxBreakdown: [
      { token: 'for (int m : marks)', desc: 'Reads every mark inside array marks automatically.' },
      { token: 'fact *= i', desc: 'Multiplies running factorial by i.' },
    ],
    commonErrors: [
      {
        mistake: 'if (flag = true)  // assignment when condition is non-boolean',
        why: 'In Java, if(n) fails to compile unless condition evaluates to boolean true/false.',
        fix: 'Write explicit comparison like if (n > 0) or if (x == 1).',
      },
    ],
    exampleTitle: 'Factorial Loop & Array Sum',
    exampleExplanation:
      'Computes 6! with a classic for loop, then sums marks using enhanced for-each.',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        int fact = 1;
        for (int i = 1; i <= 6; i++) fact *= i;
        System.out.println("6! = " + fact);

        int[] marks = {80, 90, 85};
        int sum = 0;
        for (int m : marks) sum += m;
        System.out.println("Total Marks = " + sum);
    }
}`,
    expectedOutput: `6! = 720
Total Marks = 255`,
    lineByLine: [
      { line: 'for (int i = 1; i <= 6; i++) fact *= i;', meaning: 'Multiplies 1 * 2 * 3 * 4 * 5 * 6 = 720.' },
      { line: 'for (int m : marks) sum += m;', meaning: 'Adds 80 + 90 + 85 = 255.' },
    ],
    dryRunSteps: [
      'Loop 1 produces fact = 720.',
      'Loop 2 accumulates sum = 80 -> 170 -> 255.',
    ],
    practicePrograms: [
      {
        id: 'java-3-p1',
        title: 'Day Name Using Switch',
        difficulty: 'Easy',
        statement: 'Read integer day (1 to 7) using Scanner and print weekday name using switch.',
        sampleInput: '3',
        sampleOutput: 'Wednesday',
        stepsToSolve: [
          'Write switch (day) { case 1: ... break; ... default: ... }.',
        ],
        hint: 'Remember break; after each case!',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter day (1-7): ");
        int day = sc.nextInt();
        // Step 1: Write switch (day) for cases 1..7 + default
    }
}`,
        solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter day (1-7): ");
        int day = sc.nextInt();
        switch (day) {
            case 1: System.out.println("Monday"); break;
            case 2: System.out.println("Tuesday"); break;
            case 3: System.out.println("Wednesday"); break;
            case 4: System.out.println("Thursday"); break;
            case 5: System.out.println("Friday"); break;
            case 6: System.out.println("Saturday"); break;
            case 7: System.out.println("Sunday"); break;
            default: System.out.println("Invalid day");
        }
    }
}`,
      },
      {
        id: 'java-3-p2',
        title: 'Check Prime Number',
        difficulty: 'Medium',
        statement: 'Read n using Scanner and print whether it is Prime or Not Prime.',
        sampleInput: '17',
        sampleOutput: '17 is Prime',
        stepsToSolve: [
          'boolean isPrime = n > 1;',
          'Loop i = 2 while i * i <= n: if n % i == 0 -> isPrime = false and break.',
        ],
        hint: 'Check i * i <= n inside loop.',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter n: ");
        int n = sc.nextInt();
        // Step 1: Test divisors from 2 to sqrt(n) and print Prime / Not Prime
    }
}`,
        solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter n: ");
        int n = sc.nextInt();
        boolean isPrime = n > 1;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) { isPrime = false; break; }
        }
        System.out.println(n + (isPrime ? " is Prime" : " is Not Prime"));
    }
}`,
      },
    ],
  },

  {
    id: 'java-4-arrays-arraylist',
    number: 4,
    title: 'Arrays, Methods & ArrayList',
    level: 'Intermediate',
    duration: '14 min',
    definition:
      'Fixed arrays int[] have unchanging size (arr.length), while ArrayList<Integer> grows dynamically using .add(), reads via .get(i), and sorts with Collections.sort(list).',
    analogy:
      'int[] is a fixed egg carton holding 6 eggs; ArrayList is an expandable basket where you keep dropping items anytime with .add().',
    whyWeNeedIt:
      'When filtering scores or collecting unknown counts of results, ArrayList handles growth cleanly.',
    keyPoints: [
      'ArrayList uses wrapper class <Integer> (not <int>).',
      'Use static methods inside Main so main() can call them directly without creating an object.',
    ],
    syntaxTitle: 'Arrays & ArrayList Essentials',
    syntax: `ArrayList<Integer> list = new ArrayList<>();
list.add(25);
Collections.sort(list);`,
    syntaxBreakdown: [
      { token: 'ArrayList<Integer>', desc: 'Resizable list storing Integer objects.' },
      { token: 'passed.add(score)', desc: 'Appends passing score into dynamic list.' },
      { token: 'Collections.sort(passed)', desc: 'Sorts list ascending cleanly.' },
    ],
    commonErrors: [
      {
        mistake: 'ArrayList<int> list = ...',
        why: 'Java Generics cannot hold primitives (int); use Integer wrapper.',
        fix: 'Write ArrayList<Integer>.',
      },
    ],
    exampleTitle: 'Filter Passing Marks & Sort',
    exampleExplanation:
      'Keeps marks >= 40 from a fixed array inside an ArrayList and sorts them.',
    exampleCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] raw = {78, 35, 92, 61, 29, 84};
        ArrayList<Integer> passed = new ArrayList<>();

        for (int score : raw) {
            if (score >= 40) passed.add(score);
        }
        Collections.sort(passed);
        System.out.println("Sorted Passing Scores: " + passed);
    }
}`,
    expectedOutput: 'Sorted Passing Scores: [61, 78, 84, 92]',
    lineByLine: [
      { line: 'ArrayList<Integer> passed = new ArrayList<>();', meaning: 'Creates empty dynamic list.' },
      { line: 'if (score >= 40) passed.add(score);', meaning: 'Keeps only scores >= 40.' },
      { line: 'Collections.sort(passed);', meaning: 'Sorts [78, 92, 61, 84] into [61, 78, 84, 92].' },
    ],
    dryRunSteps: [
      'Checks 78(ok), 35(skip), 92(ok), 61(ok), 29(skip), 84(ok).',
      'Sorts into [61, 78, 84, 92] and prints list cleanly.',
    ],
    practicePrograms: [
      {
        id: 'java-4-p1',
        title: 'Find Min & Max in Array Using Method',
        difficulty: 'Easy',
        statement: 'Write static void printMinMax(int[] arr) and test on {22, 7, 94, 15, 48}.',
        sampleInput: '',
        sampleOutput: 'Min: 7, Max: 94',
        stepsToSolve: [
          'Set int min = arr[0], max = arr[0];.',
          'Loop x : arr updating min if x < min and max if x > max.',
          'Print Min and Max, and call printMinMax(data) inside main().',
        ],
        hint: 'Notice "static" lets main() call printMinMax directly!',
        starterCode: `public class Main {
    // Step 1: Write static void printMinMax(int[] arr)

    public static void main(String[] args) {
        int[] data = {22, 7, 94, 15, 48};
        // Step 2: Call printMinMax(data);
    }
}`,
        solutionCode: `public class Main {
    static void printMinMax(int[] arr) {
        int min = arr[0], max = arr[0];
        for (int x : arr) {
            if (x < min) min = x;
            if (x > max) max = x;
        }
        System.out.println("Min: " + min + ", Max: " + max);
    }

    public static void main(String[] args) {
        int[] data = {22, 7, 94, 15, 48};
        printMinMax(data);
    }
}`,
      },
      {
        id: 'java-4-p2',
        title: 'Merge & Sort Two ArrayLists',
        difficulty: 'Medium',
        statement: 'Combine list a = [5, 1, 9] and b = [2, 8] using addAll(), sort them, and print.',
        sampleInput: '',
        sampleOutput: '[1, 2, 5, 8, 9]',
        stepsToSolve: [
          'Call a.addAll(b);',
          'Call Collections.sort(a); and print a.',
        ],
        hint: 'a.addAll(b); Collections.sort(a);',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>(Arrays.asList(5, 1, 9));
        ArrayList<Integer> b = new ArrayList<>(Arrays.asList(2, 8));
        // Step 1: Call a.addAll(b); and Collections.sort(a);
        // Step 2: Print a
    }
}`,
        solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        ArrayList<Integer> a = new ArrayList<>(Arrays.asList(5, 1, 9));
        ArrayList<Integer> b = new ArrayList<>(Arrays.asList(2, 8));
        a.addAll(b);
        Collections.sort(a);
        System.out.println(a);
    }
}`,
      },
    ],
  },

  {
    id: 'java-5-oop-classes',
    number: 5,
    title: 'Classes, Objects & Constructors',
    level: 'Intermediate',
    duration: '15 min',
    definition:
      'In Java, custom helper classes (without the "public" keyword) sit neatly right above public class Main. Constructors set initial state using this.field = param.',
    analogy:
      '"this.name = name" simply clarifies: "save the incoming parameter \'name\' inside THIS student object\'s permanent \'name\' field!"',
    whyWeNeedIt:
      'Everything in Java is modeled with Classes and Objects — Products, Students, Circles, Orders.',
    keyPoints: [
      'Helper classes in the same file MUST NOT have "public" before "class Student" — only "public class Main" is public!',
      'Constructor name MUST match the exact class name and has NO return type.',
    ],
    syntaxTitle: 'Java Helper Class + Main Runner',
    syntax: `class Student {
    String name;
    Student(String name) { this.name = name; }
}
public class Main { ... }`,
    syntaxBreakdown: [
      { token: 'this.name = name;', desc: 'Distinguishes object attribute from constructor input.' },
      { token: 'new Student("Aarav", 88)', desc: 'Creates real Student instance in memory.' },
    ],
    commonErrors: [
      {
        mistake: 'Putting "public" on two classes in Main.java',
        why: 'Java allows only ONE public class matching filename Main.java!',
        fix: 'Write "class Circle {" without public; keep "public class Main".',
      },
    ],
    exampleTitle: 'Student Grade Class',
    exampleExplanation:
      'Creates a Student object with private fields, constructor, grade logic, and display method.',
    exampleCode: `class Student {
    private String name;
    private int marks;

    Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }

    String getGrade() {
        return marks >= 75 ? "A (Distinction)" : marks >= 40 ? "B (Pass)" : "Fail";
    }

    void display() {
        System.out.println(name + " -> " + marks + " | " + getGrade());
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student("Aarav", 88);
        s1.display();
    }
}`,
    expectedOutput: 'Aarav -> 88 | A (Distinction)',
    lineByLine: [
      { line: 'Student(String name, int marks)', meaning: 'Constructor sets initial values.' },
      { line: 'getGrade()', meaning: 'Ternary checks >= 75 -> A (Distinction).' },
      { line: 'Student s1 = new Student("Aarav", 88);', meaning: 'Instantiates object s1 and prints via s1.display().' },
    ],
    dryRunSteps: [
      's1 created with Aarav, 88.',
      's1.display() calls getGrade() -> "A (Distinction)".',
      'Prints: Aarav -> 88 | A (Distinction).',
    ],
    practicePrograms: [
      {
        id: 'java-5-p1',
        title: 'Circle Class with Area & Circumference',
        difficulty: 'Easy',
        statement: 'Define a Circle class with radius, constructor, area(), and circumference() methods.',
        sampleInput: '',
        sampleOutput: 'Area = 153.94',
        stepsToSolve: [
          'Add double radius; constructor Circle(double radius) { this.radius = radius; }.',
          'Add double area() { return Math.PI * radius * radius; }.',
          'Uncomment lines inside main() to test.',
        ],
        hint: 'Do NOT write public before class Circle.',
        starterCode: `class Circle {
    // Step 1: Add radius, constructor, area(), circumference()
}

public class Main {
    public static void main(String[] args) {
        // Circle c = new Circle(7);
        // System.out.printf("Area = %.2f%n", c.area());
    }
}`,
        solutionCode: `class Circle {
    double radius;
    Circle(double radius) { this.radius = radius; }
    double area() { return Math.PI * radius * radius; }
    double circumference() { return 2 * Math.PI * radius; }
}

public class Main {
    public static void main(String[] args) {
        Circle c = new Circle(7);
        System.out.printf("Area = %.2f%n", c.area());
    }
}`,
      },
      {
        id: 'java-5-p2',
        title: 'Product Billing Class',
        difficulty: 'Easy',
        statement: 'Create Product (name, price, qty) with totalCost() and print grand total for 2 products.',
        sampleInput: '',
        sampleOutput: 'Grand Total: 350.0',
        stepsToSolve: [
          'Add constructor setting name, price, qty.',
          'Add double totalCost() { return price * qty; }.',
          'Create two products in main() and sum their totalCost().',
        ],
        hint: 'Product p1 = new Product("Notebook", 50, 3);',
        starterCode: `class Product {
    String name;
    double price;
    int qty;
    // Step 1: Add constructor and double totalCost()
}

public class Main {
    public static void main(String[] args) {
        // Step 2: Create 2 products and print Grand Total
    }
}`,
        solutionCode: `class Product {
    String name;
    double price;
    int qty;
    Product(String n, double p, int q) { name = n; price = p; qty = q; }
    double totalCost() { return price * qty; }
}

public class Main {
    public static void main(String[] args) {
        Product p1 = new Product("Notebook", 50, 3);
        Product p2 = new Product("Pen Pack", 100, 2);
        System.out.println("Grand Total: " + (p1.totalCost() + p2.totalCost()));
    }
}`,
      },
    ],
  },

  {
    id: 'java-6-inheritance-interfaces',
    number: 6,
    title: 'Inheritance, Abstract Classes & Interfaces',
    level: 'Exam Prep',
    duration: '15 min',
    definition:
      'Classes inherit from a parent class via "extends" (one parent only) and sign skill contracts via "implements Interface" (multiple interfaces allowed!).',
    analogy:
      'Think of an interface Payment like a wall plug specification: whether UpiPayment or CardPayment plugs in, BOTH guarantee a pay(amount) method exists!',
    whyWeNeedIt:
      'Solves Java\'s lack of multiple class inheritance cleanly while decoupling systems.',
    keyPoints: [
      'A class "extends" another class, and "implements" an interface.',
      'All methods inside an interface are automatically public — so implementing classes MUST write "public void ...".',
    ],
    syntaxTitle: 'Interface & Extends Syntax',
    syntax: `interface Payment { void pay(double amt); }
class Upi implements Payment {
    public void pay(double amt) { ... }
}`,
    syntaxBreakdown: [
      { token: 'interface Payment', desc: 'Defines contract method pay().' },
      { token: 'implements Payment', desc: 'UpiPayment provides real code for pay().' },
    ],
    commonErrors: [
      {
        mistake: 'Forgetting "public" on interface method inside implementing class',
        why: 'Interface methods are always public; omitting public weakens visibility and won\'t compile!',
        fix: 'Write public void pay(...) inside implementing class.',
      },
    ],
    exampleTitle: 'UPI Payment Interface Demo',
    exampleExplanation:
      'Declares Payment interface and runs it through concrete UpiPayment class.',
    exampleCode: `interface Payment {
    void pay(double amount);
}

class UpiPayment implements Payment {
    public void pay(double amount) {
        System.out.println("Paid Rs." + amount + " via UPI");
    }
}

public class Main {
    public static void main(String[] args) {
        Payment p = new UpiPayment();
        p.pay(999.0);
    }
}`,
    expectedOutput: 'Paid Rs.999.0 via UPI',
    lineByLine: [
      { line: 'interface Payment { void pay(double amount); }', meaning: 'Contract promising pay(amount).' },
      { line: 'class UpiPayment implements Payment', meaning: 'Implements exact logic for pay(amount).' },
      { line: 'Payment p = new UpiPayment(); p.pay(999.0);', meaning: 'Runs UpiPayment implementation.' },
    ],
    dryRunSteps: [
      'Creates UpiPayment object referenced as Payment p.',
      'p.pay(999.0) prints Paid Rs.999.0 via UPI.',
    ],
    practicePrograms: [
      {
        id: 'java-6-p1',
        title: 'Animal -> Dog Method Overriding',
        difficulty: 'Easy',
        statement: 'Create Animal class with sound() method and override it in Dog class.',
        sampleInput: '',
        sampleOutput: 'Dog barks: Woof!',
        stepsToSolve: [
          'Create class Dog extends Animal.',
          'Add @Override void sound() printing Dog barks: Woof!.',
        ],
        hint: 'Use extends Animal and @Override.',
        starterCode: `class Animal {
    void sound() { System.out.println("Animal sound"); }
}
// Step 1: class Dog extends Animal overriding sound()

public class Main {
    public static void main(String[] args) {
        // Animal a = new Dog();
        // a.sound();
    }
}`,
        solutionCode: `class Animal {
    void sound() { System.out.println("Animal sound"); }
}
class Dog extends Animal {
    @Override
    void sound() { System.out.println("Dog barks: Woof!"); }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        a.sound();
    }
}`,
      },
      {
        id: 'java-6-p2',
        title: 'Vehicle Super Keyword Practice',
        difficulty: 'Medium',
        statement: 'Vehicle sets brand; Car extends Vehicle, adds speed, and calls super(brand).',
        sampleInput: '',
        sampleOutput: 'Brand: Tata | Top Speed: 160 km/h',
        stepsToSolve: [
          'Vehicle constructor saves this.brand = brand.',
          'Car constructor runs super(brand); FIRST line, then this.speed = speed.',
        ],
        hint: 'super(brand); MUST be the very first statement inside Car constructor.',
        starterCode: `// Step 1: Vehicle and Car classes using super(brand)

public class Main {
    public static void main(String[] args) {
        // Car c = new Car("Tata", 160);
        // c.info();
    }
}`,
        solutionCode: `class Vehicle {
    String brand;
    Vehicle(String brand) { this.brand = brand; }
}
class Car extends Vehicle {
    int speed;
    Car(String brand, int speed) {
        super(brand);
        this.speed = speed;
    }
    void info() {
        System.out.println("Brand: " + brand + " | Top Speed: " + speed + " km/h");
    }
}

public class Main {
    public static void main(String[] args) {
        Car c = new Car("Tata", 160);
        c.info();
    }
}`,
      },
    ],
  },

  {
    id: 'java-7-exceptions',
    number: 7,
    title: 'Exception Handling: try, catch & throw',
    level: 'Intermediate',
    duration: '13 min',
    definition:
      'try { ... } wraps code that might fail at runtime (bad array index, bad number input), catch (Exception e) handles that crash politely, and finally ALWAYS runs cleanup.',
    analogy:
      'try-catch is a trapeze safety net — if code slips inside try, it lands softly in catch instead of crashing the whole program.',
    whyWeNeedIt:
      'Bad user input or missing files happen constantly in real apps — Exception Handling keeps servers alive.',
    keyPoints: [
      'finally runs EVEN if no error happened — ideal for closing resources.',
      'Use throw new IllegalArgumentException("msg") to manually enforce rules like age >= 18.',
    ],
    syntaxTitle: 'Try-Catch-Finally Block',
    syntax: `try {
    // risky operation
} catch (Exception e) {
    System.out.println(e.getMessage());
} finally {
    // always runs
}`,
    syntaxBreakdown: [
      { token: 'try { ... }', desc: 'Monitors risky statements.' },
      { token: 'catch (... e)', desc: 'Runs when matching exception happens.' },
      { token: 'finally { ... }', desc: 'Guaranteed cleanup block.' },
    ],
    commonErrors: [
      {
        mistake: 'Swallowing exceptions in an empty catch { } block',
        why: 'You won\'t know WHY something silently failed!',
        fix: 'At minimum log e.getMessage() inside catch.',
      },
    ],
    exampleTitle: 'Safely Catch Invalid Array Index',
    exampleExplanation:
      'Attempts arr[5] on a size-3 array, catches the error smoothly, and prints finally block.',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        int[] arr = {10, 20, 30};
        try {
            System.out.println(arr[5]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught Exception: Invalid index accessed!");
        } finally {
            System.out.println("Program finished cleanly.");
        }
    }
}`,
    expectedOutput: `Caught Exception: Invalid index accessed!
Program finished cleanly.`,
    lineByLine: [
      { line: 'System.out.println(arr[5]);', meaning: 'Slot 5 doesn\'t exist -> throws exception immediately.' },
      { line: 'catch (ArrayIndexOutOfBoundsException e)', meaning: 'Catches out-of-bounds crash smoothly.' },
      { line: 'finally { ... }', meaning: 'Runs afterwards no matter what.' },
    ],
    dryRunSteps: [
      'arr[5] fails -> jumps straight to catch block.',
      'Prints Caught Exception message.',
      'finally block prints Program finished cleanly.',
    ],
    practicePrograms: [
      {
        id: 'java-7-p1',
        title: 'Custom Age Validation with throw',
        difficulty: 'Medium',
        statement: 'Write static void checkAge(int age) throwing IllegalArgumentException if age < 18, and catch in main.',
        sampleInput: '',
        sampleOutput: 'Access Denied: Must be 18+',
        stepsToSolve: [
          'Inside checkAge: if (age < 18) throw new IllegalArgumentException("Must be 18+");',
          'Inside main: call checkAge(15) inside try/catch (IllegalArgumentException e).',
        ],
        hint: 'e.getMessage() returns "Must be 18+".',
        starterCode: `public class Main {
    // Step 1: Write static void checkAge(int age)

    public static void main(String[] args) {
        // Step 2: Call checkAge(15) inside try-catch
    }
}`,
        solutionCode: `public class Main {
    static void checkAge(int age) {
        if (age < 18) throw new IllegalArgumentException("Must be 18+");
        System.out.println("Access Granted");
    }

    public static void main(String[] args) {
        try {
            checkAge(15);
        } catch (IllegalArgumentException e) {
            System.out.println("Access Denied: " + e.getMessage());
        }
    }
}`,
      },
      {
        id: 'java-7-p2',
        title: 'Safe String-to-Int Parser',
        difficulty: 'Easy',
        statement: 'Try parsing "123a" with Integer.parseInt() and catch NumberFormatException.',
        sampleInput: '',
        sampleOutput: 'Invalid integer format!',
        stepsToSolve: [
          'Wrap int num = Integer.parseInt(raw); inside try { ... }.',
          'Catch NumberFormatException and print Invalid integer format!.',
        ],
        hint: 'Integer.parseInt("123a") throws NumberFormatException.',
        starterCode: `public class Main {
    public static void main(String[] args) {
        String raw = "123a";
        // Step 1: Try Integer.parseInt(raw) inside try-catch NumberFormatException
    }
}`,
        solutionCode: `public class Main {
    public static void main(String[] args) {
        String raw = "123a";
        try {
            int num = Integer.parseInt(raw);
            System.out.println(num);
        } catch (NumberFormatException e) {
            System.out.println("Invalid integer format!");
        }
    }
}`,
      },
    ],
  },

  {
    id: 'java-8-hashmap-exam',
    number: 8,
    title: 'HashMap, HashSet & Exam Programs',
    level: 'Exam Prep',
    duration: '16 min',
    definition:
      'HashSet stores unique values automatically (its .add(x) returns false if x was already present!), while HashMap maps Key -> Value with getOrDefault() for fast frequency counting.',
    analogy:
      'HashSet is a VIP bouncer with a guest list: seen.add(x) says "Welcome!" (true) the first time, and "Already inside!" (false) for any duplicate.',
    whyWeNeedIt:
      'Duplicate detection, first unique character, and Binary Search are among the top asked placement + exam questions.',
    keyPoints: [
      '!seen.add(x) instantly flags duplicate items in O(1)!',
      'map.getOrDefault(c, 0) safely avoids null when incrementing counts.',
    ],
    syntaxTitle: 'HashSet & HashMap Helpers',
    syntax: `HashSet<Integer> seen = new HashSet<>();
if (!seen.add(x)) { /* duplicate! */ }
map.put(c, map.getOrDefault(c, 0) + 1);`,
    syntaxBreakdown: [
      { token: 'seen.add(x)', desc: 'Returns false if x was already in set.' },
      { token: 'getOrDefault(c, 0)', desc: 'Returns count or 0 if unseen.' },
    ],
    commonErrors: [
      {
        mistake: 'Doing map.get(c) + 1 without getOrDefault',
        why: 'Returns null on unseen keys -> NullPointerException crash!',
        fix: 'Use map.getOrDefault(c, 0) + 1.',
      },
    ],
    exampleTitle: 'Find All Duplicates with HashSet',
    exampleExplanation:
      'Collects numbers seen more than once in {3, 1, 4, 2, 3, 5, 1}.',
    exampleCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {3, 1, 4, 2, 3, 5, 1};
        HashSet<Integer> seen = new HashSet<>();
        ArrayList<Integer> dups = new ArrayList<>();

        for (int x : nums) {
            if (!seen.add(x)) dups.add(x);
        }
        System.out.println("Duplicates Found: " + dups);
    }
}`,
    expectedOutput: 'Duplicates Found: [3, 1]',
    lineByLine: [
      { line: 'for (int x : nums)', meaning: 'Scans array once.' },
      { line: 'if (!seen.add(x)) dups.add(x);', meaning: 'Adds x to dups whenever seen.add(x) returns false.' },
    ],
    dryRunSteps: [
      '3, 1, 4, 2 added cleanly.',
      'Second 3 returns false -> dups=[3].',
      '5 added; second 1 returns false -> dups=[3, 1].',
    ],
    practicePrograms: [
      {
        id: 'java-8-p1',
        title: 'First Non-Repeating Character',
        difficulty: 'Medium',
        statement: 'Using HashMap, find the first non-repeating character in "swiss".',
        sampleInput: '',
        sampleOutput: 'First Unique: w',
        stepsToSolve: [
          'First pass over s.toCharArray(): fill map.put(c, map.getOrDefault(c, 0) + 1).',
          'Second pass over s.toCharArray(): first char with map.get(c) == 1 is the answer!',
        ],
        hint: 'Pass 1 counts letters; Pass 2 finds first letter with count == 1.',
        starterCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "swiss";
        // Step 1: Count char frequencies in HashMap<Character, Integer>
        // Step 2: Print first char where count == 1
    }
}`,
        solutionCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String s = "swiss";
        HashMap<Character, Integer> map = new HashMap<>();
        for (char c : s.toCharArray()) map.put(c, map.getOrDefault(c, 0) + 1);
        for (char c : s.toCharArray()) {
            if (map.get(c) == 1) {
                System.out.println("First Unique: " + c);
                return;
            }
        }
    }
}`,
      },
      {
        id: 'java-8-p2',
        title: 'Binary Search in Sorted Array',
        difficulty: 'Medium',
        statement: 'Implement binarySearch(int[] arr, int target) for {2, 5, 8, 12, 16, 23, 38} searching 23.',
        sampleInput: '',
        sampleOutput: 'Found at index 5',
        stepsToSolve: [
          'Set lo = 0, hi = arr.length - 1.',
          'While lo <= hi: compute mid = lo + (hi - lo) / 2.',
          'If arr[mid] == target return mid; else if arr[mid] < target lo = mid + 1; else hi = mid - 1.',
        ],
        hint: 'Return -1 outside the loop if target isn\'t found.',
        starterCode: `public class Main {
    // Step 1: static int binarySearch(int[] arr, int target)

    public static void main(String[] args) {
        int[] arr = {2, 5, 8, 12, 16, 23, 38};
        // Step 2: Search 23 and print index
    }
}`,
        solutionCode: `public class Main {
    static int binarySearch(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] arr = {2, 5, 8, 12, 16, 23, 38};
        System.out.println("Found at index " + binarySearch(arr, 23));
    }
}`,
      },
    ],
  },
];
