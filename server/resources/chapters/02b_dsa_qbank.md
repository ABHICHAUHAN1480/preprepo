## Extended Question Bank

This section supplements the chapter with 52 fully-worked problems in the exam styles that ISRO and GATE favour: array/pointer tracing, linked-list rewiring, stack/queue mechanics, tree and heap operations, hashing, graph traversals and shortest-path/MST traces, sorting counts, recurrence solving, complexity reasoning, and DP table filling. Each solution states the answer, justifies it, rules out the distractors, and ends with an *Exam takeaway*. Difficulty is tagged L1 (recall) through L5 (challenge). Tags marked **[PYQ-INSPIRED]** or **[GATE PYQ — SUPPLEMENTARY]** are paraphrased in the spirit of past papers; none are reproduced verbatim.

---

### Arrays & Pointer Tracing

!!! question "Q1 [L2] [PYQ-INSPIRED]"
    An array `A[1..n]` is stored in **row-major** as a 1-D block. For a 2-D array `B[5][4]` (rows 0..4, cols 0..3) of 4-byte ints with base address 2000, what is the address of `B[3][2]`?

    - A. 2044
    - B. 2048
    - C. 2056
    - D. 2060

!!! solution "Solution"
    **Answer: C.** Row-major address = base + ((i × ncols) + j) × size = 2000 + ((3 × 4) + 2) × 4 = 2000 + (14 × 4) = 2000 + 56 = **2056**.
    A/B use wrong element counts (11 or 12 elements). D (2060) counts 15 elements, i.e. it mistakenly uses `i × ncols + j = 3×4+3`. Always count elements strictly *before* the target: 3 full rows (12) plus 2 in the current row = 14.
    *Exam takeaway:* Row-major offset is `(i·ncols + j)`; column-major is `(j·nrows + i)`. Confirm which the question wants.

!!! question "Q2 [L3] [PYQ-INSPIRED]"
    Trace the C fragment on `int a[] = {10,20,30,40,50}; int *p = a + 1;`. What does `*(p + 2) + *(a + 4)` evaluate to?

    - A. 70
    - B. 80
    - C. 90
    - D. 100

!!! solution "Solution"
    **Answer: C.** `p = a+1` points at `a[1]=20`, so `*(p+2)` addresses `a[1+2]=a[3]=40`, and `*(a+4)=a[4]=50`. Sum = 40 + 50 = **90**.
    A (70) would need `a[2]+a[3]`; B (80) would need `a[3]+a[4]` misread as 40+40; D (100) doubles 50.
    *Exam takeaway:* Pointer arithmetic scales by element type automatically; `*(p+k)` is exactly `p[k]`. Always resolve the base index first (`p=a+1` ⇒ index 1).

!!! question "Q3 [L3] [PYQ-INSPIRED]"
    After this in-place loop on `A = [4, 8, 15, 16, 23, 42]` (0-indexed, n=6), what is `A`?
    ```
    for i in 0 .. n/2 - 1:
        swap(A[i], A[n-1-i])
    ```

    - A. [42, 23, 16, 15, 8, 4]
    - B. [4, 8, 15, 16, 23, 42]
    - C. [42, 8, 15, 16, 23, 4]
    - D. [16, 15, 4, 42, 23, 8]

!!! solution "Solution"
    **Answer: A.** This is the standard reversal. `n/2 = 3`, so i runs 0,1,2, swapping (A[0],A[5]), (A[1],A[4]), (A[2],A[3]): the whole array reverses to **[42, 23, 16, 15, 8, 4]**.
    B is the unchanged array (would happen if the loop ran to n-1, double-swapping everything back). C swaps only the ends (loop ran once). D is a random permutation.
    *Exam takeaway:* Reversal loops must run exactly `n/2` iterations; running to `n` reverses twice = identity. Off-by-one on the bound is the classic trap.

!!! question "Q4 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A rotation `rotate_left(A, k)` on `A=[1,2,3,4,5,6,7]` (n=7) by k=3 is done via three reversals: reverse A[0..k-1], reverse A[k..n-1], reverse whole. What is the final array?

    - A. [4,5,6,7,1,2,3]
    - B. [3,2,1,7,6,5,4]
    - C. [5,6,7,1,2,3,4]
    - D. [4,3,2,1,7,6,5]

!!! solution "Solution"
    **Answer: A.** Step 1 reverse first 3 → [3,2,1,4,5,6,7]. Step 2 reverse last 4 → [3,2,1,7,6,5,4]. Step 3 reverse all → [4,5,6,7,1,2,3]. A left rotation by 3 moves elements 4..7 to the front — **[4,5,6,7,1,2,3]**.
    B is the state after step 2 (incomplete). C is a left rotation by 4, not 3. D is a wrong intermediate.
    *Exam takeaway:* The reversal trick gives O(n) time, O(1) space rotation. Left-rotate by k ⇒ reverse[0,k), reverse[k,n), reverse[0,n).

---

### Linked List Rewiring

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    A singly linked list has nodes `1→2→3→4→NULL`, head at 1. To delete node `3` given only a pointer `q` to node `2`, which single statement suffices?

    - A. `q = q->next->next;`
    - B. `q->next = q->next->next;`
    - C. `q->next->next = q->next;`
    - D. `free(q->next); q->next = NULL;`

!!! solution "Solution"
    **Answer: B.** `q` points at node 2. `q->next` is node 3, `q->next->next` is node 4. Setting `q->next = q->next->next` bypasses node 3, giving `1→2→4`. (In production you would also `free` the old node 3 first, but among the options B is the correct rewiring.)
    A only moves the local pointer `q`, leaving the list unchanged. C creates a self/cycle mess. D deletes node 3 but then severs 4, losing the tail.
    *Exam takeaway:* Deletion given the *predecessor* is one pointer splice: `pred->next = pred->next->next`. Guard against `pred->next == NULL`.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    Reversing a singly linked list `A→B→C→NULL` uses three pointers `prev, curr, next`. After the loop terminates, what does `prev` point to and what is the new list?

    - A. prev = A; list A→B→C
    - B. prev = C; list C→B→A
    - C. prev = NULL; list empty
    - D. prev = B; list B→A→C

!!! solution "Solution"
    **Answer: B.** Standard iterative reversal: init `prev=NULL, curr=A`. Iter1: next=B, A->next=NULL, prev=A, curr=B. Iter2: next=C, B->next=A, prev=B, curr=C. Iter3: next=NULL, C->next=B, prev=C, curr=NULL → loop ends. `prev=C` becomes the new head; list is **C→B→A→NULL**.
    A is the original. C is what `curr` becomes, not `prev`. D is a partial/incorrect trace.
    *Exam takeaway:* After iterative reversal the new head is `prev` (last non-null `curr`). `curr` ends at NULL.

!!! question "Q7 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Floyd's cycle detection runs on a list where the tail of a length-6 list points back to node index 2 (0-indexed; nodes 0,1,2,3,4,5, with 5→2). Slow moves 1, fast moves 2 per step, both start at node 0. At which node do they first meet?

    - A. node 2
    - B. node 3
    - C. node 4
    - D. node 5

!!! solution "Solution"
    **Answer: C.** Cycle is 2→3→4→5→2 (length 4); tail length before cycle = 2 (nodes 0,1). Trace (slow, fast): start (0,0). Step1 (1,2). Step2 (2,4). Step3 (3,2) [fast: 4→5→2]. Step4 (4,4) — **meet at node 4**.
    A/B/D come from arithmetic slips in advancing fast around the cycle. Meeting point depends on entry offset and cycle length, and here lands on node 4.
    *Exam takeaway:* Floyd's meeting node is generally *not* the cycle entry; a second walk (one pointer from head, one from meeting point, both step 1) finds the entry.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    In a **doubly** linked list, to insert new node `X` *before* an existing node `p` (p is not head), which assignment order is correct? (`X->prev`, `X->next`, links of p and p->prev)

    - A. p->prev->next = X; X->prev = p->prev; X->next = p; p->prev = X;
    - B. p->prev = X; X->next = p; X->prev = p->prev; p->prev->next = X;
    - C. X->next = p; X->prev = p->prev; p->prev->next = X; p->prev = X;
    - D. X->prev = p; p->next = X; X->next = p->prev; p->prev->next = X;

!!! solution "Solution"
    **Answer: C.** You must capture `p->prev` (old predecessor) *before* overwriting it. C sets X's links first (`X->next=p`, `X->prev=p->prev`), then patches the old predecessor's forward link (`p->prev->next=X`), and only last updates `p->prev=X`.
    A overwrites `p->prev->next` while `p->prev` is still old — that line is fine, but it then sets `X->prev=p->prev` which is still correct, yet it patches `p->prev->next` first using stale ordering that works only by luck; the subtle bug is it never guarantees X's links exist before redirecting — ordering is fragile. B destroys `p->prev` on the very first line, so `X->prev=p->prev` reads the wrong (already-updated) value. D corrupts `p->next`.
    *Exam takeaway:* In DLL insertion, wire the *new* node's two pointers first, then redirect the neighbours; never overwrite a pointer you still need to read.

---

### Stacks & Queues

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    A stack undergoes: push(1), push(2), pop, push(3), push(4), pop, pop, push(5). What is the final stack contents (bottom→top)?

    - A. 1, 5
    - B. 1, 3, 5
    - C. 1, 5 (top)
    - D. 5

!!! solution "Solution"
    **Answer: A.** Trace: push1→[1]; push2→[1,2]; pop→[1] (removed 2); push3→[1,3]; push4→[1,3,4]; pop→[1,3] (removed 4); pop→[1] (removed 3); push5→[1,5]. Final bottom→top = **1, 5**.
    B leaves 3 in (miscounts the two consecutive pops). C is a duplicate label of A but written ambiguously — A is the canonical form. D drops the 1 (over-pops).
    *Exam takeaway:* Track the stack as an explicit list top-to-bottom; each pop removes exactly the current top. Consecutive pops compound.

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    Convert infix `A + B * C - D / E` to postfix (usual precedence: `*`,`/` over `+`,`-`; left-associative).

    - A. A B C * + D E / -
    - B. A B + C * D E / -
    - C. A B C + * D E - /
    - D. A B C * D E / + -

!!! solution "Solution"
    **Answer: A.** `B*C` → `B C *`; combine with A: `A B C * +`. `D/E` → `D E /`. Final subtraction of the two groups: `A B C * + D E / -`. 
    B multiplies `(A+B)` by C — wrong precedence. C misgroups additions. D changes the operator order so `+` and `-` apply to the wrong operands (it computes `(ABC*) + (DE/)` then `-`, wrong structure).
    *Exam takeaway:* Postfix places each operator immediately after its two operands; higher-precedence subexpressions collapse first. Verify by rebuilding the expression tree.

!!! question "Q11 [L3] [PYQ-INSPIRED]"
    Evaluate the postfix expression `6 2 3 + - 4 *`.

    - A. -20
    - B. 4
    - C. 20
    - D. -4

!!! solution "Solution"
    **Answer: B.** Push 6, 2, 3. `+` → pop 3,2 → 2+3=5, push → [6,5]. `-` → pop 5 then 6, compute left−right = 6−5=1, push → [1]. Push 4 → [1,4]. `*` → 1×4 = **4**.
    Order matters for `-`: the operand pushed first (6) is the left operand, so `6 − 5 = 1`, then `1 × 4 = 4`. A (−20) reverses the subtraction to `5−6`; C (20) drops a sign; D (−4) flips the final product's sign.
    *Exam takeaway:* For non-commutative operators in postfix, the *deeper* stack element is the left operand. Pop `b` (top) then `a`; compute `a − b`.

!!! question "Q12 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A queue is implemented with two stacks S1 (in) and S2 (out): enqueue pushes to S1; dequeue pops S2, refilling S2 from S1 when S2 is empty. Operations: enq(1), enq(2), deq, enq(3), deq, deq. What is the dequeue output order?

    - A. 1, 2, 3
    - B. 1, 3, 2
    - C. 3, 2, 1
    - D. 2, 1, 3

!!! solution "Solution"
    **Answer: A.** A two-stack queue preserves FIFO. enq1,enq2 → S1=[1,2]. deq: S2 empty, pour S1→S2 = [2,1] (top 1), pop → **1**. enq3 → S1=[3]. deq: S2=[2] non-empty, pop → **2**. deq: S2 empty, pour S1→S2=[3], pop → **3**. Output **1,2,3**.
    B/C/D violate FIFO — the amortized two-stack construction is specifically designed to yield insertion order regardless of interleaving.
    *Exam takeaway:* The two-stack queue gives amortized O(1) dequeue; each element is moved between stacks at most once. Output is always FIFO.

!!! question "Q13 [L3] [PYQ-INSPIRED]"
    A **circular** queue of capacity 5 uses `front` and `rear` indices with the "leave one slot empty" full test `(rear+1)%5 == front`. Starting empty (front=rear=0), after enqueuing 4 elements, what are (front, rear) and is the queue considered full?

    - A. front=0, rear=4, full
    - B. front=0, rear=4, not full
    - C. front=1, rear=4, full
    - D. front=0, rear=3, not full

!!! solution "Solution"
    **Answer: A.** With this convention, enqueue writes at `rear` then advances `rear=(rear+1)%5`. After 4 enqueues rear=4, front=0. Full test: `(rear+1)%5 = (4+1)%5 = 0 == front(0)` → **full**. Capacity 5 with one wasted slot holds 4 elements, so it is full.
    B says not full despite the test firing. C mis-advances front (front only moves on dequeue). D undercounts enqueues.
    *Exam takeaway:* The "sacrifice one slot" scheme distinguishes full from empty; a size-5 array then holds only 4 elements. Alternatively keep an explicit count to use all 5 slots.

---

### Trees, BST & AVL

!!! question "Q14 [L2] [PYQ-INSPIRED]"
    A binary tree has preorder `A B D E C F` and inorder `D B E A C F`. What is its postorder?

    - A. D E B F C A
    - B. D B E F C A
    - C. D E B C F A
    - D. E D B F C A

!!! solution "Solution"
    **Answer: A.** Preorder root = A. Inorder splits: left = `D B E`, right = `C F`. Recurse left (pre `B D E`, in `D B E`): root B, left `D`, right `E`. Right subtree (pre `C F`, in `C F`): root C, right child F. Postorder = (left) (right) root = `D E B` + `F C` + `A` = **D E B F C A**.
    B/C/D scramble subtree order. Postorder always emits the root last.
    *Exam takeaway:* Preorder gives roots; inorder splits left/right. Build recursively, then read postorder as left-right-root.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    Insert keys 50, 30, 70, 20, 40, 60, 80 into an empty BST, then delete 50 using the **inorder successor** replacement rule. What is the new root's key?

    - A. 40
    - B. 60
    - C. 70
    - D. 30

!!! solution "Solution"
    **Answer: B.** The BST root is 50 with left subtree {30,20,40} and right {70,60,80}. Deleting 50 (two children) replaces it with its inorder successor = smallest key in the right subtree = **60**. 60 has no left child, so it is spliced out and becomes the new root.
    A (40) is the inorder *predecessor*, used by the other convention. C (70) would be wrong — 70 is not the successor. D (30) is the left child, irrelevant to successor deletion.
    *Exam takeaway:* Inorder successor of a node with a right subtree = leftmost node of that right subtree. Predecessor = rightmost of the left subtree.

!!! question "Q16 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Insert 10, 20, 30 into an empty AVL tree. After inserting 30 the tree is unbalanced at the root (10). Which rotation restores balance and what is the resulting root?

    - A. LL rotation, root 20
    - B. RR (left) rotation, root 20
    - C. LR rotation, root 20
    - D. RL rotation, root 30

!!! solution "Solution"
    **Answer: B.** Inserting 10→20→30 creates a right-right chain (balance factor of node 10 becomes −2 with the heavy child on its right's right). The fix is a single **left rotation** (commonly called the RR case). 20 rises to the root with children 10 (left) and 30 (right).
    A (LL) is the mirror case for a left-left chain. C (LR) and D (RL) are the double-rotation cases for zig-zag insertions, not this straight chain.
    *Exam takeaway:* Right-Right imbalance ⇒ single left rotation; Left-Left ⇒ single right rotation. LR/RL are for bent (zig-zag) paths and need two rotations.

!!! question "Q17 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Keys 3, 2, 1, 4, 5, 6, 7 are inserted one-by-one into an initially empty AVL tree. What is the height of the final AVL tree (a single node has height 0)?

    - A. 1
    - B. 2
    - C. 3
    - D. 4

!!! solution "Solution"
    **Answer: B.** Trace: insert 3,2 fine. Insert 1 → LL at 3 → right-rotate → root 2, children 1 and 3. Insert 4 → under 3. Insert 5 → RR at 3 → left-rotate → subtree root 4 (children 3,5); tree root 2 with left 1, right 4(3,5). Insert 6 → RR at 4 (right-heavy) → rotation lifts 4 to root: root 4, left 2(1,3), right 5(_,6). Insert 7 → RR at 5 → left-rotate → 6 with children 5,7. Final: root 4, left 2(1,3), right 6(5,7) — a perfectly balanced tree of 7 nodes, height **2**.
    A too shallow for 7 nodes (max 3 nodes). C/D would mean AVL failed to rebalance.
    *Exam takeaway:* An AVL tree with 7 nodes has height exactly 2 (perfect binary tree levels 0–2 = 1+2+4 = 7 nodes). AVL keeps height Θ(log n).

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    In a BST, an inorder traversal yields keys in which order, and what does this let you detect in O(n)?

    - A. Descending; detect duplicates only
    - B. Ascending sorted order; detect if a tree is a valid BST
    - C. Level order; detect height
    - D. Random order; nothing useful

!!! solution "Solution"
    **Answer: B.** Inorder traversal of a BST visits left–root–right, producing keys in **ascending sorted order**. Consequently, doing an inorder walk and checking that each key exceeds the previous validates the BST property in O(n).
    A is backwards (that would be reverse-inorder). C confuses traversal types. D is false — inorder is highly structured for BSTs.
    *Exam takeaway:* "Inorder of BST = sorted" is a workhorse fact: it underlies BST validation, kth-smallest queries, and BST→sorted-array conversion.

---

### Heaps & Priority Queues

!!! question "Q19 [L2] [PYQ-INSPIRED]"
    Insert 40, 60, 20, 10, 50, 30 one at a time into an initially empty **max-heap** (array-based, sift-up). What is the array after all insertions (index 0 = root)?

    - A. [60, 50, 30, 10, 40, 20]
    - B. [60, 50, 20, 10, 40, 30]
    - C. [60, 40, 30, 10, 50, 20]
    - D. [60, 50, 30, 40, 10, 20]

!!! solution "Solution"
    **Answer: A.** Trace sift-up: [40] → insert60 → [60,40] → insert20 → [60,40,20] → insert10 → [60,40,20,10] → insert50: place at idx4, parent idx1=40<50 swap → [60,50,20,10,40]; parent idx0=60>50 stop → insert30: place idx5, parent idx2=20<30 swap → [60,50,30,10,40,20]; parent idx1=50>30 stop. Final **[60,50,30,10,40,20]**.
    B keeps 20 above 30 (missed the last sift-up swap). C/D have wrong parent-child placements.
    *Exam takeaway:* On insertion, place at the next free leaf then sift up while it exceeds its parent (max-heap). Only the path to the root is touched: O(log n).

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Given max-heap array `[90, 70, 80, 30, 40, 60, 50]`, perform one **extract-max**. What is the resulting array?

    - A. [80, 70, 50, 30, 40, 60]
    - B. [80, 70, 60, 30, 40, 50]
    - C. [70, 40, 80, 30, 50, 60]
    - D. [80, 70, 60, 50, 40, 30]

!!! solution "Solution"
    **Answer: B.** Remove root 90, move last element 50 to root: [50,70,80,30,40,60]. Sift down: children 70(idx1),80(idx2); largest is 80, swap → [80,70,50,30,40,60]; now 50 at idx2 has child 60(idx5), 60>50 swap → [80,70,60,30,40,50]. No more children. Final **[80,70,60,30,40,50]**.
    A stops sift-down one step early (leaves 50 above 60). C picks the wrong root replacement. D is a fully sorted array, not a single heapify result.
    *Exam takeaway:* Extract-max: swap root with last leaf, shrink size, sift the new root down along the larger-child path until the heap property holds.

!!! question "Q21 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Building a heap from an n-element array by the bottom-up **heapify** (Floyd's build-heap) method has what worst-case time complexity, and why is it better than n successive inserts?

    - A. O(n log n); same as inserts
    - B. O(n); inserts give O(n log n)
    - C. O(log n); inserts give O(n)
    - D. O(n²); inserts give O(n log n)

!!! solution "Solution"
    **Answer: B.** Bottom-up build-heap runs sift-down on each internal node; nodes near the bottom (the majority) do O(1) work, and the cost sums to Σ (height × count) = O(n). Successive insertion sift-ups cost O(log n) each for the nodes near the bottom (the majority), summing to O(n log n).
    A/C/D misstate the build-heap bound. The key is that most nodes are shallow, so sift-*down* work is dominated by the cheap lower levels.
    *Exam takeaway:* Floyd's O(n) build-heap beats n inserts because sift-down cost is bounded by node *height* (small for most nodes), whereas insertion sift-up cost is bounded by *depth* (large for most nodes).

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    In a 0-indexed binary heap array of size n, the parent of index i and the children of index i are:

    - A. parent ⌊(i−1)/2⌋; children 2i+1, 2i+2
    - B. parent ⌊i/2⌋; children 2i, 2i+1
    - C. parent ⌊(i+1)/2⌋; children 2i−1, 2i
    - D. parent 2i; children ⌊i/2⌋, ⌊i/2⌋+1

!!! solution "Solution"
    **Answer: A.** For a **0-indexed** array: parent(i) = ⌊(i−1)/2⌋, left(i) = 2i+1, right(i) = 2i+2.
    B is the **1-indexed** convention (parent ⌊i/2⌋, children 2i, 2i+1) — correct only if the array starts at index 1. C/D are simply wrong. Watch the indexing base carefully.
    *Exam takeaway:* Memorize both conventions. 0-indexed: (2i+1, 2i+2); 1-indexed: (2i, 2i+1). A single index error corrupts the whole heap.

---

### Hashing

!!! question "Q23 [L3] [PYQ-INSPIRED]"
    Insert keys 12, 22, 32, 42 into a hash table of size 10 using `h(k)=k mod 10` and **linear probing**. How many total probes (including the initial slot check) does inserting all four keys take?

    - A. 4
    - B. 7
    - C. 10
    - D. 6

!!! solution "Solution"
    **Answer: C.** All keys hash to slot 2. Insert 12: 1 probe (slot 2 free). Insert 22: slot2 taken, slot3 free → 2 probes. Insert 32: slots 2,3 taken, slot4 free → 3 probes. Insert 42: slots 2,3,4 taken, slot5 free → 4 probes. Total = 1+2+3+4 = **10 probes**.
    A counts only successful placements (1 each). B/D miscount the probe sequence. This is the pathological clustering case where all keys collide.
    *Exam takeaway:* Linear probing on colliding keys forms a contiguous cluster; the i-th colliding insert costs i probes, giving 1+2+…+m total. Primary clustering degrades performance.

!!! question "Q24 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A hash table of size 7 with `h(k)=k mod 7` uses **quadratic probing** with probe sequence `(h(k) + i²) mod 7` for i=0,1,2,…. Insert 15 then 22 then 8. Where does 8 land? (15 mod 7 = 1, 22 mod 7 = 1, 8 mod 7 = 1)

    - A. slot 1
    - B. slot 2
    - C. slot 5
    - D. slot 3

!!! solution "Solution"
    **Answer: C.** All three hash to 1. Insert 15 → slot 1 (i=0). Insert 22 → i=0 slot1 taken; i=1 (1+1)=2 free → slot 2. Insert 8 → i=0 slot1 taken; i=1 slot2 taken; i=2 (1+4)=5 mod 7 = 5, free → **slot 5**.
    A/B/D stop at occupied slots. Quadratic probing jumps by 1,4,9,… mod m, spreading probes to avoid the primary clustering of linear probing.
    *Exam takeaway:* Quadratic probing offset is i² (not i). It mitigates primary clustering but can fail to find an empty slot unless the table is <½ full and m is prime.

!!! question "Q25 [L3] [PYQ-INSPIRED]"
    With **separate chaining** and a table of size 5, `h(k)=k mod 5`, insert 5, 10, 15, 7, 12. What is the length of the longest chain?

    - A. 1
    - B. 2
    - C. 3
    - D. 5

!!! solution "Solution"
    **Answer: C.** Slots: 5,10,15 all → slot 0 (chain length 3). 7 → slot 2, 12 → slot 2 (chain length 2). Longest chain is slot 0 with **3** elements.
    A ignores collisions. B counts slot 2's chain, not the longest. D wrongly assumes all five collide.
    *Exam takeaway:* In separate chaining, colliding keys form a linked list in the same bucket; search cost is proportional to the longest chain (load factor α on average).

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    The **load factor** α of a hash table with n items and m slots is n/m. For open addressing, why must α stay below 1, and what happens to expected probes as α → 1?

    - A. α can exceed 1; probes stay constant
    - B. α < 1 required; expected probes grow roughly as 1/(1−α), exploding near 1
    - C. α < 0.5 always required; probes are always O(1)
    - D. α is irrelevant to performance

!!! solution "Solution"
    **Answer: B.** In open addressing every item occupies a distinct slot, so n ≤ m ⇒ α ≤ 1; at α=1 the table is full. Expected probes for an unsuccessful search under uniform hashing ≈ 1/(1−α), which **explodes** as α→1 (e.g. α=0.9 ⇒ ~10 probes).
    A is false for open addressing (chaining can exceed α=1, but not open addressing). C is a practical rule of thumb, not a hard requirement. D is plainly wrong.
    *Exam takeaway:* Open addressing needs α<1 and is typically resized around α≈0.7. Separate chaining tolerates α>1 but degrades linearly with α.

---

### BFS & DFS Traversal Order

!!! question "Q27 [L3] [PYQ-INSPIRED]"
    A graph has adjacency lists (neighbours in ascending order): 1:[2,3], 2:[1,4,5], 3:[1,6], 4:[2], 5:[2,6], 6:[3,5]. **BFS from vertex 1** (queue-based, push neighbours in list order). Give the visit order.

    - A. 1 2 3 4 5 6
    - B. 1 2 3 5 4 6
    - C. 1 3 2 6 4 5
    - D. 1 2 4 5 3 6

!!! solution "Solution"
    **Answer: A.** Visit 1, enqueue 2,3. Dequeue 2 → enqueue 4,5 (1 visited). Dequeue 3 → enqueue 6. Dequeue 4 (nothing new). Dequeue 5 → 6 already queued. Dequeue 6. Order: **1 2 3 4 5 6**.
    B/C reorder neighbours. D is a DFS-like order. BFS explores level by level: level0={1}, level1={2,3}, level2={4,5,6}.
    *Exam takeaway:* BFS with a FIFO queue yields nondecreasing distance from the source; ties broken by adjacency-list order.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    Same graph as Q27. **DFS from vertex 1** (recursive, visit neighbours in ascending order). Give the visit order.

    - A. 1 2 4 5 6 3
    - B. 1 2 3 4 5 6
    - C. 1 2 4 5 3 6
    - D. 1 3 6 5 2 4

!!! solution "Solution"
    **Answer: A.** DFS(1): visit 1 → go to 2. DFS(2): neighbours 1(done),4,5 → go to 4. DFS(4): only 2(done) → back. Go to 5. DFS(5): 2(done),6 → go to 6. DFS(6): 3,5(done) → go to 3. DFS(3): 1(done),6(done) → back. Order: **1 2 4 5 6 3**.
    B is BFS order. C/D take neighbours out of order or backtrack incorrectly. The deep-first descent 1→2→4 (dead end) →5→6→3 is the signature of DFS.
    *Exam takeaway:* DFS dives as deep as possible before backtracking; ties by adjacency order. Contrast with BFS's level-by-level expansion.

!!! question "Q29 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A **directed** acyclic graph has edges: A→B, A→C, B→D, C→D, D→E. How many distinct valid **topological orderings** exist?

    - A. 1
    - B. 2
    - C. 3
    - D. 4

!!! solution "Solution"
    **Answer: B.** A must come first (only source); E last (only sink); D before E and after both B and C. B and C are independent (neither precedes the other), so they can appear in either relative order: A **B C** D E or A **C B** D E. That is **2** orderings.
    A ignores the B/C freedom. C/D overcount — D is pinned after both B and C, and E is pinned last, so only the B–C swap creates variety.
    *Exam takeaway:* Count topological orderings by finding the independent (mutually unordered) vertices; each independent pair with no path between them multiplies the arrangements.

!!! question "Q30 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Which statement about the DFS classification of edges in a **directed** graph is TRUE?

    - A. A back edge exists iff the graph has a cycle
    - B. Cross edges can go from a later-discovered to an earlier-finished tree
    - C. Forward edges create cycles
    - D. Tree edges can form a cycle

!!! solution "Solution"
    **Answer: A.** In a directed graph, DFS finds a **back edge** (an edge to an ancestor still on the recursion stack, i.e. "gray") if and only if the graph contains a directed cycle. This is the basis of cycle detection.
    B misstates cross-edge direction (cross edges go between subtrees, typically from a later-started vertex to an already-finished one — but the phrasing "later-discovered to earlier-finished" is the normal case, yet the definitive true statement is A). C is false (forward edges skip down the same tree, no cycle). D is false — tree edges form the DFS forest, which is acyclic.
    *Exam takeaway:* Directed cycle ⇔ back edge in DFS. Track vertex colors (white/gray/black); an edge to a gray vertex is a back edge.

---

### Shortest Paths & MST

!!! question "Q31 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Run **Dijkstra** from S on: S→A(4), S→B(1), B→A(2), A→C(3), B→C(6). What are the final shortest distances to A and C?

    - A. A=4, C=7
    - B. A=3, C=6
    - C. A=3, C=7
    - D. A=4, C=6

!!! solution "Solution"
    **Answer: B.** Init dist S=0. Relax from S: A=4, B=1. Pick B (min=1): via B, A=min(4, 1+2)=3; C=min(∞, 1+6)=7. Pick A (dist3): C=min(7, 3+3)=**6**. Pick C=6. Final A=**3**, C=**6**.
    A ignores the cheaper S→B→A path (2-hop beats direct 4). C keeps the stale C=7. D keeps stale A=4.
    *Exam takeaway:* Dijkstra settles vertices in nondecreasing distance; a longer direct edge can be beaten by a cheaper multi-hop path found via an earlier-settled node. Relax all outgoing edges when a vertex is finalized.

!!! question "Q32 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Why does standard Dijkstra fail on graphs with **negative edge weights**, and which algorithm handles them (no negative cycle)?

    - A. It doesn't fail; Dijkstra handles negatives fine
    - B. Once a vertex is finalized a later negative edge could shorten it, but Dijkstra never revisits it; Bellman–Ford handles negatives
    - C. Negative edges cause infinite loops in Dijkstra; use BFS
    - D. Dijkstra fails only on negative cycles; Prim's fixes it

!!! solution "Solution"
    **Answer: B.** Dijkstra's correctness relies on the greedy invariant that once a vertex is extracted with minimum tentative distance, that distance is final. A **negative edge encountered later** could offer a shorter path to an already-finalized vertex, but Dijkstra never reopens it — giving a wrong answer. **Bellman–Ford** relaxes all edges V−1 times and tolerates negative edges (and detects negative cycles).
    A is false. C confuses negatives with negative *cycles* (which do cause unboundedness, not loops in Dijkstra). D is wrong: Dijkstra fails on plain negative edges, and Prim's is for MST, not shortest paths.
    *Exam takeaway:* Negative edges (not just cycles) break Dijkstra's greedy finalization. Use Bellman–Ford (O(VE)) for negatives; it also flags negative cycles via a V-th relaxation pass.

!!! question "Q33 [L4] [GATE PYQ — SUPPLEMENTARY]"
    **Bellman–Ford** needs how many edge-relaxation passes over all edges to guarantee shortest paths in a graph with V vertices (no negative cycle), and how is a negative cycle detected?

    - A. V passes; cycle if pass V changes nothing
    - B. V−1 passes; a further (V-th) pass that still relaxes some edge signals a negative cycle
    - C. E passes; cycle if any distance is negative
    - D. log V passes; cycle if a distance overflows

!!! solution "Solution"
    **Answer: B.** A shortest path has at most V−1 edges, so **V−1** full passes suffice to propagate all distances. Running one more pass: if any edge can still be relaxed (distance decreases), a **negative-weight cycle** is reachable.
    A off by one on the guarantee. C confuses total edges with passes; a single negative edge does not imply a negative cycle. D is fabricated.
    *Exam takeaway:* Bellman–Ford = V−1 relaxation rounds (O(VE)); the optional V-th round is the negative-cycle detector.

!!! question "Q34 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Find the **MST weight** using Kruskal on edges: (A-B,1), (B-C,2), (A-C,3), (C-D,4), (B-D,5). (4 vertices A,B,C,D.)

    - A. 6
    - B. 7
    - C. 10
    - D. 8

!!! solution "Solution"
    **Answer: B.** Sort edges: AB1, BC2, AC3, CD4, BD5. Add AB(1) — forest {A,B}. Add BC(2) — {A,B,C}. AC(3) would cycle (A,C both in set) — skip. Add CD(4) — {A,B,C,D}, 3 edges for 4 vertices, done. MST weight = 1+2+4 = **7**.
    A drops CD (leaves D disconnected). C sums everything. D adds a wrong edge (e.g. keeps AC).
    *Exam takeaway:* Kruskal adds cheapest edges that don't form a cycle (union-find check), stopping at V−1 edges. Skip any edge whose endpoints are already connected.

!!! question "Q35 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Run **Prim's** from A on the same graph (edges AB1, BC2, AC3, CD4, BD5). In what order are edges added to the MST?

    - A. AB, BC, CD
    - B. AB, AC, CD
    - C. AB, BC, BD
    - D. AC, BC, CD

!!! solution "Solution"
    **Answer: A.** Start tree={A}. Cheapest edge leaving {A}: AB(1) → add, tree={A,B}. Cheapest crossing edge from {A,B}: BC(2) beats AC(3), BD(5) → add BC, tree={A,B,C}. Crossing edges to D: CD(4) beats BD(5) → add CD. Order **AB, BC, CD** (weight 7, matching Kruskal).
    B picks AC over BC (suboptimal). C picks BD over CD. D starts with the wrong first edge (AC isn't cheapest from A).
    *Exam takeaway:* Prim's grows one tree, always adding the minimum-weight edge crossing the cut (tree vs. rest). Different order from Kruskal, but same total weight for a unique MST.

---

### Sorting: Counts & Comparisons

!!! question "Q36 [L3] [PYQ-INSPIRED]"
    How many **swaps** does selection sort perform on the array `[5, 1, 4, 2, 8]` (ascending), counting a swap even when an element swaps with itself?

    - A. 2
    - B. 3
    - C. 4
    - D. 5

!!! solution "Solution"
    **Answer: C.** Selection sort does exactly n−1 = 4 swaps (one per pass, placing each minimum), if we count the self-swap. Trace: pass1 min=1 at idx1, swap idx0↔1 → [1,5,4,2,8]. pass2 min=2 at idx3, swap idx1↔3 → [1,2,4,5,8]. pass3 min=4 at idx2, swap with itself → [1,2,4,5,8]. pass4 min=5 at idx3, self-swap. Total = **4** swaps.
    If self-swaps are *not* counted, the answer would be 2 (only passes 1 and 2 move data) — read the question's convention. Here self-swaps count, so C.
    *Exam takeaway:* Selection sort always makes ≤ n−1 swaps (its selling point: minimal writes), but Θ(n²) comparisons regardless of input.

!!! question "Q37 [L3] [PYQ-INSPIRED]"
    The number of **inversions** in `[3, 1, 2]` equals the number of swaps performed by which sort, and equals:

    - A. 3; bubble sort
    - B. 2; bubble sort
    - C. 2; selection sort
    - D. 1; insertion sort

!!! solution "Solution"
    **Answer: B.** Inversions (pairs i<j with A[i]>A[j]): (3,1) and (3,2) → **2** inversions. Bubble sort (and insertion sort) performs exactly one adjacent swap per inversion, so it does **2** swaps. Pair (1,2) is in order.
    A miscounts inversions as 3. C: selection sort's swap count is unrelated to inversions. D undercounts.
    *Exam takeaway:* Adjacent-swap sorts (bubble, insertion) perform exactly (#inversions) swaps. Inversion count = a measure of "sortedness"; nearly sorted ⇒ few inversions ⇒ fast insertion sort.

!!! question "Q38 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Quicksort with the **last element as pivot** is run on an **already-sorted** array of n distinct elements. What is its time complexity and why?

    - A. O(n log n); balanced partitions
    - B. O(n²); every partition is maximally unbalanced (size n−1 and 0)
    - C. O(n); array already sorted
    - D. O(log n); pivot is optimal

!!! solution "Solution"
    **Answer: B.** With the last element as pivot on sorted input, every partition puts all remaining elements on one side (pivot is the max), giving splits of size (n−1, 0). The recurrence T(n)=T(n−1)+O(n) = **O(n²)** — the worst case.
    A holds only with good pivots (e.g. median-of-three or random). C is false — quicksort doesn't detect sortedness. D is impossible for a comparison sort.
    *Exam takeaway:* Naive-pivot quicksort degrades to O(n²) on sorted/reverse-sorted data. Randomized or median-of-three pivoting restores expected O(n log n).

!!! question "Q39 [L3] [PYQ-INSPIRED]"
    Which sorting algorithms are **stable** in their standard form?

    - A. Quicksort and heapsort
    - B. Merge sort and insertion sort
    - C. Selection sort and heapsort
    - D. Heapsort and merge sort

!!! solution "Solution"
    **Answer: B.** **Merge sort** (with `≤` on the merge) and **insertion sort** preserve the relative order of equal keys — they are stable. Quicksort (standard partition), heapsort, and selection sort are **not** stable because they move elements across long distances, potentially reordering equal keys.
    A, C, D all pair an unstable sort (quicksort/heapsort/selection) into the answer.
    *Exam takeaway:* Stable: insertion, merge, bubble, counting/radix. Unstable (standard): selection, quicksort, heapsort, shell. Stability matters for multi-key sorting.

!!! question "Q40 [L4] [GATE PYQ — SUPPLEMENTARY]"
    In the first partition of Lomuto's quicksort on `[7, 2, 9, 3, 5]` with pivot = last element (5), what is the array after partitioning and the pivot's final index?

    - A. [2, 3, 5, 7, 9]; index 2
    - B. [2, 3, 5, 9, 7]; index 2
    - C. [7, 2, 9, 3, 5]; index 4
    - D. [3, 2, 5, 7, 9]; index 2

!!! solution "Solution"
    **Answer: A.** Lomuto with pivot 5, i=−1. j=0: 7>5 skip. j=1: 2≤5, i=0, swap a[0]↔a[1] → [2,7,9,3,5]. j=2: 9>5 skip. j=3: 3≤5, i=1, swap a[1]↔a[3] → [2,3,9,7,5]. End: swap a[i+1]=a[2] (value 9) with pivot a[4] (value 5) → **[2,3,5,7,9]**, pivot at **index 2**.
    Elements ≤5 (namely 2,3) sit left of index 2; elements >5 (7,9) sit right. B has the two sides in the wrong internal order for this trace; C is unpartitioned; D swaps the wrong indices.
    *Exam takeaway:* Lomuto scans with j, advances a boundary i for each element ≤ pivot, then swaps the pivot into position i+1. Only the ≤/> split is guaranteed — the two sides are not necessarily internally sorted (they happen to be here).

---

### Recurrences & Master Theorem

!!! question "Q41 [L3] [PYQ-INSPIRED]"
    Solve `T(n) = 2T(n/2) + n` with T(1)=1 (Master Theorem).

    - A. Θ(n)
    - B. Θ(n log n)
    - C. Θ(n²)
    - D. Θ(log n)

!!! solution "Solution"
    **Answer: B.** Here a=2, b=2, f(n)=n. Compute n^(log_b a) = n^(log₂2) = n¹ = n. Since f(n)=n = Θ(n^(log_b a)), we are in **Case 2**: T(n)=Θ(n^(log_b a) · log n) = **Θ(n log n)**. (This is merge sort's recurrence.)
    A ignores the log factor. C would need f(n) growing like n² (Case 3). D is far too small.
    *Exam takeaway:* Master Theorem Case 2 (f matches n^(log_b a)) adds a log n factor. Memorize: 2T(n/2)+n ⇒ n log n.

!!! question "Q42 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Solve `T(n) = 4T(n/2) + n` (T(1)=1).

    - A. Θ(n)
    - B. Θ(n log n)
    - C. Θ(n²)
    - D. Θ(n² log n)

!!! solution "Solution"
    **Answer: C.** a=4, b=2 ⇒ n^(log₂4) = n². f(n)=n grows slower than n² (n = O(n^(2−ε))), so **Case 1**: T(n)=Θ(n^(log_b a)) = **Θ(n²)**. The leaf level dominates.
    A/B underestimate. D would require Case 2 (f = Θ(n²)), but here f=n, so no log factor.
    *Exam takeaway:* Case 1 (f polynomially smaller than n^(log_b a)) ⇒ the recursion-tree leaves dominate, answer = Θ(n^(log_b a)).

!!! question "Q43 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Solve `T(n) = T(n/2) + 1` (T(1)=1). This is the binary-search recurrence.

    - A. Θ(log n)
    - B. Θ(n)
    - C. Θ(n log n)
    - D. Θ(1)

!!! solution "Solution"
    **Answer: A.** a=1, b=2 ⇒ n^(log₂1) = n⁰ = 1. f(n)=1 = Θ(1) = Θ(n^(log_b a)) → **Case 2**: T(n)=Θ(1 · log n) = **Θ(log n)**. Intuitively, the problem halves each step with O(1) work, giving log₂n levels.
    B/C overestimate. D forgets that there are log n levels, each costing O(1).
    *Exam takeaway:* T(n)=T(n/2)+O(1) ⇒ Θ(log n) (binary search). Contrast with T(n)=2T(n/2)+O(1) ⇒ Θ(n).

!!! question "Q44 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Solve `T(n) = 2T(n/2) + n log n` (T(1)=1). (Master Theorem's plain cases don't directly apply — use the extended Case 2.)

    - A. Θ(n log n)
    - B. Θ(n log² n)
    - C. Θ(n² log n)
    - D. Θ(n log log n)

!!! solution "Solution"
    **Answer: B.** n^(log_b a) = n. f(n) = n log n = n · log¹n = n^(log_b a) · logⁿ¹. This is the extended Master Theorem Case 2 with k=1: T(n) = Θ(n · log^(k+1) n) = Θ(n · log²n) = **Θ(n log² n)**.
    A drops one log (only valid for +n). C/D are unrelated growth rates. Verify via recursion tree: each of log n levels contributes n·log n work near the top, summing to Θ(n log²n).
    *Exam takeaway:* When f(n)=n^(log_b a) · log^k n, Case 2 gives Θ(n^(log_b a) · log^(k+1) n). The +n log n driver adds a *second* log factor.

!!! question "Q45 [L4] [PYQ-INSPIRED]"
    Solve the substitution `T(n) = T(n−1) + n` with T(0)=0.

    - A. Θ(n)
    - B. Θ(log n)
    - C. Θ(n²)
    - D. Θ(2ⁿ)

!!! solution "Solution"
    **Answer: C.** Unrolling: T(n) = n + (n−1) + (n−2) + … + 1 = n(n+1)/2 = **Θ(n²)**. This decreasing (subtract-one) recurrence sums an arithmetic series.
    A ignores that each of n levels does O(k) work. B is far too small. D would need a *branching* recurrence like T(n)=2T(n−1).
    *Exam takeaway:* Subtract-and-conquer T(n)=T(n−1)+f(n) sums f over all levels: +n ⇒ Θ(n²), +1 ⇒ Θ(n). Always watch the driver term.

---

### Complexity: Worst / Average Case

!!! question "Q46 [L2] [PYQ-INSPIRED]"
    What is the **worst-case** time to search for a key in a hash table with separate chaining holding n keys?

    - A. O(1)
    - B. O(log n)
    - C. O(n)
    - D. O(n log n)

!!! solution "Solution"
    **Answer: C.** In the worst case every key hashes to the *same* bucket, forming one chain of length n; searching it is **O(n)**. Average case (uniform hashing, load factor α) is O(1+α) ≈ O(1), but the *worst* case is linear.
    A is the average case, not worst. B is BST/balanced-tree search. D is unrelated.
    *Exam takeaway:* Hash tables give O(1) *average* search but O(n) *worst* case (adversarial or degenerate hash). Balanced BSTs guarantee O(log n) worst case instead.

!!! question "Q47 [L3] [PYQ-INSPIRED]"
    Match the worst-case time for these operations. Which row is correct? (BST = unbalanced binary search tree)

    - A. BST search: O(log n); Array (unsorted) search: O(n)
    - B. BST search: O(n); Array (sorted) binary search: O(log n)
    - C. BST search: O(1); Hash insert: O(n)
    - D. BST search: O(n log n); Linked list search: O(1)

!!! solution "Solution"
    **Answer: B.** An **unbalanced** BST can degenerate to a linked list (insert sorted keys), so its worst-case search is **O(n)**. Binary search on a sorted array is **O(log n)**. Both parts of B are correct.
    A wrongly gives unbalanced BST O(log n) worst case (only balanced BSTs guarantee that). C/D contain impossible bounds (BST O(1) search, linked-list O(1) search).
    *Exam takeaway:* Distinguish *balanced* (AVL/red-black, O(log n) worst) from *plain* BST (O(n) worst). Sorted-array binary search is a reliable O(log n).

!!! question "Q48 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A **dynamic array** (like C++ vector) doubles capacity when full. Over n appends starting from capacity 1, what is the **amortized** cost per append and the total copying work?

    - A. O(n) amortized; O(n²) total
    - B. O(1) amortized; O(n) total copies
    - C. O(log n) amortized; O(n log n) total
    - D. O(n) amortized; O(2ⁿ) total

!!! solution "Solution"
    **Answer: B.** Doubling resizes at sizes 1,2,4,…,n, copying 1+2+4+…+n < 2n elements total — that is **O(n)** total copy work across all n appends, so **O(1) amortized** per append.
    A confuses a single worst-case resize (O(n)) with the amortized average. C/D misapply log/exponential. The geometric series is the key: total copies ≈ 2n, not n².
    *Exam takeaway:* Geometric (doubling) growth gives O(1) amortized append via the aggregate/potential method; the occasional O(n) resize is paid for by the cheap appends between resizes.

---

### Dynamic Programming Table Filling

!!! question "Q49 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Compute the **0/1 Knapsack** optimum for capacity W=5 with items (weight, value): (2,3), (3,4), (4,5), (5,6). Fill the DP table `dp[i][w]`. What is the maximum value?

    - A. 6
    - B. 7
    - C. 9
    - D. 10

!!! solution "Solution"
    **Answer: B.** With capacity 5, the best combination is items (2,3)+(3,4) = weight 5, value **7**. Check alternatives: item (5,6) alone = 6; item (4,5) alone = 5; (2,3)+(3,4)=7 is best; you cannot fit three items (min weights 2+3+4=9>5). Max = **7**.
    A takes the single heaviest item (5,6)=6, missing the 2+3 combo. C/D exceed the capacity constraint (would need weight >5).
    *Exam takeaway:* 0/1 knapsack DP: dp[i][w] = max(dp[i−1][w], value_i + dp[i−1][w−weight_i]). Each item is taken or skipped; no fractional pieces (that's the greedy fractional variant).

!!! question "Q50 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Find the **Longest Common Subsequence** length of `X = "ABCBDAB"` and `Y = "BDCAB"` via the LCS DP table.

    - A. 3
    - B. 4
    - C. 5
    - D. 2

!!! solution "Solution"
    **Answer: B.** The LCS is `"BCAB"` (or `"BDAB"`), length **4**. Verify "BCAB": B(pos2 in X)-C(pos3)-A(pos6)-B(pos7) appears in order in X, and B-C-A-B appears in order in Y ("**B**D**C**A**B**"). No length-5 subsequence is common (Y has only 5 chars and X lacks the needed order for all of BDCAB).
    A undercounts; C claims Y entirely is a subsequence of X (false — order fails); D is far too short.
    *Exam takeaway:* LCS DP: if X[i]=Y[j], dp[i][j]=dp[i−1][j−1]+1, else max(dp[i−1][j], dp[i][j−1]). LCS ≠ substring — characters need not be contiguous, only ordered.

!!! question "Q51 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Compute the **minimum edit (Levenshtein) distance** between `"CAT"` and `"CART"` (insert/delete/substitute each cost 1).

    - A. 1
    - B. 2
    - C. 3
    - D. 0

!!! solution "Solution"
    **Answer: A.** "CAT" → "CART" needs a single **insertion** of 'R' between A and T: C-A-**R**-T. Edit distance = **1**.
    B/C overcount (no substitutions or deletions are needed). D would mean the strings are identical. The DP table's bottom-right cell = 1.
    *Exam takeaway:* Edit-distance DP: dp[i][j] = dp[i−1][j−1] if chars match, else 1 + min(insert dp[i][j−1], delete dp[i−1][j], substitute dp[i−1][j−1]). One length difference with a common prefix/suffix ⇒ distance ≥ 1.

!!! question "Q52 [L5] [GATE PYQ — SUPPLEMENTARY]"
    **Matrix-chain multiplication**: matrices A₁(10×20), A₂(20×30), A₃(30×40). What is the minimum number of scalar multiplications, and does parenthesization matter here?

    - A. 18000; both parenthesizations equal
    - B. 18000; (A₁A₂)A₃ is optimal
    - C. 24000; A₁(A₂A₃) is optimal
    - D. 30000; parenthesization irrelevant

!!! solution "Solution"
    **Answer: B.** Two options. `(A₁A₂)A₃`: A₁A₂ costs 10·20·30 = 6000 giving a 10×30 matrix; then ×A₃: 10·30·40 = 12000; total = **18000**. `A₁(A₂A₃)`: A₂A₃ costs 20·30·40 = 24000 giving 20×40; then A₁×: 10·20·40 = 8000; total = 32000. The minimum is **18000** via **(A₁A₂)A₃**.
    A wrongly claims the two are equal (they differ: 18000 vs 32000). C picks the costlier grouping and misstates its cost. D ignores the large gap parenthesization creates.
    *Exam takeaway:* Matrix-chain DP: m[i][j] = min over k of m[i][k]+m[k+1][j] + p_{i−1}·p_k·p_j. Parenthesization can change the multiplication count dramatically; dimensions drive the choice.

---

*End of Extended Question Bank — 52 solved problems across arrays, linked lists, stacks/queues, trees, heaps, hashing, graphs, sorting, recurrences, complexity, and dynamic programming.*
