# CHAPTER 7 — DIGITAL LOGIC DESIGN

Digital Logic Design is the grammar of every computer. Underneath the compilers, operating systems, and databases you study elsewhere in this handbook lies a world of just two symbols — 0 and 1 — and a small set of rules for combining them. This chapter teaches that world from the ground up: how Boolean algebra lets us *calculate with truth*, how logic gates turn those calculations into physical circuits, how we *minimize* circuits so they use fewer gates, and how we add *memory* to build counters, registers, and the sequential machines that make a processor tick. Everything is built from first principles — if you have never seen a K-map or a JK flip-flop before, start at the top and read straight through. By the end you will be able to simplify any expression, design any small combinational or sequential circuit, and, crucially for the ISRO exam, spot the traps that examiners love to set. Digital Logic is one of the highest-yield subjects in the ISRO CSE paper: the questions are compact, formula- and trace-driven, and richly rewarding if you have drilled the fundamentals.

---

## 7.1 Number Representation — A Quick Recap

Before logic, we need the language of numbers. Digital systems store everything as **bits** (binary digits, 0 or 1). A group of bits encodes a number in some **base** (radix).

### What and why

**What is it?** A positional number system represents a value as a weighted sum of digits. In base *b*, the digit at position *i* (counting from 0 at the right for the integer part) carries weight *bⁱ*.

**Why do we need it?** Electronic switches are naturally two-state (on/off, high/low voltage). Base 2 maps perfectly onto that. But binary strings are long and error-prone for humans, so we also use **octal** (base 8) and **hexadecimal** (base 16) as compact shorthands — each octal digit packs 3 bits, each hex digit packs 4 bits.

**Intuition.** Think of an odometer. In base 10 each wheel shows 0–9 and rolls over after 9. In base 2 each wheel shows only 0–1 and rolls over after 1. Same machine, fewer symbols per wheel.

### Conversions

| From → To | Method |
|---|---|
| Binary → Decimal | Multiply each bit by its positional weight (…, 8, 4, 2, 1) and add |
| Decimal → Binary | Repeatedly divide by 2, collect remainders bottom-to-top |
| Binary → Octal | Group bits in **3s** from the binary point |
| Binary → Hex | Group bits in **4s** from the binary point |
| Octal/Hex → Binary | Expand each digit to 3 (octal) or 4 (hex) bits |

**Worked example — 45 in decimal to binary.**

```text
45 / 2 = 22 r 1   (LSB)
22 / 2 = 11 r 0
11 / 2 =  5 r 1
 5 / 2 =  2 r 1
 2 / 2 =  1 r 0
 1 / 2 =  0 r 1   (MSB)
Read remainders bottom→top: 101101
Check: 32+8+4+1 = 45  ✓
```

So 45₁₀ = 101101₂ = 55₈ (101 101) = 2D₁₆ (0010 1101).

### Signed numbers and 2's complement

For an *n*-bit register we store negative numbers in **two's complement**, because it lets us add and subtract with the *same* adder hardware.

- **1's complement** of a number: invert every bit.
- **2's complement**: invert every bit and add 1. Equivalently, `2ⁿ − |x|`.
- Range of *n*-bit 2's complement: **−2ⁿ⁻¹ to +2ⁿ⁻¹ − 1**. (For 8 bits: −128 to +127.)

**Worked example — represent −45 in 8-bit 2's complement.**

```text
+45  = 0010 1101
invert 1101 0010   (1's complement)
add 1  1101 0011   (2's complement) = D3h
Check: 1101 0011 → value = -128+64+16+2+1 = -45  ✓
```

!!! important "IMPORTANT TO REMEMBER"
    - *n*-bit **unsigned** range: 0 to 2ⁿ−1. *n*-bit **2's complement** range: −2ⁿ⁻¹ to 2ⁿ⁻¹−1.
    - There is exactly **one** zero in 2's complement (no −0), unlike 1's complement and sign-magnitude which have two.
    - To 2's-complement quickly: copy bits from the right up to and including the first 1, then invert the rest.
    - Subtraction A − B = A + (2's complement of B). A final carry-out is *discarded* in 2's complement.

!!! trap "COMMON EXAM TRAP"
    **Overflow ≠ carry.** In 2's-complement addition, a carry-out of the MSB does *not* mean overflow. Overflow occurs only when two numbers of the *same* sign produce a result of the *opposite* sign. Rule: overflow = (carry into MSB) XOR (carry out of MSB).

---

## 7.2 Boolean Algebra — Calculating With Truth

### What is it?

**Boolean algebra** is a mathematical system with two values (0 and 1) and three basic operations — **AND** (·), **OR** (+), and **NOT** ( ′ or overbar). It was created by George Boole to formalize logic, and Claude Shannon showed it describes switching circuits exactly.

**Why do we need it?** A circuit and an algebraic expression are two views of the *same* function. If we can simplify the expression, we simplify the circuit — fewer gates, less cost, less delay, less power. Boolean algebra is our tool for that simplification.

**Intuition / analogy.** Think of switches in a circuit. Two switches in **series** both must be closed for current to flow — that is AND. Two switches in **parallel** — either one closing lets current flow — that is OR. A relay that flips the signal is NOT.

### The operations (truth tables)

| A | B | A·B (AND) | A+B (OR) | A′ (NOT A) | A⊕B (XOR) | (A⊕B)′ (XNOR) |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 1 |

- **AND** is 1 only when *all* inputs are 1 (logical "and").
- **OR** is 1 when *any* input is 1 (logical "or").
- **XOR** (exclusive-OR) is 1 when inputs *differ* — it is an odd-1s detector.
- **XNOR** is 1 when inputs are *equal* — it is an equality/comparator element.

### The laws and theorems

These are the workhorses. Learn them; you will use them constantly.

| Law | AND form | OR form |
|---|---|---|
| Identity | A·1 = A | A+0 = A |
| Null / Dominance | A·0 = 0 | A+1 = 1 |
| Idempotent | A·A = A | A+A = A |
| Complement | A·A′ = 0 | A+A′ = 1 |
| Involution | (A′)′ = A | — |
| Commutative | A·B = B·A | A+B = B+A |
| Associative | A(BC) = (AB)C | A+(B+C) = (A+B)+C |
| Distributive | A(B+C)=AB+AC | A+BC = (A+B)(A+C) |
| Absorption | A·(A+B) = A | A + A·B = A |
| Absorption (2) | A(A′+B) = AB | A + A′B = A + B |
| De Morgan | (A·B)′ = A′+B′ | (A+B)′ = A′·B′ |

**Consensus theorem** (very examinable):

```text
AB + A'C + BC = AB + A'C          (the BC term is redundant)
(A+B)(A'+C)(B+C) = (A+B)(A'+C)     (dual form)
```

The term whose variables are the "consensus" of two others (here BC, formed from B in the first term and C in the second, with the shared variable A appearing complemented in the two) is redundant and can be dropped.

### Duality

**Duality principle:** Every Boolean identity stays valid if you **swap AND↔OR and 0↔1** (leaving variables unchanged). That is why the table above pairs each law with its dual. Duality is *not* the same as complementation — you do **not** invert the variables when taking a dual.

### De Morgan's theorems — the most-tested identities

```text
(A·B)'  = A' + B'     "NOT (A and B) = (NOT A) or (NOT B)"
(A+B)'  = A' · B'     "NOT (A or B)  = (NOT A) and (NOT B)"
```

Generalized: to complement any expression, complement each variable and swap every AND with OR and every OR with AND. Example:

```text
F  = A(B + C'D)
F' = A' + (B + C'D)' = A' + B'(C'D)' = A' + B'(C + D')
```

### Worked example — simplify step by step

Simplify **F = A'B'C + A'BC + AB'C + ABC'... ** let us do a cleaner one:

**F = AB + A(B + C) + B(B + C)**

```text
F = AB + AB + AC + BB + BC     (distribute)
  = AB + AB + AC + B  + BC     (BB = B, idempotent)
  = AB + AC + B + BC           (AB+AB = AB)
  = AC + B(A + 1 + C)          (factor B out of AB, B, BC)
  = AC + B(1)                  (A+1+C = 1, dominance)
  = AC + B
```

Final: **F = B + AC**. Three product terms collapsed to a two-term, 3-gate circuit.

!!! important "IMPORTANT TO REMEMBER"
    - **Absorption 2** (A + A′B = A + B and its dual A(A′+B)=AB) is the single most useful "hidden" simplification — memorize it.
    - **Duality** swaps AND↔OR and 0↔1 only. **Complement** (via De Morgan) additionally inverts the literals. Do not mix them up.
    - XOR facts: A⊕0 = A; A⊕1 = A′; A⊕A = 0; A⊕A′ = 1; XOR is associative and commutative.
    - The **complement of a function**, expressed in minterms, is the OR of all the minterms *not* present in the function.

!!! trap "COMMON EXAM TRAP"
    Students write (A+B)′ = A′ + B′. **Wrong.** De Morgan flips the operator: (A+B)′ = A′·B′. "Break the bar, change the sign" — when you split a NOT bar across a group, the operation underneath must flip.

---

## 7.3 Logic Gates and Universal Gates

### The gates

A **logic gate** is a physical device (built from transistors) that implements one Boolean operation. Its behaviour is captured by a truth table and drawn with a standard symbol.

| Gate | Symbol expr | Output = 1 when… | Note |
|---|---|---|---|
| AND | A·B | all inputs 1 | — |
| OR | A+B | any input 1 | — |
| NOT (inverter) | A′ | input is 0 | 1 input |
| NAND | (A·B)′ | not all inputs 1 | AND then invert |
| NOR | (A+B)′ | all inputs 0 | OR then invert |
| XOR | A⊕B | odd number of 1s | difference detector |
| XNOR | (A⊕B)′ | even number of 1s | equality detector |

### Universal gates — why NAND and NOR are special

**What is a universal gate?** A gate with which you can build **every** other gate, and therefore any circuit whatsoever. **NAND** and **NOR** are each universal.

**Why do we need this?** Fabrication is cheaper and faster when a chip uses one repeated gate type. NAND, in particular, is the fastest and simplest gate in CMOS, so real chips are dominated by NAND logic.

**Intuition.** NAND = AND + NOT bundled together. Since {AND, OR, NOT} is a complete set, and NAND can make all three, NAND alone is complete.

**Building the basic gates from NAND:**

```text
NOT A      = (A·A)'          = A'                      (1 NAND)
AND  A·B   = ((A·B)')'       = NAND then NOT           (2 NAND)
OR   A+B   = (A'·B')'        = invert inputs, NAND     (3 NAND)
```

**Gate-count facts (memorize):**

| Function | # NAND gates | # NOR gates |
|---|---|---|
| NOT | 1 | 1 |
| AND | 2 | 3 |
| OR | 3 | 2 |
| XOR | 4 | 5 |
| XNOR | 5 | 4 |

**Key symmetry:** NAND is the *dual-natural* gate for **SOP** (sum-of-products) circuits; NOR is natural for **POS** (product-of-sums) circuits. A two-level AND-OR (SOP) circuit converts directly to a two-level **NAND-NAND** circuit with the same structure. A two-level OR-AND (POS) circuit converts to **NOR-NOR**.

**Worked example — realize F = AB + CD with NAND only.**

```text
F = AB + CD
  = ((AB + CD)')'                 double-negate
  = ((AB)' · (CD)')'              De Morgan on the inner NOT
  = NAND( NAND(A,B), NAND(C,D) )
```

So: two NANDs produce (AB)′ and (CD)′, a third NAND combines them. Three 2-input NANDs — exactly the AND-OR structure re-drawn as NAND-NAND.

!!! important "IMPORTANT TO REMEMBER"
    - A two-level **AND–OR (SOP)** network ⇒ replace all gates with NAND ⇒ same function (**NAND–NAND**).
    - A two-level **OR–AND (POS)** network ⇒ replace all gates with NOR ⇒ same function (**NOR–NOR**).
    - XOR of *n* variables = 1 iff the number of 1s is **odd** (odd-parity function). XNOR of *n* variables (for n≥2) = 1 iff number of 1s is **even**, but note the *n*-input XNOR equals the complement of *n*-input XOR only for the standard cascade definition — verify parity by counting 1s.
    - Bubble pushing: a NAND is an AND with an inverted output *and* equals an OR with inverted inputs.

!!! trap "COMMON EXAM TRAP"
    "NAND and NOR are commutative — are they associative?" **No.** NAND and NOR are commutative but **not associative**: NAND(NAND(A,B),C) ≠ NAND(A,NAND(B,C)) in general. Only AND, OR, XOR, XNOR are associative.

---

## 7.4 Canonical Forms — SOP, POS, Minterms, Maxterms

### What and why

**What is it?** Any Boolean function can be written in two standard ("canonical") forms:

- **Sum of Products (SOP):** an OR of AND-terms, e.g. F = A′B + AB′.
- **Product of Sums (POS):** an AND of OR-terms, e.g. F = (A+B)(A′+B′).

**Why do we need them?** Canonical forms give a *unique, mechanical* way to go from a truth table to an expression, and they are the entry point to minimization (K-maps, Quine–McCluskey).

### Minterms and maxterms

- A **minterm** (mᵢ) is an AND term containing *every* variable, in true or complemented form, that equals 1 for exactly **one** input combination — the row *i*. Write a variable *plain* if it is 1 in that row, *complemented* if it is 0.
- A **maxterm** (Mᵢ) is an OR term containing every variable that equals 0 for exactly **one** row *i*. Write a variable *complemented* if it is 1 in that row, *plain* if it is 0 (opposite convention to minterms).

**Relationship:** Mᵢ = (mᵢ)′. A function is the **OR of the minterms** where it is 1, *and* the **AND of the maxterms** where it is 0.

**Worked example.** F(A,B,C) is 1 for rows 1, 3, 6, 7.

| Row | A B C | F | minterm |
|---|---|---|---|
| 0 | 0 0 0 | 0 | A′B′C′ |
| 1 | 0 0 1 | 1 | A′B′C |
| 2 | 0 1 0 | 0 | A′BC′ |
| 3 | 0 1 1 | 1 | A′BC |
| 4 | 1 0 0 | 0 | AB′C′ |
| 5 | 1 0 1 | 0 | AB′C |
| 6 | 1 1 0 | 1 | ABC′ |
| 7 | 1 1 1 | 1 | ABC |

```text
SOP:  F = Σm(1,3,6,7) = A'B'C + A'BC + ABC' + ABC
POS:  F = ΠM(0,2,4,5) = (A+B+C)(A+B'+C)(A'+B+C)(A'+B+C')
```

Notice **Σm and ΠM use complementary index sets** (1,3,6,7 vs 0,2,4,5). That is always true: the rows not in the minterm list are exactly the maxterm list.

!!! important "IMPORTANT TO REMEMBER"
    - For *n* variables there are 2ⁿ minterms and 2ⁿ maxterms.
    - mᵢ · mⱼ = 0 for i≠j; Σ of all minterms = 1. Mᵢ + Mⱼ = 1 for i≠j; Π of all maxterms = 0.
    - **F = Σm(list)** ⇒ **F′ = Σm(remaining rows)** and **F = ΠM(remaining rows)**.
    - Minterm convention: 0→complemented, 1→plain. Maxterm convention is the exact opposite.

!!! trap "COMMON EXAM TRAP"
    Mixing up the maxterm convention. For maxterm M₅ with (A,B,C)=(1,0,1): a variable that is **1** gets **complemented**, so M₅ = (A′ + B + C′). Many students wrongly write it the minterm way.

---

## 7.5 Karnaugh Maps (K-maps) — Minimization by Picture

### What and why

**What is it?** A **K-map** is a rearranged truth table drawn as a grid, where **adjacent cells differ in exactly one variable**. By circling groups of adjacent 1s, we read off the simplest SOP directly.

**Why do we need it?** Algebraic simplification requires cleverness and you never know when you are "done." The K-map is a *systematic, visual* method guaranteed to reach a minimal (or near-minimal) two-level expression for up to ~5 variables.

**Intuition / analogy.** Two minterms that differ in one variable, like AB C and AB C′, combine: ABC + ABC′ = AB(C+C′) = AB. The K-map arranges cells so that "differs in one variable" means "physically next to each other," so combining becomes just *drawing a loop*.

### The Gray-code layout

Rows and columns are labelled in **Gray code** (00, 01, 11, 10) so neighbours differ in one bit. The map also **wraps around**: leftmost and rightmost columns are adjacent, top and bottom rows are adjacent (a torus).

**2-variable map** (variables A,B):

```text
        B=0   B=1
      +-----+-----+
 A=0  |  0  |  1  |
      +-----+-----+
 A=1  |  2  |  3  |     numbers = minterm index
      +-----+-----+
```

**3-variable map** (A on rows, BC on columns in Gray order):

```text
          BC=00  BC=01  BC=11  BC=10
        +------+------+------+------+
   A=0  |  0   |  1   |  3   |  2   |
        +------+------+------+------+
   A=1  |  4   |  5   |  7   |  6   |
        +------+------+------+------+
```

**4-variable map** (AB on rows, CD on columns, both Gray-coded):

```text
          CD=00  CD=01  CD=11  CD=10
        +------+------+------+------+
  AB=00 |  0   |  1   |  3   |  2   |
        +------+------+------+------+
  AB=01 |  4   |  5   |  7   |  6   |
        +------+------+------+------+
  AB=11 | 12   | 13   | 15   | 14   |
        +------+------+------+------+
  AB=10 |  8   |  9   | 11   | 10   |
        +------+------+------+------+
```

### Grouping rules

1. Groups must be **rectangular** and contain **1, 2, 4, 8, 16 …** cells (a power of 2).
2. Make each group **as large as possible** (bigger group = fewer literals).
3. Every 1 must be covered by **at least one** group. Groups may overlap.
4. Use as **few** groups as possible.
5. Wrap-around edges and the four corners are adjacent.
6. A group of size 2ᵏ in an *n*-variable map eliminates *k* variables, leaving *n−k* literals in that product term.

**A group's product term:** keep only the variables that stay **constant** across the whole group. A variable constant at 1 appears plain; constant at 0 appears complemented; a variable that changes is dropped.

### Worked example 1 — 3-variable

**F(A,B,C) = Σm(1, 3, 5, 7).** Place 1s:

```text
          BC=00  BC=01  BC=11  BC=10
   A=0  |  0   |  1*  |  3*  |  0   |
   A=1  |  0   |  5*  |  7*  |  0   |
```

The four 1s form one group of 4 in the two right-hand columns (BC=01 and BC=11). Across that group: **C is constant = 1**, while A and B both vary. So:

```text
F = C
```

Sanity check: minterms 1,3,5,7 are exactly the rows where C=1. Correct.

### Worked example 2 — 4-variable, step by step

**F(A,B,C,D) = Σm(0, 1, 2, 5, 8, 9, 10).** Fill the map:

```text
          CD=00  CD=01  CD=11  CD=10
  AB=00 |  1(0)|  1(1)|  0(3)|  1(2)|
  AB=01 |  0(4)|  1(5)|  0(7)|  0(6)|
  AB=11 |  0   |  0   |  0   |  0   |
  AB=10 |  1(8)|  1(9)| 0(11)| 1(10)|
```

Now group:

- **Group 1 (four corners):** cells 0, 2, 8, 10. All four corners are mutually adjacent (wrap-around). Constant variables: B=0 and D=0 (A and C vary). Term = **B′D′**.
- **Group 2 (a 2×2 block in columns CD=00,01 for rows AB=00,10):** cells 0, 1, 8, 9. Constant: B=0 and C=0. Term = **B′C′**.
- **Group 3 (a horizontal pair):** cells 1 and 5 (AB=00 & 01, CD=01). Constant: A=0, C=0, D=1. Term = **A′C′D**.

Check every 1 is covered: 0✓(G1,G2), 1✓(G2,G3), 2✓(G1), 5✓(G3), 8✓(G1,G2), 9✓(G2), 10✓(G1). All covered.

```text
F = B'D' + B'C' + A'C'D
```

This is the minimal SOP. (Cell 5 forces the third term; without minterm 5 the answer would be just B′D′ + B′C′.)

### Prime implicants and essential prime implicants

- A **prime implicant (PI)** is a group that cannot be enlarged (any bigger power-of-2 group would include a 0).
- An **essential prime implicant (EPI)** is a PI that covers at least one 1 covered by **no other PI**. EPIs *must* appear in the answer.
- The minimal cover = all EPIs + enough remaining PIs to cover leftover 1s.

### Don't-care conditions

A **don't-care** (marked **X** or **d** or **φ**) is an input combination that either can never occur or whose output we do not care about. We are free to treat each X as **0 or 1**, whichever makes the groups *bigger*. Never *create* a group made *only* of don't-cares — that would be wasted logic.

**Worked example 3 — don't-cares.**

**F(A,B,C,D) = Σm(1,3,7,11,15) + d(0,2,5)** (d = don't-care).

```text
          CD=00  CD=01  CD=11  CD=10
  AB=00 | X(0) | 1(1) | 1(3) | X(2) |
  AB=01 |  0   | X(5) | 1(7) |  0   |
  AB=11 |  0   |  0   |1(15) |  0   |
  AB=10 |  0   |  0   |1(11) |  0   |
```

Best grouping:

- **Group A — column CD=11 (all four rows):** cells 3,7,15,11 → constant C=1, D=1 → term **CD**.
- **Group B — a 4-block using don't-cares:** cells 0,1,3,2 (row AB=00, all columns) → treat X at 0 and 2 as 1 → constant A=0, B=0 → term **A′B′**.
   This also lets minterm 1 be covered. Cell 5's X we simply leave as 0 (using it doesn't help).

```text
F = CD + A'B'
```

Two terms, both size-4 groups. The don't-cares let A′B′ be a full row instead of a smaller group.

!!! important "IMPORTANT TO REMEMBER"
    - Group sizes are powers of 2; bigger groups = fewer literals. A size-2ᵏ group removes *k* variables.
    - Always find **essential prime implicants first** — they are non-negotiable.
    - Don't-cares are "free" 1s you may use to enlarge groups; you are never *forced* to cover them.
    - K-map reads a **minimal SOP** when you loop the **1s**; loop the **0s** and complement each term's convention to get a minimal **POS** (or read F′ from the 0s and complement).

!!! trap "COMMON EXAM TRAP"
    Two traps: (1) A K-map minimal SOP is minimal in *two-level* form but is **not guaranteed globally minimal** if multi-level factoring is allowed. (2) The four **corners** of a 4-var map form one legal group of 4 — students routinely miss it because the cells look far apart. Adjacency is by Gray code, not by physical distance.

### Reading POS from a K-map

To get minimal POS: group the **0s** exactly as you group 1s, read each group as a *minterm-style* product for F′, then complement using De Morgan (each 0-group becomes a sum term). Shortcut: for a 0-group, a variable constant at **1** appears **complemented** and constant at **0** appears **plain** inside the OR term.

---

## 7.6 Quine–McCluskey Method — Minimization You Can Program

### What and why

**What is it?** The **Quine–McCluskey (Q-M)** method (also called the *tabular method*) is a systematic, exhaustive algorithm to find all prime implicants and then a minimal cover. Unlike the K-map, it does **not** rely on human pattern-spotting.

**Why do we need it?** K-maps become unmanageable beyond 5–6 variables and depend on eyeballing. Q-M is fully mechanical and therefore **programmable** — it is how a computer minimizes logic.

**Intuition.** Repeatedly apply the combining rule "two terms differing in one bit merge and that bit becomes a dash (–)." Keep merging until nothing merges; the survivors are prime implicants. Then use a **prime-implicant chart** to pick the fewest PIs covering all minterms.

### The algorithm (outline)

```text
1. List all minterms (and don't-cares) as binary; group them by the
   NUMBER OF 1s they contain.
2. Compare every term in group k with every term in group k+1.
   If they differ in exactly ONE bit position, combine them: copy the
   term and put a dash (-) in the differing position. Tick both parents.
3. Repeat step 2 on the newly formed lists until no more combining is
   possible. Any term never ticked is a PRIME IMPLICANT.
4. Build the PRIME-IMPLICANT CHART: rows = PIs, columns = minterms
   (don't-cares are NOT required to be covered).
5. Find ESSENTIAL PIs (a column with a single X). Select them.
6. Cover remaining columns with the fewest additional PIs.
```

### Small worked example

Minimize **F = Σm(0,1,2,5,6,7)** (3 variables).

Binary and grouping by number of 1s:

```text
Group 0 (zero 1s): 0 = 000
Group 1 (one 1):   1 = 001,  2 = 010
Group 2 (two 1s):  5 = 101,  6 = 110
Group 3 (three):   7 = 111
```

Combine adjacent groups (differ in one bit):

```text
0,1 = 00-        (0)-(1)          A'B'
0,2 = 0-0        (0)-(2)          A'C'
1,5 = -01        (1)-(5)          B'C
2,6 = -10        (2)-(6)          BC'
5,7 = 1-1        (5)-(7)          AC
6,7 = 11-        (6)-(7)          AB
```

Try to combine again (terms with matching dash pattern differing in one bit): none combine further (e.g. 00- and 1-1 have different dash positions). So all six 2-cell terms are **prime implicants**.

Prime-implicant chart (X = PI covers that minterm):

```text
PI \ m    0   1   2   5   6   7
A'B'(0,1) X   X
A'C'(0,2) X           X(2)
B'C (1,5)     X       X(5)
BC' (2,6)         X       X(6)
AC  (5,7)             X       X(7)
AB  (6,7)                 X   X(7)
```

Column analysis for essentials: minterm 0 is covered by A′B′ and A′C′ (two PIs, not essential by itself). Choosing a minimal cover: pick **A′B′** (covers 0,1), **BC′** (covers 2,6), **AC** (covers 5,7). That covers {0,1,2,5,6,7} — all minterms — with 3 terms.

```text
F = A'B' + BC' + AC
```

(This is the classic "consensus cycle" where several equally-minimal covers exist; any valid 3-term cover is acceptable.)

!!! important "IMPORTANT TO REMEMBER"
    - Q-M and K-map find the *same* prime implicants — Q-M just does it by table, so it scales and can be coded.
    - Don't-cares participate in the *combining* step (to grow PIs) but are **not required** to be covered in the PI chart.
    - "Cyclic" charts (no essential PIs, every column has ≥2 Xs) need **Petrick's method** or trial to resolve.

!!! trap "COMMON EXAM TRAP"
    In the PI chart, do **not** list don't-care minterms as columns that must be covered — only the true minterms of F need covering. Including don't-cares as required columns leads to a non-minimal answer.

---

## 7.7 Combinational Circuits

A **combinational circuit** has outputs that depend **only** on the *present* inputs — no memory, no feedback. Given the inputs, the output is instantaneous (after gate delay). Contrast this with sequential circuits (Section 7.8), which remember past inputs.

### 7.7.1 Half Adder and Full Adder

**Half Adder (HA).** Adds two 1-bit numbers, producing a **sum** and a **carry**.

| A | B | Sum (S) | Carry (C) |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

```text
S = A ⊕ B          (XOR)
C = A · B          (AND)
```

**Why "half"?** It cannot accept a carry-in from a previous stage, so it cannot be chained on its own.

**Full Adder (FA).** Adds three bits: A, B, and a carry-in Cin.

| A | B | Cin | Sum | Cout |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |

```text
Sum  = A ⊕ B ⊕ Cin
Cout = AB + Cin(A ⊕ B)  =  AB + BCin + ACin   (majority function)
```

A full adder = **two half adders + one OR gate**. Cout is 1 when *at least two* of the three inputs are 1 — the **majority** function.

### 7.7.2 Half and Full Subtractor

**Half Subtractor** computes A − B, producing a **difference** and a **borrow**.

| A | B | Diff (D) | Borrow (Bo) |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 0 |

```text
D  = A ⊕ B
Bo = A' · B        (borrow when A=0, B=1)
```

Note the **only** difference from the half adder is the carry/borrow term: adder carry is A·B, subtractor borrow is A′·B.

**Full Subtractor** (A − B − Bin):

```text
D    = A ⊕ B ⊕ Bin
Bout = A'B + A'Bin + B·Bin  =  A'B + (A ⊕ B)'·Bin
```

### 7.7.3 Ripple-Carry Adder

Chain *n* full adders, carry-out of stage *i* feeding carry-in of stage *i*+1:

```text
   A3 B3     A2 B2     A1 B1     A0 B0
    |  |      |  |      |  |      |  |
  +-----+   +-----+   +-----+   +-----+
  | FA3 |<--| FA2 |<--| FA1 |<--| FA0 |<-- Cin(=0)
  +-----+ C3+-----+ C2+-----+ C1+-----+
    |         |         |         |
Cout(C4)      S3        S2        S1   S0
```

**Delay analysis.** The carry must "ripple" through all *n* stages. If each full adder has carry delay *t*, the worst-case carry propagation is **n·t**, and the final sum settles after roughly **(n·t + one XOR delay)**. This linear delay is the ripple adder's weakness; **carry-lookahead adders** fix it by computing carries in parallel using *generate* Gᵢ = AᵢBᵢ and *propagate* Pᵢ = Aᵢ⊕Bᵢ terms.

!!! important "IMPORTANT TO REMEMBER"
    - HA sum = XOR, carry = AND. FA sum = 3-input XOR, carry = majority (AB+BCin+ACin).
    - Adder→Subtractor: to compute A−B, feed B through inverters into an adder and set Cin=1 (2's complement). A single XOR-controlled adder does **both** add and subtract: XOR each Bᵢ with a control line M; M=0 adds, M=1 subtracts.
    - Ripple-carry worst-case delay ∝ n (number of bits). Carry-lookahead reduces it to ~O(log n) or constant levels.

!!! trap "COMMON EXAM TRAP"
    Half-adder carry (AB) vs half-subtractor borrow (A′B). They share the same Difference/Sum (A⊕B) but differ in the second output. Also: an *n*-bit adder's **Cout** and its **overflow** flag are different signals — Cout is the MSB carry; signed overflow = C_in-to-MSB ⊕ C_out-of-MSB.

### 7.7.4 Multiplexer (MUX) and Demultiplexer (DEMUX)

**Multiplexer** — "data selector." A **2ⁿ-to-1 MUX** has 2ⁿ data inputs, *n* **select** lines, and **1** output. The select lines choose which input is routed to the output.

**4-to-1 MUX:**

```text
Inputs I0..I3, selects S1 S0, output Y
Y = S1'S0'·I0 + S1'S0·I1 + S1 S0'·I2 + S1 S0·I3
```

| S1 | S0 | Y |
|---|---|---|
| 0 | 0 | I0 |
| 0 | 1 | I1 |
| 1 | 0 | I2 |
| 1 | 1 | I3 |

**Demultiplexer** — the reverse: 1 input, *n* select lines, 2ⁿ outputs. Routes the single input to the selected output line; all other outputs are 0. A **1-to-4 DEMUX** is structurally identical to a **2-to-4 decoder** with an enable.

**Implementing any function with a MUX.** A 2ⁿ-to-1 MUX can realize *any* function of *n* variables by wiring the *n* variables to the selects and putting each minterm's output value (0 or 1) on the corresponding data input.

Even better: a **2ⁿ-to-1 MUX realizes any function of (n+1) variables**. Put *n* variables on the selects; for the last variable *X*, each data input is one of {0, 1, X, X′} depending on the truth table of the two rows sharing those select values.

**Worked example — realize F(A,B,C) = Σm(1,2,6,7) with a 4-to-1 MUX.**

Use A,B as selects (S1=A, S0=B). Group the truth table by (A,B); C is the residual variable.

| A | B | C | F | For (A,B) pair, F as function of C |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | (A,B)=00: F=0 at C=0, F=1 at C=1 → **F = C** → I0 = C |
| 0 | 0 | 1 | 1 | |
| 0 | 1 | 0 | 1 | (A,B)=01: F=1 at C=0, F=0 at C=1 → **F = C′** → I1 = C′ |
| 0 | 1 | 1 | 0 | |
| 1 | 0 | 0 | 0 | (A,B)=10: F=0,0 → **F = 0** → I2 = 0 |
| 1 | 0 | 1 | 0 | |
| 1 | 1 | 0 | 1 | (A,B)=11: F=1,1 → **F = 1** → I3 = 1 |
| 1 | 1 | 1 | 1 | |

```text
4-to-1 MUX:  S1=A, S0=B
  I0 = C ,  I1 = C' ,  I2 = 0 ,  I3 = 1   →  Y = F
```

One 4-to-1 MUX (plus one inverter for C′) realizes a 3-variable function.

### 7.7.5 Encoder, Decoder, Priority Encoder

**Decoder.** An **n-to-2ⁿ decoder** takes an *n*-bit code and activates exactly **one** of 2ⁿ output lines. Each output is a minterm of the inputs. A decoder + OR gates can implement *any* set of functions (each output line is a minterm, OR the needed minterms).

**2-to-4 decoder** (active-high):

| A1 | A0 | Y3 Y2 Y1 Y0 |
|---|---|---|
| 0 | 0 | 0 0 0 1 |
| 0 | 1 | 0 0 1 0 |
| 1 | 0 | 0 1 0 0 |
| 1 | 1 | 1 0 0 0 |

```text
Y0 = A1'A0'   Y1 = A1'A0   Y2 = A1A0'   Y3 = A1A0
```

**Encoder.** The inverse of a decoder: **2ⁿ-to-n**. Given exactly one active input line, output its *n*-bit code. Problem: if two inputs are active, a plain encoder gives a meaningless output.

**Priority Encoder.** Fixes that: if multiple inputs are active, output the code of the **highest-priority** (usually highest-numbered) active input. It also provides a **valid** output V (=1 if any input is active) to distinguish "code 000 because input 0 is active" from "code 000 because nothing is active."

**4-to-2 priority encoder** (D3 highest priority):

| D3 | D2 | D1 | D0 | Y1 | Y0 | V |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | x | x | 0 |
| 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 0 | 0 | 1 | X | 0 | 1 | 1 |
| 0 | 1 | X | X | 1 | 0 | 1 |
| 1 | X | X | X | 1 | 1 | 1 |

```text
Y1 = D3 + D2
Y0 = D3 + D2'D1
V  = D3 + D2 + D1 + D0
```

### 7.7.6 Magnitude Comparator

Compares two numbers A and B and asserts one of A>B, A=B, A<B.

**1-bit comparator:**

```text
A = B  :  (A ⊙ B) = A'B' + AB   (XNOR)
A > B  :  A·B'
A < B  :  A'·B
```

For multi-bit, compare from the **MSB down**; equality propagates until the first differing bit decides the result.

### 7.7.7 Parity Generator / Checker

**Parity** adds one extra bit so the total number of 1s is even (**even parity**) or odd (**odd parity**) — a simple single-bit error-detection scheme.

```text
Even parity bit  P = D0 ⊕ D1 ⊕ D2 ⊕ ... (XOR of all data bits)
                    (makes total #1s even)
Odd  parity bit  P = (D0 ⊕ D1 ⊕ ... )'   (XNOR chain)
Checker: XOR all received bits including parity.
   Even-parity system → result 0 = OK, 1 = error detected.
```

Parity detects any **odd** number of bit errors but **misses even-numbered** errors and cannot locate/correct the error.

!!! important "IMPORTANT TO REMEMBER"
    - MUX: 2ⁿ data, n selects, 1 out. DEMUX/Decoder: 1 (or enable) in, n selects, 2ⁿ out.
    - A 2ⁿ-to-1 MUX implements any n-variable function directly, or any **(n+1)**-variable function using {0,1,var,var′} on the data lines.
    - An n-to-2ⁿ decoder outputs minterms; decoder + OR gates = any combinational function.
    - Priority encoder resolves multiple active inputs by priority and provides a **valid** bit.
    - Even-parity bit = XOR of data bits. Parity catches odd-count errors only.

!!! trap "COMMON EXAM TRAP"
    DEMUX vs Decoder: a 1-to-2ⁿ **DEMUX** and an n-to-2ⁿ **decoder with enable** are the *same* circuit — the DEMUX's data input is the decoder's enable. Don't treat them as unrelated. Also, MUX selects grow **logarithmically**: a 16-to-1 MUX needs **4** (not 16) select lines.

---

## 7.8 Sequential Circuits — Adding Memory

A **sequential circuit** has outputs that depend on **present inputs AND past history** (stored state). Memory is provided by **latches** and **flip-flops**, which feed their output back to their input.

- **Latch** = **level-triggered** (transparent while the control level is asserted). Output can change any time the enable is active.
- **Flip-flop** = **edge-triggered** (changes only at the rising or falling clock edge). This makes timing predictable and is the basis of synchronous design.

### 7.8.1 The basic storage element — SR latch

Built from two cross-coupled NOR (or NAND) gates. It **remembers** one bit.

**SR latch (NOR-based, active-high S/R):**

| S | R | Q(next) | Meaning |
|---|---|---|---|
| 0 | 0 | Q (hold) | no change / memory |
| 0 | 1 | 0 | reset |
| 1 | 0 | 1 | set |
| 1 | 1 | — | **forbidden** (both outputs 0, invalid) |

The S=R=1 case is illegal because it drives Q and Q′ to the same value, breaking the complementary invariant and causing a **race** when both return to 0.

### 7.8.2 The four flip-flops

Clocked (edge-triggered) versions. Learn the **characteristic table** (what Q_next does), the **characteristic equation** (Q_next as a formula), and the **excitation table** (what inputs are needed to force a desired transition — used in *design*).

#### D flip-flop — "Data / Delay"

Stores the D input; output follows D at the clock edge.

| D | Q_next |
|---|---|
| 0 | 0 |
| 1 | 1 |

```text
Characteristic equation:  Q_next = D
```

Simplest and most used (registers are banks of D flip-flops).

#### SR flip-flop

| S | R | Q_next |
|---|---|---|
| 0 | 0 | Q (hold) |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 1 | 1 | invalid |

```text
Characteristic equation:  Q_next = S + R'Q     (with constraint S·R = 0)
```

#### JK flip-flop — the "universal" flip-flop

Like SR but the forbidden 1,1 case is redefined to **toggle**, removing the illegal state.

| J | K | Q_next | Action |
|---|---|---|---|
| 0 | 0 | Q | hold |
| 0 | 1 | 0 | reset |
| 1 | 0 | 1 | set |
| 1 | 1 | Q′ | **toggle** |

```text
Characteristic equation:  Q_next = J·Q' + K'·Q
```

#### T flip-flop — "Toggle"

Single input T. T=0 holds; T=1 toggles. It is a JK with J and K tied together.

| T | Q_next |
|---|---|
| 0 | Q |
| 1 | Q′ |

```text
Characteristic equation:  Q_next = T ⊕ Q  =  T·Q' + T'·Q
```

### Excitation tables (for design)

To *design* a counter you work backwards: "I want Q to go from present to next — what inputs achieve it?" That is the **excitation table**.

| Q → Q_next | SR (S,R) | JK (J,K) | D | T |
|---|---|---|---|---|
| 0 → 0 | 0, X | 0, X | 0 | 0 |
| 0 → 1 | 1, 0 | 1, X | 1 | 1 |
| 1 → 0 | 0, 1 | X, 1 | 0 | 1 |
| 1 → 1 | X, 0 | X, 0 | 1 | 0 |

(X = don't-care, which makes JK design especially convenient — lots of don't-cares mean simpler logic.)

### Timing: setup and hold

- **Setup time (t_su):** the data input must be **stable before** the active clock edge by at least this amount.
- **Hold time (t_h):** the data must remain **stable after** the edge by at least this amount.
- Violating either causes **metastability** — the output hovers at an undefined level for an unpredictable time.
- **Propagation delay (t_pd / t_cq):** time from clock edge to the output becoming valid.
- **Max clock frequency:** f_max = 1 / (t_cq + t_comb + t_su), where t_comb is the worst-case combinational delay between flip-flops.

!!! important "IMPORTANT TO REMEMBER"
    - Latch = level-triggered (transparent); Flip-flop = edge-triggered (samples at edge).
    - Characteristic equations to memorize: **D: Q⁺=D**, **T: Q⁺=T⊕Q**, **JK: Q⁺=JQ′+K′Q**, **SR: Q⁺=S+R′Q**.
    - JK removes SR's forbidden state by making J=K=1 **toggle**. T flip-flop = JK with J=K.
    - Setup is *before* the edge, hold is *after*. f_max = 1/(t_cq + t_comb + t_su).

!!! trap "COMMON EXAM TRAP"
    **SR forbidden state:** S=R=1 is illegal for SR, but J=K=1 is *perfectly valid* (toggle) for JK. Confusing the two is a classic error. Also: "characteristic" table tells you Q_next from inputs; "**excitation**" table tells you inputs from the desired Q→Q_next transition — do not swap them when designing counters.

### The race-around problem and master-slave

A **level-triggered** JK latch with J=K=1 will toggle **repeatedly** while the clock is high (if the clock pulse is wider than the gate delay) — the output oscillates unpredictably. This is the **race-around problem**. Fixes: (1) make the clock pulse narrower than the propagation delay (impractical), or (2) use a **master-slave** configuration (two latches in series clocked on opposite phases) or a true **edge-triggered** flip-flop, so the output can change only **once per clock**.

---

## 7.9 Registers and Shift Registers

### Registers

A **register** is a group of *n* flip-flops (usually D) that stores an *n*-bit word. All flip-flops share one clock, so the whole word loads in parallel on the clock edge. An *n*-bit register holds one *n*-bit value.

### Shift registers

A **shift register** moves its stored bits one position left or right on each clock. Built from D flip-flops chained output-to-input.

Four classic modes (by how data enters/leaves):

| Type | Full name | In | Out |
|---|---|---|---|
| SISO | Serial-In Serial-Out | 1 bit/clock | 1 bit/clock |
| SIPO | Serial-In Parallel-Out | 1 bit/clock | all bits at once |
| PISO | Parallel-In Serial-Out | all at once | 1 bit/clock |
| PIPO | Parallel-In Parallel-Out | all at once | all at once |

**Uses:** serial↔parallel conversion (UARTs), delay lines, and building counters.

**Worked example — 4-bit SISO right shift.** Initial content Q3Q2Q1Q0 = 1011, serial input = 0, shifting right (toward Q0, i.e. data enters at Q3):

```text
Clock  Serial-in    Q3 Q2 Q1 Q0
init                 1  0  1  1
  1        0         0  1  0  1
  2        0         0  0  1  0
  3        0         0  0  0  1
  4        0         0  0  0  0
```

Each edge shifts every bit one place right; the serial input fills the vacated MSB. After 4 clocks the original data has exited (SISO acts as a 4-clock **delay**).

### Ring and Johnson counters (shift-register counters)

- **Ring counter:** feed the last output back to the first input. A single 1 circulates. An *n*-bit ring counter has **n** distinct states.
- **Johnson (twisted-ring) counter:** feed the **complement** of the last output back to the first. An *n*-bit Johnson counter has **2n** distinct states.

```text
4-bit RING (one hot circulates):     4-bit JOHNSON (2n = 8 states):
1000 → 0100 → 0010 → 0001 → 1000     0000→1000→1100→1110→1111
  (4 states)                          →0111→0011→0001→0000  (8 states)
```

!!! important "IMPORTANT TO REMEMBER"
    - Register = n flip-flops storing n bits; loads in parallel each clock.
    - Shift register modes: SISO, SIPO, PISO, PIPO.
    - **Ring counter → n states; Johnson counter → 2n states** for n flip-flops. This ratio is a favourite MCQ.
    - Johnson decoding uses simple 2-input gates and is glitch-free (adjacent states differ in one bit).

!!! trap "COMMON EXAM TRAP"
    Ring vs Johnson state count. n flip-flops: **ring = n**, **Johnson = 2n**. Don't say 2ⁿ — that's the count for a *binary* counter, a completely different circuit.

---

## 7.10 Counters

A **counter** is a sequential circuit that steps through a fixed sequence of states, usually counting clock pulses. It is built from flip-flops (typically T or JK).

### Asynchronous (ripple) counters

**What?** Only the first flip-flop is clocked by the external clock; each subsequent flip-flop is clocked by the **output** of the previous one.

**Intuition.** Like a chain of dominoes — each stage waits for the previous to toggle. This causes a **ripple delay**: outputs do not all change at once.

**3-bit asynchronous UP counter** (T=1 on each, negative-edge triggered, Q0 is LSB):

```text
CLK ─► FF0 ─Q0─► FF1(clk=Q0) ─Q1─► FF2(clk=Q1) ─Q2
Count sequence Q2Q1Q0: 000,001,010,011,100,101,110,111,000,...
```

**Delay problem:** worst-case settle time = n × t_pd (the carry ripples through all *n* flip-flops). This limits speed and can create transient wrong outputs (glitches) if downstream logic samples too early.

### Synchronous counters

**What?** **All** flip-flops share the **same clock**, so they change simultaneously. Extra combinational logic between flip-flops decides which ones toggle.

**Advantage:** no ripple delay — the whole counter settles in one t_pd. Faster and glitch-free at the outputs.

**3-bit synchronous UP counter** using T flip-flops:

```text
T0 = 1
T1 = Q0
T2 = Q0 · Q1
(each FF toggles when all lower bits are 1)
```

Trace Q2Q1Q0:

```text
000 → 001 → 010 → 011 → 100 → 101 → 110 → 111 → 000
```

### Modulus (Mod-N) counters

The **modulus** = number of distinct states before repeating. An *n*-flip-flop counter has a natural modulus of **2ⁿ**.

- Minimum flip-flops for **mod-N**: the smallest *n* with **2ⁿ ≥ N**, i.e. ⌈log₂N⌉.
- To make a **mod-N** counter (N not a power of 2), build a 2ⁿ counter and **reset** it to 0 the instant it reaches N (detect state N with an AND/NAND gate wired to the asynchronous clear).

**Worked example — Mod-6 (0..5) counter.** Need ⌈log₂6⌉ = 3 flip-flops (since 2³=8 ≥ 6). Count 000→101, and on reaching **110 (=6)** immediately clear to 000.

```text
Detect 6 = 110 : CLR = Q2 · Q1   (both 1)  → asynchronous clear all FFs
Sequence: 000,001,010,011,100,101, (110 glitch cleared) →000
Six valid states → Mod-6.  ✓
```

The count 110 exists only as a momentary spike that triggers the reset — that is why this is sometimes called a "glitch" reset; a fully synchronous mod-6 design avoids even that spike.

### Up/Down and other counters

- **Down counter:** counts 2ⁿ−1 → 0. Built by clocking each stage from the *complement* (Q′) of the previous (ripple) or with T = product of complemented lower bits (synchronous).
- **Up/Down:** a mode line M selects between the Q and Q′ tap paths.

!!! important "IMPORTANT TO REMEMBER"
    - Asynchronous (ripple): FFs clocked in a chain → simple but slow (delay = n·t_pd) and glitchy.
    - Synchronous: all FFs share the clock → fast, clean, but needs more gates.
    - Mod-N needs **⌈log₂N⌉** flip-flops. A plain n-FF counter is mod-2ⁿ.
    - Synchronous 3-bit up counter with T FFs: T0=1, T1=Q0, T2=Q0Q1 (toggle when all lower bits are 1).

!!! trap "COMMON EXAM TRAP"
    "How many flip-flops for a mod-10 (decade) counter?" 2³=8 < 10 ≤ 16 = 2⁴, so **4** flip-flops. Do not answer 3. And "mod-N" counts N states (0 to N−1), not N+1.

---

## 7.11 Putting It Together — A Design Recipe for Sequential Circuits

To design *any* synchronous counter or state machine:

```text
1. Draw the STATE DIAGRAM (present state → next state).
2. Choose number of flip-flops: enough to encode all states (n bits → 2ⁿ states).
3. Build the STATE / EXCITATION TABLE:
   columns = present state, next state, and (using the excitation table
   of your chosen FF) the flip-flop inputs required.
4. K-map each flip-flop input as a function of the present-state bits.
5. Draw the circuit: flip-flops + the minimized input logic.
```

**Micro-example — design a 2-bit synchronous Gray-code counter** (00→01→11→10→00) using **D** flip-flops.

State/excitation table (D_next = desired next state, since D: Q⁺=D):

| Q1 Q0 (now) | Q1 Q0 (next) | D1 | D0 |
|---|---|---|---|
| 0 0 | 0 1 | 0 | 1 |
| 0 1 | 1 1 | 1 | 1 |
| 1 1 | 1 0 | 1 | 0 |
| 1 0 | 0 0 | 0 | 0 |

K-map/inspection:

```text
D1 = 1 when (Q1Q0)=01 or 11  → D1 = Q0
D0 = 1 when (Q1Q0)=00 or 01  → D0 = Q1'
```

So **D1 = Q0, D0 = Q1′** — a 2-gate (one inverter) Gray counter. Verify: from 00 → D1D0 = 0,1 → 01 → D1D0 = 1,1 → 11 → D1D0 = 1,0 → 10 → D1D0 = 0,0 → 00. Correct Gray cycle. ✓

---

## Quick Revision

!!! revision "QUICK REVISION"
    **Number systems**
    - Unsigned n-bit: 0…2ⁿ−1. 2's-comp n-bit: −2ⁿ⁻¹…2ⁿ⁻¹−1 (one zero). 2's comp = invert+1. Binary→hex group by 4, →octal group by 3.
    - Signed overflow = (carry-in to MSB) ⊕ (carry-out of MSB); ≠ carry-out alone.

    **Boolean algebra**
    - De Morgan: (AB)′=A′+B′, (A+B)′=A′B′. Duality swaps AND↔OR & 0↔1 (no variable inversion). Consensus: AB+A′C+BC = AB+A′C.
    - Absorption: A+AB=A; A+A′B=A+B. Complement/Identity/Null/Idempotent laws.
    - XOR: A⊕0=A, A⊕1=A′, A⊕A=0; associative & commutative.

    **Gates**
    - NAND & NOR are universal. NOT=1 NAND; AND=2; OR=3 NANDs. SOP→NAND-NAND, POS→NOR-NOR.
    - NAND/NOR are commutative but **not** associative.

    **Canonical forms**
    - Minterm: 0→complemented, 1→plain (opposite for maxterm). Mᵢ=(mᵢ)′. F=Σm(set) ⇒ F=ΠM(complement set).

    **Minimization**
    - K-map cells in Gray code; groups are powers of 2; size-2ᵏ group drops k variables. Corners adjacent; edges wrap. EPIs first. Don't-cares = free 1s (not required to cover).
    - Quine-McCluskey = tabular, programmable; combine terms differing in one bit → PIs → PI chart → EPIs → minimal cover.

    **Combinational**
    - HA: S=A⊕B, C=AB. FA: S=A⊕B⊕Cin, Cout=AB+Cin(A⊕B) (majority). Half-sub borrow=A′B.
    - Ripple adder delay ∝ n; carry-lookahead uses G=AB, P=A⊕B.
    - MUX: 2ⁿ data, n selects, 1 out. 2ⁿ-to-1 MUX realizes any (n+1)-var function using {0,1,x,x′}. Decoder outputs minterms; decoder+OR = any function. Priority encoder resolves ties + valid bit.
    - Even parity bit = XOR of data bits; detects odd errors only.

    **Sequential**
    - Latch = level-triggered; flip-flop = edge-triggered. D:Q⁺=D. T:Q⁺=T⊕Q. JK:Q⁺=JQ′+K′Q. SR:Q⁺=S+R′Q (SR=0). SR forbidden at 1,1; JK toggles at 1,1.
    - Setup before edge, hold after; f_max=1/(t_cq+t_comb+t_su). Race-around fixed by master-slave / edge trigger.

    **Registers & Counters**
    - Ring counter: n states. Johnson: 2n states. Binary counter: 2ⁿ states.
    - Mod-N needs ⌈log₂N⌉ flip-flops. Async=ripple (slow, n·t_pd). Sync=common clock (fast). Sync up-counter T FFs: T0=1, T1=Q0, T2=Q0Q1.

---

## 10 Quick Revision Questions

1. **Q:** What is the 2's complement of 0110 1100 (8-bit)?
   **A:** Invert→1001 0011, +1→**1001 0100** (represents −108).

2. **Q:** Simplify A + A′B.
   **A:** **A + B** (absorption-2). The A′ "disappears" against the free A.

3. **Q:** How many select lines does a 32-to-1 MUX need?
   **A:** log₂32 = **5**.

4. **Q:** Minterm m₅ of three variables (A,B,C) is?
   **A:** 5 = 101 → **A B′ C** (0→complement, 1→plain).

5. **Q:** Full-adder carry-out expression?
   **A:** **Cout = AB + BCin + ACin** (majority of A, B, Cin).

6. **Q:** Number of states of a 5-bit Johnson counter?
   **A:** 2n = **10** states.

7. **Q:** JK flip-flop with J=K=1 does what on the clock edge?
   **A:** **Toggles** (Q_next = Q′).

8. **Q:** Minimum flip-flops for a mod-12 counter?
   **A:** ⌈log₂12⌉ = **4** (2³=8<12≤16).

9. **Q:** Is (A+B)′ equal to A′+B′?
   **A:** **No.** (A+B)′ = A′·B′ (De Morgan flips the operator).

10. **Q:** How many NAND gates to build an XOR gate?
    **A:** **4** two-input NANDs.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    The Boolean expression A·(A + B) simplifies to:
    A. A + B   B. A   C. B   D. A·B

!!! solution "Solution"
    **Answer: B.** By the absorption law, A·(A+B) = A·A + A·B = A + AB = A(1+B) = A·1 = A. The B term is absorbed. Option A confuses this with the *dual* absorption A+AB=A (still A, but the form is different). C and D drop A wrongly.
    *Exam takeaway:* Absorption: A(A+B)=A and A+AB=A — both collapse to A.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    Which pair of gates is universal (each can build any logic function alone)?
    A. AND, OR   B. NAND, NOR   C. XOR, XNOR   D. AND, NOT

!!! solution "Solution"
    **Answer: B.** NAND and NOR are each individually universal. {AND,OR} cannot make NOT, so A fails. XOR/XNOR cannot produce a constant 0/1 or AND easily — not universal alone. {AND,NOT} *is* functionally complete together, but the question asks for gates that are *each* universal, which NAND and NOR are.
    *Exam takeaway:* "Universal gate" = complete by itself: only NAND and NOR qualify.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    For the function F(A,B,C) = Σm(0,1,2,3,4,5,6,7), F equals:
    A. 0   B. 1   C. A   D. A⊕B⊕C

!!! solution "Solution"
    **Answer: B.** All 8 minterms of a 3-variable function are present, so F is 1 for every input → F = **1** (the sum of all minterms of n variables is always 1). A is the opposite (that would be the empty set). C and D are non-constant, contradicting "all rows = 1."
    *Exam takeaway:* Σ of *all* minterms = 1; Π of *all* maxterms = 0.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    A 4-variable K-map has 1s in the four corner cells (m0, m2, m8, m10) and nowhere else. The minimal SOP is:
    A. B′D′   B. A′C′   C. BD   D. B′C′D′

!!! solution "Solution"
    **Answer: A.** The four corners are mutually adjacent (Gray-code wrap-around) and form a group of 4. Check the constant variables: m0=0000, m2=0010, m8=1000, m10=1010. B=0 in all four and D=0 in all four; A and C both change. So term = **B′D′**. Option D (B′C′D′) fails because C is *not* constant (it is 0 in m0,m8 but 1 in m2,m10).
    *Exam takeaway:* The 4 corners always merge into one size-4 group. Keep only variables constant across the group.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    How many 2-to-1 multiplexers are required to build one 8-to-1 multiplexer?
    A. 4   B. 7   C. 8   D. 3

!!! solution "Solution"
    **Answer: B.** An 8-to-1 MUX is a tree: level 1 uses 4 two-to-one MUXes (8→4), level 2 uses 2 (4→2), level 3 uses 1 (2→1). Total 4+2+1 = **7**. In general, a 2ᵏ-to-1 MUX needs 2ᵏ−1 two-to-1 MUXes. Option C (8) is the number of data inputs, a distractor.
    *Exam takeaway:* 2ⁿ-to-1 MUX from 2-to-1 MUXes needs **2ⁿ − 1** of them.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    A 3-variable function is implemented with a single 4-to-1 MUX using S1=A, S0=B as select lines and C as the residual variable on the data inputs. If F(A,B,C) = Σm(0,3,5,6), the data inputs (I0, I1, I2, I3) are (indices ordered by (A,B) = 00,01,10,11):
    A. (C′, C, C, C′)   B. (C, C′, C′, C)   C. (C′, C′, C, C)   D. (0, C, 1, C′)

!!! solution "Solution"
    **Answer: A.** For each (A,B) select value, read the two truth-table rows (C=0 and C=1) and express F in terms of C:
    - (A,B)=00 → m0(C=0)=1, m1(C=1)=0 → F=1 only at C=0 → **I0 = C′**
    - (A,B)=01 → m2(C=0)=0, m3(C=1)=1 → F=1 only at C=1 → **I1 = C**
    - (A,B)=10 → m4(C=0)=0, m5(C=1)=1 → F=1 only at C=1 → **I2 = C**
    - (A,B)=11 → m6(C=0)=1, m7(C=1)=0 → F=1 only at C=0 → **I3 = C′**
    So (I0,I1,I2,I3) = **(C′, C, C, C′)**. Option B is the exact inversion (a sign-flip error); C mis-orders the terms.
    *Exam takeaway:* For each select combination, read the two rows and express F as 0, 1, C, or C′. Always recompute per row — never guess a "pattern."

!!! question "Q7 [L2] [GATE PYQ — SUPPLEMENTARY]"
    The number of flip-flops required to build a modulo-60 counter (as in a seconds counter, 0–59) is:
    A. 5   B. 6   C. 7   D. 60

!!! solution "Solution"
    **Answer: B.** Need ⌈log₂60⌉. 2⁵=32 < 60 ≤ 64 = 2⁶, so **6** flip-flops. Option A (5) covers only up to 32 states — too few. D confuses modulus with flip-flop count.
    *Exam takeaway:* Mod-N flip-flops = ⌈log₂N⌉. Mod-60 → 6.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    A JK flip-flop has J = Q′ and K = Q (present-state feedback). What kind of behaviour results?
    A. Holds state   B. Behaves as a T flip-flop with T=1 (toggles every clock)   C. Behaves as D flip-flop   D. Latches to 1

!!! solution "Solution"
    **Answer: B.** Q_next = JQ′ + K′Q = Q′·Q′ + Q′·Q = Q′ + 0 = Q′. So the output complements every clock — it toggles continuously, exactly like a T flip-flop with T permanently 1. Let us verify: J=Q′,K=Q. If Q=0: J=1,K=0 → set → Q_next=1. If Q=1: J=0,K=1 → reset → Q_next=0. Toggles. ✓
    *Exam takeaway:* Substitute the feedback into Q_next = JQ′+K′Q and simplify to identify the equivalent behaviour.

!!! question "Q9 [L3] [PYQ-INSPIRED]"
    In a 4-bit ripple (asynchronous) counter, each flip-flop has a propagation delay of 10 ns. The maximum frequency at which the counter can operate reliably is approximately:
    A. 100 MHz   B. 25 MHz   C. 50 MHz   D. 10 MHz

!!! solution "Solution"
    **Answer: B.** Worst-case, the carry must ripple through all 4 flip-flops before the count is stable: total delay = 4 × 10 ns = 40 ns. The clock period must exceed this: f_max = 1/(4·t_pd) = 1/40 ns = **25 MHz**. Option A ignores the ripple (uses only one t_pd), the classic error.
    *Exam takeaway:* Ripple counter f_max = 1/(n·t_pd). Synchronous would be 1/(t_pd + gate delay), far higher.

!!! question "Q10 [L2] [PYQ-INSPIRED]"
    Which of the following correctly applies De Morgan's theorem to (A + B·C)′?
    A. A′ + B′ + C′   B. A′·(B′ + C′)   C. A′ + B′·C′   D. A′·B′·C′

!!! solution "Solution"
    **Answer: B.** (A + BC)′ = A′ · (BC)′ = A′ · (B′ + C′). Break the outer OR into an AND (De Morgan), then break the inner AND (BC)′ into (B′+C′). Option C wrongly keeps AND inside; A over-distributes.
    *Exam takeaway:* Apply De Morgan layer by layer, flipping each operator as the bar splits.

!!! question "Q11 [L3] [PYQ-INSPIRED]"
    Using the consensus theorem, simplify F = AB + A′C + BC:
    A. AB + BC   B. AB + A′C   C. A′C + BC   D. AB + A′C + BC (already minimal)

!!! solution "Solution"
    **Answer: B.** The consensus of AB and A′C (the variable A appears true in one and complemented in the other) is BC. The consensus term BC is **redundant** and is removed: F = AB + A′C. Verify by truth table: BC=1 requires B=C=1; then if A=1, AB=1 already; if A=0, A′C=1 already — so BC never adds a new 1. Option D misses the redundancy.
    *Exam takeaway:* Pattern AB + A′C + BC → drop BC. Spot the variable appearing in true & complemented form.

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    The excitation input pair (J, K) required for a JK flip-flop to make the transition Q = 1 → Q_next = 0 is:
    A. (0, 0)   B. (1, 0)   C. (X, 1)   D. (1, X)

!!! solution "Solution"
    **Answer: C.** From the JK excitation table, transition 1→0 needs K=1 (to reset) while J is don't-care (J=X): the state is being reset regardless of J. Verify: with K=1, if J=0 → reset (1→0) ✓; if J=1 → toggle (1→0) ✓. So (X,1). Option B is the *set* condition (0→1 area).
    *Exam takeaway:* JK excitation — 0→0:(0,X), 0→1:(1,X), 1→0:(X,1), 1→1:(X,0). The abundance of don't-cares is why JK gives simpler counter logic.

!!! question "Q13 [L2] [PYQ-INSPIRED]"
    An n-to-2ⁿ decoder can be used with external OR gates to implement any Boolean function because each decoder output line corresponds to a:
    A. maxterm   B. minterm   C. prime implicant   D. don't-care

!!! solution "Solution"
    **Answer: B.** Each active-high decoder output Yᵢ = the *minterm* mᵢ of the input variables. OR-ing the outputs for the function's true rows gives the SOP directly. (With active-low outputs you would use a NAND instead, giving POS/maxterm logic.) A is wrong for the standard active-high decoder.
    *Exam takeaway:* Active-high decoder line = minterm; OR the needed ones. Active-low = maxterm; use NAND.

!!! question "Q14 [L4] [PYQ-INSPIRED]"
    A 3-bit synchronous counter uses T flip-flops with T0=1, T1=Q0, T2=Q0·Q1. Starting from state 011, what is the state after **one** clock pulse?
    A. 100   B. 010   C. 111   D. 000

!!! solution "Solution"
    **Answer: A.** Present Q2Q1Q0 = 011.
    - T0 = 1 → Q0 toggles: 1→0.
    - T1 = Q0(present)=1 → Q1 toggles: 1→0.
    - T2 = Q0·Q1(present)=1·1=1 → Q2 toggles: 0→1.
    All toggles use the *present* state simultaneously (synchronous). New state Q2Q1Q0 = **100**. This is the expected 3→4 up-count. Option C would result if you (wrongly) failed to toggle.
    *Exam takeaway:* In a synchronous counter, evaluate **all** Tᵢ from the present state at once, then toggle together.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    Assertion (A): A ring counter made of n flip-flops has n valid states.
    Reason (R): In a ring counter, the output of the last flip-flop is fed back uncomplemented to the first.
    A. Both A and R true, R correctly explains A
    B. Both true, R does not explain A
    C. A true, R false
    D. A false, R true

!!! solution "Solution"
    **Answer: A.** A ring counter circulates a single 1 (or 0) through n stages, giving exactly n states — assertion true. The reason (uncomplemented feedback of the last output to the first) is precisely *why* the pattern repeats after n shifts without inverting, so R is true and correctly explains A. (Contrast: a *Johnson* counter feeds the **complement** back → 2n states.)
    *Exam takeaway:* Ring = uncomplemented feedback → n states; Johnson = complemented feedback → 2n states.

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    The minimal number of NAND gates needed to implement F = A′ (a single inverter) is:
    A. 0   B. 1   C. 2   D. 3

!!! solution "Solution"
    **Answer: B.** Tie both inputs of a 2-input NAND together: NAND(A,A) = (A·A)′ = A′. One gate. Option C would be for reconstructing AND from NANDs, not a plain inverter.
    *Exam takeaway:* NOT = 1 NAND; AND = 2 NANDs; OR = 3 NANDs.

!!! question "Q17 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A sequential circuit has a D flip-flop with input D = Q ⊕ X, where X is an external input and Q is the present output. If X = 1 is held constant, the flip-flop behaves as a:
    A. D flip-flop that stores 1   B. T flip-flop that toggles each clock   C. flip-flop that holds its state   D. flip-flop that clears to 0

!!! solution "Solution"
    **Answer: B.** Q_next = D = Q ⊕ X = Q ⊕ 1 = Q′. So each clock, Q_next = Q′ → continuous toggle → a T flip-flop with T=1. If instead X=0, Q_next = Q⊕0 = Q → holds. So X acts as the toggle-enable T. Option A/C/D describe the X=0 or other cases.
    *Exam takeaway:* D = Q ⊕ T turns a D flip-flop into a T flip-flop; the XOR input is the toggle control.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    For F(A,B,C,D) = Σm(1,3,5,7,9,11,13,15), the simplified expression is:
    A. D   B. A   C. AD   D. B + D

!!! solution "Solution"
    **Answer: A.** All the listed minterms are the **odd** indices — exactly the rows where D=1 (the LSB). No matter what A, B, C are, F=1 iff D=1. So F = **D**. Quick check: 1=0001, 3=0011, 5=0101, …, 15=1111 — every one has D(LSB)=1, and all 8 such rows are present. Option D adds B needlessly.
    *Exam takeaway:* If a function's minterm set = all rows with one variable =1, the function *is* that variable.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    In 2's-complement 4-bit arithmetic, compute 0101 + 0110 and state whether overflow occurs.
    A. 1011, no overflow   B. 1011, overflow   C. 0011, overflow   D. 1011, carry-out set

!!! solution "Solution"
    **Answer: B.** 0101 (+5) + 0110 (+6) = 1011.
    Binary add: 0101+0110 = 1011. As a 2's-complement 4-bit value, 1011 = −5. But +5 + +6 = +11, which exceeds the 4-bit signed max (+7). Two positive operands gave a negative result → **overflow**. Check via carries: carry into MSB = 1, carry out of MSB = 0, and 1 ⊕ 0 = 1 → overflow. There is *no* carry-out (0), so D is wrong; the result bits 1011 are correct but the value is invalid due to overflow.
    *Exam takeaway:* Same-sign operands + opposite-sign result = signed overflow, independent of carry-out.

!!! question "Q20 [L2] [PYQ-INSPIRED]"
    A 1-to-8 demultiplexer requires how many select lines?
    A. 8   B. 4   C. 3   D. 2

!!! solution "Solution"
    **Answer: C.** To choose one of 8 output lines you need log₂8 = **3** select lines. A DEMUX with 2ⁿ outputs needs n selects — identical to a 3-to-8 decoder with the data line as enable. Option A confuses outputs with selects.
    *Exam takeaway:* Selects for 2ⁿ outputs (DEMUX) or 2ⁿ inputs (MUX) = n. Logarithmic, not linear.

!!! question "Q21 [L5] [PYQ-INSPIRED]"
    A synchronous sequential circuit built from two D flip-flops has next-state equations D1 = Q0, D0 = Q1′. Starting from Q1Q0 = 00, list the state sequence and give the modulus.
    A. 00→01→11→10→00, mod-4   B. 00→10→11→01→00, mod-4   C. 00→01→10→11→00, mod-4   D. 00→11→00, mod-2

!!! solution "Solution"
    **Answer: A.** Recall this is the Gray-code counter from Section 7.11. Trace from 00:
    - 00: D1=Q0=0, D0=Q1′=1 → next 01
    - 01: D1=Q0=1, D0=Q1′=1 → next 11
    - 11: D1=Q0=1, D0=Q1′=0 → next 10
    - 10: D1=Q0=0, D0=Q1′=0 → next 00
    Sequence 00→01→11→10→00, four distinct states → **mod-4** (2-bit Gray counter). Option C is the wrong ordering (that would be a natural binary count, which these equations do not produce).
    *Exam takeaway:* To find a sequence, substitute the present state into the D equations each step; D flip-flop next state = D directly.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    Which statement about setup and hold time is correct?
    A. Data must be stable for t_su after the clock edge
    B. Data must be stable for t_hold before the clock edge
    C. Data must be stable t_su before and t_hold after the active clock edge
    D. Setup and hold apply only to latches, not flip-flops

!!! solution "Solution"
    **Answer: C.** Setup time is the interval *before* the active edge during which data must be stable; hold time is the interval *after* the edge during which it must remain stable. Violating either risks metastability. A and B swap the definitions; D is false — edge-triggered flip-flops are exactly where these constraints matter most.
    *Exam takeaway:* Setup = before the edge, Hold = after. f_max = 1/(t_cq + t_comb + t_su).

!!! question "Q23 [L4] [PYQ-INSPIRED]"
    A full adder is implemented using two 4-to-1 multiplexers (one for Sum, one for Cout) with A, B as select lines and Cin as the data variable. For the **Cout** MUX, the data inputs (I0,I1,I2,I3) corresponding to (A,B) = (00,01,10,11) are:
    A. (0, Cin, Cin, 1)   B. (0, 0, 0, 1)   C. (Cin, Cin, Cin, Cin)   D. (0, 1, 1, Cin)

!!! solution "Solution"
    **Answer: A.** Cout = AB + Cin(A⊕B). Evaluate per (A,B):
    - (0,0): Cout = 0 + Cin·0 = 0 → I0 = **0**
    - (0,1): Cout = 0 + Cin·1 = Cin → I1 = **Cin**
    - (1,0): Cout = 0 + Cin·1 = Cin → I2 = **Cin**
    - (1,1): Cout = 1 + Cin·0 = 1 → I3 = **1**
    So (0, Cin, Cin, 1). Option B ignores the Cin dependence in the middle cases.
    *Exam takeaway:* To MUX-implement a function of an extra variable, evaluate the function for each select combination as a function of the residual variable.

!!! question "Q24 [L1] [PYQ-INSPIRED]"
    The dual of the Boolean expression A + B·C is:
    A. A·(B + C)   B. A′ + B′C′   C. A·B + C   D. A + B + C

!!! solution "Solution"
    **Answer: A.** The dual swaps every AND with OR and every OR with AND (and 0↔1), **without** complementing variables. A + B·C → A · (B + C). Option B is the *complement* (De Morgan), not the dual — the classic confusion.
    *Exam takeaway:* Dual: swap operators and constants only. Complement: additionally invert the literals.

!!! question "Q25 [L5] [PYQ-INSPIRED]"
    A Johnson (twisted-ring) counter uses 4 flip-flops. How many valid states does it cycle through, and how many *unused* states does the 4-bit space contain?
    A. 8 valid, 8 unused   B. 16 valid, 0 unused   C. 4 valid, 12 unused   D. 8 valid, 6 unused

!!! solution "Solution"
    **Answer: A.** A Johnson counter with n flip-flops has 2n valid states → 2×4 = **8** valid states. The full 4-bit space has 2⁴ = 16 states, so unused = 16 − 8 = **8**. (Ring counter would be only 4 valid.) The 8 valid states are 0000,1000,1100,1110,1111,0111,0011,0001.
    *Exam takeaway:* Johnson: 2n valid of 2ⁿ total. Unused states must be handled so the counter self-corrects if it powers up in one.

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    The output of a 2-input XOR gate is 1 for how many of its 4 input combinations, and what does this represent?
    A. 1 combination; AND   B. 2 combinations; inputs differ   C. 3 combinations; OR   D. 4 combinations; always 1

!!! solution "Solution"
    **Answer: B.** XOR = 1 for (0,1) and (1,0) — the two combinations where the inputs **differ** — and 0 for (0,0),(1,1). It is a difference/inequality detector (and an odd-1s counter for more inputs). Option C describes OR (3 ones).
    *Exam takeaway:* XOR = "inputs differ" (odd number of 1s); XNOR = "inputs equal."

!!! question "Q27 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Consider F = ΠM(0, 4, 5) for variables (A,B,C). Its equivalent minterm (SOP) form is:
    A. Σm(1,2,3,6,7)   B. Σm(0,4,5)   C. Σm(1,2,6,7)   D. Σm(3,5,7)

!!! solution "Solution"
    **Answer: A.** With 3 variables there are 8 rows (0–7). F is expressed as maxterms for rows {0,4,5}, meaning F=0 there and F=1 for all *other* rows. So the minterm set is {0..7} − {0,4,5} = **{1,2,3,6,7}**. Option B wrongly reuses the same indices.
    *Exam takeaway:* ΠM(set) ⇔ Σm(all rows not in set). Maxterm indices are exactly the rows where F=0.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    In a **negative-edge-triggered** ripple counter (all flip-flops in toggle mode), an UP count is produced when each stage is clocked from the previous stage's **Q**. To make it count **DOWN**, each stage must instead be clocked from the previous stage's:
    A. Q output   B. Q′ (complement) output   C. external clock directly   D. reset line

!!! solution "Solution"
    **Answer: B.** For a negative-edge (falling-edge) ripple counter, clocking each stage from the previous **Q** gives an up count; clocking from the previous **Q′** gives a down count. Reason: bit i+1 should toggle at the "borrow" of bit i (its 0→1 transition) for down-counting, and the falling edge of Q′ coincides with the rising edge of Q. (Note the convention flips for positive-edge FFs, where Q gives DOWN and Q′ gives UP — always check the trigger edge.) Option A gives the up count here.
    *Exam takeaway:* Ripple up vs down = tapping Q vs Q′, but which tap gives which direction **depends on the clock edge** (negative-edge: Q→up, Q′→down; positive-edge: reversed).

!!! question "Q29 [L2] [PYQ-INSPIRED]"
    An even-parity generator for 4 data bits D3D2D1D0 produces parity bit P =
    A. D3·D2·D1·D0   B. D3+D2+D1+D0   C. D3⊕D2⊕D1⊕D0   D. (D3⊕D2⊕D1⊕D0)′

!!! solution "Solution"
    **Answer: C.** The even-parity bit makes the total number of 1s (data + parity) even, which is exactly the XOR of the data bits: P = D3⊕D2⊕D1⊕D0. If the data already has an even number of 1s, XOR = 0 (no extra 1 needed); if odd, XOR = 1 (add a 1 to make it even). Option D is the **odd**-parity generator.
    *Exam takeaway:* Even-parity bit = XOR of data bits; odd-parity bit = XNOR (complement of that XOR).

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    A 4-bit binary ripple counter is cleared to 0000. A 5 MHz clock is applied. After exactly 12 clock pulses, ignoring propagation delay, the state Q3Q2Q1Q0 is:
    A. 1100   B. 0110   C. 1011   D. 1010

!!! solution "Solution"
    **Answer: A.** A 4-bit counter simply counts 0,1,2,…,15,0,… After 12 pulses from 0000 it holds the binary value 12 = **1100**. (Q3=1(8), Q2=1(4), Q1=0, Q0=0 → 8+4 = 12.) The clock frequency is a distractor — it affects timing, not the count value. Option D is 10, C is 11 — off-by-count errors.
    *Exam takeaway:* An n-bit counter after k pulses (starting at 0) holds k mod 2ⁿ in binary. Here 12 mod 16 = 12 = 1100.

!!! question "Q31 [L3] [PYQ-INSPIRED]"
    Which minimization is INVALID for a K-map group?
    A. A group of 8 cells in a 4-variable map   B. A group of 3 adjacent cells   C. A group wrapping around the left and right edges   D. A group of 4 cells including the four corners

!!! solution "Solution"
    **Answer: B.** K-map groups must contain a **power-of-2** number of cells (1,2,4,8,16). A group of **3** is illegal. A (size 8), C (edge wrap), and D (corner group of 4) are all valid. This is a very common trap.
    *Exam takeaway:* Group sizes are 1,2,4,8,16 only — never 3, 5, 6, or 7.

!!! question "Q32 [L4] [PYQ-INSPIRED]"
    A master-slave JK flip-flop solves the race-around problem primarily because:
    A. it uses only NOR gates
    B. the master and slave are enabled on opposite clock levels, so the output changes only once per clock period
    C. it has no feedback path
    D. J and K can never both be 1

!!! solution "Solution"
    **Answer: B.** The race-around problem is the repeated toggling of a level-triggered JK when J=K=1 and the clock stays high longer than the gate delay. In a master-slave, the master latch is enabled when clock is high and the slave when clock is low (or vice versa); data captured by the master transfers to the slave only at the transition, so the visible output changes **exactly once** per clock cycle — no oscillation. A is irrelevant; C is false (feedback still exists); D is false (J=K=1 is allowed and toggles).
    *Exam takeaway:* Master-slave (or true edge-triggering) limits state change to once per clock, eliminating race-around.

!!! question "Q33 [L2] [PYQ-INSPIRED]"
    The characteristic equation of a T flip-flop is:
    A. Q_next = T   B. Q_next = T·Q   C. Q_next = T ⊕ Q   D. Q_next = T + Q

!!! solution "Solution"
    **Answer: C.** T flip-flop: T=0 holds (Q_next=Q), T=1 toggles (Q_next=Q′). Both cases are captured by Q_next = T ⊕ Q (since Q⊕0=Q and Q⊕1=Q′). Option A is the D flip-flop equation.
    *Exam takeaway:* Memorize: D→Q_next=D; T→Q_next=T⊕Q; JK→Q_next=JQ′+K′Q; SR→Q_next=S+R′Q.

!!! question "Q34 [L5] [PYQ-INSPIRED]"
    A combinational circuit implements F = A′B′ + AB using the fewest 2-input gates. This function is best described as:
    A. XOR of A and B   B. XNOR of A and B   C. NAND of A and B   D. AND of A and B

!!! solution "Solution"
    **Answer: B.** F = A′B′ + AB is 1 when A and B are **equal** (both 0 or both 1) — that is exactly XNOR (equality/coincidence). Truth check: (0,0)→1, (0,1)→0, (1,0)→0, (1,1)→1 = XNOR. Option A (XOR) is the complement of this.
    *Exam takeaway:* A′B′+AB = XNOR (equality); A′B+AB′ = XOR (difference). Recognize these two forms instantly.

!!! question "Q35 [L3] [PYQ-INSPIRED]"
    In the Quine–McCluskey method, two minterms can be combined in a column only if their binary representations:
    A. have the same number of 1s   B. differ in exactly one bit position   C. differ in exactly two bit positions   D. are identical

!!! solution "Solution"
    **Answer: B.** Combining relies on the identity XY + XY′ = X: two terms merge only when they are identical except in **one** bit, which then becomes a dash. They necessarily come from adjacent 1-count groups (differing by one 1), but the operative condition is "differ in exactly one bit." Option C would merge non-adjacent minterms incorrectly.
    *Exam takeaway:* Q-M combining rule = differ in exactly one bit → replace that bit with a dash; tick both parents.

---

*End of Chapter 7 — Digital Logic Design. Master the K-map grouping rules, the four flip-flop equations, and the ring/Johnson/mod-N state counts: together they account for the majority of digital-logic marks on the ISRO CSE paper.*
