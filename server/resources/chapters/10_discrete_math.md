# CHAPTER 10 — DISCRETE MATHEMATICS

Discrete Mathematics is the mathematics of *countable, separate* objects — sets, logical statements, relations, functions, graphs, and integers — rather than the smooth continuous world of calculus. It is the theoretical backbone of Computer Science: databases rest on set theory and relations, digital circuits on Boolean algebra, program verification on logic and proof, compilers and networks on graph theory, and algorithm analysis on counting and recurrences. For ISRO CSE, this chapter is a high-yield hunting ground: questions are short, formula-driven, and answerable in under a minute if you know the definitions cold. This chapter teaches every topic from first principles — you should be able to learn the whole subject from this text alone — and then drills it with a large bank of fully solved MCQs calibrated for the exam.

---

## 10.1 Set Theory and Operations

### What is it?

A **set** is an unordered collection of distinct objects, called its **elements** or **members**. "Unordered" means `{1, 2, 3} = {3, 1, 2}`; "distinct" means `{1, 1, 2}` is just `{1, 2}`. We write `x ∈ A` ("x belongs to A") or `x ∉ A`.

### Why do we need it?

Sets are the atomic building block of all of mathematics and of databases (a table is a set of rows), type systems, and logic. Almost every other structure in this chapter — relations, functions, graphs — is *defined using* sets.

### Intuition / analogy

Think of a set like a bag of uniquely-labelled marbles. You cannot have two identical marbles (distinctness), and the order you dropped them in does not matter (unordered). You can only ask one question of the bag: "is this marble in you or not?"

### Core concepts and terminology

| Term | Meaning |
|---|---|
| **Cardinality** `\|A\|` | Number of elements in A |
| **Empty set** `∅` or `{}` | Set with no elements; `\|∅\| = 0` |
| **Subset** `A ⊆ B` | Every element of A is in B |
| **Proper subset** `A ⊂ B` | `A ⊆ B` **and** `A ≠ B` |
| **Universal set** `U` | The set of everything under discussion |
| **Singleton** | A set with exactly one element, e.g. `{5}` |
| **Disjoint sets** | `A ∩ B = ∅` |

!!! trap "COMMON EXAM TRAP"
    `∅` (the empty set) is **not** the same as `{∅}`. The first has cardinality 0; the second is a set *containing* the empty set, so its cardinality is 1. Also `0`, `∅`, and `{0}` are three different objects: a number, an empty set, and a singleton set.

### Set operations

Let `A` and `B` be sets inside a universe `U`.

| Operation | Symbol | Definition |
|---|---|---|
| Union | `A ∪ B` | elements in A **or** B (or both) |
| Intersection | `A ∩ B` | elements in **both** A and B |
| Difference | `A − B` or `A \ B` | in A but **not** in B |
| Complement | `A'` or `Aᶜ` or `Ā` | `U − A` |
| Symmetric difference | `A △ B` | in A or B but **not both** = `(A−B) ∪ (B−A)` = `(A∪B) − (A∩B)` |
| Cartesian product | `A × B` | set of ordered pairs `(a,b)`, `a∈A`, `b∈B`; `\|A×B\| = \|A\|·\|B\|` |

### Algebraic laws of sets

These mirror Boolean algebra exactly (union ↔ OR, intersection ↔ AND, complement ↔ NOT).

| Law | Statement |
|---|---|
| Commutative | `A∪B = B∪A`,  `A∩B = B∩A` |
| Associative | `A∪(B∪C) = (A∪B)∪C` |
| Distributive | `A∩(B∪C) = (A∩B)∪(A∩C)`; `A∪(B∩C) = (A∪B)∩(A∪C)` |
| Identity | `A∪∅ = A`, `A∩U = A` |
| Domination | `A∪U = U`, `A∩∅ = ∅` |
| Idempotent | `A∪A = A`, `A∩A = A` |
| Complement | `A∪A' = U`, `A∩A' = ∅` |
| Double complement | `(A')' = A` |
| **De Morgan** | `(A∪B)' = A'∩B'`;  `(A∩B)' = A'∪B'` |
| Absorption | `A∪(A∩B) = A`;  `A∩(A∪B) = A` |

### Power set

The **power set** `P(A)` (or `2^A`) is the set of *all* subsets of A, including `∅` and A itself.

!!! important "IMPORTANT TO REMEMBER"
    - If `|A| = n`, then `|P(A)| = 2ⁿ`.
    - Number of **proper** subsets = `2ⁿ − 1` (exclude A itself).
    - Number of non-empty subsets = `2ⁿ − 1`.
    - Number of subsets of size k = `C(n, k)`; and `Σ C(n,k) = 2ⁿ`.

**Worked example.** `A = {a, b, c}`, so `n = 3`, `|P(A)| = 2³ = 8`:
```text
P(A) = { ∅, {a}, {b}, {c}, {a,b}, {a,c}, {b,c}, {a,b,c} }
```

### Venn diagrams

A **Venn diagram** draws sets as overlapping regions of a rectangle (the universe). For two sets there are 4 regions; for three sets, 8 regions — exactly `2ⁿ` regions matching each subset of the n sets.

```text
Three-set Venn (regions labelled by which sets contain them):
        ┌───────────────────────────┐  U
        │   ┌──────A──────┐         │
        │   │ a   ┌───────┼──B──┐   │
        │   │     │  ab   │  b  │   │
        │   │ ┌───┼───────┼──┐  │   │
        │   │ │ac │  abc  │bc│  │   │
        │   └─┼───┼───────┼──┼──┘   │
        │     │ c │   ... │  │      │
        │     └───┼───C───┼──┘      │
        │         └───────┘         │
        └───────────────────────────┘
```

### Inclusion–Exclusion Principle (PIE)

To count elements of a union without double-counting overlaps:

**Two sets:**
```text
|A ∪ B| = |A| + |B| − |A ∩ B|
```

**Three sets:**
```text
|A∪B∪C| = |A|+|B|+|C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|
```

Pattern: add singles, subtract pairs, add triples, subtract quadruples, ... (alternating signs).

**Formula variables:** `|X|` = cardinality of set X. **When to use:** counting "how many satisfy at least one property" when properties overlap.

!!! trap "COMMON EXAM TRAP"
    "Neither / none of them" questions. If a survey has universe `U` and you want people in *none* of A, B, C:
    `|none| = |U| − |A∪B∪C|`. Students forget to subtract from U. Also "**exactly** one" ≠ "**at least** one" — draw the Venn and add only the outer-single regions for "exactly one".

**Worked example (PIE).** In a class of 100 students, 60 take Maths (M), 45 take Physics (P), and 30 take both. How many take neither?
```text
|M ∪ P| = 60 + 45 − 30 = 75
|neither| = 100 − 75 = 25
```
How many take *exactly one* subject? `|M∪P| − |M∩P| = 75 − 30 = 45` (or `(60−30)+(45−30) = 30+15 = 45`).

---

## 10.2 Relations

### What is it?

A **binary relation** R from set A to set B is any subset of `A × B`. If `(a, b) ∈ R` we write `a R b` ("a is related to b"). A relation **on** a set A is a subset of `A × A`.

### Why do we need it?

Relations model *connections*: "is less than", "divides", "is a friend of", "is a subtype of", foreign keys in databases, "reachable from" in graphs. Equivalence relations formalise "sameness under some criterion"; partial orders formalise "ranking/dependency".

### Counting relations

If `|A| = n`, then `|A × A| = n²`, and the number of relations on A = number of subsets of `A×A` = `2^(n²)`.

### Properties of relations on a set A

| Property | Definition (for all a,b,c ∈ A) | Intuition |
|---|---|---|
| **Reflexive** | `(a,a) ∈ R` for every a | everyone relates to itself |
| **Irreflexive** | `(a,a) ∉ R` for every a | nobody relates to itself |
| **Symmetric** | `aRb ⇒ bRa` | two-way |
| **Antisymmetric** | `aRb ∧ bRa ⇒ a = b` | one-way unless equal |
| **Asymmetric** | `aRb ⇒ ¬(bRa)` | one-way, never both (implies irreflexive) |
| **Transitive** | `aRb ∧ bRc ⇒ aRc` | shortcuts exist |

!!! trap "COMMON EXAM TRAP"
    **Antisymmetric is NOT the opposite of symmetric.** A relation can be both (e.g. equality `=`, or the identity relation) or neither. Antisymmetric only forbids pairs `(a,b)` and `(b,a)` when `a ≠ b`; the diagonal pairs `(a,a)` are freely allowed. "Not symmetric" ≠ "antisymmetric".

**Counting special relations on an n-element set:**

| Type | Count |
|---|---|
| All relations | `2^(n²)` |
| Reflexive | `2^(n²−n)` (diagonal n cells forced to 1) |
| Symmetric | `2^(n(n+1)/2)` |
| Antisymmetric | `2ⁿ · 3^(n(n−1)/2)` |
| Reflexive and symmetric | `2^(n(n−1)/2)` |

### Equivalence relations and classes

A relation is an **equivalence relation** if it is **Reflexive, Symmetric, and Transitive** (mnemonic: **R-S-T** = "eRST"). It carves the set into disjoint **equivalence classes** `[a] = { x : x R a }`. These classes form a **partition** of A (non-empty, pairwise disjoint, union = A).

!!! important "IMPORTANT TO REMEMBER"
    Number of equivalence relations on an n-element set = number of partitions of the set = the **Bell number** Bₙ.
    B₀=1, B₁=1, B₂=2, B₃=5, B₄=15, B₅=52.

**Worked example.** On integers, "congruence mod 3" (`a ≡ b (mod 3)`) is an equivalence relation. Its classes are `[0]={...,−3,0,3,6,...}`, `[1]`, `[2]` — three classes.

### Partial orders and POSETs

A **partial order** is **Reflexive, Antisymmetric, and Transitive** (R-A-T). A set with a partial order is a **partially ordered set (POSET)**, written `(A, ≤)`. "Partial" because some pairs may be **incomparable** (neither `a ≤ b` nor `b ≤ a`). If *every* pair is comparable it is a **total (linear) order** (like ≤ on numbers).

Classic example: `(P(S), ⊆)` — subsets ordered by inclusion — is a POSET but not total (`{a}` and `{b}` are incomparable). Also `(ℤ⁺, |)` — positive integers ordered by divisibility.

### Hasse diagrams

A **Hasse diagram** draws a finite POSET with the minimum edges: draw `a` below `b` if `a < b` and there is nothing strictly between them (a **covering** relation). Reflexive self-loops and transitive edges are *omitted* (implied by upward reading).

```text
Hasse diagram of divisors of 12 under divisibility, {1,2,3,4,6,12}:

            12
           /  \
          4    6
          |   / \
          2  /   3
           \/   /
            1  (1 sits below 2 and 3)

Proper layout:
            12
           /  \
          4    6
          |  /  \
          2      3
           \    /
             1
Edges: 1–2, 1–3, 2–4, 2–6, 3–6, 4–12, 6–12.
```

**POSET terminology:**

| Term | Meaning |
|---|---|
| **Maximal element** | no element strictly above it |
| **Minimal element** | no element strictly below it |
| **Greatest (top)** | ≥ every element (unique if exists) |
| **Least (bottom)** | ≤ every element (unique if exists) |
| **Upper bound of {a,b}** | an element ≥ both |
| **Lower bound of {a,b}** | an element ≤ both |
| **LUB / join** `a ∨ b` | least upper bound (supremum) |
| **GLB / meet** `a ∧ b` | greatest lower bound (infimum) |
| **Chain** | totally ordered subset |
| **Antichain** | pairwise incomparable subset |

!!! trap "COMMON EXAM TRAP"
    "Maximal" ≠ "Greatest". A POSET can have several maximal elements but no greatest element. Example: `{a, b}` with only reflexive pairs — both are maximal *and* minimal, but there is no greatest or least. Greatest means comparable to and above **everything**.

### Lattices

A POSET is a **lattice** if *every pair* of elements has **both** a LUB (join) and a GLB (meet). `(P(S), ⊆)` is a lattice with join `=∪`, meet `=∩`. Divisors of n under divisibility form a lattice with join `= LCM`, meet `= GCD`. Lattices are covered in depth in §10.13.

**Worked example — is this a lattice?** Divisors of 12: `{1,2,3,4,6,12}`. Check `2 ∨ 3` = LCM(2,3) = 6 ✓ present; `4 ∨ 6` = LCM = 12 ✓; `4 ∧ 6` = GCD = 2 ✓. Every pair works → it is a lattice. But divisors-only sets can fail: the divisor set of a number that is *not* forming a complete divisibility lattice is rare — actually the divisor lattice of any n is always a lattice. A non-lattice POSET: `{a,b,c,d}` where `a,b < c` and `a,b < d`, with c,d incomparable — then `a ∨ b` has two minimal upper bounds c,d with no least → **not** a lattice.

---

## 10.3 Functions

### What is it?

A **function** `f : A → B` assigns to *each* element of A (the **domain**) **exactly one** element of B (the **codomain**). The set of values actually hit is the **range** (or image), `range ⊆ codomain`.

Think of it like this: a function is a vending machine. Every valid button (domain element) gives exactly one product (image). You cannot press one button and get two products, and every button must dispense something.

### Types of functions

| Type | Definition | Test |
|---|---|---|
| **Injective (one-to-one)** | distinct inputs → distinct outputs: `f(a₁)=f(a₂) ⇒ a₁=a₂` | no two arrows hit same target |
| **Surjective (onto)** | every codomain element is hit: range = codomain | nothing in B is missed |
| **Bijective** | both injective and surjective | perfect pairing |

| Comparison | Injective | Surjective | Bijective |
|---|---|---|---|
| Needs | distinct outputs | covers all of B | both |
| Cardinality (finite) | `\|A\| ≤ \|B\|` | `\|A\| ≥ \|B\|` | `\|A\| = \|B\|` |
| Inverse exists? | left inverse | right inverse | full inverse `f⁻¹` |

### Counting functions from A (size m) to B (size n)

| Kind | Count |
|---|---|
| Total functions | `nᵐ` |
| Injective (needs n ≥ m) | `n·(n−1)···(n−m+1) = P(n,m) = n!/(n−m)!` |
| Bijective (needs n = m) | `n!` |
| Surjective (onto) | `Σ_{k=0}^{n} (−1)ᵏ C(n,k) (n−k)ᵐ` (by inclusion–exclusion) |

!!! important "IMPORTANT TO REMEMBER"
    Number of onto functions from an m-set to a 2-set = `2ᵐ − 2` (subtract the 2 constant functions). From m-set to 3-set = `3ᵐ − 3·2ᵐ + 3`.

### Composition

`(g ∘ f)(x) = g(f(x))`. Apply `f` first, then `g`. Domain of `f` → codomain of `g`. Composition is **associative** but **not commutative** in general.

!!! trap "COMMON EXAM TRAP"
    `g ∘ f` means "f first". Reading left-to-right is wrong. `(f ∘ g)(x) = f(g(x))`. Also: if `g∘f` is injective then `f` is injective (but g need not be); if `g∘f` is surjective then `g` is surjective (but f need not be).

**Worked example.** `f(x)=x+1`, `g(x)=x²` on reals. `(g∘f)(x)=g(x+1)=(x+1)²`. `(f∘g)(x)=f(x²)=x²+1`. Different → not commutative.

---

## 10.4 Propositional Logic

### What is it?

**Propositional logic** studies **propositions** — declarative statements that are definitely **true (T/1)** or **false (F/0)**, combined with **connectives**. "Close the door!" and "x > 3" (x unknown) are *not* propositions.

### Connectives and truth tables

| Name | Symbol | Read | True when |
|---|---|---|---|
| Negation | `¬p`, `p'`, `~p` | not p | p is false |
| Conjunction | `p ∧ q` | p and q | both true |
| Disjunction | `p ∨ q` | p or q | at least one true |
| Exclusive OR | `p ⊕ q` | p xor q | exactly one true |
| Implication | `p → q` | if p then q | false **only** when p=T, q=F |
| Biconditional | `p ↔ q` | p iff q | p and q have same value |

```text
 p q | ¬p | p∧q | p∨q | p⊕q | p→q | p↔q
 T T |  F |  T  |  T  |  F  |  T  |  T
 T F |  F |  F  |  T  |  T  |  F  |  F
 F T |  T |  F  |  T  |  T  |  T  |  F
 F F |  T |  F  |  F  |  F  |  T  |  T
```

!!! trap "COMMON EXAM TRAP"
    `p → q` is **TRUE whenever p is FALSE** ("vacuously true"). "If pigs fly, then 2+2=5" is a *true* implication because the hypothesis is false. The only way `p → q` is false is `p=T, q=F`. This single fact is the most tested trap in logic MCQs.

### Terminology

- **Tautology**: always true (e.g. `p ∨ ¬p`).
- **Contradiction**: always false (e.g. `p ∧ ¬p`).
- **Contingency**: sometimes true, sometimes false.
- **Satisfiable**: true for at least one assignment.
- **Logically equivalent** (`≡`): same truth table. `A ≡ B` iff `A ↔ B` is a tautology.

### Key logical equivalences

| Law | Equivalence |
|---|---|
| Implication as OR | `p → q ≡ ¬p ∨ q` |
| Contrapositive | `p → q ≡ ¬q → ¬p` |
| De Morgan | `¬(p∧q) ≡ ¬p∨¬q`; `¬(p∨q) ≡ ¬p∧¬q` |
| Biconditional | `p ↔ q ≡ (p→q)∧(q→p) ≡ (p∧q)∨(¬p∧¬q)` |
| Distributive | `p∧(q∨r) ≡ (p∧q)∨(p∧r)` |
| Absorption | `p∨(p∧q) ≡ p`; `p∧(p∨q) ≡ p` |
| Negated implication | `¬(p→q) ≡ p ∧ ¬q` |
| Exportation | `(p∧q)→r ≡ p→(q→r)` |

### Implication and its relatives

Given `p → q`:

| Name | Form | Equivalent to original? |
|---|---|---|
| **Converse** | `q → p` | No |
| **Inverse** | `¬p → ¬q` | No |
| **Contrapositive** | `¬q → ¬p` | **Yes** (`≡ p→q`) |

!!! important "IMPORTANT TO REMEMBER"
    - Implication ≡ Contrapositive.  
    - Converse ≡ Inverse (both equivalent to each other, but NOT to the original).  
    Mnemonic: "flip = converse, negate = inverse, flip-and-negate = contrapositive."

### Standard argument forms (rules of inference)

| Rule | Form | Valid? |
|---|---|---|
| Modus Ponens | `p, p→q ⊢ q` | valid |
| Modus Tollens | `¬q, p→q ⊢ ¬p` | valid |
| Hypothetical Syllogism | `p→q, q→r ⊢ p→r` | valid |
| Disjunctive Syllogism | `p∨q, ¬p ⊢ q` | valid |
| **Affirming the consequent** | `q, p→q ⊢ p` | **INVALID (fallacy)** |
| **Denying the antecedent** | `¬p, p→q ⊢ ¬q` | **INVALID (fallacy)** |

**Worked example (validity via truth table).** Is `[(p → q) ∧ p] → q` a tautology (Modus Ponens)?
```text
 p q | p→q | (p→q)∧p | [(p→q)∧p]→q
 T T |  T  |    T    |     T
 T F |  F  |    F    |     T
 F T |  T  |    F    |     T
 F F |  T  |    F    |     T
```
All rows T → tautology → the argument is valid. ✓

---

## 10.5 Predicate Logic and Quantifiers

### What is it?

**Predicate (first-order) logic** extends propositions with **predicates** (properties/relations with variables) and **quantifiers**. `P(x)` = "x is prime" is a predicate; it becomes a proposition once x is fixed or quantified.

| Quantifier | Symbol | Read |
|---|---|---|
| Universal | `∀x P(x)` | "for all x, P(x)" |
| Existential | `∃x P(x)` | "there exists x such that P(x)" |
| Uniqueness | `∃!x P(x)` | "there is exactly one x" |

### Negating quantifiers (De Morgan for quantifiers)

```text
¬∀x P(x) ≡ ∃x ¬P(x)      "not all"  = "some are not"
¬∃x P(x) ≡ ∀x ¬P(x)      "none"     = "all are not"
```
To negate: **swap the quantifier and push negation inward.**

### Order of quantifiers matters

`∀x ∃y P(x,y)` is **not** the same as `∃y ∀x P(x,y)`.

- `∀x ∃y (x < y)` on integers: TRUE (for each x pick y = x+1).
- `∃y ∀x (x < y)`: FALSE (no single y beats every x).

!!! trap "COMMON EXAM TRAP"
    `∃y ∀x` is a **stronger** claim than `∀x ∃y` — it demands *one* y that works for *all* x. Swapping ∀ and ∃ generally changes meaning. `∀∃` ⇐ `∃∀` (the ∃∀ statement implies the ∀∃ one, never the reverse).

**Worked example.** Negate: "Every student passed some exam." Symbolically `∀s ∃e Passed(s,e)`.
Negation: `∃s ∀e ¬Passed(s,e)` = "There is a student who failed every exam."

---

## 10.6 Proof Techniques

### Why do we need them?

An MCQ may ask "which proof technique is used" or give a proof and ask what is wrong. Know the four standard methods and induction cold.

| Technique | To prove `p → q`, you... | Use when |
|---|---|---|
| **Direct** | assume p, derive q by steps | straightforward implications |
| **Contrapositive** | assume ¬q, derive ¬p | ¬q is easier to work with |
| **Contradiction** | assume `p ∧ ¬q`, derive a falsehood | irrationality, infinitude proofs |
| **Induction** | base case + inductive step | statements about all n ∈ ℕ |

### Direct proof example
Claim: if n is even then n² is even. Assume `n = 2k`. Then `n² = 4k² = 2(2k²)`, even. ∎

### Contrapositive example
Claim: if n² is even then n is even. Contrapositive: if n is odd then n² is odd. Let `n = 2k+1`; `n² = 4k²+4k+1 = 2(2k²+2k)+1`, odd. ∎

### Contradiction example
Claim: √2 is irrational. Assume `√2 = a/b` in lowest terms. Then `2b² = a²` ⇒ a even ⇒ `a=2c` ⇒ `2b²=4c²` ⇒ `b²=2c²` ⇒ b even. Both even contradicts "lowest terms." ∎

### Mathematical induction

To prove `P(n)` for all `n ≥ n₀`:
1. **Base case:** show `P(n₀)` true.
2. **Inductive step:** assume `P(k)` (hypothesis), prove `P(k+1)`.

**Strong induction:** assume `P(n₀), ..., P(k)` all true to prove `P(k+1)` (used for e.g. "every n > 1 has a prime factorisation").

**Worked induction proof.** Prove `1 + 2 + ... + n = n(n+1)/2`.
- Base `n=1`: LHS = 1, RHS = `1·2/2 = 1` ✓.
- Step: assume `1+...+k = k(k+1)/2`. Then `1+...+k+(k+1) = k(k+1)/2 + (k+1) = (k+1)(k+2)/2`. This is the formula with `n=k+1` ✓. ∎

!!! trap "COMMON EXAM TRAP"
    A common "flawed proof" MCQ omits or fakes the **base case**, or uses `P(k+1)` inside its own proof. Both invalidate induction. Also: proving `P(k) → P(k+1)` without a base case proves nothing (you could "prove" all horses are the same colour).

---

## 10.7 Counting — Permutations, Combinations, Pigeonhole, Binomial

### Fundamental rules

- **Rule of Product (AND):** if a task has stages with `n₁, n₂, ..., nₖ` independent choices, total = `n₁ × n₂ × ... × nₖ`.
- **Rule of Sum (OR):** mutually exclusive alternatives add: `n₁ + n₂ + ...`.

### Permutations (order matters)

`P(n, r) = n! / (n−r)!` — arrangements of r objects chosen from n distinct objects.

- All n objects: `P(n,n) = n!`.
- With repetition allowed (r slots, n choices each): `nʳ`.
- Circular permutations of n objects: `(n−1)!` (fix one to remove rotation symmetry). If reflections identical (necklace): `(n−1)!/2`.
- Permutations of n objects with repeats (`n₁` alike of one kind, etc.): `n! / (n₁! n₂! ... nₖ!)`.

### Combinations (order does NOT matter)

`C(n, r) = n! / (r!(n−r)!) = P(n,r)/r!`. Also written `ⁿCᵣ` or `(n choose r)`.

| Property | Formula |
|---|---|
| Symmetry | `C(n,r) = C(n,n−r)` |
| Pascal's rule | `C(n,r) = C(n−1,r−1) + C(n−1,r)` |
| Sum of a row | `Σ_{r=0}^{n} C(n,r) = 2ⁿ` |
| With repetition (multiset) | `C(n+r−1, r)` = choosing r from n types, repeats allowed |

!!! trap "COMMON EXAM TRAP"
    "Arrangement / password / ranking / seating" → **permutation** (order matters). "Committee / team / handshake / selection / subset" → **combination** (order irrelevant). A handshake between A and B is the *same* as B and A → combination.

### Binomial theorem

```text
(x + y)ⁿ = Σ_{r=0}^{n} C(n,r) xⁿ⁻ʳ yʳ
```
- General/`(r+1)`-th term: `T_{r+1} = C(n,r) xⁿ⁻ʳ yʳ`.
- Coefficient sum: put `x=y=1` → `Σ C(n,r) = 2ⁿ`.
- Alternating sum: `x=1, y=−1` → `Σ (−1)ʳ C(n,r) = 0`.

**Worked example.** Coefficient of `x⁵` in `(1 + x)¹⁰` = `C(10,5) = 252`. Coefficient of `x²y³` in `(x+y)⁵` = `C(5,3) = 10`.

### Pigeonhole Principle (PHP)

**Simple PHP:** if `n+1` objects go into `n` boxes, some box has ≥ 2 objects.

**Generalized PHP:** if `N` objects go into `k` boxes, some box has at least `⌈N/k⌉` objects.

!!! important "IMPORTANT TO REMEMBER"
    "At least ⌈N/k⌉" uses the **ceiling**. To *guarantee* some box has ≥ m, you need `N ≥ k(m−1) + 1` objects.

**Worked example.** Among 13 people, at least two share a birth **month**. Boxes = 12 months, objects = 13 people, `⌈13/12⌉ = 2`. ✓
**Worked example.** How many cards must you draw from a standard deck to guarantee 3 of the same suit? Worst case: 2 of each suit = 8 cards, all only pairs; the 9th forces a triple. `k(m−1)+1 = 4·2+1 = 9`.

---

## 10.8 Probability Basics

### Core definitions

For a sample space `S` with equally likely outcomes and event `E`:
```text
P(E) = |E| / |S|,     0 ≤ P(E) ≤ 1
```
- `P(S) = 1`, `P(∅) = 0`, `P(Eᶜ) = 1 − P(E)`.
- Addition rule: `P(A∪B) = P(A) + P(B) − P(A∩B)`.
- **Mutually exclusive**: `P(A∩B)=0` ⇒ `P(A∪B)=P(A)+P(B)`.
- **Independent events**: `P(A∩B) = P(A)·P(B)`.

!!! trap "COMMON EXAM TRAP"
    **Mutually exclusive ≠ independent.** Mutually exclusive events (with nonzero probability) are actually *dependent*: if one happens the other cannot, so knowing A tells you B did not occur. Do not swap the two rules.

### Conditional probability

```text
P(A | B) = P(A ∩ B) / P(B),   provided P(B) > 0
```
Meaning: probability of A *given that* B occurred. Multiplication rule: `P(A∩B) = P(A|B)·P(B)`.

### Bayes' Theorem

```text
              P(B | A) · P(A)
P(A | B) = ─────────────────────
                  P(B)

with  P(B) = P(B|A)P(A) + P(B|Aᶜ)P(Aᶜ)   (law of total probability)
```
**Variables:** `P(A)` = prior; `P(B|A)` = likelihood; `P(A|B)` = posterior. **When to use:** "reverse" a conditional — given a test result, find probability of the disease.

**Worked example (Bayes).** A disease affects 1% of people. A test is 99% accurate both ways (`P(+|D)=0.99`, `P(−|¬D)=0.99`, so `P(+|¬D)=0.01`). If you test positive, what is `P(D|+)`?
```text
Given: P(D)=0.01, P(¬D)=0.99, P(+|D)=0.99, P(+|¬D)=0.01
P(+) = 0.99·0.01 + 0.01·0.99 = 0.0099 + 0.0099 = 0.0198
P(D|+) = (0.99·0.01) / 0.0198 = 0.0099 / 0.0198 = 0.5
Final Answer: 50%.
```
The counter-intuitive result (only 50% despite a "99% accurate" test) is a classic exam question — the base rate matters.

---

## 10.9 Recurrence Relations

### What is it?

A **recurrence relation** defines a sequence via earlier terms, e.g. `aₙ = aₙ₋₁ + aₙ₋₂` (Fibonacci). "Solving" it means finding a **closed form** for `aₙ`.

### Linear homogeneous recurrences with constant coefficients (LHRCC)

Form: `aₙ = c₁aₙ₋₁ + c₂aₙ₋₂ + ... + cₖaₙ₋ₖ`.

**Method (characteristic equation):**
1. Write the **characteristic equation**: `xᵏ = c₁xᵏ⁻¹ + c₂xᵏ⁻² + ... + cₖ`, i.e. `xᵏ − c₁xᵏ⁻¹ − ... − cₖ = 0`.
2. Find roots `r₁, r₂, ...`.
3. **Distinct roots:** `aₙ = A·r₁ⁿ + B·r₂ⁿ + ...`.
4. **Repeated root r (multiplicity m):** contributes `(A₀ + A₁n + ... + A_{m−1}n^{m−1})·rⁿ`.
5. Use initial conditions to solve for the constants.

**Worked example 1 (distinct roots).** Solve `aₙ = 5aₙ₋₁ − 6aₙ₋₂`, `a₀=1`, `a₁=4`.
```text
Characteristic: x² − 5x + 6 = 0 ⇒ (x−2)(x−3)=0 ⇒ r=2,3
General: aₙ = A·2ⁿ + B·3ⁿ
n=0: A + B = 1
n=1: 2A + 3B = 4
Solve: from first A=1−B; 2(1−B)+3B=4 ⇒ 2+B=4 ⇒ B=2, A=−1
Answer: aₙ = −1·2ⁿ + 2·3ⁿ = 2·3ⁿ − 2ⁿ
Check a₂ = 5·4 − 6·1 = 14; formula: 2·9 − 4 = 14 ✓
```

**Worked example 2 (repeated root).** Solve `aₙ = 4aₙ₋₁ − 4aₙ₋₂`, `a₀=1`, `a₁=3`.
```text
Characteristic: x² − 4x + 4 = 0 ⇒ (x−2)² ⇒ r=2 (double)
General: aₙ = (A + Bn)·2ⁿ
n=0: A = 1
n=1: (1+B)·2 = 3 ⇒ 1+B = 1.5 ⇒ B = 0.5
Answer: aₙ = (1 + 0.5n)·2ⁿ = (2+n)·2ⁿ⁻¹
Check a₂ = 4·3 − 4·1 = 8; formula: (2+2)·2 = 8 ✓
```

### Non-homogeneous recurrences

`aₙ = c₁aₙ₋₁ + ... + f(n)`. Solution = homogeneous solution + a **particular solution** (guess based on `f(n)`: for `f(n)=constant` guess constant; for polynomial guess polynomial; if the guess collides with a root, multiply by n).

### Fibonacci closed form (for reference)
`Fₙ = (φⁿ − ψⁿ)/√5` where `φ = (1+√5)/2`, `ψ = (1−√5)/2`.

!!! trap "COMMON EXAM TRAP"
    For a **repeated** root you MUST include the `n` factor: `(A+Bn)rⁿ`, not just `Arⁿ + Brⁿ` (which collapses to a single constant). Forgetting this is the top recurrence mistake.

---

## 10.10 Graph Theory

### What is it?

A **graph** `G = (V, E)` is a set of **vertices** V and **edges** E (pairs of vertices). Edges may be undirected `{u,v}` or directed `(u,v)`. Graphs model networks, dependencies, maps, states.

### Types

| Type | Description |
|---|---|
| Simple graph | no loops, no multiple edges |
| Multigraph | allows parallel edges |
| Directed graph (digraph) | edges have direction |
| Weighted graph | edges carry weights |
| Complete graph `Kₙ` | every pair joined; `C(n,2)=n(n−1)/2` edges |
| Bipartite | V splits into two sets, edges only across |
| Complete bipartite `K_{m,n}` | all cross edges; `m·n` edges |
| Regular (k-regular) | every vertex has degree k |
| Cycle `Cₙ`, Path `Pₙ`, Wheel `Wₙ` | standard families |

### Degree and the Handshaking Lemma

**Degree** `deg(v)` = number of edges incident to v (a loop counts 2).

```text
Handshaking Lemma:   Σ deg(v) = 2·|E|
```
**Corollary:** the number of vertices with **odd** degree is always **even**.

For a **directed** graph: `Σ indeg(v) = Σ outdeg(v) = |E|`.

**Worked example.** A graph has 6 vertices each of degree 3. Edges? `Σdeg = 6·3 = 18 = 2|E|` ⇒ `|E| = 9`.

!!! trap "COMMON EXAM TRAP"
    You cannot have a graph where an **odd** number of vertices have **odd** degree. E.g. "3 people each shook hands with exactly 3 others" — impossible (3 odd-degree vertices). This corollary appears constantly.

### Euler vs Hamiltonian

| | **Euler** | **Hamiltonian** |
|---|---|---|
| Traverses every... | **edge** exactly once | **vertex** exactly once |
| **Circuit exists iff** | connected & **every** vertex even degree | (no simple iff — NP-hard) |
| **Path exists iff** | connected & exactly **0 or 2** odd-degree vertices | (hard) |
| Sufficient condition | — | Dirac: n≥3 and every deg ≥ n/2 ⇒ Hamiltonian |

!!! important "IMPORTANT TO REMEMBER"
    - Euler **circuit** (closed): connected + all degrees even.
    - Euler **path** (open): connected + exactly two odd-degree vertices (start/end at them).
    - Deciding Hamiltonicity is NP-complete; there is no simple degree test in general, only *sufficient* conditions (Dirac, Ore).

### Planarity

A graph is **planar** if it can be drawn with no edge crossings.

**Euler's formula (connected planar):** `V − E + F = 2`, where F = number of faces (regions incl. the outer one).

- For a simple connected planar graph with `V ≥ 3`: `E ≤ 3V − 6`.
- If also triangle-free (e.g. bipartite): `E ≤ 2V − 4`.
- **Kuratowski / non-planar:** `K₅` (5 vertices, 10 edges) and `K_{3,3}` (bipartite, 9 edges) are the minimal non-planar graphs. A graph is planar iff it has no subgraph that is a subdivision of `K₅` or `K_{3,3}`.

**Worked example.** Is `K₅` planar? `V=5, E=10`. Test `E ≤ 3V−6 = 9`. But `10 > 9` ⇒ **not planar**. Is `K_{3,3}` planar? `V=6, E=9`, triangle-free so test `E ≤ 2V−4 = 8`; `9 > 8` ⇒ **not planar**.

### Graph coloring

**Proper vertex coloring:** adjacent vertices get different colors. **Chromatic number** `χ(G)` = fewest colors needed.

| Graph | χ |
|---|---|
| Bipartite (incl. trees, any graph with no odd cycle) | 2 (1 if no edges) |
| Cycle `Cₙ`, n even | 2 |
| Cycle `Cₙ`, n odd | 3 |
| Complete `Kₙ` | n |
| Planar graph | ≤ 4 (**Four Color Theorem**) |

- **χ(G) = 1** iff no edges.  
- **χ(G) = 2** iff G is bipartite and has at least one edge, iff G has **no odd cycle**.  
- **Brooks' theorem:** `χ(G) ≤ Δ` (max degree) unless G is a complete graph or an odd cycle (then `χ = Δ+1`).

!!! trap "COMMON EXAM TRAP"
    An odd cycle needs **3** colors, not 2. Bipartite ⇔ 2-colorable ⇔ no odd cycle. A graph with a triangle (K₃) needs at least 3 colors.

### Trees and spanning trees

A **tree** is a connected acyclic graph. Key facts (any one, with connectivity, characterises a tree):

!!! important "IMPORTANT TO REMEMBER"
    A tree on n vertices has exactly **n − 1 edges**. It is:
    - connected and acyclic;
    - has a **unique path** between any two vertices;
    - adding any edge creates exactly one cycle;
    - removing any edge disconnects it (every edge is a bridge).
    - A tree with ≥ 2 vertices has at least **2 leaves** (degree-1 vertices).

A **spanning tree** of a connected graph G is a subgraph that is a tree including all V vertices (so `n−1` edges). 

**Cayley's formula:** the number of distinct spanning trees (labelled) of the complete graph `Kₙ` is `n^{n−2}`.

**Worked example.** Spanning trees of `K₄`? `n^{n−2} = 4² = 16`.

Minimum spanning tree (MST) algorithms — **Kruskal** (sort edges, add if no cycle, uses Union-Find) and **Prim** (grow from a vertex) — are covered under Algorithms, but note both give an MST whose total weight is unique-minimum; the tree itself may not be unique if weights repeat.

### Connectivity and components

- A graph is **connected** if there is a path between every pair.
- **Connected components** = maximal connected subgraphs.
- A **bridge** is an edge whose removal increases components; a **cut vertex** (articulation point) is a vertex whose removal does.
- Minimum edges to keep n vertices connected = `n−1` (a tree). Maximum edges in a disconnected simple graph on n vertices with a component structure: to *guarantee* connectivity you need more than `C(n−1, 2)` edges.

!!! important "IMPORTANT TO REMEMBER"
    A simple graph on n vertices with more than `C(n−1, 2) = (n−1)(n−2)/2` edges **must** be connected. Reason: the worst disconnected case isolates one vertex and makes the rest a complete `K_{n−1}`.

---

## 10.11 Boolean Algebra

### What is it?

**Boolean algebra** is a two-element algebra `{0, 1}` with operations AND (·), OR (+), NOT (′). It underpins all digital logic. (This complements the digital-logic chapter; here we treat its algebraic laws.)

| Operation | Notation | Behaves like |
|---|---|---|
| AND | `x·y`, `xy`, `x∧y` | set intersection, min |
| OR | `x+y`, `x∨y` | set union, max |
| NOT | `x′`, `x̄`, `¬x` | complement |

### Boolean laws

| Law | Statement |
|---|---|
| Identity | `x+0=x`, `x·1=x` |
| Null / Domination | `x+1=1`, `x·0=0` |
| Idempotent | `x+x=x`, `x·x=x` |
| Complement | `x+x′=1`, `x·x′=0` |
| Involution | `(x′)′=x` |
| Commutative | `x+y=y+x`, `xy=yx` |
| Associative | `(x+y)+z = x+(y+z)` |
| Distributive | `x(y+z)=xy+xz`, `x+yz=(x+y)(x+z)` |
| Absorption | `x+xy=x`, `x(x+y)=x` |
| **De Morgan** | `(x+y)′ = x′y′`, `(xy)′ = x′+y′` |
| Consensus | `xy + x′z + yz = xy + x′z` |

**Note:** the second distributive law `x + yz = (x+y)(x+z)` holds in Boolean algebra but **not** in ordinary arithmetic — a common surprise.

**Worked simplification.** Simplify `F = x + x′y`.
```text
x + x′y = (x + x′)(x + y)   [distributive]
        = 1·(x + y)          [complement]
        = x + y
```
So `x + x′y = x + y` (a very common identity to memorise).

### Duality principle
The **dual** of a Boolean identity is obtained by swapping `+ ↔ ·` and `0 ↔ 1`. Every identity's dual is also an identity. (Duality does **not** mean complement — do not confuse them.)

Boolean algebra `({0,1}, +, ·, ′)` is a **complemented distributive lattice** — the bridge to the next section.

---

## 10.12 Lattices (Algebraic View)

### Two equivalent definitions

1. **Order-theoretic:** a POSET in which every pair has a LUB (join `∨`) and GLB (meet `∧`).
2. **Algebraic:** a set with two binary operations `∨, ∧` that are commutative, associative, idempotent, and satisfy **absorption** (`a ∨ (a ∧ b) = a`, `a ∧ (a ∨ b) = a`).

### Special lattices

| Lattice type | Extra property |
|---|---|
| **Bounded** | has a least element `0` and greatest element `1` |
| **Distributive** | `a∧(b∨c) = (a∧b)∨(a∧c)` (and dual) |
| **Complemented** | bounded + every element has a complement (`a∨a′=1`, `a∧a′=0`) |
| **Boolean algebra** | complemented **and** distributive |
| **Modular** | `a ≤ c ⇒ a∨(b∧c) = (a∨b)∧c` |

!!! trap "COMMON EXAM TRAP"
    The two classic non-distributive lattices are **M₃ (diamond)** and **N₅ (pentagon)**. A lattice is distributive **iff** it contains no sublattice isomorphic to M₃ or N₅. N₅ is also non-modular; M₃ is modular but not distributive.

```text
   N₅ (pentagon, non-modular):        M₃ (diamond, modular non-distributive):
          1                                     1
         / \                                  / | \
        a   c                                a  b  c
        |   |                                 \ | /
        b   |                                   0
         \ /
          0
   (a>b, c incomparable to both)
```

- Every **totally ordered** set (chain) is a distributive lattice.
- Divisors of n under divisibility: distributive; complemented iff n is **square-free** (product of distinct primes).

---

## 10.13 Groups and Algebraic Structures (Brief)

### The hierarchy

Given a set G with a binary operation `∗`:

| Structure | Axioms required |
|---|---|
| **Groupoid / Magma** | closure only |
| **Semigroup** | closure + **associativity** |
| **Monoid** | semigroup + **identity element** e |
| **Group** | monoid + every element has an **inverse** |
| **Abelian group** | group + **commutative** |

**Group axioms (for `(G, ∗)`):**
1. **Closure:** `a∗b ∈ G`.
2. **Associativity:** `(a∗b)∗c = a∗(b∗c)`.
3. **Identity:** `∃e` with `a∗e = e∗a = a`.
4. **Inverse:** `∀a ∃a⁻¹` with `a∗a⁻¹ = e`.

!!! important "IMPORTANT TO REMEMBER"
    Mnemonic **CAIN**: **C**losure, **A**ssociativity, **I**dentity, i**N**verse. Add commutativity → **Abelian**. Commutativity is NOT a group axiom.

### More structures (for recognition)

| Structure | Description |
|---|---|
| **Ring** | (G,+) abelian group, · associative, distributes over + |
| **Field** | commutative ring where every nonzero element has a multiplicative inverse |
| **Cyclic group** | generated by one element `g`: `{g⁰, g¹, ...}` |

### Key group facts

- **Identity is unique**; each element's **inverse is unique**.
- `(a∗b)⁻¹ = b⁻¹ ∗ a⁻¹` (reverse order — "socks and shoes").
- **Order of a group** = number of elements. **Order of an element** a = smallest `k>0` with `aᵏ = e`.
- **Lagrange's theorem:** the order of any **subgroup** divides the order of the (finite) group. Consequence: order of every element divides the group order.
- A group of prime order p is **cyclic** and has no non-trivial subgroups.

**Worked example.** Is `(ℤ, +)` a group? Closure ✓, associative ✓, identity `0` ✓, inverse of `a` is `−a` ✓, and commutative → **abelian group**. Is `(ℤ, ×)` a group? Identity `1` ✓, but `2` has no integer inverse ✗ → only a **monoid**.

**Worked example.** `(ℤₙ, +ₙ)` — integers mod n under addition — is a cyclic abelian group of order n, generated by 1. `(ℤₚ \ {0}, ×ₚ)` for prime p is a group of order `p−1`.

!!! trap "COMMON EXAM TRAP"
    `(ℤ, ×)` is a **monoid, not a group** (no inverses). `(ℕ, +)` is a monoid (no inverses; 0 is identity) — often mislabelled a group. Check the inverse axiom carefully; it is the one most structures fail.

---

## Quick Revision

!!! revision "QUICK REVISION"
    **Sets:** `|P(A)| = 2ⁿ`. `|A×B| = |A||B|`. De Morgan: `(A∪B)′=A′∩B′`. PIE (2 sets): `|A∪B|=|A|+|B|−|A∩B|`; (3 sets) add singles − pairs + triple. `∅ ≠ {∅}`.
    **Relations on n-set:** total `2^(n²)`, reflexive `2^(n²−n)`, symmetric `2^(n(n+1)/2)`. Equivalence = **R-S-T** → partitions (count = Bell number). Partial order = **R-A-T** → POSET → Hasse diagram; lattice = every pair has LUB & GLB. Antisymmetric ≠ not-symmetric.
    **Functions A(m)→B(n):** total `nᵐ`, injective `n!/(n−m)!`, bijective `n!`. Onto to 2-set = `2ᵐ−2`. `g∘f` = f first. Injective ⇔ |A|≤|B|; onto ⇔ |A|≥|B|.
    **Logic:** `p→q` false only when p=T,q=F; `p→q ≡ ¬p∨q ≡ contrapositive(¬q→¬p)`. Converse≡Inverse (≠original). `¬(p→q)=p∧¬q`. Tautology = always true. Modus Ponens/Tollens valid; affirming consequent / denying antecedent = fallacies.
    **Quantifiers:** `¬∀xP ≡ ∃x¬P`; `¬∃xP ≡ ∀x¬P`. `∃∀` ⇒ `∀∃` (not reverse).
    **Proofs:** direct, contrapositive, contradiction, induction (base + step). Repeated-root & missing-base are trap points.
    **Counting:** `P(n,r)=n!/(n−r)!`, `C(n,r)=n!/(r!(n−r)!)`, `C(n,r)=C(n,n−r)`, Pascal, `ΣC(n,r)=2ⁿ`. Repetition: perms `nʳ`, combos `C(n+r−1,r)`. Circular `(n−1)!`. Binomial term `T_{r+1}=C(n,r)xⁿ⁻ʳyʳ`. PHP: some box ≥ `⌈N/k⌉`; guarantee m → need `k(m−1)+1`.
    **Probability:** `P(A|B)=P(A∩B)/P(B)`; independent → `P(A∩B)=P(A)P(B)`; Bayes `P(A|B)=P(B|A)P(A)/P(B)`. Mutually exclusive ≠ independent.
    **Recurrence:** characteristic equation; distinct roots `Arⁿ`; repeated `(A+Bn)rⁿ`.
    **Graphs:** `Σdeg=2|E|`; #odd-degree vertices is even. `Kₙ` has `n(n−1)/2` edges. Euler circuit = connected + all even; Euler path = 0 or 2 odd. Planar: `V−E+F=2`, `E≤3V−6`. `K₅`,`K_{3,3}` non-planar. χ: bipartite 2, `Kₙ` = n, planar ≤4, odd cycle 3. Tree: `n−1` edges, unique paths, ≥2 leaves. Spanning trees of `Kₙ` = `n^{n−2}`.
    **Boolean/Lattice:** `x+x′y=x+y`; duality swaps (+,·) and (0,1). Boolean algebra = complemented distributive lattice. Non-distributive iff contains M₃ or N₅.
    **Groups:** CAIN (Closure, Assoc, Identity, iNverse); +commutative = Abelian. `(a∗b)⁻¹=b⁻¹∗a⁻¹`. Lagrange: subgroup order divides group order. `(ℤ,×)` is a monoid not a group.

---

## 10 Quick Revision Questions

1. **Q:** `|A| = 4`. How many proper subsets? **A:** `2⁴ − 1 = 15`.
2. **Q:** A relation that is reflexive, symmetric, transitive is called? **A:** An equivalence relation (partitions the set).
3. **Q:** Is `p → q` equivalent to its converse? **A:** No; it is equivalent to its **contrapositive** `¬q→¬p`.
4. **Q:** Onto functions from a 4-element set to a 2-element set? **A:** `2⁴ − 2 = 14`.
5. **Q:** Sum of degrees in a graph with 10 edges? **A:** `2×10 = 20`.
6. **Q:** Chromatic number of an odd cycle `C₅`? **A:** 3.
7. **Q:** Spanning trees of `K₅`? **A:** `5³ = 125` (`n^{n−2}`).
8. **Q:** Characteristic roots for `aₙ = 6aₙ₋₁ − 9aₙ₋₂`? **A:** `x²−6x+9=(x−3)²`, double root 3 → `aₙ=(A+Bn)3ⁿ`.
9. **Q:** Is `(ℕ, +)` a group? **A:** No — a monoid (no additive inverses in ℕ).
10. **Q:** From a standard deck (4 suits), how many cards must you draw to guarantee two of the same suit? **A:** 5 cards — 4 boxes (suits), `k(m−1)+1 = 4·1+1 = 5`.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    If a set A has 5 elements, how many elements are in its power set P(A)?
    A. 5   B. 25   C. 32   D. 10

!!! solution "Solution"
    **Answer: C.** `|P(A)| = 2ⁿ = 2⁵ = 32`. A counts elements (5), B is `n²`, D is `2n` — all distractors from wrong formulas.
    *Exam takeaway:* Power set size is `2ⁿ`, always.

!!! question "Q2 [L2] [PYQ-INSPIRED]"
    In a group of 100 people, 70 like tea, 80 like coffee, and everyone likes at least one. How many like both?
    A. 40   B. 50   C. 30   D. 150

!!! solution "Solution"
    **Answer: B.** `|T∪C| = 100` (all like at least one). `|T∪C| = |T|+|C|−|T∩C|` ⇒ `100 = 70+80−|both|` ⇒ `|both| = 150−100 = 50`.
    *Exam takeaway:* When "everyone likes at least one," the union equals the universe.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    How many relations on a set of 3 elements are reflexive?
    A. 2⁹   B. 2⁶   C. 2³   D. 512

!!! solution "Solution"
    **Answer: B.** Reflexive forces the 3 diagonal pairs to be present; the remaining `n²−n = 9−3 = 6` off-diagonal cells are free, giving `2⁶ = 64`. A/D (`2⁹=512`) counts all relations; C is wrong.
    *Exam takeaway:* Reflexive count = `2^(n²−n)`.

!!! question "Q4 [L2] [GATE PYQ — SUPPLEMENTARY]"
    Which of the following is TRUE for the relation "≤" (less than or equal) on integers?
    A. Equivalence relation   B. Partial order but not total   C. Total order   D. Not antisymmetric

!!! solution "Solution"
    **Answer: C.** "≤" is reflexive, antisymmetric, transitive (a partial order) AND every pair is comparable → **total order**. It is not symmetric, so not an equivalence relation (A wrong). B wrong because it *is* total. D wrong: `a≤b ∧ b≤a ⇒ a=b`, so it is antisymmetric.
    *Exam takeaway:* Total order = partial order where all pairs are comparable.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    A relation R on {1,2,3} is R = {(1,1),(2,2),(3,3),(1,2),(2,1)}. R is:
    A. Equivalence   B. Partial order   C. Only reflexive   D. Reflexive & symmetric but not transitive

!!! solution "Solution"
    **Answer: A.** Reflexive (all `(i,i)` present) ✓. Symmetric: `(1,2)` and `(2,1)` both present, no other off-diagonal ✓. Transitive: `(1,2),(2,1)⇒(1,1)` ✓ present; `(2,1),(1,2)⇒(2,2)` ✓ — all needed pairs present. So it is an equivalence relation with classes `{1,2}` and `{3}`. D is wrong because it IS transitive; B wrong because symmetric relation with off-diagonal pairs is not antisymmetric.
    *Exam takeaway:* Check all three R-S-T properties explicitly on the given pairs.

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    The number of onto (surjective) functions from a set with 3 elements to a set with 2 elements is:
    A. 8   B. 6   C. 2   D. 9

!!! solution "Solution"
    **Answer: B.** Onto to a 2-set = `2ᵐ − 2 = 2³ − 2 = 8 − 2 = 6`. Total functions = `2³ = 8` (A); subtract the 2 constant (non-onto) functions.
    *Exam takeaway:* Onto to a 2-element codomain = `2ᵐ − 2`.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    If `f: A→B` and `g: B→C` are such that `g∘f` is a bijection, which is necessarily TRUE?
    A. f is onto and g is one-one   B. f is one-one and g is onto   C. both are bijections   D. neither must be injective

!!! solution "Solution"
    **Answer: B.** `g∘f` injective ⇒ **f** injective (one-one). `g∘f` surjective ⇒ **g** surjective (onto). Bijection is both, so f is one-one and g is onto. They need not individually be bijections (C too strong; consider A={1}, B={1,2}, C={1}).
    *Exam takeaway:* In `g∘f`: injectivity flows to the *inner* f; surjectivity flows to the *outer* g.

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    The proposition `(p → q) ↔ (¬q → ¬p)` is a:
    A. Contradiction   B. Contingency   C. Tautology   D. Satisfiable but not tautology

!!! solution "Solution"
    **Answer: C.** `¬q → ¬p` is the contrapositive of `p → q` and is logically equivalent to it. A biconditional of two equivalent statements is always true → tautology.
    *Exam takeaway:* A statement iff its contrapositive is always a tautology.

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    `¬(p ∨ q)` is logically equivalent to:
    A. `¬p ∨ ¬q`   B. `¬p ∧ ¬q`   C. `p ∧ q`   D. `¬p → q`

!!! solution "Solution"
    **Answer: B.** De Morgan: `¬(p∨q) = ¬p ∧ ¬q`. A is `¬(p∧q)`, the other De Morgan form.
    *Exam takeaway:* Negation of OR is AND of negations.

!!! question "Q10 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Which is logically equivalent to `¬(p → q)`?
    A. `¬p ∧ q`   B. `p ∧ ¬q`   C. `¬p ∨ q`   D. `p → ¬q`

!!! solution "Solution"
    **Answer: B.** `p → q ≡ ¬p ∨ q`, so `¬(p→q) ≡ ¬(¬p∨q) ≡ p ∧ ¬q` (De Morgan + double negation). The only way an implication fails is when p is true and q is false — exactly `p ∧ ¬q`. C is `p→q` itself.
    *Exam takeaway:* `¬(p→q) = p ∧ ¬q` — memorise it.

!!! question "Q11 [L3] [PYQ-INSPIRED]"
    Negate: "Every integer is either even or odd." Using `∀x (E(x) ∨ O(x))`, the negation is:
    A. `∀x (¬E(x) ∧ ¬O(x))`   B. `∃x (¬E(x) ∧ ¬O(x))`   C. `∃x (¬E(x) ∨ ¬O(x))`   D. `∀x ¬(E(x) ∨ O(x))`

!!! solution "Solution"
    **Answer: B.** `¬∀x P(x) = ∃x ¬P(x)`. Here `¬(E∨O) = ¬E ∧ ¬O` by De Morgan. Combined: `∃x (¬E(x) ∧ ¬O(x))` — "there is an integer that is neither even nor odd."
    *Exam takeaway:* Negate a `∀` by turning it into `∃` and negating the body with De Morgan.

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    Which proof technique proves `p → q` by assuming `¬q` and deriving `¬p`?
    A. Direct   B. Contradiction   C. Contrapositive   D. Induction

!!! solution "Solution"
    **Answer: C.** That is precisely the contrapositive method (`p→q ≡ ¬q→¬p`). Contradiction instead assumes `p ∧ ¬q` and derives a falsehood.
    *Exam takeaway:* Contrapositive assumes `¬q`, aims for `¬p`; contradiction assumes both `p` and `¬q`.

!!! question "Q13 [L2] [PYQ-INSPIRED]"
    How many 4-digit numbers can be formed from digits 1–9 (no repetition)?
    A. 9⁴   B. P(9,4) = 3024   C. C(9,4) = 126   D. 9!

!!! solution "Solution"
    **Answer: B.** Order matters (a number), no repetition → permutation `P(9,4) = 9·8·7·6 = 3024`. A allows repetition; C ignores order.
    *Exam takeaway:* "Number/arrangement, no repeat" → `P(n,r)`.

!!! question "Q14 [L2] [PYQ-INSPIRED]"
    A committee of 3 is chosen from 10 people. Number of ways?
    A. 720   B. 120   C. 1000   D. 30

!!! solution "Solution"
    **Answer: B.** Committee → order irrelevant → `C(10,3) = 120`. A is `P(10,3)=720` (order counted wrongly).
    *Exam takeaway:* "Committee/team/selection" → combination.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    In how many ways can the letters of "SUCCESS" be arranged?
    A. 5040   B. 420   C. 840   D. 210

!!! solution "Solution"
    **Answer: B.** SUCCESS has 7 letters: S×3, C×2, U×1, E×1. Arrangements = `7!/(3!·2!) = 5040/12 = 420`.
    *Exam takeaway:* Repeated letters → divide by the factorial of each repeat count.

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    The coefficient of `x³` in the expansion of `(1 + x)⁷` is:
    A. 21   B. 35   C. 7   D. 42

!!! solution "Solution"
    **Answer: B.** Coefficient of `xʳ` in `(1+x)ⁿ` is `C(n,r)`. Here `C(7,3) = 35`.
    *Exam takeaway:* `(1+x)ⁿ` → coefficient of `xʳ` is `C(n,r)`.

!!! question "Q17 [L3] [PYQ-INSPIRED]"
    Minimum number of people needed to guarantee that at least 3 were born in the same month?
    A. 13   B. 24   C. 25   D. 36

!!! solution "Solution"
    **Answer: C.** To guarantee ≥ 3 in some month (k=12 boxes, m=3): need `k(m−1)+1 = 12·2+1 = 25`. With 24 you could have exactly 2 per month.
    *Exam takeaway:* Guarantee m in a box → `k(m−1)+1` objects.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    Two fair dice are rolled. Given that the sum is 7, what is the probability that one die shows a 3?
    A. 1/6   B. 1/3   C. 1/2   D. 2/6

!!! solution "Solution"
    **Answer: B.** Sum = 7 outcomes: (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) → 6 equally likely. Those containing a 3: (3,4) and (4,3) → 2. `P = 2/6 = 1/3`.
    *Exam takeaway:* Conditional probability = favourable / (restricted) sample space.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    A test detects a disease with 95% sensitivity (`P(+|D)=0.95`) and 90% specificity (`P(−|¬D)=0.90`). Disease prevalence is 1%. `P(D|+)` ≈?
    A. 95%   B. 8.7%   C. 50%   D. 1%

!!! solution "Solution"
    **Answer: B.** Given `P(D)=0.01, P(+|D)=0.95, P(+|¬D)=1−0.90=0.10`.
    `P(+) = 0.95·0.01 + 0.10·0.99 = 0.0095 + 0.099 = 0.1085`.
    `P(D|+) = 0.0095 / 0.1085 ≈ 0.0876 ≈ 8.7%`.
    Despite a "95% test," a positive means only ~9% chance of disease because the disease is rare — the base-rate effect.
    *Exam takeaway:* Low prevalence makes positive predictive value low even for accurate tests — use Bayes, not the sensitivity.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Solve `aₙ = 3aₙ₋₁ − 2aₙ₋₂`, `a₀ = 2`, `a₁ = 3`. Then `a₃` = ?
    A. 5   B. 9   C. 4   D. 6

!!! solution "Solution"
    **Answer: B.** Characteristic `x²−3x+2 = (x−1)(x−2)` → roots 1, 2. `aₙ = A·1ⁿ + B·2ⁿ = A + B·2ⁿ`. `a₀ = A+B = 2`; `a₁ = A+2B = 3` ⇒ subtracting gives `B = 1, A = 1`. So `aₙ = 1 + 2ⁿ`, giving `a₃ = 1 + 8 = 9`.
    Cross-check by iteration: `a₂ = 3·3 − 2·2 = 5`; `a₃ = 3·5 − 2·3 = 15 − 6 = 9` ✓.
    *Exam takeaway:* Always cross-check the closed form against a couple of recurrence steps.

!!! question "Q21 [L3] [PYQ-INSPIRED]"
    A simple graph has 7 vertices, each of degree 4. Number of edges?
    A. 28   B. 14   C. 11   D. 21

!!! solution "Solution"
    **Answer: B.** `Σdeg = 7·4 = 28 = 2|E|` → `|E| = 14`.
    *Exam takeaway:* `|E| = (Σ deg)/2` — handshaking lemma.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    Which graph has an Euler circuit?
    A. `K₄`   B. `K₅`   C. `K_{3,3}`   D. A path graph P₄

!!! solution "Solution"
    **Answer: B.** Euler circuit needs connected + all even degrees. `K₅`: each vertex degree 4 (even) → yes. `K₄`: each degree 3 (odd) → no. `K_{3,3}`: each degree 3 (odd) → no. `P₄` has two degree-1 (odd) endpoints → only Euler path, not circuit.
    *Exam takeaway:* `Kₙ` has an Euler circuit iff n is **odd** (degree `n−1` even).

!!! question "Q23 [L4] [GATE PYQ — SUPPLEMENTARY]"
    For a connected planar simple graph with 10 vertices and 15 edges, the number of faces (regions) is:
    A. 5   B. 6   C. 7   D. 8

!!! solution "Solution"
    **Answer: C.** Euler's formula `V − E + F = 2` ⇒ `10 − 15 + F = 2` ⇒ `F = 7`.
    *Exam takeaway:* `F = 2 − V + E` for connected planar graphs.

!!! question "Q24 [L3] [PYQ-INSPIRED]"
    The chromatic number of the complete bipartite graph `K_{3,4}` is:
    A. 1   B. 2   C. 3   D. 4

!!! solution "Solution"
    **Answer: B.** Any bipartite graph with at least one edge is 2-colorable (color the two parts differently). `K_{3,4}` is bipartite → χ = 2.
    *Exam takeaway:* Complete bipartite graphs are always 2-chromatic.

!!! question "Q25 [L2] [PYQ-INSPIRED]"
    A tree has 20 vertices. How many edges does it have?
    A. 20   B. 21   C. 19   D. 40

!!! solution "Solution"
    **Answer: C.** A tree on n vertices has exactly `n − 1 = 19` edges.
    *Exam takeaway:* Tree edges = vertices − 1, always.

!!! question "Q26 [L4] [PYQ-INSPIRED]"
    How many distinct labelled spanning trees does `K₆` have?
    A. 6   B. 720   C. 1296   D. 4096

!!! solution "Solution"
    **Answer: C.** Cayley's formula: `n^{n−2} = 6⁴ = 1296`.
    *Exam takeaway:* Spanning trees of `Kₙ` = `n^{n−2}`.

!!! question "Q27 [L3] [PYQ-INSPIRED]"
    Simplify the Boolean expression `AB + A(B + C) + B(B + C)`.
    A. `B + AC`   B. `AB + C`   C. `B`   D. `A + B`

!!! solution "Solution"
    **Answer: A.** Expand: `AB + AB + AC + BB + BC = AB + AC + B + BC` (since `BB=B`). Now `AB + B = B` (absorption) and `B + BC = B`. Left with `B + AC`.
    Verify: `AB + A(B+C) + B(B+C) = AB + AB + AC + B + BC`. `AB+AB=AB`; `AB+B=B`; `B+BC=B`; result `B + AC`. ✓
    *Exam takeaway:* Use absorption `X + XY = X` aggressively to collapse Boolean terms.

!!! question "Q28 [L2] [PYQ-INSPIRED]"
    The dual of the Boolean identity `x + (y·z) = (x+y)·(x+z)` is:
    A. `x·(y+z) = (x·y)+(x·z)`   B. `x + yz = x`   C. `x·y·z = 0`   D. `x + y + z = 1`

!!! solution "Solution"
    **Answer: A.** Dual swaps `+ ↔ ·` and `0 ↔ 1`: `x + yz = (x+y)(x+z)` becomes `x·(y+z) = (x·y)+(x·z)` — the other distributive law.
    *Exam takeaway:* Duality only swaps operators and identity elements; it does not complement variables.

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Which of the following is NOT necessarily a lattice?
    A. `(P(S), ⊆)`   B. Divisors of n under divisibility   C. Any POSET   D. A chain (totally ordered set)

!!! solution "Solution"
    **Answer: C.** Not every POSET is a lattice — a lattice needs every pair to have both a LUB and GLB. Power sets, divisor sets, and chains are all lattices; a general POSET (e.g. two incomparable maximal elements above a pair) may lack a unique join.
    *Exam takeaway:* Lattice = POSET + every pair has join and meet; POSETs in general are weaker.

!!! question "Q30 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A lattice is distributive if and only if it contains no sublattice isomorphic to:
    A. `K₅` or `K_{3,3}`   B. M₃ or N₅   C. C₅   D. a chain

!!! solution "Solution"
    **Answer: B.** The M₃–N₅ theorem: a lattice is distributive iff it has no sublattice isomorphic to the diamond M₃ or the pentagon N₅. (`K₅`/`K_{3,3}` are the planarity obstructions — a distractor from graph theory.)
    *Exam takeaway:* Distributivity obstruction = M₃ (diamond) or N₅ (pentagon).

!!! question "Q31 [L2] [PYQ-INSPIRED]"
    `(ℤ, ×)` (integers under multiplication) is a:
    A. Group   B. Abelian group   C. Monoid but not a group   D. Semigroup but not a monoid

!!! solution "Solution"
    **Answer: C.** Closure ✓, associative ✓, identity `1` ✓ → monoid. But `2` has no integer multiplicative inverse → not a group. It has an identity, so it IS a monoid (D wrong).
    *Exam takeaway:* Missing inverses = monoid, not group. Multiplicative inverses rarely exist in ℤ.

!!! question "Q32 [L3] [PYQ-INSPIRED]"
    In a group, `(a ∗ b)⁻¹` equals:
    A. `a⁻¹ ∗ b⁻¹`   B. `b⁻¹ ∗ a⁻¹`   C. `a ∗ b`   D. `b ∗ a`

!!! solution "Solution"
    **Answer: B.** "Socks and shoes": to undo `a` then `b`, undo `b` first: `(a∗b)⁻¹ = b⁻¹ ∗ a⁻¹`. In a non-abelian group A is wrong (order matters).
    *Exam takeaway:* Inverse of a product reverses order.

!!! question "Q33 [L4] [PYQ-INSPIRED]"
    A finite group has order 15. By Lagrange's theorem, possible orders of a proper subgroup are:
    A. 2, 4   B. 1, 3, 5   C. 3, 5, 7   D. any divisor including 15

!!! solution "Solution"
    **Answer: B.** Subgroup order must divide 15. Divisors: 1, 3, 5, 15. Proper subgroups exclude the whole group (15), leaving 1, 3, 5.
    *Exam takeaway:* Lagrange: subgroup order | group order. Proper subgroups take the proper divisors.

!!! question "Q34 [L3] [PYQ-INSPIRED]"
    How many equivalence relations can be defined on a set of 3 elements?
    A. 3   B. 5   C. 8   D. 15

!!! solution "Solution"
    **Answer: B.** Equivalence relations ↔ partitions ↔ Bell number `B₃ = 5`. The partitions of `{a,b,c}`: `{{a},{b},{c}}`, `{{a,b},{c}}`, `{{a,c},{b}}`, `{{b,c},{a}}`, `{{a,b,c}}`.
    *Exam takeaway:* #equivalence relations = Bell number Bₙ (1,1,2,5,15,52,...).

!!! question "Q35 [L4] [PYQ-INSPIRED]"
    Consider the statement: "If it rains, the match is cancelled." Which is the contrapositive?
    A. If the match is cancelled, it rained.   B. If it does not rain, the match is not cancelled.   C. If the match is not cancelled, it did not rain.   D. If the match is cancelled, it did not rain.

!!! solution "Solution"
    **Answer: C.** `p → q` where p="it rains", q="match cancelled". Contrapositive `¬q → ¬p` = "If the match is not cancelled, then it did not rain." A is the converse, B is the inverse.
    *Exam takeaway:* Contrapositive = swap AND negate both parts; it is logically equivalent to the original.

!!! question "Q36 [L5] [PYQ-INSPIRED]"
    In how many ways can 8 identical balls be distributed into 3 distinct boxes so that no box is empty?
    A. 21   B. 28   C. 45   D. 15

!!! solution "Solution"
    **Answer: A.** Identical balls into distinct boxes, none empty → stars and bars with the "no empty" adjustment: `C(n−1, k−1) = C(8−1, 3−1) = C(7,2) = 21`.
    *Exam takeaway:* Identical items into distinct boxes, none empty: `C(n−1, k−1)`. If empty allowed: `C(n+k−1, k−1)`.

!!! question "Q37 [L5] [GATE PYQ — SUPPLEMENTARY]"
    The number of edges in a complete graph `Kₙ` equals the number of edges in `K_{n−1}` plus:
    A. 1   B. n   C. n − 1   D. 2

!!! solution "Solution"
    **Answer: C.** `|E(Kₙ)| = n(n−1)/2`. Difference `n(n−1)/2 − (n−1)(n−2)/2 = (n−1)[n−(n−2)]/2 = (n−1)·2/2 = n−1`. Adding the n-th vertex connects it to the existing `n−1` vertices.
    *Exam takeaway:* Each new vertex in a complete graph adds `n−1` edges.

!!! question "Q38 [L5] [PYQ-INSPIRED]"
    Let R be a relation on ℤ defined by `a R b` iff `a − b` is divisible by 5. The number of distinct equivalence classes is:
    A. infinite   B. 5   C. 4   D. 10

!!! solution "Solution"
    **Answer: B.** This is congruence mod 5 — an equivalence relation with classes `[0],[1],[2],[3],[4]` (remainders on division by 5). Exactly 5 classes.
    *Exam takeaway:* Congruence mod m gives exactly m equivalence classes (residue classes).

!!! question "Q39 [L4] [PYQ-INSPIRED]"
    Which argument is a valid rule of inference?
    A. From `q` and `p → q`, conclude `p`   B. From `¬p` and `p → q`, conclude `¬q`   C. From `¬q` and `p → q`, conclude `¬p`   D. From `p ∨ q` and `p`, conclude `¬q`

!!! solution "Solution"
    **Answer: C.** This is Modus Tollens (valid). A is "affirming the consequent" (fallacy), B is "denying the antecedent" (fallacy), D is invalid (`p∨q` with `p` tells nothing about q).
    *Exam takeaway:* Modus Tollens: `¬q, p→q ⊢ ¬p`. Memorise the two fallacies (affirming consequent, denying antecedent).

!!! question "Q40 [L5] [PYQ-INSPIRED]"
    A connected graph has 12 vertices and 12 edges. How many independent cycles (cycle rank / circuit rank) does it have?
    A. 0   B. 1   C. 2   D. 12

!!! solution "Solution"
    **Answer: B.** Cycle rank (cyclomatic number) `= E − V + C`, where C = number of connected components (1 here). `= 12 − 12 + 1 = 1`. A connected graph with `V` vertices and exactly `V` edges has exactly one independent cycle (it is a tree plus one extra edge).
    *Exam takeaway:* Circuit rank `= E − V + (components)`; a connected graph with E = V has exactly one cycle.

!!! question "Q41 [L3] [PYQ-INSPIRED]"
    The number of vertices of odd degree in any graph is always:
    A. odd   B. even   C. zero   D. equal to the number of edges

!!! solution "Solution"
    **Answer: B.** Since `Σ deg = 2|E|` is even, the sum of odd-degree contributions must be even, forcing an even count of odd-degree vertices.
    *Exam takeaway:* Odd-degree vertices always come in an even number — the handshaking corollary.

!!! question "Q42 [L4] [PYQ-INSPIRED]"
    How many functions from a 3-element set to a 4-element set are injective?
    A. 12   B. 24   C. 64   D. 81

!!! solution "Solution"
    **Answer: B.** Injective functions from m=3 to n=4: `n·(n−1)·(n−2) = 4·3·2 = 24 = P(4,3)`. Total functions would be `4³ = 64` (C).
    *Exam takeaway:* Injective count = `P(n,m) = n!/(n−m)!` (needs n ≥ m).

!!! question "Q43 [L5] [PYQ-INSPIRED]"
    Consider POSET `(D₃₀, |)` (divisors of 30 under divisibility). Is it a Boolean lattice, and why?
    A. Yes, because 30 is square-free   B. No, it is not distributive   C. No, it is not complemented   D. Yes, but only if we add 0

!!! solution "Solution"
    **Answer: A.** `30 = 2·3·5` is square-free (distinct primes), so `D₃₀` is isomorphic to the power set of `{2,3,5}` — a Boolean lattice (complemented + distributive) with 8 elements. Divisor lattices are Boolean iff n is square-free.
    *Exam takeaway:* `Dₙ` under divisibility is a Boolean algebra iff n is square-free; then it mirrors the subset lattice of its prime factors.

!!! question "Q44 [L4] [PYQ-INSPIRED]"
    Solve the recurrence `aₙ = 2aₙ₋₁ + 3aₙ₋₂` with `a₀ = 1, a₁ = 1`. Find `a₃`.
    A. 5   B. 7   C. 11   D. 13

!!! solution "Solution"
    **Answer: D.** Iterate: `a₂ = 2a₁ + 3a₀ = 2·1 + 3·1 = 5`; `a₃ = 2a₂ + 3a₁ = 2·5 + 3·1 = 13`.
    Closed-form check: characteristic `x²−2x−3 = (x−3)(x+1)`, roots 3, −1. `aₙ = A·3ⁿ + B(−1)ⁿ`; `A+B = 1`, `3A−B = 1` ⇒ `A = 0.5, B = 0.5`. `a₃ = 0.5·27 + 0.5·(−1) = 13` ✓.
    *Exam takeaway:* Iterating the recurrence a few steps is the fastest reliable check; here `a₃ = 13`.

!!! question "Q45 [L5] [PYQ-INSPIRED]"
    The minimum number of colors required to properly color a graph that is a single cycle `C₇` is:
    A. 2   B. 3   C. 4   D. 7

!!! solution "Solution"
    **Answer: B.** `C₇` is an odd cycle (7 vertices). Even cycles are 2-chromatic; odd cycles require 3 colors because you cannot 2-color an odd loop without a conflict at the closing edge.
    *Exam takeaway:* Odd cycle → χ = 3; even cycle → χ = 2.

!!! question "Q46 [L4] [PYQ-INSPIRED]"
    A survey of 120 people: 65 read newspaper A, 45 read B, 42 read C, 20 read A&B, 25 read A&C, 15 read B&C, 8 read all three. How many read none?
    A. 20   B. 15   C. 12   D. 100

!!! solution "Solution"
    **Answer: A.** PIE: `|A∪B∪C| = 65+45+42 − 20−25−15 + 8 = 152 − 60 + 8 = 100`. None = `120 − 100 = 20`.
    *Exam takeaway:* Three-set PIE: singles − pairs + triple; then subtract from the universe for "none."

!!! question "Q47 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Let G be a simple undirected graph on 8 vertices. What is the maximum number of edges G can have while still being disconnected?
    A. 28   B. 21   C. 22   D. 15

!!! solution "Solution"
    **Answer: B.** Max edges while disconnected: isolate 1 vertex, make the other 7 a complete `K₇` = `C(7,2) = 21` edges. Adding one more edge (to the isolated vertex) would connect it. (Check: `C(n−1,2) = C(7,2) = 21`.)
    *Exam takeaway:* Max disconnected edges on n vertices = `C(n−1, 2)`; one more edge forces connectivity.

!!! question "Q48 [L5] [PYQ-INSPIRED]"
    Assertion (A): The relation "is congruent modulo 4" on integers has 4 equivalence classes.
    Reason (R): Every equivalence relation partitions its set into disjoint classes.
    A. Both A and R true, R correctly explains A   B. Both true, R does not explain A   C. A true, R false   D. A false, R true

!!! solution "Solution"
    **Answer: A.** A is true (residues 0,1,2,3 → 4 classes). R is a true general fact and it is precisely *why* congruence mod 4 yields disjoint classes; the number 4 comes from the 4 possible remainders. R correctly explains A.
    *Exam takeaway:* In assertion-reason, check both statements' truth AND whether R is the actual cause of A.

!!! question "Q49 [L5] [PYQ-INSPIRED]"
    How many spanning trees does the graph below have? It is a cycle `C₄` (4 vertices, 4 edges forming a square).
    A. 3   B. 4   C. 8   D. 16

!!! solution "Solution"
    **Answer: B.** A cycle `Cₙ` has exactly `n` spanning trees — remove any one of its n edges to break the single cycle and leave a tree. For `C₄`, remove any 1 of the 4 edges → 4 spanning trees.
    *Exam takeaway:* A single cycle `Cₙ` has exactly n spanning trees (drop one edge).

!!! question "Q50 [L5] [PYQ-INSPIRED]"
    Which set of connectives is functionally complete (can express all Boolean functions) on its own?
    A. `{∧}`   B. `{∨}`   C. `{NAND}`   D. `{∧, ∨}`

!!! solution "Solution"
    **Answer: C.** NAND (and NOR) is functionally complete by itself: NOT p = p NAND p, and AND/OR follow. `{∧}` and `{∨}` cannot express NOT. `{∧, ∨}` still cannot make NOT, so it is not complete either. `{¬, ∧}` or `{¬, ∨}` would be complete.
    *Exam takeaway:* NAND and NOR are each **universal (functionally complete)** gates; a set lacking any way to produce negation is not complete.

---

*End of Chapter 10 — Discrete Mathematics. Master the boxed formulas and the trap boxes: in ISRO's MCQ format, most Discrete Math questions are won or lost on a single definition or a sign error.*
