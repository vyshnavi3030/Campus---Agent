const SHORTHAND_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bwt\b/gi, 'what'],
  [/\bwht\b/gi, 'what'],
  [/\bwat\b/gi, 'what'],
  [/\bhw\b/gi, 'how'],
  [/\by\b/gi, 'why'],
  [/\bu\b/gi, 'you'],
  [/\br\b/gi, 'are'],
  [/\bdiff\b/gi, 'difference'],
  [/\bdif\b/gi, 'difference'],
  [/\bbtw\b/gi, 'between'],
  [/\bbtwn\b/gi, 'between'],
  [/\bexpln\b/gi, 'explain'],
  [/\bdef\b/gi, 'definition'],
  [/\bex\b/gi, 'example'],
  [/\bdsa\b/gi, 'data structures and algorithms'],
  [/\bds\b/gi, 'data structures'],
  [/\balgo\b/gi, 'algorithm'],
  [/\balgos\b/gi, 'algorithms'],
  [/\bll\b/gi, 'linked list'],
  [/\bbst\b/gi, 'binary search tree'],
  [/\bbfs\b/gi, 'breadth-first search'],
  [/\bdfs\b/gi, 'depth-first search'],
  [/\boops?\b/gi, 'object-oriented programming'],
  [/\bdbms\b/gi, 'database management system'],
  [/\bos\b/gi, 'operating system'],
  [/\bcn\b/gi, 'computer networks'],
  [/\btc\b/gi, 'time complexity'],
  [/\bsc\b/gi, 'space complexity'],
];

export function normalizeStudentQuestion(raw: string): string {
  let normalized = raw.trim();
  for (const [pattern, replacement] of SHORTHAND_REPLACEMENTS) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized.replace(/\s+/g, ' ').trim();
}

interface TopicFallback {
  keywords: string[];
  answer: string;
}

const TOPIC_FALLBACKS: TopicFallback[] = [
  {
    keywords: ['stack', 'lifo', 'push', 'pop'],
    answer: `### What is a Stack?

A **Stack** is a linear data structure that stores items in **LIFO** (**Last In, First Out**) order — the last item you add is the first one you remove, just like a stack of plates.

**Core Operations:**
- **Push:** Add an item to the top of the stack — \`O(1)\`
- **Pop:** Remove the top item from the stack — \`O(1)\`
- **Peek / Top:** View the top item without removing it — \`O(1)\`

**Common Real-World Uses:**
- **Undo / Redo** in text editors
- Browser **Back** button history
- Function call management (the **call stack**)

*Quick check: If you push \`10\`, \`20\`, and \`30\` onto a stack, which number comes off first on \`pop()\`? (Answer: \`30\`.)*`,
  },
  {
    keywords: ['queue', 'fifo', 'enqueue', 'dequeue'],
    answer: `### What is a Queue?

A **Queue** is a linear data structure that follows **FIFO** (**First In, First Out**) order — the first item added is the first one removed, just like people waiting in a line.

**Core Operations:**
- **Enqueue:** Add an item to the back (rear) — \`O(1)\`
- **Dequeue:** Remove an item from the front — \`O(1)\`
- **Front / Peek:** Look at the first item without removing it — \`O(1)\`

**Common Uses:**
- **Breadth-First Search (BFS)** in graphs and trees
- Task scheduling and printer queues
- Handling web server requests in order`,
  },
  {
    keywords: ['linked list'],
    answer: `### What is a Linked List?

A **Linked List** is a sequence of **nodes** where each node stores a **value** and a **pointer (reference)** to the next node in the list.

**Key Properties:**
- Unlike arrays, elements are **not** stored in contiguous memory.
- **Fast insertions and deletions** at the head (or a known node): \`O(1)\`.
- **Searching or accessing by index** takes \`O(n)\` because you walk from the head node.

**Types:** Singly linked list (next pointer), Doubly linked list (prev + next pointers), and Circular linked list.`,
  },
  {
    keywords: ['binary search tree', 'bst', 'binary tree', 'tree'],
    answer: `### What is a Binary Tree / Binary Search Tree (BST)?

A **Tree** is a hierarchical data structure made of nodes connected by edges, starting from a **root** node.

- In a **Binary Tree**, each node has at most **2 children** (left and right).
- In a **Binary Search Tree (BST)**, values follow a strict rule:
  - Every value in the **left** subtree is **smaller** than the node.
  - Every value in the **right** subtree is **larger** than the node.

**Why it matters:** Searching, inserting, and deleting in a balanced BST take \`O(log n)\` time.`,
  },
  {
    keywords: ['binary search'],
    answer: `### How Binary Search Works

**Binary Search** finds a target value inside a **sorted** array by repeatedly cutting the search range in half.

**Steps:**
1. Check the **middle** element.
2. If it matches the target, return its index.
3. If the target is smaller, search the **left half**; if larger, search the **right half**.
4. Repeat until found or the range is empty.

**Time Complexity:** \`O(log n)\` worst case — searching 1,000,000 sorted items takes at most ~20 comparisons!`,
  },
  {
    keywords: ['breadth-first search', 'depth-first search', 'graph'],
    answer: `### Graphs, BFS, and DFS

A **Graph** represents connections using **vertices (nodes)** and **edges (links)**.

- **BFS (Breadth-First Search):** Explores neighbors level by level using a **Queue**. Great for finding the shortest path in unweighted graphs.
- **DFS (Depth-First Search):** Explores as far down one branch as possible before backtracking, using a **Stack** or recursion. Great for cycle detection and topological sorting.`,
  },
  {
    keywords: ['hash table', 'hash map', 'hashmap', 'hashing'],
    answer: `### What is a Hash Table (Hash Map)?

A **Hash Table** stores **key-value pairs** and uses a **hash function** to turn each key into an array index.

- **Average Time Complexity:** \`O(1)\` for insert, lookup, and delete.
- **Collisions** (when two keys map to the same index) are handled via **chaining** (linked lists/buckets) or **open addressing**.`,
  },
  {
    keywords: ['big-o', 'big o', 'time complexity', 'space complexity'],
    answer: `### Understanding Big-O Notation

**Big-O notation** describes how an algorithm's runtime or memory grows as the input size \`n\` gets larger.

**Most Common Complexities (fastest to slowest):**
- \`O(1)\` — **Constant:** Array index lookup, stack push/pop
- \`O(log n)\` — **Logarithmic:** Binary search on a sorted array
- \`O(n)\` — **Linear:** Looping once through a list
- \`O(n log n)\` — **Linearithmic:** Merge sort, quick sort (average)
- \`O(n²)\` — **Quadratic:** Nested loops comparing every pair`,
  },
  {
    keywords: ['array'],
    answer: `### What is an Array?

An **Array** stores elements of the same type in **contiguous (side-by-side) memory locations**, each identified by an index starting at \`0\`.

- **Access by index:** \`O(1)\` (instant lookup)
- **Search (unsorted):** \`O(n)\`
- **Insert/delete in the middle:** \`O(n)\` because elements have to shift`,
  },
  {
    keywords: ['recursion', 'recursive'],
    answer: `### What is Recursion?

**Recursion** is when a function solves a problem by calling **itself** on a smaller version of the same problem.

Every working recursive function needs two parts:
1. **Base case:** A stopping condition so it does not run forever.
2. **Recursive step:** Breaking the problem down toward the base case.

Example: \`factorial(n) = n * factorial(n - 1)\` with base case \`factorial(0) = 1\`.`,
  },
  {
    keywords: ['data structures', 'data structure'],
    answer: `### What is a Data Structure?

A **Data Structure** is an organized way of storing and managing data in a computer so it can be accessed and updated efficiently.

**Common Data Structures at a Glance:**
- **Array:** Fast index lookup (\`O(1)\`), fixed or resizable list
- **Linked List:** Nodes linked by pointers; fast insertions/deletions
- **Stack:** **LIFO** (Last In, First Out) — like a stack of plates
- **Queue:** **FIFO** (First In, First Out) — like waiting in a line
- **Hash Table:** Key-value pairs with \`O(1)\` average lookup
- **Tree & Graph:** Hierarchical and networked relationships

*Tip: Choose the right data structure based on what operation you do most often — searching, inserting, or keeping order.*`,
  },
  {
    keywords: ['object-oriented programming', 'inheritance', 'polymorphism', 'encapsulation'],
    answer: `### What is Object-Oriented Programming (OOP)?

**OOP** organizes code around **objects** that combine **data (attributes)** and **behavior (methods)**.

**The 4 Core Pillars:**
- **Encapsulation:** Bundling data and methods together while hiding internal details.
- **Abstraction:** Exposing only essential features and hiding complexity.
- **Inheritance:** Allowing a child class to reuse properties and methods from a parent class.
- **Polymorphism:** Letting the same method name behave differently depending on the object.`,
  },
  {
    keywords: ['database management system', 'sql', 'normalization'],
    answer: `### Database Management System (DBMS) Basics

A **DBMS** is software for storing, organizing, querying, and protecting structured data (such as PostgreSQL, MySQL, or SQLite).

- **Tables** store records in **rows** and **columns**.
- A **Primary Key** uniquely identifies each row; a **Foreign Key** links rows across tables.
- **Normalization** reduces duplicate data and keeps updates consistent.`,
  },
  {
    keywords: ['operating system', 'deadlock', 'process', 'thread'],
    answer: `### Operating System (OS) Basics

An **Operating System** manages hardware resources (CPU, memory, storage) and provides services for programs to run.

- **Process:** An independent running program with its own memory space.
- **Thread:** A lightweight unit of execution inside a process that shares memory with other threads.
- **Deadlock:** When two or more processes wait forever for resources held by each other.`,
  },
  {
    keywords: ['integration by parts', 'u-substitution', 'calculus', 'derivative', 'integral'],
    answer: `### Calculus Quick Guide: Integration Techniques

- Use **u-substitution** when you see a composite function paired with its derivative (reversing the chain rule), such as \`∫ 2x · cos(x²) dx\`.
- Use **integration by parts** (\`∫ u dv = uv − ∫ v du\`) when multiplying two different function types, such as \`∫ x · e^x dx\` or \`∫ x · sin(x) dx\`.
- A helpful order for choosing \`u\` in integration by parts is **LIATE**: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential.`,
  },
  {
    keywords: ['redox', 'oxidation', 'reduction'],
    answer: `### Balancing a Redox Reaction (Acidic Solution)

Remember **OIL RIG**: **O**xidation **I**s **L**oss (of electrons), **R**eduction **I**s **G**ain.

**Half-Reaction Steps:**
1. Split into oxidation and reduction half-reactions.
2. Balance all atoms **except** O and H.
3. Balance **O** by adding \`H₂O\`, then balance **H** by adding \`H⁺\`.
4. Balance **charge** by adding electrons (\`e⁻\`).
5. Equalize electrons between halves and add them back together.`,
  },
  {
    keywords: ['mitosis', 'meiosis'],
    answer: `### Mitosis vs. Meiosis

- **Mitosis** produces **2 genetically identical** diploid (\`2n\`) daughter cells for growth and tissue repair (1 division).
- **Meiosis** produces **4 genetically unique** haploid (\`n\`) gametes (sperm/egg) for sexual reproduction (2 divisions, with crossing over).`,
  },
];

export function buildFallbackDoubtAnswer(rawQuestion: string, subject = 'General'): string {
  const normalized = normalizeStudentQuestion(rawQuestion);
  const lower = normalized.toLowerCase();

  for (const entry of TOPIC_FALLBACKS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.answer;
    }
  }

  const displayQuestion = normalized.charAt(0).toUpperCase() + normalized.slice(1);
  const subjectLabel = subject && subject !== 'General' ? subject : 'your course';

  return `### Answer Summary (${subjectLabel})

**Interpreted Question:** ${displayQuestion}

Here is a clear way to break this topic down:

1. **Core Definition:** Identify the main concept or term in "${displayQuestion}" and write down what problem it solves in ${subjectLabel}.
2. **How It Works:** Trace the inputs, rules, or steps one piece at a time rather than memorizing everything at once.
3. **Concrete Example:** Test the idea on a small example (like 3 numbers, a tiny diagram, or a 2-line formula) to verify you understand each step.

*Tip: Try phrasing the exact topic name (for example, "What is a stack?", "Explain Big-O", or "Mitosis vs meiosis") or ask a follow-up for a step-by-step example.*`;
}
