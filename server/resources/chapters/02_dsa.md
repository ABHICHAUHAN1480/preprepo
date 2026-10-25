# CHAPTER 2 — DATA STRUCTURES & ALGORITHMS

Data Structures & Algorithms (DSA) is the single highest-yield subject for the ISRO Scientist/Engineer 'SC' Computer Science paper. A large fraction of Part A questions test either a **complexity** ("what is the worst-case running time of…"), a **trace** ("what is printed / what is the tree after these operations"), or a **property** ("which of the following is stable / which traversal gives…"). This chapter teaches every DSA topic on the ISRO syllabus from first principles: what each structure is, why it exists, how each operation works step by step, the exact time/space complexity you must memorise, the traps that make wrong options look right, and a large bank of fully-solved MCQs graded from basic to challenge. Work through the traces with pen and paper the first time — DSA is learned by simulating, not by reading.

---

## 2.1 How to Read Complexity (Asymptotic Analysis)

### What is it?

Complexity analysis measures how the running time (or memory) of an algorithm **grows as the input size `n` grows**, ignoring machine speed and constant factors. Instead of saying "this took 3 milliseconds," we say "this does about `n²` operations," because that prediction holds on any machine.

### Why do we need it?

Two algorithms that both "work" can differ enormously at scale. Linear search on a million items does a million comparisons; binary search does about twenty. We need a machine-independent language to compare them **before** we run them. That language is asymptotic notation.

### Intuition / analogy

Think of it like this: you are choosing a route across a city. You don't care that one traffic light is red for 40 seconds versus 45 seconds (constants) — you care whether the route's length grows *linearly* with the number of blocks or *quadratically* because you zig-zag. Big-O captures the shape of that growth, not the seconds.

### Core concepts — the three notations

| Notation | Name | Bound | Plain meaning |
|---|---|---|---|
| `O(f(n))` | Big-O | Upper | Grows **no faster than** `f(n)` (worst case ceiling) |
| `Ω(f(n))` | Big-Omega | Lower | Grows **at least as fast as** `f(n)` (floor) |
| `Θ(f(n))` | Big-Theta | Tight | Grows **exactly like** `f(n)` (both `O` and `Ω`) |
| `o(f(n))` | little-o | Strict upper | Grows **strictly slower** than `f(n)` |
| `ω(f(n))` | little-omega | Strict lower | Grows **strictly faster** than `f(n)` |

**Formal definitions** (memorise the Big-O one):

- `f(n) = O(g(n))` if there exist constants `c > 0` and `n₀ > 0` such that `0 ≤ f(n) ≤ c·g(n)` for all `n ≥ n₀`.
- `f(n) = Ω(g(n))` if there exist `c > 0`, `n₀ > 0` with `0 ≤ c·g(n) ≤ f(n)` for all `n ≥ n₀`.
- `f(n) = Θ(g(n))` if `f(n) = O(g(n))` **and** `f(n) = Ω(g(n))`.

### Important terminology

- **Best / Average / Worst case**: the running time on the *most favourable*, *typical (expected)*, and *most hostile* input of size `n`. These are **not** the same as `Ω`/`Θ`/`O`. Best/average/worst describe *which input*; `Ω`/`O`/`Θ` describe *which bound*. You can put any bound on any case (e.g., "the worst case of quicksort is `Θ(n²)`").
- **Amortised time**: the average cost per operation over a worst-case sequence of operations (e.g., dynamic-array append is `O(1)` amortised even though a single resize is `O(n)`).
- **Asymptotically tight**: when the upper and lower bounds match.

### The growth-rate ordering (must memorise)

```text
1  <  log log n  <  log n  <  √n  <  n  <  n log n  <  n²  <  n³  <  2ⁿ  <  n!  <  nⁿ
```

Rules of thumb: drop lower-order terms and constants. `3n² + 100n + 7 = Θ(n²)`. `log(n!) = Θ(n log n)` (Stirling). Any base of log is the same class: `log₂ n = Θ(log₁₀ n)` because logs differ only by a constant factor.

### Worked example — analysing nested loops

```c
int count = 0;
for (int i = 1; i <= n; i = i * 2)      // runs log2(n) times
    for (int j = 0; j < n; j++)          // runs n times
        count++;
```

Outer loop multiplies `i` by 2 each time → it runs `⌊log₂ n⌋ + 1 ≈ log₂ n` times. Inner loop runs `n` times each pass. Total = `n · log₂ n` → **`Θ(n log n)`**.

Now change the inner loop bound to `j < i`:

```c
for (int i = 1; i <= n; i = i * 2)      // i = 1,2,4,...,n
    for (int j = 0; j < i; j++)          // runs i times
        count++;
```

Total work = `1 + 2 + 4 + … + n` = geometric series = `2n − 1` → **`Θ(n)`**. This is a classic trap: `log` iterations do **not** always give a `log` factor; you must sum the inner work.

!!! trap "COMMON EXAM TRAP"
    "Worst case = Big-O" and "best case = Omega" is **wrong**. Best/average/worst pick the *input*; O/Ω/Θ pick the *bound direction*. Insertion sort's **best** case is `Θ(n)` (already sorted) — that `Θ` is a tight bound on the best case, not an `Ω` on everything. You can validly say the worst case is `O(n²)` and also `Ω(n²)`, hence `Θ(n²)`.

!!! important "IMPORTANT TO REMEMBER"
    - `O` = ceiling, `Ω` = floor, `Θ` = both match (tight).
    - Drop constants and lower-order terms.
    - `log(n!) = Θ(n log n)`; `log_a n = Θ(log_b n)` for any bases.
    - Loop count ≠ total work — always sum the inner iterations.

---

## 2.2 Recurrence Relations & the Master Theorem

### What is it?

A recurrence expresses the running time of a recursive algorithm in terms of itself on smaller inputs, e.g. `T(n) = 2T(n/2) + n`. Solving it gives a closed-form `Θ`.

### Why do we need it?

Divide-and-conquer algorithms (merge sort, binary search, Strassen) are naturally recursive. We can't just count loops; we must solve the recurrence to get the complexity.

### Three methods

1. **Substitution / recursion tree** — expand the recurrence and sum the work per level.
2. **Master theorem** — a plug-in formula for the common shape `T(n) = a·T(n/b) + f(n)`.
3. **Characteristic equation** — for linear recurrences like Fibonacci.

### The Master Theorem (for `T(n) = a·T(n/b) + f(n)`, `a ≥ 1`, `b > 1`)

Let the *watershed* function be `n^(log_b a)`. Compare `f(n)` against it:

| Case | Condition | Result |
|---|---|---|
| 1 | `f(n) = O(n^(log_b a − ε))` for some `ε>0` (leaves dominate) | `T(n) = Θ(n^(log_b a))` |
| 2 | `f(n) = Θ(n^(log_b a))` (balanced) | `T(n) = Θ(n^(log_b a) · log n)` |
| 3 | `f(n) = Ω(n^(log_b a + ε))` **and** regularity `a·f(n/b) ≤ c·f(n)`, `c<1` (root dominates) | `T(n) = Θ(f(n))` |

Here `a` = number of subproblems, `n/b` = subproblem size, `f(n)` = cost to divide + combine.

### Worked examples

**(a) Merge sort:** `T(n) = 2T(n/2) + Θ(n)`. `a=2, b=2` → `n^(log₂2) = n¹ = n`. `f(n)=Θ(n)` matches → **Case 2** → `Θ(n log n)`.

**(b) Binary search:** `T(n) = T(n/2) + Θ(1)`. `a=1, b=2` → `n^(log₂1) = n⁰ = 1`. `f(n)=Θ(1)` matches → **Case 2** → `Θ(log n)`.

**(c) `T(n) = 4T(n/2) + n`:** `n^(log₂4)=n²`. `f(n)=n = O(n^(2−ε))` → **Case 1** → `Θ(n²)`.

**(d) `T(n) = T(n/2) + n`:** `n^(log₂1)=1`. `f(n)=n = Ω(n^(0+ε))`, regularity holds → **Case 3** → `Θ(n)`.

**(e) Strassen:** `T(n)=7T(n/2)+Θ(n²)`. `n^(log₂7)=n^2.807…`. `f=n²=O(n^(2.807−ε))` → **Case 1** → `Θ(n^log₂7) ≈ Θ(n^2.81)`.

### The gap case (Master theorem does NOT apply)

`T(n) = 2T(n/2) + n log n`. Here `n^(log_b a)=n`, and `f(n)=n log n`. It is **larger** than `n` but **not** polynomially larger (`log n` is smaller than `n^ε` for every `ε>0`), so it falls in the gap between Case 2 and 3. Master theorem fails; the answer (by recursion tree) is `Θ(n log² n)`.

### Recursion-tree solution of `T(n)=2T(n/2)+n`

```text
Level 0:               n                      -> n work
Level 1:        n/2         n/2               -> n work
Level 2:     n/4  n/4    n/4  n/4             -> n work
...
Level log n:  1 1 1 1 ... (n leaves)          -> n work
Number of levels = log2 n + 1, each level does n work.
Total = n * (log2 n + 1) = Theta(n log n)
```

### Linear recurrences (characteristic equation)

For `T(n) = T(n−1) + T(n−2)` (Fibonacci), the characteristic equation `x² = x + 1` gives `x = (1±√5)/2`. The growth is `Θ(φⁿ)` where `φ ≈ 1.618`. So naive recursive Fibonacci is **exponential**, `Θ(1.618ⁿ)`.

For `T(n) = T(n−1) + c` → `Θ(n)`. For `T(n) = T(n−1) + n` → `Θ(n²)`. For `T(n)=2T(n−1)+1` → `Θ(2ⁿ)`.

!!! important "IMPORTANT TO REMEMBER"
    - Master compares `f(n)` with `n^(log_b a)`.
    - `2T(n/2)+n` → `Θ(n log n)`; `T(n/2)+1` → `Θ(log n)`; `2T(n−1)+1` → `Θ(2ⁿ)`.
    - Master theorem needs `f(n)` **polynomially** smaller/larger — a bare `log` factor is in the gap.

!!! trap "COMMON EXAM TRAP"
    `T(n) = 2T(n/2) + n log n` is NOT `Θ(n log n)`. The extra `log` puts it in the Master gap; the true answer is `Θ(n log² n)`. Don't reflexively pattern-match to merge sort.

---

## 2.3 Arrays

### What is it?

An array is a contiguous block of memory holding `n` elements of the same type, indexed `0…n−1`. Address of element `i` = `base + i × size`.

### Why / core properties

- **Random access in `O(1)`**: because addresses are computed arithmetically.
- **Insert/delete in the middle is `O(n)`**: elements must shift.
- Fixed size (static array); a **dynamic array** (like C++ `vector`) doubles capacity on overflow → append is `O(1)` **amortised**.

### Row-major vs column-major addressing (very common numerical)

For a 2-D array `A[r][c]` with `m` columns, base `B`, element size `w`:

- **Row-major** (C, C++, Python): `Address(A[i][j]) = B + (i × C + j) × w` where `C` = number of columns.
- **Column-major** (Fortran, MATLAB): `Address(A[i][j]) = B + (j × R + i) × w` where `R` = number of rows.

If indices start at `L1` (rows) and `L2` (cols): replace `i` by `(i−L1)` and `j` by `(j−L2)`.

**Worked example:** `A[10][20]`, base = 1000, `w`=4 bytes, row-major, 0-indexed. Address of `A[3][5]`?
`= 1000 + (3×20 + 5)×4 = 1000 + 65×4 = 1000 + 260 = 1260`.

### Amortised analysis of dynamic array append

Doubling capacity: to insert `n` elements, resizes happen at sizes `1,2,4,…,n`, copying `1+2+4+…+n = 2n−1` elements total. Over `n` appends that's `< 2` copies each → **`O(1)` amortised**.

!!! trap "COMMON EXAM TRAP"
    Row-major uses **number of columns** in the multiplier; column-major uses **number of rows**. Mixing them up is the #1 addressing mistake. Also watch the starting index (0 vs 1) and whether they ask element size in bytes or words.

---

## 2.4 Strings

A string is an array of characters. In C it is null-terminated (`'\0'`), so a string of length `n` occupies `n+1` bytes. Key operations and complexities:

| Operation | Complexity | Note |
|---|---|---|
| Length (`strlen`) | `O(n)` | Scans to `'\0'` |
| Concatenate | `O(n+m)` | |
| Compare (`strcmp`) | `O(min(n,m))` | Lexicographic |
| Naive substring search | `O(n·m)` | text `n`, pattern `m` |
| KMP substring search | `O(n+m)` | Uses prefix (failure) function |
| Rabin–Karp | `O(n+m)` avg, `O(nm)` worst | Rolling hash |

**KMP idea:** precompute the *longest proper prefix which is also suffix* (LPS/failure array) of the pattern so that on a mismatch you never re-examine text characters. Building LPS is `O(m)`; scanning text is `O(n)`.

!!! important "IMPORTANT TO REMEMBER"
    - A C string of visible length `n` needs `n+1` bytes for `'\0'`.
    - Naive matching is `O(nm)`; KMP is `O(n+m)`.

---

## 2.5 Linked Lists

### What is it?

A linked list stores elements in **nodes** scattered in memory; each node holds data plus a pointer to the next node. The list is reached through a `head` pointer.

### Why do we need it?

Arrays need contiguous memory and `O(n)` shifting to insert/delete in the middle. Linked lists give `O(1)` insert/delete **once you have the pointer to the spot**, and grow without pre-allocated size. The price: **no random access** (reaching index `i` is `O(n)`), and extra memory per node for pointers.

### Types

| Type | Structure | Notes |
|---|---|---|
| Singly linked | `data | next` | One-way traversal only |
| Doubly linked | `prev | data | next` | Two-way; delete a known node in `O(1)` |
| Circular singly | last `next` → head | No NULL end; good for round-robin |
| Circular doubly | both ends wrap | Deque-like |

### Operation complexities

| Operation | Singly | Doubly | Array |
|---|---|---|---|
| Access `i`-th | `O(n)` | `O(n)` | `O(1)` |
| Insert at head | `O(1)` | `O(1)` | `O(n)` |
| Insert at tail (with tail ptr) | `O(1)` | `O(1)` | `O(1)` amort |
| Delete head | `O(1)` | `O(1)` | `O(n)` |
| Delete given node (pointer known) | `O(n)`* | `O(1)` | — |

*In a singly list you need the *previous* node to delete, hence `O(n)` unless you trick-copy the next node's data.

### Worked example — insert node with value `X` after node `p` (singly)

```c
struct Node { int data; struct Node *next; };
void insertAfter(struct Node *p, int X) {
    struct Node *q = malloc(sizeof(struct Node));
    q->data = X;
    q->next = p->next;   // 1: new node points where p pointed
    p->next = q;         // 2: p now points to new node
}
```
Order matters: if you do step 2 before step 1 you lose the rest of the list.

### Reversing a singly linked list (must know)

```c
struct Node* reverse(struct Node* head) {
    struct Node *prev = NULL, *cur = head, *next = NULL;
    while (cur != NULL) {
        next = cur->next;   // save
        cur->next = prev;   // reverse pointer
        prev = cur;         // advance prev
        cur = next;         // advance cur
    }
    return prev;            // new head
}
```
Time `O(n)`, space `O(1)`.

### Detecting a loop — Floyd's cycle detection (tortoise & hare)

Move `slow` by 1 and `fast` by 2. If they ever meet, there is a cycle; if `fast` hits NULL, there is none. `O(n)` time, `O(1)` space.

```text
Memory picture of a singly linked list:
head -> [10|*] -> [20|*] -> [30|*] -> [40|NULL]
```

!!! trap "COMMON EXAM TRAP"
    To delete a node in a **singly** list you need a pointer to its **predecessor**, so deletion of an arbitrary node is `O(n)`, not `O(1)`. In a **doubly** linked list it's `O(1)` because each node knows its `prev`. Also, inserting/deleting at the **tail** of a singly list is `O(n)` unless you maintain a tail pointer.

---

## 2.6 Stacks & Queues

### Stack — LIFO

A stack allows insert (`push`) and remove (`pop`) only at one end (the **top**). Last In, First Out. Think of a stack of plates. All operations `O(1)`.

Uses: function call/recursion management, expression evaluation, undo, DFS, balanced-parentheses checking, infix→postfix conversion.

### Queue — FIFO

A queue inserts at the **rear** (enqueue) and removes from the **front** (dequeue). First In, First Out. Think of a ticket line. All `O(1)`.

### Circular queue (ring buffer)

A linear array queue "leaks" space: after several dequeues the front index moves forward and the freed cells at the start can't be reused. A **circular queue** wraps indices with modulo so freed front cells are reused.

```text
Array size 5, front=2, rear=4 after some ops:
 index:  0    1    2    3    4
       [ _ ][ _ ][ A ][ B ][ C ]
                  ^front      ^rear
enqueue D -> rear = (4+1)%5 = 0
       [ D ][ _ ][ A ][ B ][ C ]
```

- Enqueue: `rear = (rear + 1) % size`.
- Dequeue: `front = (front + 1) % size`.
- **Full** (common convention, one slot left empty): `(rear + 1) % size == front`.
- **Empty**: `front == rear` (with that convention). Then a size-`N` array holds at most `N−1` elements.

!!! trap "COMMON EXAM TRAP"
    In the "sacrifice one slot" circular-queue convention, an array of size `N` stores only `N−1` elements, because full and empty must be distinguishable. If a question says a circular queue of size 10 is "full," it may hold **9** elements. (Alternative implementations keep a `count` variable and use all `N`.)

### Deque (double-ended queue)

Insertion and deletion allowed at **both** ends. Can behave as stack or queue. Variants: input-restricted (insert one end, delete both) and output-restricted (insert both, delete one end).

### Applications summary

| Structure | Classic uses |
|---|---|
| Stack | Recursion, expression eval, DFS, backtracking, parentheses matching |
| Queue | BFS, scheduling (round-robin), buffering, level-order traversal |
| Priority queue | Dijkstra, Prim, Huffman, event simulation |
| Deque | Sliding-window maximum, palindrome check |

### Expression evaluation

- **Infix**: `A + B` (operators between operands; humans read this).
- **Postfix (RPN)**: `A B +` (operator after operands; no parentheses needed).
- **Prefix (Polish)**: `+ A B`.

**Evaluate postfix** using a stack: push operands; on an operator, pop two, apply, push result.

**Worked example — evaluate `5 3 + 8 2 - *` (postfix):**
```text
Token 5 -> push        stack: 5
Token 3 -> push        stack: 5 3
Token + -> pop 3,5 -> 8 push   stack: 8
Token 8 -> push        stack: 8 8
Token 2 -> push        stack: 8 8 2
Token - -> pop 2,8 -> 6 push   stack: 8 6
Token * -> pop 6,8 -> 48 push  stack: 48
Answer = 48
```

**Convert infix `A + B * C` to postfix:** precedence of `*` > `+`, so `A B C * +`.

!!! important "IMPORTANT TO REMEMBER"
    - Stack = LIFO, Queue = FIFO, all core ops `O(1)`.
    - Circular queue reuses space via `% size`; the one-empty-slot convention holds `N−1` items.
    - Postfix evaluation and infix→postfix conversion both use a stack.

---

## 2.7 Recursion

### What is it?

A function that calls itself on a smaller input until a **base case** stops it. The system stores each pending call on the **call stack**.

### Anatomy

```c
int fact(int n) {
    if (n == 0) return 1;      // base case
    return n * fact(n - 1);    // recursive case (smaller n)
}
```

Every recursive function needs (1) a base case, and (2) progress toward it, or it recurses forever (stack overflow).

### Time & space

- **Time**: solve the recurrence for the call count.
- **Space**: proportional to the **maximum recursion depth** (stack frames alive at once), *not* the total number of calls.

**Naive Fibonacci** `fib(n) = fib(n−1)+fib(n−2)`: time `Θ(φⁿ)` (exponential), but space only `Θ(n)` (depth of deepest path). Number of calls to compute `fib(n)` = `2·fib(n+1) − 1`.

### Tail recursion

A recursive call is **tail-recursive** if it is the last action (nothing done after it returns). Compilers can convert tail recursion to a loop, using `O(1)` stack. `fact` above is *not* tail-recursive (multiplication happens after the call) unless rewritten with an accumulator.

### Worked trace — `mystery(3)`

```c
void mystery(int n) {
    if (n == 0) return;
    printf("%d ", n);
    mystery(n - 1);
    printf("%d ", n);
}
```
Trace for `mystery(3)`:
```text
enter 3 -> print 3 -> call 2
  enter 2 -> print 2 -> call 1
    enter 1 -> print 1 -> call 0
      enter 0 -> return
    print 1
  print 2
print 3
Output: 3 2 1 1 2 3
```
The pre-call prints go 3 2 1 (descending) and the post-call prints unwind 1 2 3 (ascending) — a palindrome. This "print before and after the call" pattern is a favourite trace question.

!!! trap "COMMON EXAM TRAP"
    Recursion **depth** governs stack space, not the total call count. Naive Fibonacci makes exponentially many calls but uses only `O(n)` stack space, because at any instant only one root-to-leaf path is on the stack.

---

## 2.8 Trees & Binary Search Trees

### What is it?

A tree is a connected acyclic graph with a distinguished **root**; every node except the root has exactly one **parent**. A **binary tree** limits each node to at most two children (left, right).

### Terminology

- **Height of a node**: edges on the longest downward path to a leaf. Height of the tree = height of root. (A single node has height 0; some texts use node-count and get height 1 — watch the convention.)
- **Depth/level**: edges from root to the node (root at depth 0).
- **Leaf**: node with no children. **Internal**: has ≥1 child.
- **Full (proper) binary tree**: every node has 0 or 2 children.
- **Complete binary tree**: all levels full except possibly the last, which is filled left-to-right (this is the heap shape).
- **Perfect binary tree**: all internal nodes have 2 children and all leaves at the same level.
- **Skewed tree**: every node has one child (degenerates to a linked list, height `n−1`).

### Key counting facts (memorise)

| Fact | Formula |
|---|---|
| Max nodes at level `l` (root level 0) | `2^l` |
| Max nodes in tree of height `h` | `2^(h+1) − 1` |
| Min height of tree with `n` nodes | `⌊log₂ n⌋` |
| In a full binary tree with `L` leaves | `L − 1` internal nodes; total `2L − 1` |
| Nodes with 2 children = `n₂`, leaves = `n₀` | `n₀ = n₂ + 1` |
| A binary tree of `n` nodes | has `n − 1` edges |

### Traversals

**Depth-first:**
- **Inorder (LNR)**: left, node, right. On a BST this prints keys in **sorted order**.
- **Preorder (NLR)**: node, left, right. First element is the root; used to *copy/serialize* a tree.
- **Postorder (LRN)**: left, right, node. Used to *delete/free* a tree and evaluate expression trees.

**Breadth-first:**
- **Level-order**: level by level, left to right; implemented with a **queue**.

### Worked traversal example

```text
          1
        /   \
       2     3
      / \     \
     4   5     6
```
- Preorder (NLR): `1 2 4 5 3 6`
- Inorder (LNR): `4 2 5 1 3 6`
- Postorder (LRN): `4 5 2 6 3 1`
- Level-order: `1 2 3 4 5 6`

### Binary Search Tree (BST)

**Property:** for every node, all keys in its **left** subtree are `<` the node's key, and all keys in its **right** subtree are `>`. Consequence: inorder traversal is sorted.

**Search / Insert / Delete complexity:** `O(h)` where `h` is height. Balanced → `O(log n)`; skewed (sorted insertion) → `O(n)`.

### BST insertion (worked)

Insert `50, 30, 70, 20, 40, 60, 80` into an empty BST:
```text
          50
        /    \
      30      70
     /  \    /  \
   20   40  60   80
```
Each key walks down comparing and lands as a new leaf.

### BST deletion — three cases

1. **Leaf node**: just remove it.
2. **One child**: replace the node with its single child.
3. **Two children**: replace the node's key with its **inorder successor** (smallest key in the right subtree) *or* inorder predecessor (largest in left subtree), then delete that successor (which has at most one child).

**Worked deletion:** delete `50` (the root above). Inorder successor = smallest in right subtree = `60`. Copy `60` into the root, delete the old `60`:
```text
          60
        /    \
      30      70
     /  \       \
   20   40       80
```

!!! trap "COMMON EXAM TRAP"
    Inserting keys in **sorted order** into a plain BST produces a **skewed** tree with height `n−1`, so search degrades to `O(n)` — it behaves like a linked list, not `O(log n)`. This is exactly why balanced trees (AVL, Red-Black) exist. Don't answer "`O(log n)` search" for an *unbalanced* BST.

!!! important "IMPORTANT TO REMEMBER"
    - Inorder of a BST = sorted keys. Preorder starts with the root.
    - Given inorder + (preorder or postorder), a binary tree is **uniquely** reconstructable. Preorder + postorder alone is **not** enough (ambiguous for general binary trees).
    - `n₀ = n₂ + 1` (leaves = degree-2 nodes + 1).
    - BST op cost = `O(h)`: `O(log n)` balanced, `O(n)` skewed.

---

## 2.9 Heaps & Priority Queues

### What is it?

A **binary heap** is a *complete* binary tree stored in an array, satisfying the **heap property**:
- **Max-heap**: every parent ≥ its children (root is the maximum).
- **Min-heap**: every parent ≤ its children (root is the minimum).

### Why do we need it?

A **priority queue** must return the highest- (or lowest-) priority element fast. A heap gives `O(1)` peek at the extreme and `O(log n)` insert/extract — far better than a sorted array (`O(n)` insert) or unsorted array (`O(n)` extract).

### Array representation (0-indexed)

For node at index `i`:
- Parent = `⌊(i−1)/2⌋`
- Left child = `2i + 1`
- Right child = `2i + 2`

(1-indexed: parent `⌊i/2⌋`, children `2i`, `2i+1`.)

### Operations

| Operation | Method | Complexity |
|---|---|---|
| Peek max/min | root = `A[0]` | `O(1)` |
| Insert | append at end, **sift-up** | `O(log n)` |
| Extract max/min | swap root with last, remove, **sift-down** | `O(log n)` |
| Build-heap from array | heapify from last internal node up | **`O(n)`** |
| Heapsort | build-heap + `n` extracts | `O(n log n)` |

### Build-heap is O(n) (not O(n log n)) — the classic result

Sift-down from the last internal node (`⌊n/2⌋−1`) down to the root. Nodes near the bottom (the majority) sift down few levels. The total work sums to `Σ (nodes at height h) × h ≤ n·Σ h/2^h = O(n)`. **Inserting `n` elements one by one** is `O(n log n)`, but bottom-up build-heap is `O(n)`.

### Worked example — build a max-heap from `[3, 9, 2, 1, 4, 5]`

Array (0-indexed), `n=6`, last internal node = `⌊6/2⌋−1 = 2`.
```text
Start:        3
            /   \
           9     2
          / \   /
         1   4 5

heapify index 2 (val 2): child 5 > 2 -> swap
              3
            /   \
           9     5
          / \   /
         1   4 2

heapify index 1 (val 9): children 1,4 both < 9 -> ok

heapify index 0 (val 3): larger child 9 -> swap
              9
            /   \
           3     5      then 3 vs children 1,4 -> swap with 4
          / \   /
         1   4 2
Final:        9
            /   \
           4     5
          / \   /
         1   3 2
Array: [9, 4, 5, 1, 3, 2]
```

### Heapsort

Build a max-heap, then repeatedly swap the root (max) with the last element, shrink the heap by one, and sift down. Result sorted ascending. **In-place**, `O(n log n)` worst/avg/best, **not stable**.

!!! trap "COMMON EXAM TRAP"
    Building a heap by **bottom-up heapify is `O(n)`**, but building it by **`n` successive inserts is `O(n log n)`**. Questions exploit this difference. Also: a heap is only *partially* ordered — you cannot read a sorted list off it in `O(n)`; the `k`-th largest is not simply at index `k`.

!!! important "IMPORTANT TO REMEMBER"
    - Heap = complete tree in an array; parent `⌊(i−1)/2⌋`, children `2i+1`, `2i+2` (0-indexed).
    - Insert/extract `O(log n)`, peek `O(1)`, build-heap `O(n)`, heapsort `O(n log n)` in-place, not stable.
    - Max-heap root = max, but heap is NOT fully sorted.

---

## 2.10 Balanced Trees (AVL, Red-Black, B/B+)

### Why balance?

A plain BST can degenerate to height `n−1` (skewed), making operations `O(n)`. **Self-balancing** trees guarantee height `O(log n)`, so search/insert/delete stay `O(log n)`.

### AVL Tree

**Definition:** a BST where, for **every** node, the **balance factor** `BF = height(left) − height(right) ∈ {−1, 0, +1}`. If an insertion/deletion breaks this, a **rotation** restores it.

**Height bound:** an AVL tree of `n` nodes has height `≤ 1.44 log₂(n+2)`, i.e. `Θ(log n)`.

**Four rotation cases** (imbalance at node `Z`, first unbalanced ancestor going up from the insertion):

| Case | Shape (where new node landed) | Fix |
|---|---|---|
| **LL** | Left child's **left** subtree | Single **right** rotation |
| **RR** | Right child's **right** subtree | Single **left** rotation |
| **LR** | Left child's **right** subtree | **Left** on child, then **right** on Z |
| **RL** | Right child's **left** subtree | **Right** on child, then **left** on Z |

**LL rotation diagram** (insert into left-left):
```text
      Z                 Y
     / \              /   \
    Y   T4   ==>     X     Z
   / \              / \   / \
  X   T3          T1  T2 T3  T4
 / \
T1  T2      (single right rotation about Z)
```

**LR rotation diagram**:
```text
    Z              Z                X
   / \            / \             /   \
  Y   T4  ==>    X   T4  ==>     Y     Z
 / \            / \             / \   / \
T1  X          Y  T3          T1 T2 T3  T4
   / \        / \
  T2  T3    T1  T2
(step 1: left-rotate Y; step 2: right-rotate Z)
```

**Worked AVL insertion:** insert `10, 20, 30`.
- Insert 10, 20 → fine.
- Insert 30 → node 10 has BF `−2`, imbalance is **RR** → left-rotate about 10:
```text
   10                    20
     \        ==>       /  \
      20              10    30
        \
         30
```

### Red-Black Tree (properties only — often asked)

A BST where each node is **red** or **black**, satisfying:
1. Every node is red or black.
2. The **root** is black.
3. Every leaf (NIL) is black.
4. A **red** node's children are both **black** (no two reds in a row).
5. Every root-to-NIL path has the **same number of black nodes** (black-height).

**Consequence:** the longest path is at most **twice** the shortest, so height ≤ `2 log₂(n+1)` → `O(log n)`. RB trees do fewer rotations than AVL on insert/delete (used in C++ `map`/`set`, Linux kernel).

### AVL vs Red-Black

| Aspect | AVL | Red-Black |
|---|---|---|
| Balance strictness | Strict (`BF ∈ {−1,0,1}`) | Looser (path ratio ≤ 2) |
| Height | ≤ 1.44 log n | ≤ 2 log n |
| Search | Faster (shorter) | Slightly slower |
| Insert/Delete | More rotations | Fewer rotations |
| Best for | Lookup-heavy | Insert/delete-heavy |

### B-Tree and B+-Tree (for disk / databases)

A **B-tree of order `m`** is a balanced multiway search tree:
- Every node has at most `m` children and at most `m−1` keys.
- Every non-root internal node has at least `⌈m/2⌉` children (i.e. `⌈m/2⌉−1` keys).
- The root has ≥1 key (≥2 children unless it's a leaf).
- **All leaves are at the same level** (perfectly height-balanced).
- Keys within a node are sorted; height is `O(log_m n)` → very shallow, minimising disk reads.

**B+-tree** differences (the DBMS index of choice):
- **All actual data/records live only in leaves**; internal nodes hold only keys as a routing "index."
- **Leaves are linked** in a sorted list → efficient range queries and sequential scans.
- Internal nodes can pack more keys (no data), so the tree is shorter.

| Feature | B-tree | B+-tree |
|---|---|---|
| Data stored | In all nodes | Only in leaves |
| Leaf links | No | Yes (linked list) |
| Range query | Harder | Easy (walk leaves) |
| Same key in multiple nodes | No | Key may appear in internal + leaf |

!!! trap "COMMON EXAM TRAP"
    AVL balance factor must be in `{−1, 0, +1}` for **every** node; `+2`/`−2` means rotate. Also, **LR and RL need TWO rotations** (they are "double rotations"), while LL and RR need one. Students often try a single rotation for LR and get a still-unbalanced tree.

!!! important "IMPORTANT TO REMEMBER"
    - AVL: `BF = h(left) − h(right)`; LL→right, RR→left, LR→left-then-right, RL→right-then-left.
    - Red-Black: root black, no two consecutive reds, equal black-height; height ≤ 2 log n.
    - B/B+ trees keep **all leaves at the same level**; B+ stores data only in linked leaves (ideal for DB indexes and range scans).

---

## 2.11 Hashing

### What is it?

Hashing maps a key to an array index via a **hash function** `h(key)`, giving *expected* `O(1)` insert/search/delete — no comparisons, direct computation of where the item lives.

### Why do we need it?

BSTs and balanced trees give `O(log n)`. When we don't need ordering, hashing gives **average `O(1)`**, ideal for dictionaries, symbol tables, caches, sets.

### Hash functions

- **Division method**: `h(k) = k mod m`. Choose `m` **prime**, not a power of 2 (powers of 2 use only low bits).
- **Multiplication method**: `h(k) = ⌊m · (k·A mod 1)⌋`, `A ≈ 0.6180339887` (golden ratio) works well.
- **Mid-square, folding**: other classic schemes.

A good hash function is fast, deterministic, and spreads keys **uniformly**.

### Collisions

A **collision** is when two distinct keys hash to the same index. Because keys (huge universe) outnumber slots (`m`), collisions are inevitable (pigeonhole). Two families of resolution:

#### 1. Separate chaining

Each slot holds a **linked list** (or tree) of all keys hashing there.
- Insert `O(1)`; search/delete `O(1 + α)` on average where `α = n/m` is the **load factor**.
- `α` may exceed 1 (more keys than slots) — the table never "fills up."

```text
h(k)=k mod 7
Insert 10,17,24 -> all hash to 3
 slot 3: -> 10 -> 17 -> 24
```

#### 2. Open addressing (all keys stored **in** the table)

On collision, **probe** a sequence of slots until an empty one is found. Requires `α < 1` (can't store more than `m` keys). Probe sequences:

| Method | Probe formula for `i`-th probe | Problem it has |
|---|---|---|
| **Linear probing** | `h(k, i) = (h(k) + i) mod m` | **Primary clustering** (long runs) |
| **Quadratic probing** | `h(k, i) = (h(k) + c₁i + c₂i²) mod m` | **Secondary clustering**; may not probe all slots |
| **Double hashing** | `h(k, i) = (h₁(k) + i·h₂(k)) mod m` | Best spread; `h₂` must be nonzero & coprime to `m` |

### Load factor and performance

`α = n / m`. Expected probes for a successful/unsuccessful search in open addressing rise sharply as `α → 1`:
- Unsuccessful search ≈ `1/(1−α)` probes (uniform hashing).
- So at `α = 0.9`, ~10 probes; at `α = 0.5`, ~2 probes. Tables typically **rehash** (double `m`) when `α` exceeds ~0.7.

### Worked example — linear probing

`m = 10`, `h(k) = k mod 10`. Insert `23, 13, 33, 43` in order:
```text
23 -> slot 3 (empty)          -> place at 3
13 -> slot 3 taken -> 4       -> place at 4
33 -> slot 3,4 taken -> 5     -> place at 5
43 -> slot 3,4,5 taken -> 6   -> place at 6
Table: [_ _ _ 23 13 33 43 _ _ _]
```
Notice the cluster 3–6: this **primary clustering** is why linear probing degrades.

### Chaining vs Open addressing

| Aspect | Chaining | Open addressing |
|---|---|---|
| Storage | Table + linked lists (extra pointers) | Single array, cache-friendly |
| Load factor `α` | Can exceed 1 | Must stay `< 1` |
| Deletion | Easy (unlink node) | Tricky (need "deleted" tombstone marker) |
| Clustering | None | Linear/quadratic clustering |
| Worst-case search | `O(n)` (all in one chain) | `O(n)` |

!!! trap "COMMON EXAM TRAP"
    In **open addressing** you cannot simply blank out a deleted slot — that would break probe chains passing through it and make later keys unfindable. You must use a special **"deleted" tombstone** marker (found-during-search, empty-during-insert). Also: **quadratic probing may fail to find an empty slot** even when the table isn't full, unless `m` is prime and `α < 0.5` (then it's guaranteed).

!!! important "IMPORTANT TO REMEMBER"
    - Load factor `α = n/m`. Average op = `O(1 + α)` chaining; `~1/(1−α)` probes open addressing.
    - Division method: pick `m` prime.
    - Double hashing: `h₂(k)` must be nonzero and coprime with `m`, else it can't reach all slots.
    - Worst case of any hashing scheme is `O(n)` (adversarial keys), average is `O(1)`.

---

## 2.12 Graphs

### What is it?

A graph `G = (V, E)` is a set of **vertices** `V` connected by **edges** `E`. Edges may be **directed** (arcs) or **undirected**, and **weighted** or unweighted.

### Terminology

- **Degree** (undirected): number of incident edges. Sum of degrees = `2|E|` (handshaking lemma).
- **In-degree / out-degree** (directed).
- **Path, cycle, connected, strongly connected** (directed: path both ways).
- **DAG**: directed acyclic graph.
- **Dense** (`|E| ≈ |V|²`) vs **sparse** (`|E| ≈ |V|`).

### Representations

| Representation | Space | Edge lookup `(u,v)` | Iterate neighbours of `u` | Best for |
|---|---|---|---|---|
| **Adjacency matrix** | `O(V²)` | `O(1)` | `O(V)` | Dense graphs |
| **Adjacency list** | `O(V+E)` | `O(deg u)` | `O(deg u)` | Sparse graphs |

### BFS — Breadth-First Search

Explore level by level from a source using a **queue**. Finds **shortest path in edges** (unweighted graphs). `O(V + E)` with adjacency list.

```text
Graph (undirected):  1—2, 1—3, 2—4, 3—4, 4—5
BFS from 1:
 visit 1 -> queue[2,3]
 visit 2 -> queue[3,4]
 visit 3 -> queue[4]      (4 already queued? add once)
 visit 4 -> queue[5]
 visit 5
 BFS order: 1 2 3 4 5
```

### DFS — Depth-First Search

Go as deep as possible, then backtrack; uses a **stack** (or recursion). `O(V + E)`. Produces a DFS tree with **tree / back / forward / cross** edges. A **back edge** in DFS ⇒ the graph has a **cycle**.

```text
Same graph, DFS from 1 (choose smallest unvisited):
 1 -> 2 -> 4 -> 3 (backtrack from 3) -> ... -> 5
 DFS order: 1 2 4 3 5   (order depends on adjacency ordering)
```

### Cycle detection

- **Undirected**: a cross/back edge to a visited non-parent ⇒ cycle. (Union-Find also works.)
- **Directed**: DFS finds a **back edge** to a node currently on the recursion stack ("gray" node) ⇒ cycle.

### Topological sort (DAG only)

A linear ordering of vertices such that for every directed edge `u→v`, `u` comes before `v`. Exists **iff** the graph is a DAG.

**Kahn's algorithm (BFS-based):** repeatedly output a vertex with in-degree 0, remove it, decrement neighbours' in-degrees. `O(V+E)`.

**DFS-based:** do DFS; push each vertex on a stack **after** finishing it; the reversed finish order is a topological order.

**Worked topological sort:** edges `5→2, 5→0, 4→0, 4→1, 2→3, 3→1`.
```text
In-degrees: 0:2  1:2  2:1  3:1  4:0  5:0
Queue zero-indegree: [4,5]
 pop 4 -> reduce 0->1, 1->1 ; output: 4
 pop 5 -> reduce 2->0, 0->0 ; queue [0,2]; output: 4 5
 pop 0 ; output: 4 5 0
 pop 2 -> reduce 3->0 ; queue[3]; output: 4 5 0 2
 pop 3 -> reduce 1->0 ; queue[1]; output: 4 5 0 2 3
 pop 1 ; output: 4 5 0 2 3 1
One valid topological order: 4 5 0 2 3 1
```
(Topological order is generally **not unique**.)

!!! trap "COMMON EXAM TRAP"
    Topological sort requires a **DAG**; a graph with a cycle has **no** topological order. Also, BFS gives shortest paths only on **unweighted** graphs — on weighted graphs you need Dijkstra. And DFS/BFS orders depend on the **adjacency-list ordering**, so more than one answer can be "valid" unless the ordering is fixed.

!!! important "IMPORTANT TO REMEMBER"
    - Adjacency matrix `O(V²)`, list `O(V+E)`. BFS/DFS both `O(V+E)` with lists.
    - BFS uses a queue → shortest edge-count path (unweighted). DFS uses a stack/recursion → cycle detection via back edges.
    - Topological sort: DAG only; Kahn's (in-degree) or DFS-finish-reversed; not unique.

---

## 2.13 Shortest Paths

Three algorithms; know exactly when each applies.

| Algorithm | Solves | Handles neg. edges? | Detects neg. cycle? | Complexity |
|---|---|---|---|---|
| **Dijkstra** | Single-source | **No** (needs non-negative) | No | `O((V+E) log V)` with binary heap; `O(V²)` with array |
| **Bellman-Ford** | Single-source | **Yes** | **Yes** | `O(V·E)` |
| **Floyd-Warshall** | All-pairs | Yes (no neg cycle) | Yes (neg diagonal) | `O(V³)` |

### Dijkstra's algorithm (greedy)

Maintain tentative distances; repeatedly pick the **unvisited vertex with smallest distance**, finalise it, and **relax** its edges (`if dist[u]+w < dist[v] then dist[v]=dist[u]+w`). Once finalised, never revisited.

**Why non-negative only:** Dijkstra assumes that once a vertex is finalised, no later path can improve it. A negative edge could later reduce a "finalised" distance, breaking correctness.

**Worked Dijkstra** — source `A`:
```text
Edges: A-B 4, A-C 1, C-B 2, B-D 1, C-D 5
Init: A=0, B=∞, C=∞, D=∞
Pick A(0): relax -> B=4, C=1
Pick C(1): relax -> B=min(4,1+2)=3, D=min(∞,1+5)=6
Pick B(3): relax -> D=min(6,3+1)=4
Pick D(4): done
Final: A=0, B=3, C=1, D=4
```

### Bellman-Ford

**Relax all `E` edges, `V−1` times.** After `V−1` passes, distances are final (a shortest simple path has ≤ `V−1` edges). A **`V`-th** pass that still relaxes an edge ⇒ **negative-weight cycle** reachable. `O(V·E)`.

### Floyd-Warshall (dynamic programming)

`dist[i][j]` via intermediate vertices `{1..k}`:
```text
for k in 1..V:
  for i in 1..V:
    for j in 1..V:
      dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
```
`O(V³)` time, `O(V²)` space. A negative value on the diagonal (`dist[i][i] < 0`) means a negative cycle.

!!! trap "COMMON EXAM TRAP"
    **Dijkstra fails with negative edge weights** — even a single negative edge (no cycle) can give a wrong answer. For negative edges use Bellman-Ford; for all-pairs use Floyd-Warshall. Don't say "Dijkstra with negatives works if there's no negative cycle" — it still can be wrong.

!!! important "IMPORTANT TO REMEMBER"
    - Dijkstra: non-negative, single-source, `O((V+E) log V)`, greedy.
    - Bellman-Ford: handles negatives, detects neg. cycles, `V−1` relaxation rounds, `O(VE)`, DP.
    - Floyd-Warshall: all-pairs, `O(V³)`, triple loop with `k` outermost.

---

## 2.14 Minimum Spanning Tree (MST)

### What is it?

For a **connected, undirected, weighted** graph, an MST is a spanning tree (connects all `V` vertices, `V−1` edges, no cycle) with **minimum total edge weight**.

### Prim's vs Kruskal's

| | Prim's | Kruskal's |
|---|---|---|
| Grows | One tree from a start vertex | A forest, merging trees |
| Picks | Cheapest edge leaving the current tree | Globally cheapest edge that doesn't form a cycle |
| Data structure | Priority queue (min-heap) | Sort edges + Union-Find |
| Complexity | `O(E log V)` (heap) / `O(V²)` (matrix) | `O(E log E)` = `O(E log V)` |
| Best for | Dense graphs | Sparse graphs |

Both are **greedy** and both are correct by the **cut property**: the minimum-weight edge crossing any cut is in some MST.

### Kruskal worked example

```text
Edges sorted: (A-B,1)(B-C,2)(A-C,3)(C-D,4)(B-D,5)
Take A-B (1)  -> {A,B}
Take B-C (2)  -> {A,B,C}
A-C (3): A,C same set -> REJECT (cycle)
Take C-D (4)  -> {A,B,C,D} all connected; 3 edges for 4 nodes -> stop
MST weight = 1+2+4 = 7
```

### Union-Find (Disjoint Set Union, DSU)

Supports `find(x)` (which set) and `union(x,y)` (merge). With **union by rank/size** + **path compression**, each op is `O(α(n))` (inverse Ackermann ≈ constant). Kruskal uses it to test "does this edge create a cycle?" (endpoints in same set → yes).

```text
find with path compression makes every visited node point directly to the root,
flattening the tree so future finds are ~O(1).
```

!!! trap "COMMON EXAM TRAP"
    An MST is **not necessarily unique** — if edge weights repeat, multiple MSTs can exist, but the **total weight is always the same**. If **all edge weights are distinct**, the MST **is unique**. Also, MST ≠ shortest-path tree: the path between two nodes in an MST need not be the shortest path in the graph.

!!! important "IMPORTANT TO REMEMBER"
    - MST has exactly `V−1` edges, no cycle, minimum total weight.
    - Prim `O(E log V)` (dense-friendly with matrix `O(V²)`); Kruskal `O(E log E)` (sparse-friendly, uses Union-Find).
    - Distinct weights ⇒ unique MST; total weight always equal across MSTs.
    - Union-Find with rank + path compression ≈ `O(α(n))` per op.

---

## 2.15 Sorting

### The master comparison table (memorise cold)

| Algorithm | Best | Average | Worst | Space | Stable? | In-place? | Method |
|---|---|---|---|---|---|---|---|
| **Bubble sort** | `O(n)`* | `O(n²)` | `O(n²)` | `O(1)` | **Yes** | Yes | Swap adjacent |
| **Selection sort** | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | **No** | Yes | Select min |
| **Insertion sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | **Yes** | Yes | Insert into sorted part |
| **Merge sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | **Yes** | No | Divide & conquer |
| **Quick sort** | `O(n log n)` | `O(n log n)` | **`O(n²)`** | `O(log n)`† | **No** | Yes | Partition |
| **Heap sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(1)` | **No** | Yes | Heap |
| **Counting sort** | `O(n+k)` | `O(n+k)` | `O(n+k)` | `O(n+k)` | **Yes** | No | Count keys |
| **Radix sort** | `O(d(n+k))` | `O(d(n+k))` | `O(d(n+k))` | `O(n+k)` | **Yes** | No | Digit by digit |

\*Bubble sort is `O(n)` best only **with an early-exit "no swaps" flag**; the naive version is `O(n²)` always.
†Quicksort recursion stack: `O(log n)` average, `O(n)` worst (skewed partitions).

`k` = range of key values; `d` = number of digits.

### Comparison-sort lower bound

Any **comparison-based** sort needs `Ω(n log n)` comparisons in the worst case (the decision tree has `n!` leaves, height ≥ `log₂(n!) = Θ(n log n)`). Counting/radix/bucket beat this only because they are **not** comparison sorts (they exploit key structure).

### Quicksort partitioning (Lomuto), worked

Sort `[7, 2, 1, 6, 8, 5, 3, 4]`, pivot = last (4):
```text
i tracks boundary of "≤ pivot"; scan j:
Compare each with 4, swap smaller-or-equal to the left region.
Elements ≤4: 2,1,3 -> moved left. Then swap pivot into place.
After partition around 4: [2,1,3,4,8,5,7,6]  (4 in final position, index 3)
Recurse on left [2,1,3] and right [8,5,7,6].
```
**Worst case `O(n²)`** happens when the pivot is always the smallest/largest — e.g. already-sorted input with first/last-element pivot. **Randomised** or **median-of-three** pivoting makes worst case unlikely.

### Merge sort merge step

```text
Merge [2,5,8] and [1,3,9]:
 compare fronts, take smaller:
 1 | 2 | 3 | 5 | 8 | 9  -> [1,2,3,5,8,9]
```
Always `O(n log n)`, stable, but needs `O(n)` extra array.

### Counting sort (non-comparison)

For integer keys in `[0, k]`: count occurrences, prefix-sum, place each key. `O(n+k)`, stable, but needs `O(k)` space — only good when `k = O(n)`.

### Radix sort

Sort by least-significant digit to most-significant, using a **stable** subsort (usually counting sort) each pass. `d` passes → `O(d(n+k))`. Sort `[329, 457, 657, 839, 436, 720, 355]`:
```text
By 1s: 720,355,436,457,657,329,839
By 10s:720,329,436,839,355,457,657
By 100s:329,355,436,457,657,720,839  -> sorted
```

!!! trap "COMMON EXAM TRAP"
    Quicksort's **average** is `O(n log n)` but **worst case is `O(n²)`** — memorise both. Selection sort and heap sort are **NOT stable**; merge, insertion, bubble, counting, radix **are stable**. And the `Ω(n log n)` lower bound applies **only to comparison sorts** — counting/radix aren't a contradiction.

!!! important "IMPORTANT TO REMEMBER"
    - Stable: Bubble, Insertion, Merge, Counting, Radix. Not stable: Selection, Quick, Heap.
    - Guaranteed `O(n log n)`: Merge and Heap. Quick is average `O(n log n)`, worst `O(n²)`.
    - `O(1)` extra space: Bubble, Selection, Insertion, Heap, Quick(stack aside). Merge needs `O(n)`.
    - Non-comparison (beat `n log n`): Counting `O(n+k)`, Radix `O(d(n+k))`.
    - Best case `O(n)`: Insertion & (flagged) Bubble on sorted input.

---

## 2.16 Searching

### Linear search

Scan left to right. `O(n)` worst/average, `O(1)` best. Works on **unsorted** data. No preprocessing.

### Binary search

On a **sorted** array, compare with the middle; discard half each step. `O(log n)`.

```c
int binarySearch(int a[], int n, int key) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // avoids overflow
        if (a[mid] == key) return mid;
        else if (a[mid] < key) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;   // not found
}
```
Maximum comparisons ≈ `⌊log₂ n⌋ + 1`. For `n = 1000`, about 10 comparisons.

!!! trap "COMMON EXAM TRAP"
    Binary search **requires sorted data**. Writing `mid = (lo+hi)/2` can **overflow** for large indices; use `lo + (hi−lo)/2`. Also note: binary search on a linked list is not `O(log n)` because reaching the middle is `O(n)` (no random access) — it needs an array.

---

## 2.17 Algorithm Design Paradigms

### Greedy method

Build a solution by repeatedly taking the **locally optimal** choice, never reconsidering. Correct only when the problem has the **greedy-choice property** and **optimal substructure**.

**Greedy works for:** Dijkstra, Prim, Kruskal, Huffman coding, **fractional** knapsack, activity selection.
**Greedy FAILS for:** **0/1 knapsack** (need DP), coin change with arbitrary denominations, longest path.

**Fractional knapsack (greedy):** sort items by **value/weight ratio** descending, take greedily, take a fraction of the last. `O(n log n)`.

### Divide and conquer

**Divide** the problem into subproblems, **conquer** (solve) recursively, **combine**. Examples: merge sort, quicksort, binary search, Strassen's matrix multiply, closest pair of points, Karatsuba multiplication. Complexity via Master theorem.

### Greedy vs DP vs D&C

| Paradigm | Subproblems | Reconsiders? | Example |
|---|---|---|---|
| Divide & Conquer | Independent, non-overlapping | — | Merge sort |
| Greedy | One choice, never revisits | No | Kruskal |
| Dynamic Programming | **Overlapping**, optimal substructure | Yes (stores subresults) | 0/1 knapsack |

---

## 2.18 Dynamic Programming (DP)

### What is it?

DP solves problems with **overlapping subproblems** and **optimal substructure** by solving each subproblem **once** and storing the result (memoization / tabulation), avoiding exponential recomputation.

### Two styles

- **Top-down (memoization):** recursion + a cache.
- **Bottom-up (tabulation):** fill a table from base cases up.

### (a) 0/1 Knapsack

Items with weights `w[i]` and values `v[i]`; capacity `W`. **Each item taken 0 or 1 times** — maximise value.

Recurrence: `dp[i][w] = max( dp[i−1][w],  v[i] + dp[i−1][w − w[i]] )` (if `w[i] ≤ w`).
Complexity: `O(n·W)` time and space (pseudo-polynomial — depends on `W`, not just `n`).

**Worked:** items (w,v) = (1,1),(3,4),(4,5),(5,7), capacity `W=7`.
```text
Best subset: item2(3,4) + item3(4,5) = weight 7, value 9.
Also item4(5,7)+item1(1,1)=weight6,value8. So answer = 9.
dp[4][7] = 9
```

### (b) Longest Common Subsequence (LCS)

Longest subsequence common to strings `X` (len `m`) and `Y` (len `n`). Subsequence ≠ substring (need not be contiguous).

Recurrence:
```text
LCS[i][j] = 0                              if i=0 or j=0
          = LCS[i-1][j-1] + 1              if X[i] == Y[j]
          = max(LCS[i-1][j], LCS[i][j-1])  otherwise
```
Complexity `O(m·n)`.

**Worked — X = "ABCBDAB", Y = "BDCAB":** LCS length = **4** (e.g. "BCAB" or "BDAB").

### (c) Matrix Chain Multiplication

Given dimensions, parenthesise `A₁A₂…Aₙ` to minimise scalar multiplications. Multiplying a `p×q` by `q×r` costs `p·q·r`.

Recurrence: `m[i][j] = min over k of ( m[i][k] + m[k+1][j] + p_{i−1}·p_k·p_j )`, `m[i][i]=0`.
Complexity `O(n³)` time, `O(n²)` space.

**Worked — dims: A₁(10×20), A₂(20×30), A₃(30×40):**
```text
(A1 A2) A3 = 10*20*30 + 10*30*40 = 6000 + 12000 = 18000
A1 (A2 A3) = 20*30*40 + 10*20*40 = 24000 + 8000 = 32000
Minimum = 18000, so parenthesise (A1 A2) A3.
```

### (d) Coin Change

- **Count ways** to make amount `A` with coins: `dp[a] += dp[a − coin]`.
- **Minimum coins**: `dp[a] = min(dp[a], dp[a − coin] + 1)`, `dp[0]=0`.
Complexity `O(A · #coins)`.

**Worked — min coins for A=11, coins {1,2,5}:** `5+5+1` → **3 coins**. (Greedy happens to work here, but for coins like {1,3,4} making 6, greedy gives 4+1+1=3 while DP gives 3+3=2 — so use **DP** for arbitrary denominations.)

!!! trap "COMMON EXAM TRAP"
    **0/1 knapsack is NOT solvable by greedy** (by value/weight ratio) — that only solves the **fractional** version. And **greedy coin change fails** for denominations like {1,3,4}: greedy makes 6 as 4+1+1 (3 coins) but optimal is 3+3 (2 coins). Use DP. Also, LCS is a *subsequence* (non-contiguous), unlike longest common *substring*.

!!! important "IMPORTANT TO REMEMBER"
    - DP needs overlapping subproblems + optimal substructure.
    - 0/1 knapsack `O(nW)` (pseudo-polynomial); LCS `O(mn)`; matrix chain `O(n³)`; coin change `O(A·coins)`.
    - Fractional knapsack & activity selection = greedy; 0/1 knapsack & general coin change = DP.

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **Growth order:** `1 < log n < √n < n < n log n < n² < 2ⁿ < n!`. Drop constants/lower terms.
    - **Notation:** O = upper, Ω = lower, Θ = tight. Best/avg/worst pick the input, not the bound.
    - **Master theorem:** compare `f(n)` with `n^(log_b a)`. Merge sort → `Θ(n log n)`; binary search → `Θ(log n)`; `2T(n−1)+1` → `Θ(2ⁿ)`.
    - **Array addressing:** row-major uses #columns, column-major uses #rows. `B + (i·C + j)·w`.
    - **Linked list:** singly delete arbitrary node = `O(n)`; doubly = `O(1)`. Sorted-insert BST → skewed → `O(n)`.
    - **Stack** LIFO, **Queue** FIFO, all `O(1)`. Circular queue full: `(rear+1)%size==front`, holds `N−1`.
    - **Tree facts:** max nodes height `h` = `2^(h+1)−1`; leaves `n₀ = n₂ + 1`; `n` nodes → `n−1` edges. Inorder of BST = sorted. Inorder + pre/post uniquely rebuilds a tree.
    - **Traversals:** Pre = NLR (root first), In = LNR (sorted BST), Post = LRN (delete/eval), Level = BFS/queue.
    - **Heap:** parent `⌊(i−1)/2⌋`, children `2i+1,2i+2`. Insert/extract `O(log n)`, build-heap `O(n)`, heapsort `O(n log n)` in-place, not stable.
    - **AVL:** BF ∈ {−1,0,1}. LL→R, RR→L, LR→LR(double), RL→RL(double). Red-Black height ≤ 2 log n. B/B+ trees: all leaves same level; B+ stores data only in linked leaves.
    - **Hashing:** `α = n/m`. Chaining `O(1+α)`; open addressing needs `α<1`; double hashing `h₂` coprime to `m`; open-addressing delete needs tombstones.
    - **Graphs:** matrix `O(V²)`, list `O(V+E)`. BFS/DFS `O(V+E)`. Topo sort = DAG only.
    - **Shortest path:** Dijkstra (no negatives) `O((V+E)log V)`; Bellman-Ford (negatives, detects neg cycle) `O(VE)`; Floyd-Warshall (all-pairs) `O(V³)`.
    - **MST:** Prim `O(E log V)`, Kruskal `O(E log E)` + Union-Find. `V−1` edges. Distinct weights ⇒ unique MST.
    - **Sorting stability:** stable = Bubble, Insertion, Merge, Counting, Radix; unstable = Selection, Quick, Heap. Guaranteed `n log n` = Merge, Heap. Quick worst `O(n²)`. Comparison lower bound `Ω(n log n)`.
    - **Binary search:** sorted array only, `O(log n)`, `mid = lo+(hi−lo)/2`.
    - **DP:** 0/1 knapsack `O(nW)`, LCS `O(mn)`, matrix chain `O(n³)`. Fractional knapsack = greedy; 0/1 & general coin change = DP.

---

## 10 Quick Revision Questions

1. **Q:** Build-heap on `n` elements takes how long? **A:** `O(n)` bottom-up (not `O(n log n)`).
2. **Q:** Which traversal of a BST gives sorted output? **A:** Inorder (LNR).
3. **Q:** Worst-case time of quicksort and when it occurs? **A:** `O(n²)`, when the pivot is always the smallest/largest (e.g. sorted input with end pivot).
4. **Q:** Can Dijkstra handle negative edge weights? **A:** No; use Bellman-Ford.
5. **Q:** In a full binary tree with `L` leaves, how many internal nodes? **A:** `L − 1`.
6. **Q:** Load factor of a hash table? **A:** `α = n/m` (keys ÷ slots).
7. **Q:** Which sorts are stable? **A:** Bubble, Insertion, Merge, Counting, Radix.
8. **Q:** Deleting an arbitrary node in a singly linked list is what complexity, and why? **A:** `O(n)`, because you must find the predecessor.
9. **Q:** Solve `T(n) = 2T(n/2) + n`. **A:** `Θ(n log n)` (Master case 2).
10. **Q:** Which two rotations in AVL are double rotations? **A:** LR and RL.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    What is the time complexity of accessing the `i`-th element of an array by index?
    A. `O(n)`   B. `O(log n)`   C. `O(1)`   D. `O(n log n)`

!!! solution "Solution"
    **Answer: C.** Arrays are contiguous, so the address is computed as `base + i×size` in constant time — random access is `O(1)`. A (linear) would be a linked-list traversal; B is binary search; D is unrelated.
    *Exam takeaway:* Random access is the array's superpower; linked lists cannot do it in `O(1)`.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    Which data structure follows Last-In-First-Out (LIFO)?
    A. Queue   B. Stack   C. Circular queue   D. Priority queue

!!! solution "Solution"
    **Answer: B.** A stack pushes/pops at one end → LIFO. Queue and circular queue are FIFO; a priority queue serves by priority, not insertion order.
    *Exam takeaway:* Stack = LIFO, Queue = FIFO — the most basic distinction.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    A max-heap is built from `[15, 5, 20, 1, 17, 10]` using bottom-up build-heap. What is the array after building?
    A. `[20, 17, 15, 1, 5, 10]`   B. `[20, 17, 10, 1, 5, 15]`   C. `[20, 15, 17, 1, 5, 10]`   D. `[20, 5, 17, 1, 15, 10]`

!!! solution "Solution"
    **Answer: A.** `n=6`, last internal node index `2`. 
    Heapify index 2 (val 20): children index5(10) — 20>10, ok. 
    Heapify index 1 (val 5): children index3(1), index4(17); largest 17>5 → swap → 17 at index1, 5 at index4. 
    Heapify index 0 (val 15): children index1(17), index2(20); largest 20 → swap → 20 at root, 15 at index2; then reheapify 15 at index2 (child index5=10, ok). 
    Result: `[20, 17, 15, 1, 5, 10]`.
    *Exam takeaway:* Always heapify from the **last internal node** (`⌊n/2⌋−1`, 0-indexed) up to the root.

!!! question "Q4 [L3] [GATE PYQ — SUPPLEMENTARY]"
    The **preorder** traversal of a BST is `8 5 2 6 9`. What is its **postorder** traversal?
    A. `2 6 5 9 8`   B. `2 5 6 8 9`   C. `9 6 5 2 8`   D. `2 6 9 5 8`

!!! solution "Solution"
    **Answer: A.** In a BST, preorder's first key is the root, and its inorder is the sorted keys `2 5 6 8 9`. Reconstruct: root = 8; keys `<8` = {5,2,6} form the left subtree, keys `>8` = {9} the right. Within the left, root 5, left child 2, right child 6.
    ```text
          8
         / \
        5   9
       / \
      2   6
    ```
    Postorder (Left, Right, Node): left subtree postorder = `2 6 5`, then right subtree = `9`, then root `8` → **`2 6 5 9 8`**. B is the inorder; C and D violate postorder ordering.
    *Exam takeaway:* From a BST preorder, sort to get the inorder, then inorder + preorder uniquely rebuild the tree — read off any other traversal.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    In a hash table of size 11 using linear probing with `h(k)=k mod 11`, keys `20, 31, 42` are inserted in order. Where does `42` land?
    A. index 9   B. index 10   C. index 0   D. index 8

!!! solution "Solution"
    **Answer: C.** `20 mod 11 = 9` → slot 9. `31 mod 11 = 9` → occupied, probe 10 → slot 10. `42 mod 11 = 9` → 9 occupied, 10 occupied, probe `(9+2) mod 11 = 0` → slot 0.
    *Exam takeaway:* Linear probing wraps with `% size`; clustering pushes later keys far from their home slot.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    What is the solution to `T(n) = 3T(n/4) + n`?
    A. `Θ(n)`   B. `Θ(n log n)`   C. `Θ(n^(log₄3))`   D. `Θ(n²)`

!!! solution "Solution"
    **Answer: A.** `a=3, b=4` → watershed `n^(log₄3) = n^0.79`. `f(n) = n = Ω(n^(0.79+ε))` and regularity `3·(n/4) = 0.75n ≤ c·n` with `c=0.75<1` holds → **Case 3** → `T(n) = Θ(f(n)) = Θ(n)`.
    *Exam takeaway:* When `f(n)` is polynomially larger than `n^(log_b a)` and regular, the answer is `Θ(f(n))`.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    A binary tree has 20 nodes with exactly 2 children (degree-2). How many leaf nodes does it have?
    A. 19   B. 20   C. 21   D. Cannot be determined

!!! solution "Solution"
    **Answer: C.** For any binary tree, `n₀ = n₂ + 1`, where `n₀` = leaves, `n₂` = nodes with 2 children. So `n₀ = 20 + 1 = 21`. (Nodes with one child don't affect this relation.)
    *Exam takeaway:* Memorise `leaves = (degree-2 nodes) + 1` — it holds regardless of one-child nodes.

!!! question "Q8 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Which of the following sorting algorithms has the **best** worst-case time complexity?
    A. Quick sort   B. Bubble sort   C. Insertion sort   D. Heap sort

!!! solution "Solution"
    **Answer: D.** Heap sort is `O(n log n)` in the worst case. Quick sort's worst case is `O(n²)`; bubble and insertion are `O(n²)`. (Merge sort also `O(n log n)` worst, but isn't offered.)
    *Exam takeaway:* Guaranteed `O(n log n)` worst-case comparison sorts = **Merge and Heap**. Quicksort is not guaranteed.

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    Which algorithm can correctly compute single-source shortest paths on a graph with some negative-weight edges (but no negative cycle)?
    A. Dijkstra   B. Bellman-Ford   C. Prim   D. BFS

!!! solution "Solution"
    **Answer: B.** Bellman-Ford relaxes all edges `V−1` times and handles negative weights, also detecting negative cycles. Dijkstra fails with negatives; Prim builds an MST (not shortest paths); BFS works only for unweighted graphs.
    *Exam takeaway:* Negative edges ⇒ Bellman-Ford; non-negative ⇒ Dijkstra (faster).

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    Consider inserting `10, 20, 30, 40, 50` into an initially empty AVL tree, in that order. What is the root after all insertions?
    A. 10   B. 20   C. 30   D. 40

!!! solution "Solution"
    **Answer: B (20).** Trace step by step:
    - Insert 10 → root 10. Insert 20 → right child of 10.
    - Insert 30 → node 10 has BF −2 (RR case) → left-rotate → tree `20(left=10, right=30)`.
    - Insert 40 → right child of 30. Node 20: left height 1, right height 2 → BF −1, still balanced. No rotation.
    - Insert 50 → right child of 40. Node **30** now has BF −2 (RR) → left-rotate 30 → subtree becomes `40(left=30, right=50)`. Tree: `20(left=10, right=40(30,50))`. Node 20: left height 1, right height 2 → BF −1, balanced.
    Final root = **20**.
    *Exam takeaway:* Rebalance at the **lowest** unbalanced ancestor; don't assume the middle value becomes the root. Here the second rotation is local to node 30 and never reaches the root.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    Evaluate the postfix expression `6 2 / 3 - 4 2 * +`.
    A. 8   B. 9   C. 6   D. 11

!!! solution "Solution"
    **Answer: A.** 
    `6 2 /` → 3. `3 3 -` → 0. `4 2 *` → 8. `0 8 +` → 8. 
    Stack trace: push6,push2; `/`→3; push3; `-`→0; push4,push2; `*`→8; `+`→8.
    *Exam takeaway:* For `a b −`, the top is the **second** operand: pop `b` then `a`, compute `a − b`. Order matters for `−` and `/`.

!!! question "Q12 [L4] [PYQ-INSPIRED]"
    A circular queue is implemented in an array of size 8 using the "keep one slot empty" convention. What is the maximum number of elements it can hold?
    A. 8   B. 9   C. 7   D. 6

!!! solution "Solution"
    **Answer: C.** With one slot sacrificed to distinguish full (`(rear+1)%size==front`) from empty (`front==rear`), a size-8 array holds at most `8 − 1 = 7` elements.
    *Exam takeaway:* The one-empty-slot circular-queue convention stores `N−1` items in a size-`N` array.

!!! question "Q13 [L4] [GATE PYQ — SUPPLEMENTARY]"
    The number of distinct binary search trees that can be formed with keys `1, 2, 3` is:
    A. 3   B. 5   C. 6   D. 4

!!! solution "Solution"
    **Answer: B.** The count is the Catalan number `Cₙ = (2n)! / ((n+1)! n!)`. For `n=3`: `C₃ = 6!/(4!·3!) = 720/(24·6) = 720/144 = 5`.
    *Exam takeaway:* Number of distinct BSTs (or binary tree shapes) on `n` keys = Catalan `Cₙ`: 1, 1, 2, 5, 14, 42, …

!!! question "Q14 [L3] [PYQ-INSPIRED]"
    What does the following C code print?
    ```c
    int f(int n) {
        if (n <= 1) return n;
        return f(n-1) + f(n-2);
    }
    // called as printf("%d", f(5));
    ```
    A. 3   B. 5   C. 8   D. 13

!!! solution "Solution"
    **Answer: B.** This is Fibonacci with `f(0)=0, f(1)=1`. Sequence: `f(2)=1, f(3)=2, f(4)=3, f(5)=5`. Output = **5**.
    *Exam takeaway:* Naive recursive Fibonacci is `Θ(φⁿ)` time but only `Θ(n)` stack space. Know the base cases: `f(0)=0, f(1)=1`.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    A graph with `V` vertices is represented by an adjacency matrix. The time to run BFS/DFS is:
    A. `O(V + E)`   B. `O(V²)`   C. `O(E log V)`   D. `O(V log V)`

!!! solution "Solution"
    **Answer: B.** With an **adjacency matrix**, listing the neighbours of a vertex costs `O(V)`, and we do this for all `V` vertices → `O(V²)`. Only with an **adjacency list** is BFS/DFS `O(V+E)`.
    *Exam takeaway:* Representation changes the complexity: matrix ⇒ `O(V²)`, list ⇒ `O(V+E)`.

!!! question "Q16 [L4] [PYQ-INSPIRED]"
    For the 0/1 knapsack with capacity `W = 10`, items (weight, value): (2,3), (3,4), (4,5), (5,6). What is the maximum value?
    A. 12   B. 13   C. 11   D. 15

!!! solution "Solution"
    **Answer: B.** Try combinations within weight 10: 
    - (2,3)+(3,4)+(5,6) = weight 10, value 13. 
    - (3,4)+(4,5)+... adding (2,3)=weight 9,value 12; adding (5,6) exceeds. 
    - (2,3)+(3,4)+(4,5)=weight 9, value 12. 
    Best = **13** with items {(2,3),(3,4),(5,6)}.
    *Exam takeaway:* 0/1 knapsack needs DP (`O(nW)`); you can't greedily pick by ratio. Enumerate feasible subsets for small cases.

!!! question "Q17 [L2] [PYQ-INSPIRED]"
    The recurrence for binary search is:
    A. `T(n) = 2T(n/2) + O(1)`   B. `T(n) = T(n/2) + O(1)`   C. `T(n) = T(n−1) + O(1)`   D. `T(n) = 2T(n/2) + O(n)`

!!! solution "Solution"
    **Answer: B.** Binary search makes **one** recursive call on **half** the array with `O(1)` work → `T(n)=T(n/2)+O(1)` → `Θ(log n)`. Option A/D are for algorithms that recurse on both halves (merge sort etc.); C is linear.
    *Exam takeaway:* One subproblem of half size + constant work ⇒ `Θ(log n)`.

!!! question "Q18 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Which statement about a min-heap of `n` elements is TRUE?
    A. The maximum element is at the root.
    B. The maximum element is at index 1 (0-indexed) i.e. the left child of the root.
    C. The second smallest element is always at index 1 or 2 (0-indexed children of root).
    D. Inorder traversal gives sorted order.

!!! solution "Solution"
    **Answer: C.** In a min-heap the smallest is at the root; the **second smallest** must be a direct child of the root, i.e. at index 1 or 2 (0-indexed). 
    A is false (the min-heap root is the *minimum*, not the maximum). B is false — the maximum must be some **leaf**, but it is not pinned to any particular index like 1; it can be any leaf. D is false — a heap is only partially ordered, so inorder does not give sorted output (that is a BST property).
    *Exam takeaway:* In a min-heap the 2nd smallest is a direct child of the root; the maximum is *some* leaf, but at no fixed index.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    In open addressing with quadratic probing, why might an insertion fail even when the table is not full?
    A. Load factor exceeds 1
    B. The probe sequence may not visit all slots
    C. Hash function returns negative values
    D. It never fails

!!! solution "Solution"
    **Answer: B.** Quadratic probing visits only a subset of slots unless the table size is prime and `α < 0.5`; the probe sequence can cycle among occupied slots and miss empty ones. Linear probing always finds an empty slot if one exists; quadratic does not guarantee this.
    *Exam takeaway:* Quadratic probing needs `m` prime and `α < 0.5` to guarantee a free slot is found.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Kruskal's algorithm uses which data structure to detect cycles efficiently?
    A. Priority queue   B. Union-Find (DSU)   C. Stack   D. Hash table

!!! solution "Solution"
    **Answer: B.** Kruskal sorts edges and adds each if its endpoints are in different sets; Union-Find (with union-by-rank and path compression) tests and merges sets in near-constant `O(α(n))` time. Prim uses a priority queue instead.
    *Exam takeaway:* Kruskal + Union-Find; Prim + min-heap.

!!! question "Q21 [L4] [PYQ-INSPIRED]"
    The LCS of "AGGTAB" and "GXTXAYB" has length:
    A. 3   B. 4   C. 5   D. 2

!!! solution "Solution"
    **Answer: B.** The longest common subsequence is "GTAB" (G…T…A…B appears in order in both) → length **4**. 
    Check "GTAB": in AGGTAB positions of G(2 or 3),T(4),A(5),B(6) — increasing ✓. In GXTXAYB: G(1),T(3),A(5),B(7) — increasing ✓.
    *Exam takeaway:* LCS via `O(mn)` DP; subsequence need not be contiguous, only order-preserving.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    Matrix chain: A₁ is 5×4, A₂ is 4×6, A₃ is 6×2, A₄ is 2×7. The minimum number of scalar multiplications is:
    A. 158   B. 258   C. 348   D. 128

!!! solution "Solution"
    **Answer: A.** Dimensions `p = [5,4,6,2,7]`. Compute optimal cost with DP: 
    - `m[1][2]=5·4·6=120`; `m[2][3]=4·6·2=48`; `m[3][4]=6·2·7=84`. 
    - `m[1][3]`: min( `m[1][1]+m[2][3]+5·4·2=0+48+40=88`, `m[1][2]+m[3][3]+5·6·2=120+0+60=180` ) = **88**. 
    - `m[2][4]`: min( `m[2][2]+m[3][4]+4·6·7=0+84+168=252`, `m[2][3]+m[4][4]+4·2·7=48+0+56=104` ) = **104**. 
    - `m[1][4]`: min over k: 
      k=1: `0 + m[2][4] + 5·4·7 = 104 + 140 = 244`; 
      k=2: `m[1][2]+m[3][4]+5·6·7 = 120+84+210 = 414`; 
      k=3: `m[1][3]+0+5·2·7 = 88 + 70 = 158`. 
      Minimum = **158**.
    *Exam takeaway:* Fill the MCM table by increasing chain length; try every split point `k`.

!!! question "Q23 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A hash table with 9 slots uses `h(k)=k mod 9` and **separate chaining**. Keys `5, 28, 19, 15, 20, 33, 12, 17, 10` are inserted. What is the length of the longest chain?
    A. 2   B. 3   C. 4   D. 1

!!! solution "Solution"
    **Answer: B.** Compute `k mod 9`: 5→5, 28→1, 19→1, 15→6, 20→2, 33→6, 12→3, 17→8, 10→1. 
    Slot 1: {28,19,10} → length 3. Slot 6: {15,33} → 2. Others ≤1. Longest chain = **3**.
    *Exam takeaway:* Chaining lets multiple keys share a slot; count how many map to the same index.

!!! question "Q24 [L2] [PYQ-INSPIRED]"
    Which traversal is used to delete/free all nodes of a binary tree safely?
    A. Preorder   B. Inorder   C. Postorder   D. Level-order

!!! solution "Solution"
    **Answer: C.** Postorder (Left, Right, Node) frees both subtrees **before** the node, so you never free a parent while children still reference it. Preorder would free the root first, losing access to children.
    *Exam takeaway:* Postorder to delete/free; preorder to copy/serialize; inorder for sorted BST output.

!!! question "Q25 [L4] [PYQ-INSPIRED]"
    Consider Dijkstra from source `S` on: S→A(1), S→B(4), A→B(2), A→C(5), B→C(1). What is the shortest distance from S to C?
    A. 4   B. 5   C. 6   D. 3

!!! solution "Solution"
    **Answer: A.** 
    Init S=0. Pick S: A=1, B=4. Pick A(1): B=min(4,1+2)=3, C=min(∞,1+5)=6. Pick B(3): C=min(6,3+1)=4. Pick C(4). 
    Shortest S→C = via S→A→B→C = 1+2+1 = **4**.
    *Exam takeaway:* Relax through intermediate vertices; the direct edge isn't always the shortest path.

!!! question "Q26 [L5] [PYQ-INSPIRED]"
    An array of `n` distinct elements. What is the minimum number of comparisons to find **both** the maximum and the minimum, using the pair-tournament method?
    A. `2n − 2`   B. `⌈3n/2⌉ − 2`   C. `n − 1`   D. `n log n`

!!! solution "Solution"
    **Answer: B.** Process elements in **pairs**: compare the two (1 comparison), then the larger against current max and the smaller against current min (2 comparisons) → 3 comparisons per 2 elements. Total ≈ `3n/2 − 2` comparisons, beating the naive `2n−2`.
    *Exam takeaway:* Pairing reduces min-and-max to `⌈3n/2⌉ − 2` comparisons — a classic divide-and-conquer optimisation.

!!! question "Q27 [L5] [GATE PYQ — SUPPLEMENTARY]"
    A complete binary tree with `n` nodes is stored in an array (1-indexed). The number of leaf nodes is:
    A. `⌈n/2⌉`   B. `⌊n/2⌋`   C. `n/2 − 1`   D. `⌈n/2⌉ − 1`

!!! solution "Solution"
    **Answer: A.** In a complete binary tree (1-indexed array), the internal nodes are indices `1 … ⌊n/2⌋` and the leaves are indices `⌊n/2⌋+1 … n`. Number of leaves = `n − ⌊n/2⌋ = ⌈n/2⌉`.
    *Exam takeaway:* In a heap/complete tree, the last internal node is `⌊n/2⌋`; roughly half the nodes are leaves.

!!! question "Q28 [L5] [PYQ-INSPIRED]"
    You run DFS on a directed graph and find a **back edge**. What can you conclude?
    A. The graph is a DAG
    B. The graph has a cycle
    C. The graph is bipartite
    D. The graph is strongly connected

!!! solution "Solution"
    **Answer: B.** A back edge points from a vertex to one of its ancestors currently on the recursion stack — that closes a cycle. Its presence proves the directed graph is **not** a DAG. (No back edges ⇒ DAG ⇒ topological sort exists.)
    *Exam takeaway:* Directed cycle ⇔ a back edge exists in DFS. This is the standard cycle-detection test.

!!! question "Q29 [L4] [PYQ-INSPIRED]"
    Which of the following is TRUE about merge sort and quicksort?
    A. Both are in-place and stable.
    B. Merge sort is stable; quicksort (typical) is not.
    C. Quicksort always beats merge sort in worst case.
    D. Merge sort uses `O(1)` extra space.

!!! solution "Solution"
    **Answer: B.** Merge sort is **stable** and `O(n log n)` worst-case but needs `O(n)` extra space. Quicksort is **in-place** (`O(log n)` stack) but **not stable** and has `O(n²)` worst case. So A (merge not in-place), C (merge's `O(n log n)` beats quick's `O(n²)`), and D (merge needs `O(n)`) are all false.
    *Exam takeaway:* Merge = stable + `O(n)` space; Quick = in-place + unstable + `O(n²)` worst.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    **Assertion (A):** In an AVL tree, insertion may require at most one single or one double rotation to restore balance. 
    **Reason (R):** A single insertion increases the height of at most one subtree by one, so rebalancing the lowest unbalanced ancestor fixes the whole tree.
    A. Both A and R true, R correctly explains A.
    B. Both A and R true, R does NOT explain A.
    C. A true, R false.
    D. A false, R true.

!!! solution "Solution"
    **Answer: A.** For **insertion**, after fixing the lowest unbalanced node with one rotation (single or double), all ancestors regain their original height, so no further rotation is needed. The reason correctly explains this: a single insert perturbs heights along one path by at most 1, and one rotation restores the pre-insertion height. (Note: **deletion** can require `O(log n)` rotations — but the assertion is about insertion.)
    *Exam takeaway:* AVL **insertion** = at most one (single or double) rotation; AVL **deletion** may cascade up to `O(log n)` rotations. Don't conflate the two.

!!! question "Q31 [L3] [PYQ-INSPIRED]"
    Radix sort is applied to `n` integers, each with `d` digits in base `b`. Its time complexity is:
    A. `O(n log n)`   B. `O(d(n + b))`   C. `O(n²)`   D. `O(nd log n)`

!!! solution "Solution"
    **Answer: B.** Each of the `d` passes runs a stable counting sort in `O(n + b)` (range `b`), so total is `O(d(n + b))`. When `d` and `b` are constants relative to `n`, this is linear `O(n)`.
    *Exam takeaway:* Radix sort is `O(d(n+b))` — non-comparison, can beat the `Ω(n log n)` bound for bounded-digit integers.

!!! question "Q32 [L4] [PYQ-INSPIRED]"
    In Floyd-Warshall, after the full run, how do you detect a negative-weight cycle?
    A. Some `dist[i][j]` is infinite
    B. Some diagonal entry `dist[i][i] < 0`
    C. The matrix is symmetric
    D. All entries are positive

!!! solution "Solution"
    **Answer: B.** A negative cycle through vertex `i` makes the shortest "path" from `i` to itself negative, so `dist[i][i] < 0` after the algorithm. Normally `dist[i][i] = 0`.
    *Exam takeaway:* Negative value on the Floyd-Warshall diagonal ⇒ a negative-weight cycle exists.

!!! question "Q33 [L2] [PYQ-INSPIRED]"
    Which of the following can be sorted in `O(n)` time (given the stated constraints)?
    A. Any array of `n` real numbers, using quicksort
    B. `n` integers in the range `[0, n]`, using counting sort
    C. `n` arbitrary comparable objects
    D. `n` strings, using merge sort

!!! solution "Solution"
    **Answer: B.** Counting sort runs in `O(n + k)`; with `k = n`, that's `O(n)`. Comparison sorts (A, C, D) are bounded below by `Ω(n log n)`.
    *Exam takeaway:* Linear-time sorting is possible only for restricted keys (small integer range / bounded digits), never for general comparison sorting.

!!! question "Q34 [L5] [GATE PYQ — SUPPLEMENTARY]"
    A priority queue is implemented as a **sorted array** (ascending). What are the complexities of `insert` and `extract-min`?
    A. insert `O(1)`, extract-min `O(1)`
    B. insert `O(n)`, extract-min `O(1)`
    C. insert `O(log n)`, extract-min `O(log n)`
    D. insert `O(n)`, extract-min `O(n)`

!!! solution "Solution"
    **Answer: B.** In a sorted array, extract-min just takes the front element (`O(1)` if you track the front / treat the end as min), but **insert** must find the position and shift elements → `O(n)`. Compare with a binary heap: both `O(log n)`.
    *Exam takeaway:* Sorted-array PQ: cheap extract, expensive insert. Binary heap balances both at `O(log n)`.

!!! question "Q35 [L3] [PYQ-INSPIRED]"
    The minimum number of edges in a connected undirected graph with `n` vertices is:
    A. `n`   B. `n − 1`   C. `n(n−1)/2`   D. `2n`

!!! solution "Solution"
    **Answer: B.** A connected graph on `n` vertices needs at least `n − 1` edges (that's a tree). Fewer would disconnect it. `n(n−1)/2` is the **maximum** (complete graph).
    *Exam takeaway:* Tree = connected + exactly `n−1` edges + acyclic. Any two of these three imply the third.

!!! question "Q36 [L4] [PYQ-INSPIRED]"
    Trace: what is the output?
    ```c
    void print(int n) {
        if (n == 0) return;
        print(n / 2);
        printf("%d", n % 2);
    }
    // print(13);
    ```
    A. 1011   B. 1101   C. 0110   D. 1010

!!! solution "Solution"
    **Answer: B.** This prints `n` in binary. `13 = 1101₂`. Trace: print(13)→print(6)→print(3)→print(1)→print(0)return; then prints `1`(from 1), `1`(3%2), `0`(6%2), `1`(13%2) → "1101".
    *Exam takeaway:* Recursing before printing reverses the natural order — here it correctly emits binary digits most-significant first.

!!! question "Q37 [L5] [PYQ-INSPIRED]"
    Given `n = 8` elements, what is the exact maximum number of comparisons binary search performs to conclude an element is absent?
    A. 3   B. 4   C. 8   D. 7

!!! solution "Solution"
    **Answer: B.** Max comparisons = `⌊log₂ n⌋ + 1 = ⌊log₂ 8⌋ + 1 = 3 + 1 = 4`. Each comparison halves the search space: 8→4→2→1→0.
    *Exam takeaway:* Binary search worst-case comparisons = `⌊log₂ n⌋ + 1`.

!!! question "Q38 [L4] [PYQ-INSPIRED]"
    Which of these problems is correctly solved by a **greedy** algorithm?
    A. 0/1 knapsack   B. Fractional knapsack   C. Longest common subsequence   D. Matrix chain multiplication

!!! solution "Solution"
    **Answer: B.** Fractional knapsack has the greedy-choice property (take highest value/weight ratio, split the last item) → greedy is optimal, `O(n log n)`. The other three require dynamic programming; greedy gives wrong answers for 0/1 knapsack.
    *Exam takeaway:* Fractional knapsack = greedy; 0/1 knapsack, LCS, MCM = DP.

!!! question "Q39 [L5] [PYQ-INSPIRED]"
    A hash table uses **double hashing** with `h₁(k)=k mod 13` and `h₂(k)=1+(k mod 11)`, table size `m=13`. For `k=100`, if the home slot is already occupied, the first two probe positions (`i=0` then `i=1`) are:
    A. 9, then 11   B. 9, then 3   C. 9, then 1   D. 11, then 9

!!! solution "Solution"
    **Answer: A.** Probe `i` = `(h₁(k) + i·h₂(k)) mod m`. 
    `h₁(100) = 100 mod 13 = 9` (13·7 = 91, 100 − 91 = 9) → first probe **9**. 
    `h₂(100) = 1 + (100 mod 11) = 1 + 1 = 2` (11·9 = 99, 100 − 99 = 1). 
    Second probe (`i=1`): `(9 + 1·2) mod 13 = 11`. So positions are **9, then 11**.
    *Exam takeaway:* Double hashing probe = `(h₁(k) + i·h₂(k)) mod m`; compute both hashes explicitly, and `h₂` must be nonzero and coprime with `m` to reach all slots.

!!! question "Q40 [L3] [PYQ-INSPIRED]"
    What is the space complexity of merge sort (array version) and quicksort (recursive), respectively?
    A. `O(n)` and `O(log n)` avg   B. `O(1)` and `O(1)`   C. `O(log n)` and `O(n)`   D. `O(n)` and `O(n)` always

!!! solution "Solution"
    **Answer: A.** Merge sort needs an `O(n)` auxiliary array for merging. Quicksort is in-place but uses the recursion stack: `O(log n)` on average (balanced partitions), `O(n)` worst case (skewed).
    *Exam takeaway:* Merge sort trades `O(n)` space for guaranteed `O(n log n)`; quicksort saves space but risks `O(n)` stack in the worst case.

!!! question "Q41 [L4] [PYQ-INSPIRED]"
    A B-tree of order `m = 5`. What is the minimum and maximum number of keys a non-root internal node can hold?
    A. min 2, max 4   B. min 1, max 5   C. min 2, max 5   D. min 3, max 4

!!! solution "Solution"
    **Answer: A.** Order `m=5` → max children 5, so **max keys = m−1 = 4**. Min children for a non-root node = `⌈m/2⌉ = 3`, so **min keys = ⌈m/2⌉ − 1 = 2**.
    *Exam takeaway:* B-tree order `m`: max keys `m−1`; non-root min keys `⌈m/2⌉ − 1`. All leaves at the same level.

!!! question "Q42 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Consider `n` insertions into an initially empty **dynamic array** that doubles capacity when full. The total cost of all `n` insertions is:
    A. `O(n²)`   B. `O(n log n)`   C. `O(n)`   D. `O(log n)`

!!! solution "Solution"
    **Answer: C.** Doublings happen at sizes `1,2,4,…,n`, copying `1+2+…+n = 2n−1` elements total across all resizes. Plus `n` cheap appends. Total `O(n)`, i.e. **`O(1)` amortised** per append.
    *Exam takeaway:* Amortised analysis: doubling makes `n` appends cost `O(n)` total even though one resize is `O(n)`.

!!! question "Q43 [L4] [PYQ-INSPIRED]"
    Which traversal sequence pair **uniquely** determines a binary tree?
    A. Preorder + Postorder   B. Inorder + Preorder   C. Only Level-order   D. Only Inorder

!!! solution "Solution"
    **Answer: B.** Inorder combined with either preorder or postorder uniquely reconstructs a binary tree. **Preorder + postorder alone is ambiguous** for general binary trees (can't distinguish a left-only from a right-only child). A single traversal never suffices.
    *Exam takeaway:* You need inorder + one of pre/post. Pre+post works only for **full** binary trees.

!!! question "Q44 [L5] [PYQ-INSPIRED]"
    Coin change: the minimum number of coins to make amount **6** using denominations {1, 3, 4}. Greedy (largest-first) picks 4, then 1, then 1 = 3 coins. What is the true optimal, and does greedy succeed?
    A. Optimal 3 coins; greedy is optimal
    B. Optimal 2 coins; greedy FAILS
    C. Optimal 2 coins; greedy is optimal
    D. Optimal 1 coin; greedy fails

!!! solution "Solution"
    **Answer: B.** Greedy takes the largest coin ≤ remaining: 4 → remaining 2 → 1 → 1, total **3 coins**. But the DP optimum is `3 + 3 = 6` using just **2 coins**. So greedy is **not** optimal for this (non-canonical) denomination set. DP recurrence `dp[a] = min over coins c of dp[a−c] + 1` gives `dp[6] = 2`.
    *Exam takeaway:* Greedy coin change is optimal only for **canonical** systems (like standard currency 1,2,5,10…). For arbitrary denominations such as {1,3,4}, greedy can be suboptimal — use DP.

!!! question "Q45 [L5] [PYQ-INSPIRED]"
    A directed graph has vertices `{a,b,c,d}` and edges `a→b, b→c, c→a, c→d`. How many valid topological orderings does it have?
    A. 0   B. 1   C. 2   D. 4

!!! solution "Solution"
    **Answer: A.** The edges `a→b→c→a` form a **cycle**, so the graph is not a DAG and has **no** topological ordering. Topological sort exists iff the graph is acyclic.
    *Exam takeaway:* A single directed cycle means zero topological orderings — check for cycles first.

!!! question "Q46 [L2] [PYQ-INSPIRED]"
    Which sorting algorithm is most efficient (fewest swaps) when the number of swaps is the costly operation?
    A. Bubble sort   B. Selection sort   C. Insertion sort   D. Merge sort

!!! solution "Solution"
    **Answer: B.** Selection sort performs at most `n−1` swaps (one per pass, placing the minimum), the fewest of the comparison sorts — ideal when writes/swaps are expensive (e.g. flash memory). It still does `O(n²)` comparisons though.
    *Exam takeaway:* Selection sort minimises **swaps** (`≤ n−1`), even though its comparison count is `O(n²)`.

!!! question "Q47 [L4] [PYQ-INSPIRED]"
    In a red-black tree with `n` internal nodes, the maximum height is bounded by:
    A. `log₂ n`   B. `2 log₂(n+1)`   C. `1.44 log₂ n`   D. `n − 1`

!!! solution "Solution"
    **Answer: B.** Red-black properties force the longest root-to-leaf path to be at most twice the shortest, giving height `≤ 2 log₂(n+1)` → `O(log n)`. (`1.44 log₂ n` is the AVL bound, which is tighter.)
    *Exam takeaway:* RB height ≤ `2 log₂(n+1)`; AVL is stricter at `≤ 1.44 log₂ n`.

!!! question "Q48 [L3] [PYQ-INSPIRED]"
    What is the time complexity of finding an element in a **skewed** binary search tree with `n` nodes?
    A. `O(log n)`   B. `O(n)`   C. `O(n log n)`   D. `O(1)`

!!! solution "Solution"
    **Answer: B.** A skewed BST (built by inserting sorted keys) degenerates into a linked list of height `n−1`, so search is `O(n)`. Only a **balanced** BST gives `O(log n)`.
    *Exam takeaway:* BST search is `O(h)`; skewed ⇒ `O(n)`. This motivates AVL/RB self-balancing trees.

!!! question "Q49 [L5] [PYQ-INSPIRED]"
    Consider quicksort on an already-sorted array `[1,2,3,4,5,6,7,8]` using the **first** element as pivot. How many comparisons does the first partition make, and what is the overall complexity?
    A. 7 comparisons; `O(n²)` overall
    B. 4 comparisons; `O(n log n)` overall
    C. 8 comparisons; `O(n log n)` overall
    D. 7 comparisons; `O(n log n)` overall

!!! solution "Solution"
    **Answer: A.** With pivot = first element on a sorted array, the partition compares the pivot with all `n−1 = 7` other elements, and produces one empty partition and one of size `n−1` — the maximally unbalanced split. This recurs, giving `T(n)=T(n−1)+O(n)` → **`O(n²)`**.
    *Exam takeaway:* Sorted (or reverse-sorted) input with a fixed end pivot is quicksort's `O(n²)` worst case. Randomised/median-of-three pivots avoid it.

!!! question "Q50 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Union-Find with **union by rank and path compression** performs `m` operations on `n` elements in total time:
    A. `O(m·n)`   B. `O(m log n)`   C. `O(m·α(n))`   D. `O(n²)`

!!! solution "Solution"
    **Answer: C.** With both optimisations, the amortised cost per operation is `O(α(n))`, the inverse Ackermann function, which is `≤ 4` for any practical `n` — effectively constant. Total `O(m·α(n))`.
    *Exam takeaway:* Union by rank + path compression ⇒ near-constant `O(α(n))` per operation, the best-known bound for disjoint sets.

---

*End of Chapter 2. The next chapter builds on these structures to study Algorithms design and analysis in the context of specific problem classes and the theory of computation.*
