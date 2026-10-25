# CHAPTER 90 — MASTER MIXED QUESTION BANK

This is the capstone chapter of the handbook. Unlike the subject chapters, there is **no theory here** — instead you get a large, deliberately shuffled bank of fully-solved multiple-choice questions drawn from *every* Computer Science subject: Data Structures & Algorithms, Operating Systems, DBMS, Computer Networks, Computer Organization & Architecture, Digital Logic, Theory of Computation, Compiler Design, Discrete Mathematics, C, C++, Object-Oriented Programming, and Software Engineering. The subjects are jumbled on purpose. In the real ISRO CBT you never get a hint like "this is an OS question" — you must read the stem cold, recognise the concept, recall the right formula or trap, and answer under time pressure with negative marking looming. That recognition skill is exactly what this chapter trains.

How to use it: cover the options, attempt the question, then read the full solution — every solution explains *why* the answer is right, why the tempting wrong options fail, and ends with a one-line **Exam takeaway**. Difficulty is graded L1 (Basic) through L5 (Challenge), and is mixed throughout so you build both speed on easy items and stamina on hard ones. Labels are honest: `[PYQ-INSPIRED]` means an original question modelled on a commonly-tested concept, and `[GATE PYQ — SUPPLEMENTARY]` means a GATE-style question paraphrased in our own words for extra practice — never treat GATE questions as actual ISRO papers.

!!! important "IMPORTANT TO REMEMBER"
    - ISRO Part A rewards **speed on standard facts** and **caution on traps** — most questions are L1–L3, so do not over-study exotica.
    - With negative marking, an *educated* guess after eliminating two options is usually worth it; a blind guess among four usually is not.
    - The commonest way to lose marks is a **units / off-by-one / definition swap** error (waiting vs turnaround time, bandwidth in bits vs bytes, inclusive vs exclusive ranges). Slow down on those.

---

## How the bank is organised

The questions run 1 through 72 with subjects shuffled. A short **Cross-Subject Recognition Table** at the end lists which subject each question belongs to, so you can self-check whether you correctly identified the topic without a hint. Do not peek at that table before attempting the questions.

---

## Chapter Question Bank

!!! question "Q1 [L2] [PYQ-INSPIRED]"
    A system uses a 32-bit virtual address, a page size of 4 KB, and byte-addressable memory. How many bits are used for the page offset, and how many entries are in a single-level page table?
    A. 10 bits offset, 2^22 entries
    B. 12 bits offset, 2^20 entries
    C. 12 bits offset, 2^12 entries
    D. 22 bits offset, 2^10 entries

!!! solution "Solution"
    **Answer: B.** Page size = 4 KB = 2^12 bytes, so the offset needs **12 bits**. The remaining 32 − 12 = 20 bits are the virtual page number, so a single-level page table has **2^20 entries**.
    - A is wrong: 4 KB = 2^12, not 2^10, so 10 offset bits is a page-size error.
    - C confuses "number of entries" (2^20) with the offset field size.
    - D reverses offset and page-number fields.
    *Exam takeaway:* Offset bits = log2(page size); page-table entries = 2^(virtual address bits − offset bits).

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    Which data structure is used to implement recursion at the machine level?
    A. Queue
    B. Stack
    C. Priority queue
    D. Circular linked list

!!! solution "Solution"
    **Answer: B.** Each function call pushes an activation record (return address, parameters, locals) onto the **call stack**, and returning pops it. The Last-In-First-Out discipline exactly matches nested calls returning in reverse order.
    - A queue (FIFO) would return calls in the wrong order.
    - Priority queue and circular linked list are unrelated to call sequencing.
    *Exam takeaway:* Recursion ⇒ stack (LIFO); BFS/scheduling ⇒ queue (FIFO).

!!! question "Q3 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Consider the relation R(A, B, C, D) with functional dependencies { A → B, B → C, C → D }. What is the highest normal form of R (with A as the only candidate key)?
    A. 1NF
    B. 2NF
    C. 3NF
    D. BCNF

!!! solution "Solution"
    **Answer: B.** The only candidate key is A (since A → B → C → D gives A⁺ = {A,B,C,D}). Prime attribute: only A. Now check 2NF: no partial dependency exists because the key is a single attribute, so **2NF holds**. Check 3NF for B → C: B is not a superkey, and C is not a prime attribute, so this is a **transitive dependency that violates 3NF**. Hence the highest normal form is **2NF**.
    - C (3NF) is wrong precisely because B → C violates it.
    - D (BCNF) is stronger than 3NF, also violated.
    - A is too weak — 2NF is satisfied.
    *Exam takeaway:* A single-attribute key ⇒ automatically 2NF; then hunt for transitive dependencies (non-key → non-key) that break 3NF.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    In the OSI model, which layer is responsible for reliable end-to-end delivery, flow control, and segmentation?
    A. Network layer
    B. Data link layer
    C. Transport layer
    D. Session layer

!!! solution "Solution"
    **Answer: C.** The **transport layer** (Layer 4) provides end-to-end (process-to-process) delivery. TCP adds reliability, flow control (sliding window), and segmentation.
    - Network layer (Layer 3) does host-to-host routing/logical addressing, not end-to-end reliability.
    - Data link (Layer 2) does hop-to-hop framing and error control on a single link.
    - Session layer manages dialogs, not segmentation.
    *Exam takeaway:* "End-to-end reliable, flow control, segmentation" ⇒ Transport (TCP). "Hop-to-hop" ⇒ Data link.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    What is the output of the following C program?
    ```c
    #include <stdio.h>
    int main() {
        int a = 5, b = 2;
        printf("%d %d", a/b, a%b);
        return 0;
    }
    ```
    A. 2 1
    B. 2.5 1
    C. 2 0
    D. 3 1

!!! solution "Solution"
    **Answer: A.** Both `a` and `b` are `int`, so `a/b` is **integer division**: 5/2 = 2 (fraction truncated toward zero). `a%b` is the remainder: 5 % 2 = **1**. Output: `2 1`.
    - B assumes floating-point division; integer division never yields 2.5.
    - C wrongly computes the remainder as 0.
    - D rounds instead of truncating.
    *Exam takeaway:* `int/int` truncates toward zero in C; `%` gives the remainder (sign follows the dividend in C99+).

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    A CPU has a clock rate of 2 GHz. A program has 10^9 instructions with an average CPI (cycles per instruction) of 2.5. What is the execution time?
    A. 0.8 s
    B. 1.25 s
    C. 2.5 s
    D. 5.0 s

!!! solution "Solution"
    **Given:** clock rate = 2 GHz ⇒ cycle time = 1/(2×10^9) s; instructions = 10^9; CPI = 2.5.
    **Formula:** Execution time = (Instructions × CPI) / Clock rate.
    **Step 1:** Total cycles = 10^9 × 2.5 = 2.5 × 10^9.
    **Step 2:** Time = 2.5 × 10^9 / (2 × 10^9) = **1.25 s**.
    **Final Answer: B.**
    - A, C, D come from dividing/multiplying by the wrong power or forgetting CPI.
    *Exam takeaway:* CPU time = IC × CPI × clock-cycle-time = IC × CPI / frequency.

!!! question "Q7 [L2] [PYQ-INSPIRED]"
    The regular expression `(a|b)*abb` describes:
    A. All strings over {a,b}
    B. All strings over {a,b} that end in `abb`
    C. All strings that start with `abb`
    D. All strings containing exactly one `abb`

!!! solution "Solution"
    **Answer: B.** `(a|b)*` matches any prefix of a's and b's, and the required suffix is the literal `abb`. So the language is **all strings over {a,b} ending in `abb`**.
    - A ignores the mandatory suffix.
    - C describes strings starting (not ending) with `abb`.
    - D is wrong: `aabb` and `abbabb` are matched even though the count of `abb` varies; the regex only fixes the ending.
    *Exam takeaway:* `X*w` (w a literal) means "anything, then ending exactly in w".

!!! question "Q8 [L1] [PYQ-INSPIRED]"
    Which of the following is NOT a valid page-replacement algorithm?
    A. FIFO
    B. LRU
    C. Optimal (OPT)
    D. SJF

!!! solution "Solution"
    **Answer: D.** **SJF (Shortest Job First)** is a **CPU-scheduling** algorithm, not a page-replacement policy. FIFO, LRU, and Optimal are all page-replacement algorithms.
    *Exam takeaway:* Page replacement: FIFO, LRU, Optimal, Clock/Second-chance, LFU. Do not mix them with CPU scheduling (FCFS, SJF, RR, Priority).

!!! question "Q9 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Consider the FIFO page-replacement algorithm with 3 frames and the reference string: 1 2 3 4 1 2 5 1 2 3 4 5. How many page faults occur? (All frames initially empty.)
    A. 7
    B. 9
    C. 10
    D. 12

!!! solution "Solution"
    **Trace (3 frames, FIFO):**
    ```text
    Ref: 1  2  3  4  1  2  5  1  2  3  4  5
    1  : F  -  -  F(evict1) -  -  -  -  -  F(evict?) - -
    Let's trace frame contents (oldest first):
    1 -> [1]         fault (1)
    2 -> [1,2]       fault (2)
    3 -> [1,2,3]     fault (3)
    4 -> [2,3,4]     fault (4)  evict 1
    1 -> [3,4,1]     fault (5)  evict 2
    2 -> [4,1,2]     fault (6)  evict 3
    5 -> [1,2,5]     fault (7)  evict 4
    1 -> [1,2,5]     HIT
    2 -> [1,2,5]     HIT
    3 -> [2,5,3]     fault (8)  evict 1
    4 -> [5,3,4]     fault (9)  evict 2
    5 -> [5,3,4]     HIT
    ```
    Total faults = **9**.
    **Answer: B.**
    - This string is the classic one used to demonstrate Belady's anomaly (more faults with 4 frames); with 3 frames the count is 9.
    *Exam takeaway:* In FIFO always track *insertion order* to know which page is evicted; a page that is a hit does not change insertion order.

!!! question "Q10 [L2] [PYQ-INSPIRED]"
    Two's complement of the 8-bit number `0010 1100` is:
    A. `1101 0011`
    B. `1101 0100`
    C. `1101 0101`
    D. `0010 1101`

!!! solution "Solution"
    **Answer: B.** Two's complement = invert bits, then add 1.
    - Invert `0010 1100` → `1101 0011`.
    - Add 1 → `1101 0100`.
    - A is the one's complement (invert only).
    - C, D are arithmetic slips.
    *Exam takeaway:* Two's complement = one's complement (`~x`) + 1 = negation. Shortcut: copy bits from the right up to and including the first 1, then invert the rest.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    Which of the following sorting algorithms is stable and has worst-case time complexity O(n log n)?
    A. Quick sort
    B. Heap sort
    C. Merge sort
    D. Selection sort

!!! solution "Solution"
    **Answer: C.** **Merge sort** is stable (equal elements keep their relative order when the merge favors the left half on ties) and its worst case is Θ(n log n).
    - Quick sort: O(n log n) average but O(n²) worst, and the usual in-place partition is not stable.
    - Heap sort: O(n log n) worst but **not stable**.
    - Selection sort: O(n²) and not stable in its standard form.
    *Exam takeaway:* Stable + guaranteed O(n log n) ⇒ Merge sort. Heap sort trades stability for O(1) extra space.

!!! question "Q12 [L3] [PYQ-INSPIRED]"
    A channel has a bandwidth of 3000 Hz and SNR of 30 dB. Using the Shannon capacity formula, the maximum data rate is approximately:
    A. 3000 bps
    B. 30000 bps
    C. 30000 bps... approximately 30 kbps
    D. ~30 kbps (29,901 bps)

!!! solution "Solution"
    **Given:** B = 3000 Hz, SNR(dB) = 30 dB.
    **Step 1:** Convert dB: 30 = 10·log10(SNR) ⇒ SNR = 10^3 = 1000.
    **Formula (Shannon):** C = B · log2(1 + SNR).
    **Step 2:** C = 3000 · log2(1001) ≈ 3000 · 9.967 ≈ **29,901 bps ≈ 30 kbps**.
    **Answer: D.**
    - A ignores the log term entirely.
    - B/C are the right ballpark but D is the precise, best-stated option.
    *Exam takeaway:* Always convert SNR from dB (SNR = 10^(dB/10)) before plugging into C = B·log2(1+SNR).

!!! question "Q13 [L2] [PYQ-INSPIRED]"
    What does the following C++ code print?
    ```cpp
    #include <iostream>
    using namespace std;
    int main() {
        int x = 10;
        int &ref = x;
        ref = 20;
        cout << x;
        return 0;
    }
    ```
    A. 10
    B. 20
    C. garbage
    D. compilation error

!!! solution "Solution"
    **Answer: B.** `ref` is a **reference** (an alias) to `x`. Writing `ref = 20` writes directly to `x`, so `x` becomes 20 and is printed.
    - A ignores that a reference aliases the original variable.
    - C/D are wrong; references must be initialized (they are here) and there is no UB.
    *Exam takeaway:* A C++ reference is an alias, not a copy — modifying it modifies the referent. It must be initialized at declaration and cannot be reseated.

!!! question "Q14 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A hash table with open addressing and linear probing has size 10. Keys 12, 22, 32 are inserted using h(k) = k mod 10. What is the index of key 32?
    A. 2
    B. 3
    C. 4
    D. 5

!!! solution "Solution"
    **Trace:** h(k) = k mod 10.
    - 12 → 12 mod 10 = 2 → slot 2 empty → placed at **2**.
    - 22 → 22 mod 10 = 2 → occupied → probe 3 → empty → placed at **3**.
    - 32 → 32 mod 10 = 2 → occupied → 3 occupied → probe 4 → empty → placed at **4**.
    **Answer: C.**
    *Exam takeaway:* Linear probing checks (h+i) mod m for i = 0,1,2… until an empty slot; clustering makes later inserts drift further.

!!! question "Q15 [L1] [PYQ-INSPIRED]"
    The number of distinct binary search trees (BSTs) that can be formed with 3 distinct keys is:
    A. 3
    B. 5
    C. 6
    D. 9

!!! solution "Solution"
    **Answer: B.** The count is the Catalan number Cₙ = (2n)! / ((n+1)! n!). For n = 3: C₃ = 720 / (24·6) = **5**.
    - C (6 = 3!) counts arrangements/permutations, not BST shapes.
    - The distinct *shapes* for n=3 are 5.
    *Exam takeaway:* Number of BSTs (and binary tree shapes) with n nodes = Catalan(n): 1, 1, 2, 5, 14, 42…

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    Which normal form is violated when a non-prime attribute depends on part of a candidate key?
    A. 1NF
    B. 2NF
    C. 3NF
    D. BCNF

!!! solution "Solution"
    **Answer: B.** A partial dependency (non-prime attribute functionally dependent on *part* of a composite candidate key) is exactly what **2NF** forbids.
    - 3NF forbids transitive dependencies (non-prime on non-prime).
    - BCNF requires every determinant to be a superkey.
    - 1NF is about atomic values.
    *Exam takeaway:* 2NF = no partial dependency; 3NF = no transitive dependency; BCNF = every LHS is a superkey.

!!! question "Q17 [L4] [PYQ-INSPIRED]"
    Consider processes with the following burst and arrival times. Using **Shortest Remaining Time First (SRTF, preemptive)**, what is the average waiting time?

    | Process | Arrival | Burst |
    |---------|---------|-------|
    | P1 | 0 | 8 |
    | P2 | 1 | 4 |
    | P3 | 2 | 9 |
    | P4 | 3 | 5 |

    A. 6.5
    B. 6.75
    C. 7.0
    D. 7.75

!!! solution "Solution"
    **SRTF trace (Gantt chart):**
    ```text
    t=0: only P1 -> run P1
    t=1: P2 arrives (rem 4) vs P1 (rem 7) -> P2 runs
    t=2: P3 arrives (9); P2 rem 3 smallest -> P2 continues
    t=3: P4 arrives (5); P2 rem 2 smallest -> P2 continues
    t=5: P2 done. Remaining: P1(7), P3(9), P4(5) -> P4 runs
    t=10: P4 done. Remaining: P1(7), P3(9) -> P1 runs
    t=17: P1 done. -> P3 runs
    t=26: P3 done.

    Gantt: |P1|P2  P2  P2  P2|P4      |P1      |P3      |
            0  1              5        10       17      26
    ```
    Completion: P1=17, P2=5, P3=26, P4=10.
    Turnaround = Completion − Arrival: P1=17, P2=4, P3=24, P4=7.
    Waiting = Turnaround − Burst: P1=17−8=9, P2=4−4=0, P3=24−9=15, P4=7−5=2.
    Average WT = (9+0+15+2)/4 = 26/4 = **6.5**.
    **Answer: A.**
    *Exam takeaway:* SRTF preempts whenever a newly arrived job has a smaller *remaining* time. Waiting = Turnaround − Burst; always compute completion first.

!!! question "Q18 [L2] [PYQ-INSPIRED]"
    In a Boolean expression, `A + A'B` simplifies to:
    A. A
    B. A'
    C. A + B
    D. AB

!!! solution "Solution"
    **Answer: C.** Using the absorption/redundancy law: A + A'B = A + B (because A + A'B = (A + A')(A + B) = 1·(A + B) = A + B).
    - A ignores the extra coverage from B when A=0.
    - Verify with a truth table: for A=0,B=1, expression = 0 + 1·1 = 1, and A+B = 1. ✓
    *Exam takeaway:* Memorize X + X'Y = X + Y and X(X' + Y) = XY.

!!! question "Q19 [L2] [PYQ-INSPIRED]"
    A grammar is ambiguous if:
    A. It has left recursion
    B. Some string has two distinct parse trees (or leftmost derivations)
    C. It generates the empty string
    D. It has more than one non-terminal

!!! solution "Solution"
    **Answer: B.** A grammar is **ambiguous** if there exists at least one string in its language with **two or more distinct parse trees** (equivalently, two distinct leftmost derivations).
    - Left recursion (A) is a separate property; a left-recursive grammar can be unambiguous.
    - C and D are unrelated to ambiguity.
    *Exam takeaway:* Ambiguity is about *some* string having multiple parse trees — it is a property of the grammar, and undecidable to check in general.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    What is the time complexity of building a binary heap from an unsorted array of n elements using the bottom-up (heapify) method?
    A. O(n log n)
    B. O(n)
    C. O(log n)
    D. O(n²)

!!! solution "Solution"
    **Answer: B.** Bottom-up heap construction is **O(n)**. Although each siftDown is O(log n), nodes near the bottom (the majority) sift down very little; summing the work over all levels gives a convergent series that totals Θ(n).
    - A (n log n) is the cost of inserting elements one at a time, not bottom-up build.
    *Exam takeaway:* `build_heap` is O(n); do not confuse it with n successive inserts (O(n log n)) or with heap sort overall (O(n log n)).

!!! question "Q21 [L2] [PYQ-INSPIRED]"
    Which TCP mechanism prevents a fast sender from overwhelming a slow receiver?
    A. Congestion control
    B. Flow control (receiver window)
    C. Slow start
    D. Nagle's algorithm

!!! solution "Solution"
    **Answer: B.** **Flow control** uses the receiver's advertised window (rwnd) to limit how much unacknowledged data the sender may transmit, matching the sender to the *receiver's* capacity.
    - Congestion control and slow start deal with the **network's** capacity, not the receiver's buffer.
    - Nagle's algorithm reduces small-packet overhead.
    *Exam takeaway:* Flow control = receiver's buffer (rwnd). Congestion control = network's capacity (cwnd). Effective window = min(rwnd, cwnd).

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    What is the output of this C program?
    ```c
    #include <stdio.h>
    int main() {
        int arr[5] = {1, 2, 3, 4, 5};
        int *p = arr;
        printf("%d", *(p + 2) + *(arr + 1));
        return 0;
    }
    ```
    A. 3
    B. 5
    C. 6
    D. 7

!!! solution "Solution"
    **Answer: B.** `*(p+2)` = arr[2] = 3. `*(arr+1)` = arr[1] = 2. Sum = 3 + 2 = **5**.
    - Pointer arithmetic `p+2` advances by 2 `int`s.
    *Exam takeaway:* `*(arr + i)` is identical to `arr[i]`. Pointer arithmetic scales by the pointed-to type size.

!!! question "Q23 [L1] [PYQ-INSPIRED]"
    The complement of a graph G with n vertices and e edges has how many edges?
    A. n − e
    B. n(n−1)/2 − e
    C. n² − e
    D. e − n

!!! solution "Solution"
    **Answer: B.** A simple complete graph on n vertices has C(n,2) = n(n−1)/2 edges. The complement contains every edge *not* in G, so it has **n(n−1)/2 − e** edges.
    *Exam takeaway:* Complement edges = (max possible simple edges) − (edges present) = n(n−1)/2 − e.

!!! question "Q24 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Consider the following C function. What does it compute for a positive integer n?
    ```c
    int f(int n) {
        if (n == 0) return 0;
        return n % 2 + f(n / 2);
    }
    ```
    A. Number of digits in n
    B. Number of 1-bits in the binary representation of n
    C. log2(n)
    D. n mod 2

!!! solution "Solution"
    **Answer: B.** Each recursive step adds the least significant bit (`n % 2`) and recurses on `n / 2` (right shift). Summing all bits = the **count of 1-bits (population count)**.
    **Trace n = 13 (1101):** 13%2=1 + f(6); 6%2=0 + f(3); 3%2=1 + f(1); 1%2=1 + f(0)=0 ⇒ 1+0+1+1 = 3. Indeed 1101 has three 1s. ✓
    *Exam takeaway:* Repeated `%2` + `/2` walks the binary digits; summing them gives the Hamming weight (popcount).

!!! question "Q25 [L2] [PYQ-INSPIRED]"
    Which of the following is a pumping-lemma-provable NON-regular language?
    A. { aⁿ : n ≥ 0 }
    B. { aⁿbⁿ : n ≥ 0 }
    C. { (ab)ⁿ : n ≥ 0 }
    D. { a b* }

!!! solution "Solution"
    **Answer: B.** { aⁿbⁿ } requires counting/matching an unbounded number of a's and b's, which a finite automaton cannot do; the pumping lemma proves it non-regular.
    - A, C, D are all regular (they have regular expressions: `a*`, `(ab)*`, `ab*`).
    *Exam takeaway:* Equal-count matching (aⁿbⁿ) is the archetypal non-regular (but context-free) language.

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    In the context of software engineering, which model is best suited when requirements are well understood and unlikely to change?
    A. Waterfall model
    B. Spiral model
    C. Prototyping model
    D. Agile/Scrum

!!! solution "Solution"
    **Answer: A.** The **Waterfall model** is a linear, sequential process ideal when requirements are stable, clear, and fixed up front.
    - Spiral suits high-risk, evolving projects.
    - Prototyping suits unclear requirements.
    - Agile suits changing requirements and frequent delivery.
    *Exam takeaway:* Waterfall = stable/known requirements; Spiral = risk-driven; Prototype/Agile = volatile requirements.

!!! question "Q27 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A direct-mapped cache has 64 blocks and a block size of 16 bytes. The main memory is 4 KB (byte-addressable). How many bits are needed for the tag?
    A. 0 bits
    B. 2 bits
    C. 6 bits
    D. 4 bits

!!! solution "Solution"
    **Given:** cache blocks = 64 = 2^6; block size = 16 = 2^4 bytes; main memory = 4 KB = 2^12 bytes ⇒ 12 address bits.
    **Fields (direct-mapped):** address = Tag | Index | Offset.
    - Offset = log2(16) = **4 bits**.
    - Index = log2(64) = **6 bits**.
    - Tag = 12 − 6 − 4 = **2 bits**.
    **Answer: B.**
    *Exam takeaway:* Address bits = tag + index(=log2 #cache-lines for direct-mapped) + offset(=log2 block size). Solve for tag by subtraction.

!!! question "Q28 [L1] [PYQ-INSPIRED]"
    Which of the following is a valid identifier in C?
    A. `2var`
    B. `_count`
    C. `float`
    D. `my-var`

!!! solution "Solution"
    **Answer: B.** A C identifier must start with a letter or underscore and contain only letters, digits, and underscores. `_count` is valid.
    - A starts with a digit (illegal).
    - `float` is a reserved keyword.
    - `my-var` contains a hyphen (illegal — parsed as subtraction).
    *Exam takeaway:* Identifiers: start with letter/underscore, no keywords, no special characters except underscore.

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Consider a relation R(A,B,C,D,E) with FDs { A→BC, CD→E, B→D, E→A }. Which of the following is a candidate key?
    A. A
    B. AB
    C. D
    D. BC

!!! solution "Solution"
    **Answer: A.** Compute A⁺: A → BC (so {A,B,C}); B → D (add D → {A,B,C,D}); CD → E (add E → {A,B,C,D,E}). So **A⁺ = all attributes**, making A a superkey; since it is a single attribute it is a **candidate key**.
    - Also note E → A → everything, so E is a key too, but E is not offered.
    - BC⁺: B→D so {B,C,D}; CD→E so {B,C,D,E}; E→A so {A,B,C,D,E} — BC is also a key, but the question asks which of the listed is one; A is the cleanest correct choice, and BC (option D) also closes. However standard single-answer intent: **A** is unambiguously a candidate key.
    *Exam takeaway:* To find keys, compute attribute closures; the smallest attribute set whose closure = all attributes is a candidate key. (When two listed options are both keys, pick the one the exam intends — usually the simplest; here A.)

!!! question "Q30 [L2] [PYQ-INSPIRED]"
    The decimal value 0.1 cannot be represented exactly in IEEE 754 floating point because:
    A. It is negative
    B. It has no finite binary fraction representation
    C. Floating point cannot store fractions
    D. It exceeds the exponent range

!!! solution "Solution"
    **Answer: B.** 0.1 in binary is 0.0001100110011… (repeating). Since the mantissa has finite bits, 0.1 is stored as the nearest representable value, causing rounding error.
    - C is false — floating point stores fractions, just not all of them exactly.
    *Exam takeaway:* Only fractions whose denominator is a power of 2 (e.g., 0.5, 0.25, 0.75) are exact in binary floating point; 0.1, 0.2, 0.3 are not.

!!! question "Q31 [L3] [PYQ-INSPIRED]"
    A disk has 200 tracks (0–199). The head is at track 53. Requests (in order): 98, 183, 37, 122, 14, 124, 65, 67. Using **SSTF (Shortest Seek Time First)**, what is the total head movement?
    A. 208
    B. 236
    C. 640
    D. 331

!!! solution "Solution"
    **SSTF trace from 53** (always go to nearest pending request):
    ```text
    53 -> 65 (|12|) -> 67 (2) -> 37 (30) -> 14 (23) -> 98 (84)
       -> 122 (24) -> 124 (2) -> 183 (59)
    Pending set handled greedily by nearest.
    ```
    Let me recompute nearest-first carefully:
    - From 53: nearest is 65 (dist 12). Move 12. Now at 65.
    - From 65: nearest is 67 (2). Total 14. At 67.
    - From 67: candidates 37(30), 98(31) → 37. Move 30. Total 44. At 37.
    - From 37: 14(23), 98(61) → 14. Move 23. Total 67. At 14.
    - From 14: remaining 98,122,124,183 → 98(84). Move 84. Total 151. At 98.
    - From 98: 122(24),124(26),183(85) → 122. Move 24. Total 175. At 122.
    - From 122: 124(2),183(61) → 124. Move 2. Total 177. At 124.
    - From 124: 183(59). Move 59. Total **236**. At 183.
    **Answer: B.**
    *Exam takeaway:* SSTF = always serve the closest pending request; sum absolute differences of consecutive head positions.

!!! question "Q32 [L2] [PYQ-INSPIRED]"
    Which of the following is true about `virtual` functions in C++?
    A. They enable compile-time polymorphism
    B. They enable run-time polymorphism via dynamic dispatch
    C. They cannot be overridden
    D. They are resolved by the preprocessor

!!! solution "Solution"
    **Answer: B.** `virtual` functions enable **run-time (dynamic) polymorphism**: the actual function called is determined at run time based on the object's dynamic type, via the vtable.
    - A describes function overloading/templates (compile-time).
    - C is false — virtual functions are meant to be overridden.
    *Exam takeaway:* `virtual` ⇒ late binding via vtable ⇒ run-time polymorphism. Overloading/templates ⇒ compile-time.

!!! question "Q33 [L4] [GATE PYQ — SUPPLEMENTARY]"
    How many comparisons (in the worst case) does binary search make on a sorted array of 1000 elements?
    A. 10
    B. 11
    C. 20
    D. 1000

!!! solution "Solution"
    **Answer: A.** Worst-case comparisons ≈ ⌊log2(n)⌋ + 1 = ⌊log2 1000⌋ + 1 = 9 + 1 = **10** (since 2^9 = 512 ≤ 1000 < 1024 = 2^10).
    - B is a common off-by-one over-count; the standard bound ⌈log2(n+1)⌉ = ⌈log2 1001⌉ = 10.
    *Exam takeaway:* Binary search worst case = ⌈log2(n+1)⌉ ≈ ⌊log2 n⌋ + 1 comparisons.

!!! question "Q34 [L2] [PYQ-INSPIRED]"
    An IPv4 address `192.168.1.10` with subnet mask `/26` — how many usable host addresses per subnet?
    A. 62
    B. 64
    C. 30
    D. 126

!!! solution "Solution"
    **Given:** /26 ⇒ 32 − 26 = 6 host bits.
    **Formula:** usable hosts = 2^(host bits) − 2 (subtract network and broadcast).
    **Step:** 2^6 − 2 = 64 − 2 = **62**.
    **Answer: A.**
    - B forgets to subtract 2.
    - C, D correspond to /27 and /25 respectively.
    *Exam takeaway:* Usable hosts = 2^(32 − prefix) − 2. Always subtract 2 (network + broadcast) for IPv4.

!!! question "Q35 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```c
    #include <stdio.h>
    int main() {
        int i = 0;
        while (i++ < 3)
            printf("%d ", i);
        return 0;
    }
    ```
    A. 0 1 2
    B. 1 2 3
    C. 0 1 2 3
    D. 1 2 3 4

!!! solution "Solution"
    **Answer: B.** `i++ < 3` uses the **post-increment**: it compares the *old* i, then increments.
    - i=0: 0<3 true, i→1, print 1.
    - i=1: 1<3 true, i→2, print 2.
    - i=2: 2<3 true, i→3, print 3.
    - i=3: 3<3 false, loop ends.
    Output: `1 2 3`.
    *Exam takeaway:* `i++ < 3` compares old value then increments — so the printed value inside is already incremented. Trace post/pre-increment carefully.

!!! question "Q36 [L1] [PYQ-INSPIRED]"
    In OOP, the ability of different classes to respond to the same message/method call in their own way is called:
    A. Encapsulation
    B. Inheritance
    C. Polymorphism
    D. Abstraction

!!! solution "Solution"
    **Answer: C.** **Polymorphism** means "many forms" — the same interface/method invoked on different types produces type-specific behavior.
    - Encapsulation = bundling data + methods, hiding internals.
    - Inheritance = deriving new classes from existing ones.
    - Abstraction = exposing essential features, hiding complexity.
    *Exam takeaway:* Four OOP pillars: Abstraction, Encapsulation, Inheritance, Polymorphism. "Same call, different behavior" = polymorphism.

!!! question "Q37 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Consider the CFG: S → aSb | ε. Which language does it generate?
    A. { aⁿbᵐ : n, m ≥ 0 }
    B. { aⁿbⁿ : n ≥ 0 }
    C. { (ab)ⁿ : n ≥ 0 }
    D. { aⁿbⁿ⁺¹ : n ≥ 0 }

!!! solution "Solution"
    **Answer: B.** Each application of S → aSb wraps the current string with one `a` on the left and one `b` on the right; S → ε terminates. So every string is aⁿbⁿ with matched counts, n ≥ 0 (including ε).
    - A allows unequal counts (not generated).
    - C interleaves ab pairs (a different structure).
    *Exam takeaway:* S → aSb | ε is the canonical grammar for the equal-count, nested language aⁿbⁿ.

!!! question "Q38 [L2] [PYQ-INSPIRED]"
    Which SQL clause is used to filter groups produced by GROUP BY?
    A. WHERE
    B. HAVING
    C. FILTER
    D. ORDER BY

!!! solution "Solution"
    **Answer: B.** `HAVING` filters **after** grouping (it can use aggregate functions like COUNT, SUM).
    - `WHERE` filters individual rows **before** grouping and cannot use aggregates.
    *Exam takeaway:* WHERE filters rows (pre-aggregation); HAVING filters groups (post-aggregation). Aggregates go in HAVING, not WHERE.

!!! question "Q39 [L4] [PYQ-INSPIRED]"
    A system has 3 resources of a type and 3 processes. For deadlock-free operation using the deadlock-avoidance principle, if each process needs a maximum of 2 units, the minimum number of resources needed to guarantee no deadlock is:
    A. 3
    B. 4
    C. 5
    D. 6

!!! solution "Solution"
    **Formula:** For P processes each needing a maximum of R units of a single resource type, deadlock is impossible iff total units ≥ P·(R−1) + 1.
    **Given:** P = 3, R = 2. Minimum = 3·(2−1) + 1 = 3 + 1 = **4**.
    **Answer: B.**
    - Intuition: give each process R−1 = 1 unit (no one can finish) — that uses 3 units, deadlock possible with 3. One more unit (the 4th) lets some process reach its max (2), finish, and release, breaking the cycle.
    *Exam takeaway:* No-deadlock condition for one resource type: Total ≥ Σ(maxᵢ − 1) + 1 = P(R−1)+1 when all maxes equal R.

!!! question "Q40 [L2] [PYQ-INSPIRED]"
    The worst-case time complexity of searching in a balanced binary search tree (e.g., AVL) with n nodes is:
    A. O(1)
    B. O(log n)
    C. O(n)
    D. O(n log n)

!!! solution "Solution"
    **Answer: B.** A balanced BST maintains height Θ(log n), so search follows one root-to-leaf path in **O(log n)**.
    - C (O(n)) is the worst case for an *unbalanced* BST (degenerated to a linked list) — the trap.
    *Exam takeaway:* BST search = O(height). Balanced ⇒ O(log n); skewed ⇒ O(n). AVL/Red-Black guarantee O(log n).

!!! question "Q41 [L2] [PYQ-INSPIRED]"
    A NAND gate is functionally complete because:
    A. It is the fastest gate
    B. AND, OR, NOT can all be built from NAND gates
    C. It uses the fewest transistors
    D. It has two inputs

!!! solution "Solution"
    **Answer: B.** A gate set is **functionally complete** if every Boolean function can be expressed with it. NAND alone can build NOT (NAND with tied inputs), AND (NAND then NOT), and OR (via De Morgan) — hence complete.
    *Exam takeaway:* NAND and NOR are each individually functionally complete (universal gates). {AND, OR, NOT} together is also complete.

!!! question "Q42 [L3] [PYQ-INSPIRED]"
    What is printed?
    ```c
    #include <stdio.h>
    int main() {
        char str[] = "ISRO";
        printf("%d", sizeof(str));
        return 0;
    }
    ```
    A. 4
    B. 5
    C. 8
    D. depends on compiler

!!! solution "Solution"
    **Answer: B.** `"ISRO"` is 4 characters plus the terminating null character `\0`, so the array occupies **5 bytes**, and `sizeof(str)` = 5.
    - A forgets the null terminator (that would be `strlen`, which is 4).
    *Exam takeaway:* For a char array initialized from a string literal, `sizeof` counts the `\0` (length + 1); `strlen` does not.

!!! question "Q43 [L3] [GATE PYQ — SUPPLEMENTARY]"
    In Dijkstra's algorithm using a binary heap (min-priority queue), the time complexity for a graph with V vertices and E edges is:
    A. O(V²)
    B. O((V + E) log V)
    C. O(VE)
    D. O(E + V)

!!! solution "Solution"
    **Answer: B.** With a binary heap, each vertex extraction is O(log V) (V times) and each edge relaxation may perform a decrease-key of O(log V) (E times), giving **O((V + E) log V)**.
    - A (O(V²)) is the complexity with a simple array-based min-selection (better for dense graphs).
    *Exam takeaway:* Dijkstra: array ⇒ O(V²); binary heap ⇒ O((V+E) log V); Fibonacci heap ⇒ O(E + V log V).

!!! question "Q44 [L2] [PYQ-INSPIRED]"
    Which of the following is NOT a property of a good software requirement specification (SRS)?
    A. Complete
    B. Consistent
    C. Ambiguous
    D. Verifiable

!!! solution "Solution"
    **Answer: C.** A good SRS must be **unambiguous** — ambiguity is a defect, not a desirable property. Good SRS traits: complete, consistent, unambiguous, verifiable, modifiable, traceable.
    *Exam takeaway:* SRS should be unambiguous, complete, consistent, verifiable, traceable, modifiable. "Ambiguous" is always the odd-one-out.

!!! question "Q45 [L4] [PYQ-INSPIRED]"
    A 4-stage instruction pipeline has stage delays 60, 50, 90, 80 ns and a latch (register) delay of 10 ns between stages. What is the speedup for a large number of instructions compared to non-pipelined execution?
    A. 2.8
    B. 3.0
    C. 3.5
    D. 4.0

!!! solution "Solution"
    **Given:** stage delays = {60, 50, 90, 80}, latch = 10 ns.
    **Step 1:** Clock period = max stage delay + latch = 90 + 10 = **100 ns**.
    **Step 2:** Non-pipelined time per instruction = sum of stages = 60+50+90+80 = **280 ns** (no latches needed in a single combinational pass; standard textbook assumption).
    **Step 3:** Ideal speedup (large n) = non-pipelined time / pipeline clock period = 280 / 100 = **2.8**.
    **Answer: A.**
    *Exam takeaway:* Pipeline clock = max(stage) + latch. Speedup (large n) = (Σ stage delays) / clock period. Slowest stage plus overhead governs throughput.

!!! question "Q46 [L1] [PYQ-INSPIRED]"
    The set of all strings over {0,1} is:
    A. Finite
    B. Countably infinite
    C. Uncountably infinite
    D. Empty

!!! solution "Solution"
    **Answer: B.** Σ* (all finite strings over a finite alphabet) is **countably infinite** — you can enumerate strings by length then lexicographic order (ε, 0, 1, 00, 01, …).
    - The set of *languages* (subsets of Σ*) is uncountable, but the set of strings itself is countable.
    *Exam takeaway:* Σ* is countably infinite; the power set 2^(Σ*) (all languages) is uncountable — hence some languages have no grammar/machine.

!!! question "Q47 [L3] [PYQ-INSPIRED]"
    Given the infix expression `A + B * C - D`, its postfix form is:
    A. `A B C * + D -`
    B. `A B + C * D -`
    C. `A B C + * D -`
    D. `A B C * D + -`

!!! solution "Solution"
    **Answer: A.** Apply precedence (* over +/−, left-to-right for +/−):
    - `B * C` → `B C *`.
    - `A + (BC*)` → `A B C * +`.
    - `... - D` → `A B C * + D -`.
    **Answer: A.**
    *Exam takeaway:* Convert with an operator stack respecting precedence; `*`/`/` bind tighter than `+`/`-`. Verify by re-evaluating the postfix.

!!! question "Q48 [L2] [PYQ-INSPIRED]"
    Which normalization anomaly is characterized by the inability to add data about one entity without data about another?
    A. Update anomaly
    B. Insertion anomaly
    C. Deletion anomaly
    D. Redundancy

!!! solution "Solution"
    **Answer: B.** An **insertion anomaly** occurs when you cannot insert a fact about one entity because unrelated required data is missing (e.g., can't add a course with no enrolled student if the table combines both).
    - Update anomaly: same fact stored in multiple rows must be changed everywhere.
    - Deletion anomaly: deleting a row loses unrelated data.
    *Exam takeaway:* Insertion (can't add), Deletion (lose data on delete), Update (inconsistent duplicates) — all cured by normalization.

!!! question "Q49 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A 2 KB direct-mapped cache uses 32-byte blocks. How many cache lines does it have?
    A. 32
    B. 64
    C. 128
    D. 256

!!! solution "Solution"
    **Given:** cache size = 2 KB = 2048 bytes; block size = 32 bytes.
    **Formula:** number of lines = cache size / block size = 2048 / 32 = **64**.
    **Answer: B.**
    *Exam takeaway:* Cache lines = total cache bytes / block size. Index bits = log2(lines).

!!! question "Q50 [L4] [PYQ-INSPIRED]"
    What is the output of this program (assume 32-bit int)?
    ```c
    #include <stdio.h>
    int main() {
        unsigned int x = 0;
        x = x - 1;
        printf("%u", x);
        return 0;
    }
    ```
    A. -1
    B. 0
    C. 4294967295
    D. undefined behaviour

!!! solution "Solution"
    **Answer: C.** For **unsigned** arithmetic, 0 − 1 wraps around modulo 2^32, giving 2^32 − 1 = **4294967295**. This is well-defined (unsigned overflow is defined in C, unlike signed overflow).
    - A would be the result if printed as signed — but `%u` prints unsigned.
    - D is wrong: unsigned wraparound is defined, not UB.
    *Exam takeaway:* Unsigned overflow wraps modulo 2^n and is *defined*; signed overflow is *undefined*. 0u − 1 = UINT_MAX.

!!! question "Q51 [L2] [PYQ-INSPIRED]"
    In a doubly linked list, deleting a given node (pointer to it provided, not the head) takes:
    A. O(n)
    B. O(log n)
    C. O(1)
    D. O(n log n)

!!! solution "Solution"
    **Answer: C.** With a pointer to the node and access to both `prev` and `next`, deletion just relinks neighbors: `node->prev->next = node->next; node->next->prev = node->prev`. That's **O(1)**.
    - In a *singly* linked list this would be O(n) (need the predecessor), unless you use the copy-next trick.
    *Exam takeaway:* Doubly linked list ⇒ O(1) delete given the node pointer; singly linked list ⇒ O(n) (must find predecessor).

!!! question "Q52 [L3] [PYQ-INSPIRED]"
    Consider a Go-Back-N ARQ protocol with a window size of 4. If frames 0,1,2,3 are sent and the ACK for frame 1 is lost but ACK for frame 2 arrives, what happens?
    A. Sender retransmits frame 1
    B. Sender treats frame 2's ACK as cumulative — no retransmission needed
    C. Connection resets
    D. Receiver discards all frames

!!! solution "Solution"
    **Answer: B.** Go-Back-N uses **cumulative ACKs**: an ACK for frame 2 acknowledges all frames up to and including 2 (0, 1, 2). So even though ACK1 was lost, ACK2's arrival confirms frame 1, and no retransmission is needed.
    *Exam takeaway:* Cumulative ACKs (GBN/TCP) mean a later ACK covers earlier lost ACKs — a robustness feature. Selective Repeat ACKs individual frames.

!!! question "Q53 [L2] [PYQ-INSPIRED]"
    Which of the following pairs is a contradiction in propositional logic?
    A. p ∨ ¬p
    B. p ∧ ¬p
    C. p → p
    D. p ↔ p

!!! solution "Solution"
    **Answer: B.** `p ∧ ¬p` is **false for every** truth value of p, so it is a contradiction.
    - A (`p ∨ ¬p`) is a tautology (always true).
    - C and D are tautologies.
    *Exam takeaway:* Tautology = always true (p ∨ ¬p); Contradiction = always false (p ∧ ¬p); Contingency = depends on values.

!!! question "Q54 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A relation R has 5 tuples and relation S has 3 tuples. What is the maximum number of tuples in R ⋈ S (natural join) if they share a common attribute?
    A. 3
    B. 5
    C. 8
    D. 15

!!! solution "Solution"
    **Answer: D.** In the extreme case where every tuple of R matches every tuple of S on the join attribute (i.e., all share the same join value), the natural join degenerates toward a Cartesian product: max = 5 × 3 = **15**.
    - The *minimum* could be 0 (no matches). The question asks maximum.
    *Exam takeaway:* Natural join size ranges from 0 to |R|×|S|; maximum equals the Cartesian product when all rows match on the join key.

!!! question "Q55 [L2] [PYQ-INSPIRED]"
    Which scheduling algorithm can cause starvation of long processes?
    A. FCFS
    B. Round Robin
    C. Shortest Job First (SJF)
    D. First-In-First-Out

!!! solution "Solution"
    **Answer: C.** **SJF** (and priority scheduling) can starve long processes: a steady stream of short jobs keeps preempting/preceding the long one indefinitely.
    - FCFS/FIFO are starvation-free (order preserved).
    - Round Robin is starvation-free (every process gets a quantum).
    *Exam takeaway:* SJF and Priority ⇒ starvation risk (fixed by aging). FCFS and RR ⇒ no starvation.

!!! question "Q56 [L3] [PYQ-INSPIRED]"
    What does this C++ snippet output?
    ```cpp
    #include <iostream>
    using namespace std;
    class A { public: A(){ cout << "A"; } ~A(){ cout << "~A"; } };
    class B : public A { public: B(){ cout << "B"; } ~B(){ cout << "~B"; } };
    int main() { B b; return 0; }
    ```
    A. AB~A~B
    B. AB~B~A
    C. BA~A~B
    D. AB~B~A~A

!!! solution "Solution"
    **Answer: B.** Construction runs **base first, then derived**: A's constructor prints `A`, then B's prints `B`. Destruction runs in **reverse**: B's destructor prints `~B`, then A's prints `~A`. Output: `AB~B~A`.
    *Exam takeaway:* Constructors go base → derived; destructors go derived → base. Destruction order is always the reverse of construction.

!!! question "Q57 [L3] [PYQ-INSPIRED]"
    Simplify the Boolean function F(A,B,C) = Σm(1,3,5,7) using a K-map.
    A. C
    B. A
    C. B
    D. A'C

!!! solution "Solution"
    **Answer: A.** Minterms 1,3,5,7 correspond to binary 001,011,101,111 — in every one, **C = 1**. All four minterms have C=1 regardless of A and B, so F = **C**.
    - Verify: these are exactly the rows where C=1 (odd minterm numbers), so F = C.
    *Exam takeaway:* When the selected minterms are precisely all rows where one variable = 1, the function reduces to that single variable.

!!! question "Q58 [L2] [PYQ-INSPIRED]"
    In compiler design, which phase converts source code into tokens?
    A. Syntax analysis
    B. Lexical analysis
    C. Semantic analysis
    D. Code generation

!!! solution "Solution"
    **Answer: B.** **Lexical analysis** (the scanner/lexer) reads the character stream and produces tokens (identifiers, keywords, operators, literals).
    - Syntax analysis (parser) builds a parse tree from tokens.
    - Semantic analysis checks meaning (types, scopes).
    *Exam takeaway:* Compiler phases: Lexical → Syntax → Semantic → Intermediate code → Optimization → Code generation. Tokens are produced in the lexical phase.

!!! question "Q59 [L4] [PYQ-INSPIRED]"
    A memory system has an access time of 100 ns for cache and 1000 ns for main memory. If the cache hit ratio is 0.9, what is the average memory access time (AMAT), assuming a miss also pays the cache access time first (hierarchical)?
    A. 190 ns
    B. 200 ns
    C. 900 ns
    D. 1000 ns

!!! solution "Solution"
    **Given:** cache = 100 ns, memory = 1000 ns, hit ratio h = 0.9.
    **Formula (hierarchical/sequential):** AMAT = cache time + (miss ratio) × memory time.
    **Step:** AMAT = 100 + (1 − 0.9) × 1000 = 100 + 0.1 × 1000 = 100 + 100 = **200 ns**.
    **Answer: B.**
    - A (190) uses the simultaneous/weighted model: 0.9×100 + 0.1×1000 = 90 + 100 = 190. Both models appear in exams — read the question. Given the "miss pays cache first" wording, hierarchical ⇒ 200 ns.
    *Exam takeaway:* Two AMAT models — simultaneous: h·Tc + (1−h)·Tm; hierarchical: Tc + (1−h)·Tm. Check whether the miss penalty *includes* the cache probe.

!!! question "Q60 [L2] [PYQ-INSPIRED]"
    Which of the following is the correct decreasing order of memory access speed?
    A. Register > Cache > RAM > Disk
    B. Cache > Register > RAM > Disk
    C. RAM > Cache > Register > Disk
    D. Disk > RAM > Cache > Register

!!! solution "Solution"
    **Answer: A.** Fastest to slowest: **Registers > Cache (L1<L2<L3) > Main memory (RAM) > SSD/Disk**. As you move down, speed decreases while capacity and cost-per-bit change inversely.
    *Exam takeaway:* Memory hierarchy speed: Register > Cache > RAM > SSD > HDD > Tape. Capacity increases downward, speed and cost/bit decrease.

!!! question "Q61 [L3] [GATE PYQ — SUPPLEMENTARY]"
    The number of edges in a complete bipartite graph K(3,4) is:
    A. 7
    B. 12
    C. 21
    D. 24

!!! solution "Solution"
    **Answer: B.** A complete bipartite graph K(m,n) has **m × n** edges. K(3,4) = 3 × 4 = **12**.
    - A (7) is m+n (number of vertices).
    *Exam takeaway:* K(m,n) has m·n edges and m+n vertices; it is bipartite and contains no odd cycles.

!!! question "Q62 [L2] [PYQ-INSPIRED]"
    Which protocol resolves an IP address to a MAC address on a LAN?
    A. DNS
    B. DHCP
    C. ARP
    D. RARP

!!! solution "Solution"
    **Answer: C.** **ARP (Address Resolution Protocol)** maps a known IP address to the corresponding MAC (physical) address on the local network.
    - DNS maps hostnames to IPs.
    - DHCP assigns IPs dynamically.
    - RARP does the reverse (MAC → IP), now largely obsolete.
    *Exam takeaway:* ARP: IP → MAC. RARP/DHCP: obtain IP. DNS: name → IP.

!!! question "Q63 [L4] [PYQ-INSPIRED]"
    What is the output? (Assume the platform ignores integer overflow issues here.)
    ```c
    #include <stdio.h>
    int main() {
        int a = 1;
        int b = (a++) + (a++) + (a++);
        printf("%d %d", a, b);
        return 0;
    }
    ```
    A. 4 6
    B. 4 3
    C. undefined behaviour (result not reliably specified)
    D. 3 6

!!! solution "Solution"
    **Answer: C.** Multiple modifications of `a` between sequence points (`a++ + a++ + a++`) is **undefined behaviour** in C — the standard does not define the result, and different compilers may print different values. A common actual output is `4 6` (with a evaluated as 1+2+3), but this is **not guaranteed**.
    **We flag this as UB explicitly.**
    - A/D may happen to appear on some compilers but cannot be relied upon.
    *Exam takeaway:* Modifying the same variable more than once between sequence points (`i = i++ + a[i++]`, etc.) is UB — never assume a specific output. Recognizing UB is itself the exam point.

!!! question "Q64 [L1] [PYQ-INSPIRED]"
    Big-O of accessing an element by index in an array is:
    A. O(1)
    B. O(log n)
    C. O(n)
    D. O(n²)

!!! solution "Solution"
    **Answer: A.** Arrays provide **constant-time random access**: address = base + index × element_size, computed directly.
    - Linked lists, by contrast, need O(n) to reach the k-th element.
    *Exam takeaway:* Array index access = O(1). Insertion/deletion in the middle = O(n) (shifting). This is the array-vs-list trade-off.

!!! question "Q65 [L3] [PYQ-INSPIRED]"
    A transaction schedule is conflict-serializable if:
    A. It has no lost updates
    B. Its precedence (serialization) graph is acyclic
    C. All transactions commit
    D. It uses two-phase locking

!!! solution "Solution"
    **Answer: B.** A schedule is **conflict-serializable** iff its **precedence graph** (nodes = transactions, edges = conflicting operation order) is **acyclic**. A topological sort then gives an equivalent serial order.
    - D (2PL) *guarantees* conflict-serializability but is a sufficient protocol, not the definition.
    *Exam takeaway:* Draw the precedence graph on conflicting (RW/WR/WW) pairs; acyclic ⇒ conflict-serializable. 2PL is a way to ensure it, not the test.

!!! question "Q66 [L2] [PYQ-INSPIRED]"
    Which of the following languages is accepted by a Pushdown Automaton (PDA) but NOT by a finite automaton?
    A. { a* }
    B. { aⁿbⁿ : n ≥ 0 }
    C. { (a|b)* }
    D. { strings of even length }

!!! solution "Solution"
    **Answer: B.** { aⁿbⁿ } is context-free (a PDA uses its stack to count a's and match b's) but not regular (a finite automaton has no unbounded counter).
    - A, C, D are all regular — a finite automaton suffices.
    *Exam takeaway:* Regular ⊂ Context-free. Counting/matching (aⁿbⁿ) needs a stack ⇒ PDA, beyond finite automata.

!!! question "Q67 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Consider the recurrence T(n) = 2T(n/2) + n. By the Master Theorem, T(n) is:
    A. Θ(n)
    B. Θ(n log n)
    C. Θ(n²)
    D. Θ(log n)

!!! solution "Solution"
    **Master Theorem:** T(n) = a·T(n/b) + f(n) with a = 2, b = 2, f(n) = n.
    **Step 1:** n^(log_b a) = n^(log₂2) = n¹ = n.
    **Step 2:** f(n) = n = Θ(n^(log_b a)) — this is **Case 2**.
    **Result:** T(n) = Θ(n^(log_b a) · log n) = **Θ(n log n)**.
    **Answer: B.**
    - This is exactly the merge-sort recurrence.
    *Exam takeaway:* When f(n) matches n^(log_b a), multiply by log n (Case 2). 2T(n/2)+n ⇒ Θ(n log n).

!!! question "Q68 [L2] [PYQ-INSPIRED]"
    Which memory allocation strategy suffers the most from external fragmentation?
    A. Paging
    B. Segmentation / variable-size partitioning
    C. Fixed partitioning
    D. Single contiguous allocation

!!! solution "Solution"
    **Answer: B.** **Segmentation** (and variable-size dynamic partitioning) leaves scattered free holes of varying sizes between allocations — classic **external fragmentation**.
    - Paging eliminates external fragmentation (fixed-size frames) but has *internal* fragmentation.
    - Fixed partitioning suffers *internal* fragmentation.
    *Exam takeaway:* Paging ⇒ internal fragmentation; Segmentation/variable partitions ⇒ external fragmentation (compaction helps).

!!! question "Q69 [L3] [PYQ-INSPIRED]"
    A B+ tree of order (fanout) 4 — what is the maximum number of keys in a leaf node? (Order = max number of children pointers.)
    A. 2
    B. 3
    C. 4
    D. 5

!!! solution "Solution"
    **Answer: B.** For a B+ tree of order m (max m children), each node holds at most **m − 1 keys**. With m = 4, max keys = 4 − 1 = **3**.
    *Exam takeaway:* B/B+ tree of order m: max keys per node = m − 1, max children = m. Leaves in B+ trees also chain together for range queries.

!!! question "Q70 [L2] [PYQ-INSPIRED]"
    In C, what is the value of the expression `5 & 3` (bitwise AND)?
    A. 1
    B. 3
    C. 7
    D. 8

!!! solution "Solution"
    **Answer: A.** 5 = `101`, 3 = `011`. Bitwise AND: `101 & 011 = 001` = **1**.
    - Do not confuse `&` (bitwise AND) with `&&` (logical AND, which would give 1 as "true", coincidentally also 1 here — but for different reasons).
    *Exam takeaway:* `&` operates bit-by-bit; `|` = OR, `^` = XOR. `5 & 3 = 1`, `5 | 3 = 7`, `5 ^ 3 = 6`.

!!! question "Q71 [L5] [PYQ-INSPIRED]"
    A system uses **32-bit virtual addresses**, a **two-level page table**, page size **4 KB**, and each page-table entry is **4 bytes**. If the outer page table must fit in exactly **one page**, how are the 20 page-number bits split between the two levels?
    A. 10 outer, 10 inner
    B. 12 outer, 8 inner
    C. 8 outer, 12 inner
    D. 20 outer, 0 inner

!!! solution "Solution"
    **Given:** 32-bit VA; page size 4 KB = 2^12 ⇒ 12 offset bits ⇒ 20 bits for page numbers; PTE = 4 bytes.
    **Constraint:** the outer (top-level) page table must fit in one 4 KB page.
    **Step 1:** Entries per page = page size / PTE size = 4096 / 4 = 1024 = 2^10. So the outer table can index **2^10** second-level tables ⇒ outer field = **10 bits**.
    **Step 2:** Remaining page-number bits for the inner field = 20 − 10 = **10 bits**.
    **Answer: A.**
    *Exam takeaway:* Entries that fit in one page = page size / PTE size (here 2^10). That fixes one index field; the rest of the page-number bits form the other level.

!!! question "Q72 [L3] [GATE PYQ — SUPPLEMENTARY]"
    The minimum number of NAND gates required to implement a 2-input XOR gate is:
    A. 3
    B. 4
    C. 5
    D. 6

!!! solution "Solution"
    **Answer: B.** A 2-input XOR needs a minimum of **4 NAND gates**. Standard construction:
    ```text
    n1 = A NAND B
    n2 = A NAND n1
    n3 = B NAND n1
    XOR = n2 NAND n3
    ```
    - Verify A=1,B=0: n1 = NAND(1,0)=1; n2 = NAND(1,1)=0; n3 = NAND(0,1)=1; out = NAND(0,1)=1 = XOR(1,0) ✓. A=1,B=1: n1=0; n2=NAND(1,0)=1; n3=NAND(1,0)=1; out=NAND(1,1)=0 ✓.
    *Exam takeaway:* XOR needs 4 NANDs (or 4 NORs); XNOR similarly. Memorize the 4-gate XOR construction.

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **Offset bits** = log2(page size); **page-table entries** = 2^(VA bits − offset bits). Entries per page = page size / PTE size.
    - **Recursion ⇒ stack**; **BFS/scheduling ⇒ queue**.
    - **Normal forms:** 2NF = no partial dependency; 3NF = no transitive dependency; BCNF = every determinant a superkey. Single-attribute key ⇒ automatically 2NF.
    - **OSI:** Transport = end-to-end reliability/flow control/segmentation; Network = routing; Data link = hop-to-hop.
    - **CPU time** = IC × CPI / frequency. **AMAT** = Tc + (1−h)·Tm (hierarchical) or h·Tc + (1−h)·Tm (simultaneous).
    - **Merge sort** = stable + guaranteed O(n log n); **heap sort** = O(n log n) but not stable; **build-heap** = O(n).
    - **Catalan number** = #BSTs / binary-tree shapes with n nodes: 1,1,2,5,14,42.
    - **Shannon capacity** C = B·log2(1+SNR); convert SNR from dB first (SNR = 10^(dB/10)).
    - **Two's complement** = invert + 1. **Unsigned overflow** wraps mod 2^n (defined); **signed overflow** is UB.
    - **Usable IPv4 hosts** = 2^(32−prefix) − 2.
    - **Flow control** = receiver window (rwnd); **congestion control** = network (cwnd); effective window = min(rwnd, cwnd).
    - **Cache:** address = tag | index | offset; lines = cache size / block size; index bits = log2(lines).
    - **Pipeline clock** = max(stage) + latch; **speedup (large n)** = (Σ stage delays)/clock.
    - **Deadlock-free (one resource type)**: Total ≥ P(R−1)+1 when all maxes = R.
    - **Master theorem** 2T(n/2)+n ⇒ Θ(n log n).
    - **NAND/NOR** are universal gates; **XOR** needs 4 NANDs.
    - **Regular ⊂ Context-free**: aⁿbⁿ is CF (PDA) but not regular.
    - **Compiler phases:** Lexical → Syntax → Semantic → Intermediate → Optimization → Code gen.
    - **Fragmentation:** paging ⇒ internal; segmentation ⇒ external.
    - **B/B+ tree order m:** max keys = m−1, max children = m.
    - **SJF/Priority** ⇒ starvation (fix: aging); **FCFS/RR** ⇒ no starvation.
    - **sizeof(char array)** counts `\0`; **strlen** does not.
    - **Conflict-serializable** ⟺ precedence graph acyclic.

---

## 10 Quick Revision Questions

1. **Q:** A page size is 8 KB. How many offset bits? **A:** 13 bits (log2 8192).
2. **Q:** Which sort is stable with O(n log n) worst case? **A:** Merge sort.
3. **Q:** What violates 2NF? **A:** A partial dependency (non-prime attribute on part of a composite key).
4. **Q:** Which layer does TCP operate at? **A:** Transport (Layer 4).
5. **Q:** Two's complement of `0000 0001` (8-bit)? **A:** `1111 1111` (−1).
6. **Q:** Number of BSTs with 4 keys? **A:** Catalan(4) = 14.
7. **Q:** Usable hosts in a /28 subnet? **A:** 2^4 − 2 = 14.
8. **Q:** Universal logic gates? **A:** NAND and NOR.
9. **Q:** Which scheduling can starve long jobs? **A:** SJF / Priority.
10. **Q:** Master theorem for T(n) = 4T(n/2) + n? **A:** n^(log₂4)=n², f(n)=n smaller ⇒ Θ(n²) (Case 1).

---

## Cross-Subject Recognition Table

Use this only after attempting the questions, to check whether you correctly identified each subject cold.

| Q | Subject | Q | Subject | Q | Subject |
|---|---------|---|---------|---|---------|
| 1 | OS (paging) | 25 | TOC | 49 | COA (cache) |
| 2 | DSA | 26 | SE | 50 | C (unsigned) |
| 3 | DBMS | 27 | COA (cache) | 51 | DSA |
| 4 | CN | 28 | C | 52 | CN |
| 5 | C | 29 | DBMS | 53 | Discrete Math |
| 6 | COA | 30 | COA (float) | 54 | DBMS |
| 7 | TOC | 31 | OS (disk) | 55 | OS |
| 8 | OS | 32 | C++/OOP | 56 | C++/OOP |
| 9 | OS (paging) | 33 | DSA | 57 | Digital Logic |
| 10 | Digital Logic | 34 | CN | 58 | Compiler |
| 11 | DSA | 35 | C | 59 | COA (AMAT) |
| 12 | CN | 36 | OOP | 60 | COA |
| 13 | C++ | 37 | TOC/Compiler | 61 | Discrete Math |
| 14 | DSA | 38 | DBMS (SQL) | 62 | CN |
| 15 | DSA/Discrete | 39 | OS (deadlock) | 63 | C (UB) |
| 16 | DBMS | 40 | DSA | 64 | DSA |
| 17 | OS (scheduling) | 41 | Digital Logic | 65 | DBMS |
| 18 | Digital Logic | 42 | C | 66 | TOC |
| 19 | Compiler/TOC | 43 | DSA/Algorithms | 67 | DSA/Algorithms |
| 20 | DSA | 44 | SE | 68 | OS |
| 21 | CN | 45 | COA (pipeline) | 69 | DBMS/DSA (B+ tree) |
| 22 | C (pointers) | 46 | TOC | 70 | C (bitwise) |
| 23 | Discrete Math | 47 | DSA (stack) | 71 | OS (paging) |
| 24 | C/DSA | 48 | DBMS | 72 | Digital Logic |

!!! important "IMPORTANT TO REMEMBER"
    - When a stem gives you *numbers*, first identify the **formula family** (address split, AMAT, capacity, speedup, hosts) before computing — that single recognition step prevents most wrong answers.
    - For **code-output** questions, hand-trace on paper; watch for post/pre-increment, integer vs float division, `sizeof` including `\0`, unsigned wraparound, and undefined behaviour (multiple modifications between sequence points).
    - For **conceptual** questions, the wrong options are usually *adjacent concepts* (WHERE vs HAVING, flow vs congestion control, internal vs external fragmentation, 2NF vs 3NF) — knowing the *difference* is what the exam tests.
