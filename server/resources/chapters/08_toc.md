# CHAPTER 8 — THEORY OF COMPUTATION

Theory of Computation (TOC) is the mathematics of *what machines can compute and how much memory/power they need to do it*. It builds a ladder of machine models — finite automata, pushdown automata, Turing machines — and a parallel ladder of language families — regular, context-free, recursively enumerable — and shows exactly where each one stops. For ISRO CSE this chapter is pure marks-per-minute gold: the questions are short, formula-driven, and pattern-based (subset construction, DFA minimization, pumping lemma, closure properties, CNF conversion, decidability facts). This chapter teaches everything from the first symbol on the tape to the Halting Problem, from first principles, with worked constructions, transition tables, traces, traps, and a large solved question bank. Read it once slowly, then use the Quick Revision as your night-before sheet.

---

## 8.1 The Vocabulary: Alphabet, String, Language

### What is it?

Before any machine, we fix a **notation** for the objects machines read and accept. Everything in TOC is built from three primitives: **symbols**, **strings**, and **languages**.

- **Alphabet (Σ)** — a *finite, non-empty* set of symbols. Example: Σ = {0, 1}, or Σ = {a, b}.
- **String (word)** — a *finite* sequence of symbols from Σ. Example: `0110` over Σ = {0,1}.
- **Language (L)** — a *set* of strings over Σ. It may be finite or infinite. Example: L = { strings over {0,1} with an even number of 1s }.

### Why do we need it?

A "computational problem" like *"is this number prime?"* becomes *"is the string encoding this number in the language of prime-encodings?"* Turning problems into **languages** lets us study all of computation with one uniform tool: *set membership*. A machine "solves" a problem = the machine "decides membership" in a language.

### Intuition / analogy

Think of it like this: Σ is the *keyboard* (the symbols you can type), a string is a *word you typed*, and a language is a *dictionary* (the set of all "valid" words). A machine is a *spell-checker* — it says yes/no to whether a typed word is in the dictionary.

### Core concepts and terminology

| Term | Symbol | Meaning |
|---|---|---|
| Empty string | ε (epsilon) | The string of length 0. **ε is a string, not a symbol.** |
| Length of string w | \|w\| | Number of symbols. \|ε\| = 0, \|0110\| = 4. |
| Concatenation | xy | Append y after x. \|xy\| = \|x\| + \|y\|. |
| Σ* (Kleene star of Σ) | Σ* | Set of **all** strings over Σ including ε. Infinite (if Σ ≠ ∅). |
| Σ⁺ | Σ⁺ | All strings **except** ε. Σ⁺ = Σ* − {ε}. |
| Reversal | wᴿ | String written backwards. (0110)ᴿ = 0110; (011)ᴿ = 110. |
| Prefix / Suffix / Substring | — | Leading part / trailing part / any contiguous part. |
| Empty language | ∅ | The language containing **no** strings. |
| Language {ε} | {ε} | The language containing exactly one string, ε. |

!!! trap "COMMON EXAM TRAP"
    Three different objects that look similar:
    - **ε** = the empty *string* (length 0).
    - **∅** = the empty *language* (a set with 0 strings).
    - **{ε}** = a language with *one* string (which happens to be ε).
    So \|∅\| is meaningless (∅ is a set of strings, use "cardinality" = 0), while \|{ε}\| = 1 (one string) and the length of ε is 0. ISRO loves ∅ vs {ε}: ∅ · L = ∅, but {ε} · L = L.

### Operations on languages

For languages L1, L2 over Σ:

| Operation | Definition |
|---|---|
| Union | L1 ∪ L2 = { w : w ∈ L1 or w ∈ L2 } |
| Intersection | L1 ∩ L2 = { w : w ∈ L1 and w ∈ L2 } |
| Concatenation | L1·L2 = { xy : x ∈ L1, y ∈ L2 } |
| Kleene star | L* = { ε } ∪ L ∪ LL ∪ LLL ∪ … (zero or more copies) |
| Positive closure | L⁺ = L ∪ LL ∪ LLL ∪ … (one or more copies) |
| Complement | L̄ = Σ* − L |
| Reversal | Lᴿ = { wᴿ : w ∈ L } |

Key identities: `∅* = {ε}`, `{ε}* = {ε}`, `L⁺ = L·L* = L*·L`, and `L* = L⁺ ∪ {ε}`. Also `∅·L = L·∅ = ∅` while `{ε}·L = L·{ε} = L`.

!!! important "IMPORTANT TO REMEMBER"
    - Alphabets and strings are **finite**; languages and Σ* may be **infinite**.
    - Σ* is **countably infinite**. The set of *all languages* over Σ (= power set of Σ*) is **uncountable** — this is the deep reason some languages have **no** machine/program (there are more languages than programs).
    - Number of strings of length exactly n over Σ with \|Σ\| = k is **kⁿ**. Number of strings of length ≤ n is k⁰+k¹+…+kⁿ = (k^(n+1) − 1)/(k − 1).

---

## 8.2 Finite Automata: DFA

### What is it?

A **Finite Automaton (FA)** is the simplest machine: a fixed, finite set of **states**, a **start** state, some **accepting (final)** states, and a **transition** rule that reads one input symbol at a time, left to right, and jumps between states. It has **no memory** beyond "which state am I in." A **Deterministic** Finite Automaton (DFA) has *exactly one* next state for each (state, symbol).

### Why do we need it?

FAs recognise exactly the **regular languages** — the patterns you can match with fixed memory: keyword search, lexical tokens in a compiler, protocol states, `grep` patterns, integer/identifier recognisers. They are fast (one pass, O(n)) and cheap (constant memory).

### Intuition / analogy

Think of it like this: a DFA is a *turnstile with signs*. You are standing in a room (state). Someone hands you a symbol; the sign on the wall tells you exactly which door to walk through to the next room. When the input ends, if you are standing in a "green" (final) room, the string is **accepted**.

### Formal definition

A DFA is a 5-tuple **M = (Q, Σ, δ, q₀, F)** where:

| Component | Meaning |
|---|---|
| Q | Finite set of states |
| Σ | Input alphabet |
| δ : Q × Σ → Q | Transition function (**total** — defined for every pair, exactly one output) |
| q₀ ∈ Q | Start state |
| F ⊆ Q | Set of accepting/final states |

**Extended transition** δ̂(q, w): the state reached from q after reading the *whole* string w. δ̂(q, ε) = q, and δ̂(q, xa) = δ(δ̂(q, x), a).

**Acceptance:** w is accepted iff δ̂(q₀, w) ∈ F. The **language** L(M) = { w : δ̂(q₀, w) ∈ F }.

### Worked example — DFA for "binary strings divisible by 3"

Track the remainder of the value mod 3. States r0, r1, r2 = remainder 0/1/2. Reading a bit b updates value → 2·value + b, so remainder r → (2r + b) mod 3.

Transition table (start = r0, final = {r0}):

| State | on 0 | on 1 |
|---|---|---|
| → *r0* (final) | r0 | r1 |
| r1 | r2 | r0 |
| r2 | r1 | r2 |

```text
Diagram (arrows labelled by input bit):

        0                 0
     ┌─────┐           ┌─────┐
     ▼     │           ▼     │
   ((r0))──┴─1──▶ (r1) ─1──▶ (r0)   [1: r0->r1, then... shown in table]
     ▲                 │
     │        1        │ 0
     └────(r2)◀────────┘
           ▲  │
           └──┘ 1
```

Trace on `110` (binary 6, divisible by 3 → expect ACCEPT):
- Start r0. read 1 → r1. read 1 → r0. read 0 → r0. End in r0 ∈ F ⇒ **accept**. 6 mod 3 = 0. Correct.

Trace on `101` (binary 5 → expect REJECT):
- r0 →1→ r1 →0→ r2 →1→ r2. r2 ∉ F ⇒ **reject**. 5 mod 3 = 2. Correct.

!!! important "IMPORTANT TO REMEMBER"
    - A DFA to check divisibility by n needs exactly **n states** (remainders 0…n−1). This is a favourite ISRO/GATE pattern.
    - DFA δ is **total**: every state must have an outgoing edge for *every* symbol. If a "dead"/"trap" state is missing in a diagram, add it mentally.
    - A DFA halts after exactly \|w\| steps; membership testing is **O(\|w\|)**.

---

## 8.3 Finite Automata: NFA and ε-NFA

### What is it?

A **Non-deterministic Finite Automaton (NFA)** relaxes the "exactly one next state" rule: from a state on a symbol it may go to **zero, one, or many** states. It accepts w if **some** choice of moves leads to a final state. An **ε-NFA** additionally allows **ε-moves**: jump to another state *without consuming any input*.

### Why do we need it?

NFAs are often *much* smaller and easier to design (e.g. from a regular expression). Their real power is *conceptual convenience* — crucially, **NFA and DFA recognise exactly the same class of languages** (the regular languages). Non-determinism adds no language-recognising power to finite automata, only compactness.

### Intuition / analogy

Think of it like this: a DFA walks *one* path through the maze. An NFA *clones itself* at every fork and explores **all** paths in parallel; if *any* clone reaches the exit (a final state) when input ends, the maze is solved. ε-moves are "free teleports" a clone can take at any time.

### Formal definition

NFA: **M = (Q, Σ, δ, q₀, F)** with **δ : Q × Σ → 2^Q** (returns a *set* of states, possibly ∅).
ε-NFA: δ : Q × (Σ ∪ {ε}) → 2^Q.

Acceptance: w accepted iff δ̂(q₀, w) **∩ F ≠ ∅** (some reachable state is final).

### Worked example — NFA for "strings over {0,1} ending in 01"

| State | on 0 | on 1 |
|---|---|---|
| → q0 | {q0, q1} | {q0} |
| q1 | ∅ | {q2} |
| *q2* (final) | ∅ | ∅ |

The "guess" is: at q0 we non-deterministically decide *this* 0 begins the final "01". Trace on `0101`:

```text
Level (set of live states) after each symbol:
start:            {q0}
read 0:  {q0,q1}          (q0->{q0,q1})
read 1:  {q0,q2}          (q0->q0 ; q1->q2)
read 0:  {q0,q1}          (q0->{q0,q1} ; q2->∅)
read 1:  {q0,q2}          (q0->q0 ; q1->q2)
End set {q0,q2} contains final q2 ⇒ ACCEPT (0101 ends in 01). ✓
```

### ε-closure

**ε-closure(q)** = set of all states reachable from q using **only** ε-moves (including q itself). It is the first tool for handling ε-NFAs.

Example ε-NFA (recognises `a*b*c*`-style; states A —ε→ B —ε→ C):

| State | a | b | c | ε |
|---|---|---|---|---|
| →A | {A} | ∅ | ∅ | {B} |
| B | ∅ | {B} | ∅ | {C} |
| *C* | ∅ | ∅ | {C} | ∅ |

ε-closure(A) = {A, B, C}, ε-closure(B) = {B, C}, ε-closure(C) = {C}.

### Removing ε-moves (ε-NFA → NFA)

To eliminate ε-transitions and build an equivalent NFA:
1. Compute ε-closure of every state.
2. New δ'(q, a) = ε-closure( δ( ε-closure(q), a ) ) — take ε-closure, read a, then ε-closure again.
3. New final states F' = { q : ε-closure(q) ∩ F ≠ ∅ } (a state is final if it can reach an old final by ε). Keep q₀; also make q₀ final if ε-closure(q₀) ∩ F ≠ ∅ (so ε is accepted when it should be).

!!! trap "COMMON EXAM TRAP"
    NFA is **not** more powerful than DFA. Both accept exactly the regular languages. What non-determinism can do is make the machine **exponentially smaller**: an NFA with n states can blow up to a DFA with up to **2ⁿ** states. "NFA can accept languages DFA cannot" is FALSE.

!!! important "IMPORTANT TO REMEMBER"
    - Every NFA/ε-NFA has an equivalent DFA (subset construction). Every DFA is trivially an NFA.
    - NFA-to-DFA worst-case blow-up: **2ⁿ** states. There exist languages (e.g. "n-th symbol from the end is 1") where this is tight.
    - In an NFA, "no transition defined" simply means that clone **dies** — it's an implicit ∅ (dead), never an error.

---

## 8.4 NFA → DFA: The Subset Construction (worked in full)

### Idea

A DFA state = *the set of NFA states the clones are currently in*. Since Q is finite, there are at most 2^|Q| such sets, so the DFA is finite.

Algorithm (subset / powerset construction):
1. Start DFA state = ε-closure(q₀). (For a plain NFA with no ε, just {q₀}.)
2. For a DFA state S and symbol a: δ_D(S, a) = ε-closure( ⋃_{q∈S} δ(q, a) ).
3. A DFA state S is **final** iff S ∩ F ≠ ∅.
4. Only generate **reachable** subsets (start from the start set and expand) — this is why you rarely build all 2ⁿ.

### Fully worked example

NFA (from §8.3, "ends in 01"), no ε-moves:

| NFA state | 0 | 1 |
|---|---|---|
| →q0 | {q0,q1} | {q0} |
| q1 | ∅ | {q2} |
| *q2* | ∅ | ∅ |

Build the DFA. Name subsets as sets.

- Start: A = {q0}.
- A on 0: δ(q0,0) = {q0,q1} → call **B = {q0,q1}**. A on 1: {q0} = A.
- B on 0: δ(q0,0) ∪ δ(q1,0) = {q0,q1} ∪ ∅ = {q0,q1} = B. B on 1: δ(q0,1) ∪ δ(q1,1) = {q0} ∪ {q2} = {q0,q2} → call **C = {q0,q2}**.
- C on 0: δ(q0,0) ∪ δ(q2,0) = {q0,q1} = B. C on 1: {q0} ∪ ∅ = {q0} = A.

Final subsets = those containing q2 = just C.

Resulting DFA:

| DFA state | 0 | 1 | Final? |
|---|---|---|---|
| →A {q0} | B | A | no |
| B {q0,q1} | B | C | no |
| C {q0,q2} | B | A | **yes** |

Trace `0101`: A →0→ B →1→ C →0→ B →1→ C. End C = final ⇒ **accept**. Matches the NFA. Only **3** reachable states, not 2³ = 8.

!!! important "IMPORTANT TO REMEMBER"
    - The DFA start state is **ε-closure(q₀)**, not just {q₀}, when ε-moves exist.
    - A subset is final iff it contains **at least one** NFA final state.
    - Number of DFA states ≤ number of *reachable* subsets ≤ 2ⁿ. Exam numericals often ask "how many states in the *minimal* DFA" — build reachable subsets, then minimize.

---

## 8.5 DFA Minimization

### What is it?

Given a DFA, produce the **unique** DFA with the *fewest* states recognising the same language. Two states are **equivalent** (mergeable) if, starting from either, *every* string leads to the same accept/reject verdict.

### Why do we need it?

The minimal DFA is a **canonical form**: two regular languages are equal iff their minimal DFAs are isomorphic. Minimizing also answers "how many states does the smallest DFA have?" — a very common numeric MCQ. By the **Myhill–Nerode theorem**, the number of states in the minimal DFA equals the number of equivalence classes of the relation "x ≡ y iff for all z, xz∈L ⇔ yz∈L."

### Method 1 — Table-filling (Myhill–Nerode) algorithm

1. Remove **unreachable** states first.
2. Make a table of all unordered pairs {p, q}.
3. Mark {p, q} if exactly one of p, q is final (**distinguishable** immediately).
4. Repeat: for an unmarked pair {p, q} and each symbol a, if {δ(p,a), δ(q,a)} is already marked, mark {p, q}. Continue until no change.
5. Unmarked pairs are **equivalent** — merge them.

### Worked example

DFA (start A, finals {C, D}):

| State | 0 | 1 |
|---|---|---|
| →A | B | C |
| B | A | D |
| C | E | F |
| D | E | F |
| E | E | F |
| F | F | F |

All states reachable? A→B,C; C→E,F; F→F. Yes, all reachable.

Finals = {C, D}. Non-finals = {A, B, E, F}. Initial partition: **P0 = {A,B,E,F} , {C,D}**.

Refine using transitions (which block does each state go to on 0 and on 1?). Blocks: G1={A,B,E,F}, G2={C,D}.

| State | 0 → block | 1 → block |
|---|---|---|
| A | B∈G1 | C∈G2 |
| B | A∈G1 | D∈G2 |
| E | E∈G1 | F∈G1 |
| F | F∈G1 | F∈G1 |
| C | E∈G1 | F∈G1 |
| D | E∈G1 | F∈G1 |

Within G1: A,B have signature (G1,G2); E,F have signature (G1,G1). Split G1 → {A,B} and {E,F}.
Within G2: C,D both (G1,G1) — stay together.
New partition **P1 = {A,B}, {E,F}, {C,D}**.

Refine again with blocks H1={A,B}, H2={E,F}, H3={C,D}:

| State | 0→block | 1→block |
|---|---|---|
| A | B∈H1 | C∈H3 |
| B | A∈H1 | D∈H3 |
| E | E∈H2 | F∈H2 |
| F | F∈H2 | F∈H2 |
| C | E∈H2 | F∈H2 |
| D | E∈H2 | F∈H2 |

A,B same signature (H1,H3) — stay. E,F same (H2,H2) — stay. C,D same (H2,H2) — stay. **No change ⇒ done.**

Minimal DFA has **3** states: {A,B}, {C,D}, {E,F}. (Original 6 → minimal 3.)

!!! trap "COMMON EXAM TRAP"
    Do **not** forget step 1: **remove unreachable states before minimizing.** Two unreachable states can look "equivalent" and inflate/deflate your count wrongly. Also, a **dead (trap) state** counts as a real state — if the minimal DFA needs it, include it. "The minimal DFA for a language over {0,1} that must reject some strings often needs a dead state."

!!! important "IMPORTANT TO REMEMBER"
    - Minimal DFA is **unique up to renaming** of states.
    - Myhill–Nerode: #states of minimal DFA = number of distinct equivalence classes. If that number is **infinite**, the language is **not regular** — this is an alternate non-regularity proof.

---

## 8.6 Regular Expressions and Their Identities

### What is it?

A **Regular Expression (RE)** is an algebraic notation for a regular language, built from symbols using **union (+)**, **concatenation (·)**, and **Kleene star (\*)**.

### Formal (inductive) definition over Σ

- ∅ is a RE denoting the empty language.
- ε is a RE denoting {ε}.
- each a ∈ Σ is a RE denoting {a}.
- if r, s are REs then (r + s), (rs), (r*) are REs (union, concat, star).
- Precedence (high → low): **star > concatenation > union**. So `ab* + c` = `(a(b*)) + c`.

### Common patterns (memorise these)

| RE | Language |
|---|---|
| `(0+1)*` | all binary strings |
| `0*10*10*` | exactly two 1s |
| `(0+1)*01` | ends in 01 |
| `(0+1)*00(0+1)*` | contains substring `00` |
| `1(0+1)*` | starts with 1 |
| `(0+1)*0` | ends in 0 (even numbers in binary, no leading-zero rules) |
| `a(a+b)*a + a` | starts and ends with a (over {a,b}) — includes single `a` |
| `(00+11+(01+10)(00+11)*(01+10))*` | even 0s and even 1s |

### Algebraic identities (used to simplify / in Arden's theorem)

| Identity | |
|---|---|
| r + s = s + r | union commutative |
| (r+s)+t = r+(s+t) | union associative |
| r + r = r | idempotent |
| r + ∅ = r , rε = εr = r | identities |
| r∅ = ∅r = ∅ | ∅ annihilates concat |
| (rs)t = r(st) | concat associative |
| r(s+t) = rs + rt , (s+t)r = sr+tr | distributive |
| r* = ε + rr* = ε + r*r | star unfolding |
| (r*)* = r* | |
| (ε + r)* = r* | |
| (r + s)* = (r*s*)* = (r* + s*)* | |
| r*r + ε = r* | |
| r(sr)* = (rs)*r | **shifting rule** (very common trap) |

!!! trap "COMMON EXAM TRAP"
    `(r + s)* ≠ r* + s*` and `(rs)* ≠ r*s*` in general. For example over {a,b}: `(a+b)*` includes `ab`, but `a* + b*` does not. And `r(sr)* = (rs)*r` — memorise this "shifting" identity; ISRO tests it directly.

---

## 8.7 RE ↔ FA and Arden's Theorem

### FA → RE (state elimination / Arden's method)

**Arden's Theorem.** For an equation of the form **R = Q + RP** (where P, Q are REs and P does **not** contain ε), the *unique* solution is **R = QP\***.

(Read R = Q + RP as "R is Q, or R followed by P." The fixpoint is Q(P*).)

### Worked example — FA → RE using Arden's

DFA (start q1, final q2):

| State | a | b |
|---|---|---|
| →q1 | q2 | q1 |
| *q2* | q2 | q1 |

Write each state = the RE of strings that reach it (as equations, with the start state including ε for the empty path):

- q1 = ε + q1·b + q2·b
- q2 = q1·a + q2·a

Solve q2 (form R = Q + RP with Q = q1·a, P = a, and a has no ε): **q2 = (q1·a)a\* = q1·a·a\***.

Substitute into q1:
q1 = ε + q1·b + (q1·a·a*)·b = ε + q1·(b + a·a*·b).
This is R = Q + RP with Q = ε, P = (b + a a* b). So q1 = ε·(b + a a* b)* = **(b + a a\* b)\***.

Answer (language = q2): q2 = q1·a·a* = **(b + a a\* b)\* · a · a\***. This describes strings that end in `a` — consistent with the machine (final q2 is entered exactly by reading an `a`).

### RE → FA

- By **Thompson's construction**: build a small ε-NFA per RE operator (base cases for ∅, ε, a; then union, concat, star as ε-glued sub-machines). Then remove ε and subset-construct if a DFA is wanted.
- **Kleene's Theorem** guarantees the equivalence: a language is regular **iff** it is described by some RE **iff** it is accepted by some FA (DFA = NFA = ε-NFA = RE in power).

!!! important "IMPORTANT TO REMEMBER"
    - Arden's needs **P without ε** for a *unique* solution. If P contains ε, the solution is not unique.
    - Kleene's theorem: RE, DFA, NFA, ε-NFA are all equivalent in language-recognising power (all = regular languages).

---

## 8.8 Closure Properties of Regular Languages

Regular languages are closed under a large set of operations. This lets you prove regularity/non-regularity by combining known results.

| Operation | Regular closed? | Note |
|---|---|---|
| Union L1 ∪ L2 | ✔ | product/NFA construction |
| Intersection L1 ∩ L2 | ✔ | product automaton (states Q1×Q2) |
| Complement L̄ | ✔ | swap final/non-final of the **DFA** |
| Concatenation L1·L2 | ✔ | ε-glue two machines |
| Kleene star L* | ✔ | |
| Reversal Lᴿ | ✔ | reverse edges, swap start/final |
| Difference L1 − L2 | ✔ | = L1 ∩ L̄2 |
| Homomorphism / inverse homomorphism | ✔ | |
| Prefix / Suffix / Substring | ✔ | |

!!! trap "COMMON EXAM TRAP"
    To complement, you must use a **complete DFA** (total δ, add the dead state first). Swapping final states of an **NFA** does **not** give the complement. Also: regular languages are closed under intersection, but if you intersect a regular with a *non*-regular you get anything — closure is only *within* the class.

!!! important "IMPORTANT TO REMEMBER"
    - The **product automaton** with F = F1 × F2 gives intersection; with F = (F1×Q2) ∪ (Q1×F2) gives union. It has \|Q1\|·\|Q2\| states.
    - Regular languages are closed under **every Boolean operation** (∪, ∩, complement, difference) — this is why "regular" is such a robust class.

---

## 8.9 Pumping Lemma for Regular Languages

### What is it?

A **necessary** property every regular language satisfies. Its main use is the **contrapositive**: to *prove a language is NOT regular*.

### Statement

If L is regular, there exists a constant **p** (the "pumping length") such that every string **w ∈ L with \|w\| ≥ p** can be split as **w = xyz** with:
1. **\|y\| ≥ 1** (y is non-empty),
2. **\|xy\| ≤ p** (the pumped part is within the first p symbols),
3. **xyⁱz ∈ L for all i ≥ 0** (pumping y up or down keeps you in L).

Intuition: a DFA with p states reading a string of length ≥ p must **repeat a state** (pigeonhole). The loop between the repeat is `y`; you can go around it any number of times.

### How to prove L is NON-regular (the game)

1. Assume L is regular ⇒ get pumping length p (adversary chooses p).
2. **You** choose one specific string w ∈ L with \|w\| ≥ p (choose cleverly).
3. The adversary splits w = xyz obeying \|y\|≥1 and \|xy\|≤p. Because \|xy\| ≤ p, you often know y sits inside a specific region.
4. **You** choose an i (usually i = 0 or i = 2) making xyⁱz ∉ L. Contradiction ⇒ L not regular.

### Worked proof — L = { aⁿbⁿ : n ≥ 0 } is not regular

- Assume regular, pumping length p. Choose **w = aᵖbᵖ ∈ L**, \|w\| = 2p ≥ p.
- Any split with \|xy\| ≤ p lies entirely in the leading a's, so **y = aᵏ, k ≥ 1**.
- Pump i = 2: xy²z = a^(p+k) bᵖ. Now #a = p+k ≠ p = #b, so xy²z ∉ L. **Contradiction.** Hence L is not regular. ∎

### Worked proof — L = { w : w has equal #a and #b } is not regular

Choose w = aᵖbᵖ; y lies in the a's; pumping changes only the a-count ⇒ counts unequal ⇒ contradiction.

!!! trap "COMMON EXAM TRAP"
    The pumping lemma is a **one-way** (necessary, not sufficient) condition. Some **non-regular** languages *still satisfy* the pumping property — so you can **never use it to prove a language IS regular.** You can only use it to prove *non*-regularity. Also: **you** pick w, but the **adversary** picks the split — a correct proof must handle *all* legal splits (that's what \|xy\| ≤ p buys you).

!!! important "IMPORTANT TO REMEMBER"
    - Classic non-regular languages: {aⁿbⁿ}, {aⁿbⁿcⁿ}, {ww}, {a^(n²)}, {a^p : p prime}, {w : #a = #b}, {aⁿbᵐ : n>m}, balanced parentheses.
    - Any **finite** language is regular (finite union of single strings). Regularity is about *unbounded counting/matching*, which needs memory an FA lacks.

---

## 8.10 Context-Free Grammars (CFG)

### What is it?

A **CFG** generates languages by *rewriting*. Start from a start symbol; repeatedly replace a **variable (non-terminal)** by the right-hand side of a **production**, until only **terminals** remain. CFGs describe **context-free languages (CFLs)** — one level up from regular, able to do *nested/balanced* structure (parentheses, arithmetic expressions, most of programming-language syntax).

### Why do we need it?

Regular expressions cannot count matching pairs (aⁿbⁿ, balanced brackets, nested `if`s). CFGs can — they are the backbone of **parsers** and compiler front-ends.

### Formal definition

A CFG is **G = (V, T, P, S)**:

| Component | Meaning |
|---|---|
| V | finite set of **variables** (non-terminals) |
| T | finite set of **terminals** (V ∩ T = ∅) |
| P | finite set of **productions** A → α, where A ∈ V, α ∈ (V ∪ T)* |
| S ∈ V | start symbol |

"Context-free" = LHS is always a **single variable** (replaced regardless of neighbours).

### Derivations, parse trees, ambiguity

- **Derivation (⇒):** one rewriting step. ⇒* means zero or more steps.
- **Leftmost derivation:** always expand the leftmost variable. **Rightmost:** the rightmost.
- **Parse tree:** root = S, internal nodes = variables, leaves (read left→right) = the derived string (the *yield*).
- **Ambiguous grammar:** some string has **two or more distinct parse trees** (equivalently, two distinct leftmost derivations).

### Worked example — CFG for aⁿbⁿ and a derivation

Grammar: `S → aSb | ε`. Generate `aabb`:

```text
Leftmost derivation:      Parse tree:
S ⇒ aSb                          S
  ⇒ aaSbb                      / | \
  ⇒ aabb   (S→ε)              a  S  b
                                / | \
                               a  S  b
                                  |
                                  ε
```

### Worked example — ambiguity

Grammar `E → E + E | E * E | id`. String `id + id * id` has **two** parse trees (one grouping `(id+id)*id`, one grouping `id+(id*id)`) ⇒ the grammar is **ambiguous**. Fix by encoding precedence:

```text
E → E + T | T
T → T * F | F
F → ( E ) | id
```
This unambiguous grammar forces `*` to bind tighter than `+`.

!!! trap "COMMON EXAM TRAP"
    **Ambiguity is a property of the grammar, not the language.** A language is **inherently ambiguous** only if *every* grammar for it is ambiguous (e.g. {aⁿbⁿcᵐ} ∪ {aⁿbᵐcᵐ}). Removing ambiguity from a *grammar* is often possible even though the *language* is fine. Also: "leftmost vs rightmost" derivation does not change the parse tree; two *different parse trees* is the real test of ambiguity.

### Left recursion removal

A grammar is **left-recursive** if `A ⇒⁺ A α` (immediate: `A → Aα`). Top-down parsers (recursive descent, LL) loop forever on it. Remove immediate left recursion:

For `A → Aα₁ | Aα₂ | … | β₁ | β₂ | …` (β's don't start with A), rewrite as:

```text
A  → β₁A' | β₂A' | …
A' → α₁A' | α₂A' | … | ε
```

Example: `E → E + T | T` becomes
```text
E  → T E'
E' → + T E' | ε
```

### Left factoring

When two productions of a variable share a common prefix, a top-down parser cannot decide which to pick. **Left factor** the common prefix:

For `A → αβ₁ | αβ₂`, rewrite as:
```text
A  → α A'
A' → β₁ | β₂
```
Example: `S → if E then S | if E then S else S` becomes
```text
S  → if E then S S'
S' → else S | ε
```

!!! important "IMPORTANT TO REMEMBER"
    - Left-recursion removal and left factoring are grammar transformations for **top-down (LL) parsing** — they do **not** change the language.
    - Regular ⊂ Context-Free: every regular language has a CFG (in fact a *right-linear* grammar: productions `A → aB` or `A → a`). Right-linear/left-linear grammars = exactly the regular languages.

---

## 8.11 Simplification and Normal Forms (CNF, GNF)

### Simplifying a CFG (order matters!)

To clean a grammar, apply in this order:
1. **Remove ε-productions** (A → ε), except keep S → ε if ε ∈ L. For each nullable variable, add versions of productions with it omitted.
2. **Remove unit productions** (A → B, both variables): replace by A → (everything B derives directly).
3. **Remove useless symbols**: (a) non-**generating** symbols (cannot derive any terminal string), then (b) non-**reachable** symbols (cannot be reached from S). **Do generating first, then reachable.**

!!! trap "COMMON EXAM TRAP"
    The **order** is fixed: ε-productions → unit productions → useless symbols (and within useless: **generating before reachable**). Doing reachability first can leave dead symbols behind. This ordering is a frequent exam question.

### Chomsky Normal Form (CNF)

Every production is one of:
- **A → BC** (exactly two variables), or
- **A → a** (exactly one terminal),
- plus **S → ε** only if ε ∈ L (and then S doesn't appear on any RHS).

Uses: the **CYK parsing algorithm** (O(n³) membership test) requires CNF; also used in proofs (the CFL pumping lemma).

Conversion (after simplifying): (1) introduce a variable for each terminal appearing with others (`a → Xₐ`, `Xₐ → a`); (2) break long RHS `A → B₁B₂…Bₖ` (k ≥ 3) into a cascade of binary rules with new variables.

Worked mini-conversion: `S → aSb | ab`
- Add `Xₐ → a`, `X_b → b`. Now `S → Xₐ S X_b | Xₐ X_b`.
- `S → Xₐ X_b` is already binary ✓. Break `S → Xₐ S X_b`: introduce `Y → S X_b`, so `S → Xₐ Y`, `Y → S X_b`.
- CNF: `S → Xₐ Y | Xₐ X_b`, `Y → S X_b`, `Xₐ → a`, `X_b → b`. ✓

### Greibach Normal Form (GNF)

Every production has the form **A → aα**, where a is exactly one **terminal** and α is a (possibly empty) string of **variables**. Every non-ε derivation step outputs exactly one terminal ⇒ a string of length n derives in exactly n steps. GNF has **no left recursion** and directly yields a **PDA**.

!!! important "IMPORTANT TO REMEMBER"
    - CNF: RHS is **two variables** or **one terminal** (S → ε allowed if needed).
    - GNF: RHS is **one terminal followed by zero or more variables**.
    - A CNF grammar deriving a terminal string of length n uses exactly **2n − 1** production steps (n−1 binary + n terminal rules). A GNF grammar uses exactly **n** steps. These counts are examinable.
    - You must **simplify first** (remove ε, unit, useless) before CNF/GNF conversion.

---

## 8.12 Pushdown Automata (PDA)

### What is it?

A **PDA** = an NFA **plus a stack** (LIFO, unbounded). The stack is the extra memory that lets it *count/match* nested structure. PDAs recognise exactly the **context-free languages**.

### Why do we need it?

An FA can't match aⁿbⁿ (no memory to count n). A stack can: push a symbol per `a`, pop one per `b`, accept if the stack empties exactly when input ends. That's the mechanical meaning of "balanced."

### Intuition / analogy

Think of it like this: a PDA is a person matching brackets with a **stack of plates**. See `(` → put a plate on the stack. See `)` → remove a plate. If you ever remove from an empty stack, or plates remain at the end, it's unbalanced.

### Formal definition

PDA: **M = (Q, Σ, Γ, δ, q₀, Z₀, F)**:

| Component | Meaning |
|---|---|
| Q | states |
| Σ | input alphabet |
| Γ | **stack** alphabet |
| δ : Q × (Σ∪{ε}) × Γ → finite subsets of (Q × Γ*) | transition (non-deterministic) |
| q₀ | start state |
| Z₀ | initial stack symbol (bottom marker) |
| F | final states |

A move reads (state, input symbol or ε, top-of-stack), then moves to a new state and **replaces** the top symbol by a string of stack symbols (push several, pop = replace by ε).

### Two acceptance modes (equivalent for NPDA)

- **Acceptance by final state:** input consumed AND machine in a state of F.
- **Acceptance by empty stack:** input consumed AND stack is empty (F is ignored).

They accept the **same class** (CFLs); you can convert between them.

### Worked PDA — L = { aⁿbⁿ : n ≥ 1 } by empty stack

Idea: push `A` for each `a`; for each `b`, pop an `A`; empty stack at end.

```text
δ (Z0 = initial marker, push order shown):
  (q0, a, Z0) → (q0, A Z0)     push A on the marker
  (q0, a, A)  → (q0, A A)      push another A
  (q0, b, A)  → (q1, ε)        first b: pop an A, move to q1
  (q1, b, A)  → (q1, ε)        each further b pops an A
  (q1, ε, Z0) → (q1, ε)        remove marker → empty stack (accept)
```

Trace `aabb`:
```text
input  state  stack (top-left)
aabb   q0     Z0
 abb   q0     A Z0        read a
  bb   q0     A A Z0      read a
   b   q1     A Z0        read b (pop A)
       q1     Z0          read b (pop A)
       q1     (empty)     ε-move pops Z0  ⇒ ACCEPT ✓
```

### Deterministic vs Non-deterministic PDA

| | DPDA | NPDA |
|---|---|---|
| Power | **DCFLs** (proper subset of CFLs) | **all CFLs** |
| Example only NPDA does | { wwᴿ } (even palindromes), { aⁿbⁿ } ∪ { aⁿb²ⁿ } | — |
| Final-state vs empty-stack | not equivalent for DPDA | equivalent |

!!! trap "COMMON EXAM TRAP"
    Unlike finite automata (where NFA = DFA), **NPDA is strictly more powerful than DPDA.** Non-determinism *matters* for stack machines. So "every CFL has a DPDA" is FALSE. Also `{wwᴿ}` (palindromes) needs an NPDA (must *guess* the middle); `{wcwᴿ}` with a center marker is deterministic.

!!! important "IMPORTANT TO REMEMBER"
    - PDA ⇔ CFG ⇔ CFL (all equivalent). Push per open symbol, pop per close symbol = counting.
    - DCFLs are closed under **complement** but **not** under union/intersection; CFLs are **not** closed under complement or intersection (see §8.15).

---

## 8.13 Pumping Lemma for Context-Free Languages (idea)

### Statement

If L is context-free, there is a constant **p** such that every **z ∈ L with \|z\| ≥ p** can be written **z = uvwxy** with:
1. **\|vwx\| ≤ p**,
2. **\|vx\| ≥ 1** (v and x not both empty),
3. **u vⁱ w xⁱ y ∈ L for all i ≥ 0**.

Intuition: a parse tree tall enough must **repeat a variable** on a root-to-leaf path; the sub-derivation between the two occurrences can be pumped, and it pumps **two** substrings (v and x) simultaneously — that "double pumping" is the signature of CFLs.

### Worked idea — L = { aⁿbⁿcⁿ : n ≥ 0 } is NOT context-free

Choose z = aᵖbᵖcᵖ. Since \|vwx\| ≤ p, the substring vwx spans **at most two** of the three letter-blocks. Pumping (i = 2) changes the counts of at most two letters, so the three counts can't stay equal ⇒ contradiction. Hence aⁿbⁿcⁿ is not CFL (but it *is* context-sensitive).

!!! important "IMPORTANT TO REMEMBER"
    - CFL pumping pumps **two** pieces (v and x); regular pumping pumps **one** (y).
    - Classic non-CFLs: {aⁿbⁿcⁿ}, {ww}, {a^(n²)}, {aⁱbʲcᵏ : i<j<k}, {aᵖ : p prime}. Note {wwᴿ} **is** a CFL but {ww} is **not**.

---

## 8.14 Turing Machines and Decidability

### Turing Machine (TM) — the model of "anything computable"

A TM = a finite control + an **infinite tape** + a read/write **head** that moves left/right. It can read and *overwrite* symbols and move both directions — strictly more powerful than a PDA's one-ended stack. The **Church–Turing thesis**: anything "effectively computable" is computable by a TM (no stronger reasonable model exists).

### Formal definition

TM: **M = (Q, Σ, Γ, δ, q₀, B, F)**:

| Component | Meaning |
|---|---|
| Q | states |
| Σ | input alphabet (⊂ Γ, no blank) |
| Γ | tape alphabet (includes blank **B**) |
| δ : Q × Γ → Q × Γ × {L, R} | read, write, move (deterministic TM) |
| q₀ | start state |
| B | blank symbol |
| F | accepting states |

On input w: writes/moves per δ; may **accept** (enter accept state), **reject** (enter reject state), or **loop forever**.

### Worked TM idea — recognise { aⁿbⁿ }

Repeatedly: mark leftmost unmarked `a` (write X), scan right to the leftmost unmarked `b` (write Y), return left; repeat. Accept iff all a's and b's are matched (no leftover). This crosses off pairs — the tape gives the two-way memory an FA lacks.

### Language classes by TM behaviour

| Class | Also called | TM behaviour |
|---|---|---|
| **Recursive** | Decidable / Turing-decidable | TM **halts on every input** (always answers yes/no) |
| **Recursively Enumerable (RE)** | Turing-recognisable | TM **halts and accepts** on strings in L, but may **loop** on strings not in L |
| Not RE | — | No TM even recognises it |

Fact: **Recursive ⊊ RE**. A language L is recursive **iff both L and its complement L̄ are RE**.

### Variants (all equivalent in power to the basic TM)

Multi-tape TM, non-deterministic TM, multi-track, two-way infinite tape — all recognise exactly the RE languages (they may differ in *speed*, not *power*). An NDTM can be simulated by a DTM.

!!! important "IMPORTANT TO REMEMBER"
    - **Decidable (recursive)** = always halts. **Recognisable (RE)** = halts on "yes", may loop on "no".
    - L recursive ⇔ L and L̄ both RE. If L is RE but **not** recursive, then L̄ is **not RE**.
    - Recursive languages are closed under **complement**; RE languages are **not** closed under complement.

---

## 8.15 Decidability, Undecidability, Halting Problem, Rice's Theorem

### Decidable vs undecidable

A **decision problem** is **decidable** if some TM always halts with the correct yes/no. **Undecidable** = no such TM exists (any TM must sometimes loop or answer wrong).

### The Halting Problem (the canonical undecidable problem)

**HALT = { ⟨M, w⟩ : TM M halts on input w }.** HALT is **RE but not recursive** (undecidable).

Proof sketch (diagonalization): suppose a decider H(M,w) exists (returns halts/loops). Build D(M): run H(M, M); if H says "M halts on M", then **loop**, else **halt**. Now run D(D): if D halts on D, H said "halts" so D loops — contradiction; if D loops, H said "loops" so D halts — contradiction. So H cannot exist. ∎

### Rice's Theorem (idea)

**Any non-trivial *semantic* property of the language recognised by a TM is undecidable.**
- "Non-trivial" = true for some RE languages, false for others (not always-true, not always-false).
- "Semantic / property of the language" = depends only on L(M), not on M's internal code/states.

So questions like *"Does M accept the empty string?"*, *"Is L(M) empty?"*, *"Is L(M) regular?"*, *"Is L(M) finite?"*, *"Does M accept exactly {ε}?"* are **all undecidable**.

!!! trap "COMMON EXAM TRAP"
    Rice's theorem applies only to **non-trivial properties of the language L(M)** — *not* to properties of the machine's description. "Does M have 5 states?", "Does M ever move left in the first 3 steps?", "Does M halt within 100 steps on w?" are **syntactic**/bounded and are **decidable**. Also, a *trivial* property (e.g. "L(M) is RE" — always true) is decidable. Do not blindly say "everything about TMs is undecidable."

### Decidable vs undecidable — cheat table

| Problem | About | Verdict |
|---|---|---|
| DFA acceptance / emptiness / equivalence | regular | **Decidable** |
| DFA/NFA equivalence, minimization | regular | **Decidable** |
| CFG membership (w ∈ L?) — via CYK | CFL | **Decidable** |
| CFG emptiness (L = ∅?) | CFL | **Decidable** |
| CFG finiteness | CFL | **Decidable** |
| CFG **equivalence** (L1 = L2?) | CFL | **Undecidable** |
| CFG **ambiguity** | CFL | **Undecidable** |
| Is L(CFG) = Σ*? (universality) | CFL | **Undecidable** |
| Is a CFL regular? / Is CFG ∩ CFG = ∅? | CFL | **Undecidable** |
| TM halting (HALT) | RE | **Undecidable** (RE, not recursive) |
| TM emptiness / equivalence / L(M) regular? finite? | RE | **Undecidable** (Rice) |
| Post Correspondence Problem (PCP) | strings | **Undecidable** |

!!! important "IMPORTANT TO REMEMBER"
    - For **DFAs**, almost everything is decidable (emptiness, equivalence, membership, minimality).
    - For **CFGs**, membership/emptiness/finiteness are decidable, but **equivalence, ambiguity, universality, intersection-emptiness** are **undecidable**.
    - For **TMs**, essentially all non-trivial semantic questions are **undecidable** (Rice).

---

## 8.16 The Chomsky Hierarchy

The four language classes, their grammars, and their machines:

| Type | Language class | Grammar form (production) | Machine | Closed under ∩? complement? |
|---|---|---|---|---|
| **Type 3** | Regular | Right/left-linear: A → aB, A → a | DFA / NFA | ✔ / ✔ |
| **Type 2** | Context-Free | A → α (single var LHS) | (N)PDA | ✘ / ✘ |
| **Type 1** | Context-Sensitive | αAβ → αγβ, \|LHS\| ≤ \|RHS\| (non-contracting) | Linear-Bounded Automaton (LBA) | ✔ / ✔ |
| **Type 0** | Recursively Enumerable | α → β, unrestricted | Turing Machine | ✔ / ✘ |

Strict containment: **Regular ⊊ Context-Free ⊊ Context-Sensitive ⊊ Recursive ⊊ RE ⊊ All languages.**

```text
        ┌─────────────────────────────────────────┐
        │  All languages (uncountable)            │
        │  ┌───────────────────────────────────┐  │
        │  │  RE (Type 0, Turing-recognisable) │  │
        │  │  ┌─────────────────────────────┐  │  │
        │  │  │  Recursive (Decidable)      │  │  │
        │  │  │  ┌───────────────────────┐  │  │  │
        │  │  │  │ Context-Sensitive(T1) │  │  │  │
        │  │  │  │  ┌─────────────────┐  │  │  │  │
        │  │  │  │  │ Context-Free(T2)│  │  │  │  │
        │  │  │  │  │  ┌───────────┐  │  │  │  │  │
        │  │  │  │  │  │Regular(T3)│  │  │  │  │  │
        │  │  │  │  │  └───────────┘  │  │  │  │  │
        │  │  │  │  └─────────────────┘  │  │  │  │
        │  │  │  └───────────────────────┘  │  │  │
        │  │  └─────────────────────────────┘  │  │
        │  └───────────────────────────────────┘  │
        └─────────────────────────────────────────┘
```

### Closure properties master table

| Operation | Regular | CFL | Recursive | RE |
|---|---|---|---|---|
| Union | ✔ | ✔ | ✔ | ✔ |
| Intersection | ✔ | ✘ | ✔ | ✔ |
| Complement | ✔ | ✘ | ✔ | ✘ |
| Concatenation | ✔ | ✔ | ✔ | ✔ |
| Kleene star | ✔ | ✔ | ✔ | ✔ |
| Reversal | ✔ | ✔ | ✔ | ✔ |
| Intersection with **regular** | ✔ | ✔ | ✔ | ✔ |
| Homomorphism | ✔ | ✔ | ✘ | ✔ |

!!! trap "COMMON EXAM TRAP"
    **CFLs are NOT closed under intersection or complement.** Classic proof: L1 = {aⁿbⁿcᵐ} and L2 = {aᵐbⁿcⁿ} are both CFL, but L1 ∩ L2 = {aⁿbⁿcⁿ}, which is **not** CFL. However, **CFL ∩ Regular is always CFL** — memorise this exception. And **RE is not closed under complement** (else HALT would be decidable).

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **ε** = empty string (len 0); **∅** = empty language (0 strings); **{ε}** = language with 1 string. `∅·L=∅`, `{ε}·L=L`, `∅*={ε}`.
    - Strings of length n over size-k alphabet = **kⁿ**; Σ* is countably infinite; set of all languages is uncountable.
    - **DFA** 5-tuple (Q,Σ,δ,q₀,F), δ total, one next state; accept iff δ̂(q₀,w)∈F; membership O(\|w\|). Divisibility-by-n ⇒ **n states**.
    - **NFA/ε-NFA** = DFA in power (all regular). NFA→DFA subset construction, worst case **2ⁿ** states; DFA start = ε-closure(q₀); subset final iff contains an NFA final.
    - **ε-closure(q)** = states reachable by ε alone (incl. q). Remove ε: δ'(q,a)=εcl(δ(εcl(q),a)); final if εcl reaches a final.
    - **DFA minimization**: remove unreachable → table-filling/partition refinement; minimal DFA is **unique**; #states = #Myhill–Nerode classes (∞ ⇒ non-regular).
    - **RE precedence**: star > concat > union. Traps: `(r+s)*≠r*+s*`, `(rs)*≠r*s*`, shifting rule `r(sr)*=(rs)*r`, `(ε+r)*=r*`.
    - **Arden's**: R = Q + RP (P without ε) ⇒ R = QP*. Kleene: RE ⇔ FA ⇔ regular.
    - **Regular closed** under ∪, ∩, complement, concat, star, reversal, difference (all Boolean ops). Complement needs a **complete DFA** (add dead state).
    - **Pumping (regular)**: \|xy\|≤p, \|y\|≥1, xyⁱz∈L. Only proves **non**-regularity. You pick w, adversary splits.
    - **CFG** (V,T,P,S), LHS = single variable. Ambiguity = 2 parse trees, is a **grammar** property; inherently ambiguous if every grammar is ambiguous.
    - **Left recursion removal** & **left factoring** = for top-down/LL parsing; don't change the language. Right-linear grammar = regular.
    - **Simplify order**: ε-prod → unit-prod → useless (generating **then** reachable).
    - **CNF**: A→BC or A→a (S→ε if needed); CYK needs CNF; length-n derivation uses **2n−1** steps. **GNF**: A→aα (terminal + variables); length-n uses **n** steps.
    - **PDA** = NFA + stack ⇔ CFL. Final-state ≡ empty-stack for NPDA. **NPDA > DPDA** (unlike NFA=DFA). {wwᴿ} needs NPDA.
    - **CFL pumping**: z=uvwxy, \|vwx\|≤p, \|vx\|≥1, uvⁱwxⁱy∈L (pumps **two** pieces). Proves non-CFL, e.g. aⁿbⁿcⁿ.
    - **TM** (Q,Σ,Γ,δ,q₀,B,F). **Recursive** = always halts (decidable); **RE** = halts on yes, may loop on no. L recursive ⇔ L and L̄ both RE.
    - **Halting problem** = RE, **undecidable** (diagonalization). **Rice**: every non-trivial semantic property of L(M) is undecidable; syntactic/bounded properties are decidable.
    - **DFA** problems mostly decidable; **CFG** equivalence/ambiguity/universality undecidable; **CFL ∩ CFL** not always CFL, but **CFL ∩ Regular** is CFL.
    - **Chomsky**: T3 Regular/DFA ⊊ T2 CFL/PDA ⊊ T1 CSL/LBA ⊊ Recursive ⊊ T0 RE/TM. CFL not closed under ∩ or complement; RE not closed under complement.

---

## 10 Quick Revision Questions

1. **Q:** Difference between ∅ and {ε}? **A:** ∅ has zero strings; {ε} has one string (the empty string). ∅·L = ∅ but {ε}·L = L.
2. **Q:** Worst-case number of DFA states from an n-state NFA? **A:** 2ⁿ (subset construction).
3. **Q:** Which is more powerful, NFA or DFA? **A:** Equal — both accept exactly the regular languages.
4. **Q:** State Arden's theorem. **A:** R = Q + RP with P not containing ε ⇒ unique R = QP*.
5. **Q:** Can the pumping lemma prove a language IS regular? **A:** No — it is necessary, not sufficient; it only proves non-regularity.
6. **Q:** Is NPDA stronger than DPDA? **A:** Yes — NPDA accepts all CFLs; DPDA only DCFLs (a strict subset).
7. **Q:** CNF production forms? **A:** A → BC (two variables) or A → a (one terminal); S → ε if ε ∈ L.
8. **Q:** Is {aⁿbⁿcⁿ} context-free? **A:** No (fails CFL pumping); it is context-sensitive.
9. **Q:** Is the halting problem decidable? **A:** No — it is RE but not recursive (undecidable).
10. **Q:** Is "L(M) = ∅ ?" for a TM decidable? **A:** No — by Rice's theorem (non-trivial semantic property).

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    How many strings of length exactly 4 are there over the alphabet Σ = {a, b, c}?
    A. 12   B. 64   C. 81   D. 256

!!! solution "Solution"
    **Answer: C.** Number of strings of length n over a size-k alphabet is kⁿ = 3⁴ = **81**. (12 = 3×4 is the wrong "multiply" trap; 64 = 4³ swaps base and exponent; 256 = 4⁴ uses the wrong base.)
    *Exam takeaway:* strings of length n over k symbols = kⁿ.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    Which of the following is TRUE?
    A. ε is a symbol of every alphabet   B. ∅ = {ε}   C. \|ε\| = 0   D. Σ* is always finite

!!! solution "Solution"
    **Answer: C.** The empty string has length 0. (A false — ε is a string, never a member of Σ; B false — ∅ has 0 strings, {ε} has 1; D false — Σ* is infinite whenever Σ ≠ ∅.)
    *Exam takeaway:* keep ε, ∅, and {ε} distinct.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    A DFA over {0,1} accepts binary strings whose decimal value is divisible by 5. The minimum number of states is:
    A. 4   B. 5   C. 6   D. 10

!!! solution "Solution"
    **Answer: B.** Track remainder mod 5 → states for remainders 0,1,2,3,4 = **5 states** (transition r → (2r+b) mod 5). Divisibility by n needs exactly n states.
    *Exam takeaway:* "divisible by n" ⇒ minimal DFA has n states.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    Given the NFA δ(q0,0)={q0,q1}, δ(q0,1)={q0}, δ(q1,1)={q2}, q2 final, all others ∅. Using subset construction, the DFA state reached from {q0} on input string "001" is:
    A. {q0}   B. {q0,q1}   C. {q0,q2}   D. {q0,q1,q2}

!!! solution "Solution"
    **Answer: C.** {q0} --0--> {q0,q1} --0--> δ(q0,0)∪δ(q1,0)={q0,q1}∪∅={q0,q1} --1--> δ(q0,1)∪δ(q1,1)={q0}∪{q2}={q0,q2}. Contains final q2.
    *Exam takeaway:* on each symbol, union the NFA moves of all states in the current subset.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    Minimal DFA states for L = { w ∈ {0,1}* : the 3rd symbol from the *right* is 1 }?
    A. 3   B. 4   C. 8   D. 16

!!! solution "Solution"
    **Answer: C.** You must remember the last 3 symbols to know what the "3rd from right" was. There are 2³ = **8** equivalence classes (all 3-bit windows), so the minimal DFA needs 8 states. (The NFA needs only 4 states — a classic 2ⁿ blow-up.)
    *Exam takeaway:* "k-th symbol from the end" ⇒ NFA k+1 states, minimal DFA 2ᵏ states.

!!! question "Q6 [L2] [GATE PYQ — SUPPLEMENTARY]"
    Which regular expression denotes all binary strings that contain the substring "11"?
    A. (0+1)*11(0+1)*   B. 1*1*   C. (11)*   D. (0+1)*11

!!! solution "Solution"
    **Answer: A.** "Contains 11" = anything, then 11, then anything. (D forces the string to *end* in 11; C is only even-length blocks of the pair "11"; B = 1* = only 1s, misses e.g. "011".)
    *Exam takeaway:* "contains substring x" ⇒ (Σ)* x (Σ)*.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    Simplify using RE identities: `(1 + 00*1) + (1 + 00*1)(0 + 10*1)*(0 + 10*1)`.
    A. 0*1(0 + 10*1)*   B. (0 + 10*1)*   C. 0*1   D. (1 + 00*1)*

!!! solution "Solution"
    **Answer: A.** Let Q = (1 + 00*1) and P = (0 + 10*1). The expression is Q + QP*P = Q(ε + P*P) = Q·P* (since ε + P*P = P*). Now Q = 1 + 00*1 = (ε + 00*)1 = 0*1 (because ε + 00* = 0*). So the whole thing = 0*1·(0 + 10*1)* = **0*1(0 + 10*1)***.
    *Exam takeaway:* remember ε + rr* = r* and ε + r*r = r* when collapsing Arden-style expressions.

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    Using Arden's theorem, solve R = ε + R(a + b) for R.
    A. (a+b)   B. (a+b)*   C. ε   D. no unique solution

!!! solution "Solution"
    **Answer: B.** Form R = Q + RP with Q = ε, P = (a+b). P has no ε, so unique solution R = QP* = ε(a+b)* = **(a+b)***.
    *Exam takeaway:* R = Q + RP ⇒ R = QP* whenever P excludes ε.

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    Which language is NOT regular?
    A. { w : w has an even number of a's }   B. { aⁿbⁿ : n ≥ 0 }   C. { w : w ends in ab }   D. finite set {a, aa, aaa}

!!! solution "Solution"
    **Answer: B.** {aⁿbⁿ} needs unbounded counting to match a's with b's — proven non-regular by the pumping lemma. A, C are regular (fixed finite memory); D is finite hence regular.
    *Exam takeaway:* matching/counting two unbounded quantities ⇒ likely non-regular.

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    Using the pumping lemma to show L = {aⁿbⁿ} is non-regular, you pick w = aᵖbᵖ. The split w = xyz satisfies \|xy\| ≤ p. Which choice of i gives the contradiction most directly?
    A. i = 1   B. i = 0 or i = 2   C. i = p   D. any i works equally, including 1

!!! solution "Solution"
    **Answer: B.** i = 1 gives back w itself (no contradiction — that's why D is wrong). Since \|xy\| ≤ p, y is all a's; pumping to i = 0 (remove) or i = 2 (add) unbalances #a vs #b. i = 1 is exactly the no-op case.
    *Exam takeaway:* i = 1 never helps; use i = 0 or i = 2.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    The grammar E → E + E | E * E | id is:
    A. unambiguous and left-recursive   B. ambiguous and left-recursive   C. ambiguous but not left-recursive   D. unambiguous but left-recursive

!!! solution "Solution"
    **Answer: B.** It is **ambiguous** (id+id*id has two parse trees) and **left-recursive** (E → E+E starts with E). Both properties hold.
    *Exam takeaway:* precedence-free expression grammars are the textbook ambiguous + left-recursive example.

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    Remove immediate left recursion from A → A a | A b | c | d.
    A. A → cA' | dA'; A' → aA' | bA' | ε   B. A → A'c | A'd; A' → aA' | bA'   C. A → aA | bA | c | d   D. cannot be removed

!!! solution "Solution"
    **Answer: A.** With α₁=a, α₂=b and β₁=c, β₂=d: A → cA' | dA'; A' → aA' | bA' | ε. (B misplaces the new variable; C is not equivalent.)
    *Exam takeaway:* A → Aα | β becomes A → βA', A' → αA' | ε.

!!! question "Q13 [L2] [PYQ-INSPIRED]"
    Left-factor: S → a b c | a b d | a e.
    A. S → a(bc | bd | e)   B. S → a S'; S' → b c | b d | e   C. S → a S'; S' → b S''  | e; S'' → c | d   D. no common prefix

!!! solution "Solution"
    **Answer: C.** First factor the common `a`: S → a S'; S' → bc | bd | e. Then `bc` and `bd` share prefix `b`: S' → b S'' | e; S'' → c | d. Full left factoring removes the deepest common prefixes. (B stops one level too early and still has the `b…` ambiguity.)
    *Exam takeaway:* keep factoring until no two alternatives of a variable share a leading symbol.

!!! question "Q14 [L3] [PYQ-INSPIRED]"
    In a Chomsky Normal Form grammar (no unit/ε rules for length≥1 strings), how many production steps derive a terminal string of length n?
    A. n   B. n − 1   C. 2n − 1   D. 2n

!!! solution "Solution"
    **Answer: C.** CNF uses n−1 binary rules (A→BC) to build a tree with n leaves, plus n terminal rules (A→a) at the leaves: (n−1)+n = **2n−1**. (GNF would use exactly n — trap.)
    *Exam takeaway:* CNF ⇒ 2n−1 steps; GNF ⇒ n steps for a length-n string.

!!! question "Q15 [L2] [PYQ-INSPIRED]"
    A production S → aSbb | ε is converted to CNF. Which is a valid CNF production set (ignoring the ε handled at S)?
    A. S → AX, X → SB, B → CB... etc. with A→a, B→b   B. S → aSbb   C. S → SS   D. S → aSb

!!! solution "Solution"
    **Answer: A.** Replace terminals: A→a, B→b, giving S → A S B B. Break the length-4 RHS into binaries with new variables (e.g. S → A X, X → S Y, Y → B B), all of form var→var·var or var→terminal. (B, D still contain terminals mixed with variables / are not binary.)
    *Exam takeaway:* CNF = introduce a variable per terminal, then cascade long RHSs into binary rules.

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    A pushdown automaton accepts by empty stack the language of balanced parentheses. On input "( ( ) )" after reading the two "(", the stack (top first) is (Z0 = bottom marker, push A per "("):
    A. Z0   B. A Z0   C. A A Z0   D. empty

!!! solution "Solution"
    **Answer: C.** Push one A per "(": after two "(" the stack top-to-bottom is A A Z0. The two ")" will then pop both A's, leaving Z0 to be removed.
    *Exam takeaway:* one push per open symbol, one pop per close symbol — stack height = current nesting depth.

!!! question "Q17 [L3] [PYQ-INSPIRED]"
    Which statement about PDAs is CORRECT?
    A. Every CFL is accepted by some DPDA   B. NPDA and DPDA accept the same class   C. Acceptance by empty stack and by final state are equivalent for NPDA   D. PDAs accept exactly the regular languages

!!! solution "Solution"
    **Answer: C.** For **non-deterministic** PDAs the two acceptance modes accept the same class (all CFLs). A and B are false — NPDA is strictly more powerful than DPDA (DPDA = DCFL ⊊ CFL). D is false — PDAs accept CFLs (a superset of regular).
    *Exam takeaway:* NPDA final-state ≡ empty-stack; NPDA ⊋ DPDA (non-determinism matters for stacks).

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    Which language is context-free but NOT regular?
    A. { aⁿbⁿcⁿ : n≥0 }   B. { wwᴿ : w ∈ {a,b}* }   C. { ww : w ∈ {a,b}* }   D. { a^(n²) : n≥0 }

!!! solution "Solution"
    **Answer: B.** {wwᴿ} (even palindromes) is context-free (a PDA pushes the first half and matches the reversed second half by guessing the midpoint) but not regular. A and C are not even context-free; D is not context-free.
    *Exam takeaway:* {wwᴿ} is CFL; {ww} (copy, not reverse) is **not** CFL.

!!! question "Q19 [L3] [PYQ-INSPIRED]"
    Which of the following is NOT context-free?
    A. { aⁱbʲ : i ≠ j }   B. { aⁿbⁿcⁿ : n ≥ 1 }   C. { aⁿbᵐ : n ≤ m }   D. balanced brackets

!!! solution "Solution"
    **Answer: B.** {aⁿbⁿcⁿ} requires matching three counts — impossible with one stack; fails the CFL pumping lemma (vwx spans at most two blocks). A, C, D are all CFL (single count comparison / nesting).
    *Exam takeaway:* one stack matches **two** quantities; three simultaneous equal counts ⇒ not CFL.

!!! question "Q20 [L2] [PYQ-INSPIRED]"
    CFLs are NOT closed under which operation?
    A. Union   B. Concatenation   C. Kleene star   D. Intersection

!!! solution "Solution"
    **Answer: D.** CFLs are closed under union, concatenation, star, and reversal, but **not** under intersection (nor complement). Counterexample: {aⁿbⁿcᵐ} ∩ {aᵐbⁿcⁿ} = {aⁿbⁿcⁿ}, not CFL.
    *Exam takeaway:* CFL closed under ∪, ·, *; NOT under ∩ or complement (but CFL ∩ regular is CFL).

!!! question "Q21 [L2] [PYQ-INSPIRED]"
    A language L and its complement L̄ are both recursively enumerable. Then L is:
    A. necessarily non-RE   B. recursive (decidable)   C. context-free   D. undecidable

!!! solution "Solution"
    **Answer: B.** Theorem: L is recursive **iff** both L and L̄ are RE. Run the two recognisers "in parallel"; one must halt-accept, giving a decider.
    *Exam takeaway:* L recursive ⇔ L and L̄ both RE.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    The halting problem is:
    A. decidable   B. recursive but not RE   C. RE but not recursive   D. neither RE nor its complement RE

!!! solution "Solution"
    **Answer: C.** HALT is **recursively enumerable** (simulate M on w; if it halts, accept) but **not recursive** (no decider — diagonalization). Its complement is not RE.
    *Exam takeaway:* HALT = the canonical RE-but-undecidable problem.

!!! question "Q23 [L4] [PYQ-INSPIRED]"
    By Rice's theorem, which problem about a Turing machine M is DECIDABLE?
    A. Is L(M) empty?   B. Is L(M) regular?   C. Does M have exactly 7 states?   D. Does M accept ε?

!!! solution "Solution"
    **Answer: C.** "Has exactly 7 states" is a **syntactic** property of the machine description — you just count states — so it is decidable. A, B, D are non-trivial **semantic** properties of L(M) and are undecidable by Rice's theorem.
    *Exam takeaway:* Rice applies to properties of the *language*, not of the *machine's code* — counting states/symbols is decidable.

!!! question "Q24 [L4] [PYQ-INSPIRED]"
    Which of these problems is UNDECIDABLE?
    A. Equivalence of two DFAs   B. Emptiness of a CFG   C. Membership w ∈ L(CFG)   D. Equivalence of two CFGs

!!! solution "Solution"
    **Answer: D.** CFG equivalence (L(G1) = L(G2)?) is undecidable. DFA equivalence, CFG emptiness, and CFG membership (via CYK) are all decidable.
    *Exam takeaway:* CFG *equivalence, ambiguity, universality* are undecidable; DFA equivalence is decidable.

!!! question "Q25 [L2] [PYQ-INSPIRED]"
    In the Chomsky hierarchy, which machine corresponds to context-sensitive languages (Type 1)?
    A. Finite automaton   B. Pushdown automaton   C. Linear Bounded Automaton   D. Turing machine

!!! solution "Solution"
    **Answer: C.** Type 1 (context-sensitive) ↔ **Linear Bounded Automaton** (a TM whose tape is bounded by the input length). Type 3 = FA, Type 2 = PDA, Type 0 = TM.
    *Exam takeaway:* Regular↔FA, CFL↔PDA, CSL↔LBA, RE↔TM.

!!! question "Q26 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Consider the language L = { aⁿ : n is a perfect square }. L is:
    A. regular   B. context-free but not regular   C. context-sensitive but not context-free   D. not recursively enumerable

!!! solution "Solution"
    **Answer: C.** Perfect-square lengths grow with gaps (1,4,9,16,…); a pumping argument kills both regular and context-free (the CFL pumping lemma fails because pumping adds a fixed length repeatedly, which can't stay on perfect squares). But a TM (indeed an LBA) can check "is the length a perfect square", so it is **context-sensitive**.
    *Exam takeaway:* unary languages with non-linear gaps (n², prime, 2ⁿ) are typically not CFL but are decidable/CSL.

!!! question "Q27 [L4] [PYQ-INSPIRED]"
    Two DFAs M1, M2 have the same language. What is guaranteed about their minimal DFAs?
    A. They have the same number of states but may differ in structure   B. They are isomorphic (identical up to renaming states)   C. Nothing is guaranteed   D. One is always a subgraph of the other

!!! solution "Solution"
    **Answer: B.** The minimal DFA of a regular language is **unique up to isomorphism** (renaming states). So M1 and M2 minimise to the same machine.
    *Exam takeaway:* minimal DFA is canonical — same language ⇒ isomorphic minimal DFAs.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    You minimize a DFA and find 3 equivalence classes, but you *forgot* to remove 2 unreachable states first. What is the risk?
    A. None — the algorithm handles them   B. You may report too many states or merge incorrectly   C. Minimization becomes undecidable   D. The DFA becomes an NFA

!!! solution "Solution"
    **Answer: B.** Unreachable states never affect L(M) but pollute the partition and can be wrongly kept/merged, giving a wrong minimal-state count. **Always delete unreachable states before running table-filling.**
    *Exam takeaway:* Step 0 of minimization = remove unreachable states.

!!! question "Q29 [L4] [PYQ-INSPIRED]"
    Which statement is FALSE?
    A. (a+b)* = (a*b*)*   B. (ab)* a = a(ba)*   C. (a+b)* = a* + b*   D. r*r + ε = r*

!!! solution "Solution"
    **Answer: C.** (a+b)* contains "ab", but a*+b* contains only all-a or all-b strings — so C is FALSE (this is the equality that does NOT hold). A is a valid star identity; B is the shifting rule r(sr)*=(rs)*r with r=a,s=b; D is a star-unfolding identity.
    *Exam takeaway:* (r+s)* ≠ r*+s* and (rs)* ≠ r*s* — the two most-tested false identities.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    L1 = { aⁿbⁿcᵐ : n,m ≥ 0 } and L2 = { aⁿbᵐcᵐ : n,m ≥ 0 }. Which is TRUE?
    A. L1, L2 both CFL; L1 ∩ L2 is CFL   B. L1, L2 both CFL; L1 ∩ L2 is not CFL   C. L1 is CFL, L2 is not   D. Neither is CFL

!!! solution "Solution"
    **Answer: B.** Each of L1, L2 compares only **one** pair of counts, so each is context-free (a single stack suffices). But L1 ∩ L2 = { aⁿbⁿcⁿ }, which is **not** context-free. This is the standard proof that CFLs are not closed under intersection.
    *Exam takeaway:* two single-match CFLs can intersect to the triple-match non-CFL aⁿbⁿcⁿ.

!!! question "Q31 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Let L be recursive and L' be recursively enumerable but not recursive. Which is necessarily true?
    A. L ∩ L' is recursive   B. L̄ is not RE   C. L̄' (complement of L') is not RE   D. L ∪ L' is recursive

!!! solution "Solution"
    **Answer: C.** If L' were such that L̄' is RE, then L' (RE) and L̄' (RE) would make L' recursive — contradicting "not recursive." So **L̄' is not RE**. (A false: intersection with an RE-only set need not be recursive; B false: L recursive ⇒ L̄ recursive ⇒ RE; D false: union with a non-recursive RE set need not be recursive.)
    *Exam takeaway:* if L' is RE but not recursive, its complement is **not** RE.

!!! question "Q32 [L4] [Assertion-Reason] [PYQ-INSPIRED]"
    **Assertion (A):** Every regular language is context-free.
    **Reason (R):** Every DFA can be converted into an equivalent PDA that ignores its stack.
    A. Both A and R true, R correctly explains A   B. Both true, R does not explain A   C. A true, R false   D. A false, R true

!!! solution "Solution"
    **Answer: A.** A is true (Regular ⊊ CFL). R is true (a PDA can simulate any DFA by never using its stack — leave the stack untouched, use the finite control), and this construction is exactly *why* every regular language is context-free. So R correctly explains A.
    *Exam takeaway:* a stack-ignoring PDA = a DFA, proving Regular ⊆ CFL.

!!! question "Q33 [L3] [Code/Trace] [PYQ-INSPIRED]"
    A DFA has states {q0,q1,q2}, start q0, final {q2}, and transitions: δ(q0,a)=q1, δ(q0,b)=q0, δ(q1,a)=q2, δ(q1,b)=q0, δ(q2,a)=q2, δ(q2,b)=q2. Does it accept "baab"? What is the final state?
    A. Accept, q2   B. Reject, q0   C. Accept, q1   D. Reject, q1

!!! solution "Solution"
    **Answer: A.** Trace: q0 --b--> q0 --a--> q1 --a--> q2 --b--> q2. Final state q2 ∈ F ⇒ **accept**. (Once in q2, both a and b self-loop — q2 is a "sink"; the language is "contains substring aa".)
    *Exam takeaway:* trace symbol-by-symbol; a self-looping final state = "contains" a pattern.

!!! question "Q34 [L4] [PYQ-INSPIRED]"
    The minimal DFA for L = { w ∈ {0,1}* : w contains an even number of 0s AND an even number of 1s } has how many states?
    A. 2   B. 3   C. 4   D. 5

!!! solution "Solution"
    **Answer: C.** Track (parity of 0s, parity of 1s): 2×2 = **4** states (EE, EO, OE, OO), start and only final = EE. All four are distinguishable, so the minimal DFA has 4 states.
    *Exam takeaway:* independent parity conditions multiply — k independent parities ⇒ 2ᵏ states.

!!! question "Q35 [L2] [PYQ-INSPIRED]"
    Which grammar type generates exactly the regular languages?
    A. Unrestricted   B. Context-sensitive   C. Right-linear (A → aB, A → a)   D. Context-free

!!! solution "Solution"
    **Answer: C.** Right-linear (and equivalently left-linear) grammars generate exactly the regular languages — they mirror an NFA's transitions. Context-free is strictly larger.
    *Exam takeaway:* right-linear/left-linear grammar ⇔ regular ⇔ finite automaton.

!!! question "Q36 [L5] [Challenge] [PYQ-INSPIRED]"
    Consider L = { ⟨M⟩ : M is a TM and L(M) is finite }. This language is:
    A. recursive   B. RE but not recursive   C. not RE   D. context-free

!!! solution "Solution"
    **Answer: C.** "L(M) is finite" is a non-trivial semantic property, so by Rice it is undecidable — but more strongly, one can show it is **not even RE** (you cannot enumerate machines with finite languages; verifying finiteness would require ruling out infinitely many accepted strings). Its structure resembles a Π₂-type property beyond RE.
    *Exam takeaway:* some TM properties are not just undecidable but **not even RE** (e.g. L(M) finite, L(M)=Σ*, L(M) recursive).

!!! question "Q37 [L3] [PYQ-INSPIRED]"
    An ε-NFA has δ(A,ε)={B}, δ(B,ε)={C}, δ(A,0)={A}, δ(B,1)={B}, δ(C,2)={C}, final {C}. What is ε-closure(A)?
    A. {A}   B. {A,B}   C. {A,B,C}   D. {B,C}

!!! solution "Solution"
    **Answer: C.** From A, ε-moves reach B, then C: ε-closure(A) = {A, B, C} (always include the state itself).
    *Exam takeaway:* ε-closure = the state plus everything reachable by ε alone, transitively.

!!! question "Q38 [L4] [PYQ-INSPIRED]"
    Which is closed under complement?
    A. Context-free languages   B. Recursively enumerable languages   C. Recursive languages   D. Both A and B

!!! solution "Solution"
    **Answer: C.** Recursive languages are closed under complement (flip a decider's answer — it always halts). CFLs are **not** closed under complement; RE is **not** closed under complement (else HALT would be decidable).
    *Exam takeaway:* Regular and Recursive are closed under complement; CFL and RE are not.

!!! question "Q39 [L2] [PYQ-INSPIRED]"
    The product automaton for L1 ∩ L2, where the DFAs have 4 and 5 states, has at most how many states?
    A. 9   B. 20   C. 32   D. 5

!!! solution "Solution"
    **Answer: B.** Product construction uses state pairs Q1 × Q2 = 4 × 5 = **20** states, with F = F1 × F2 for intersection.
    *Exam takeaway:* product automaton ⇒ \|Q1\|·\|Q2\| states.

!!! question "Q40 [L5] [Challenge] [PYQ-INSPIRED]"
    Order of simplifying a CFG, and why? Choose the correct sequence:
    A. useless → unit → ε   B. ε → unit → useless (generating then reachable)   C. unit → ε → useless   D. reachable → generating → ε → unit

!!! solution "Solution"
    **Answer: B.** Remove **ε-productions first** (they can create new unit productions), then **unit productions** (they can expose new useless/reachable structure), then **useless symbols** — and within useless, remove **non-generating first**, then **non-reachable**. Doing it in another order can leave residual ε/unit/useless rules behind.
    *Exam takeaway:* memorise ε → unit → useless (generating before reachable).

*(End of Chapter 8 — Theory of Computation.)*
