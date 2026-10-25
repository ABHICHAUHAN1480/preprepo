# CHAPTER 9 — COMPILER DESIGN

A compiler is a translator: it reads a program written in a high-level language (the *source*) and produces an equivalent program in a lower-level language (the *target*, usually assembly or machine code), reporting any errors it finds along the way. This chapter builds the whole pipeline from first principles — how raw characters become tokens, how tokens become a parse tree, how the tree is decorated with meaning, how meaning becomes intermediate code, how that code is optimised, and how the running program lays out its memory. For the ISRO exam the high-value, frequently-tested skills are: naming the phases in order, computing **FIRST** and **FOLLOW** and building an **LL(1)** table, constructing **LR(0) items / SLR** tables and spotting conflicts, classifying grammars (LL vs LR family), distinguishing **synthesized vs inherited** attributes, and reading **three-address code / quadruples / triples**. We teach every one of these from scratch and finish with a large graded question bank.

---

## 9.1 What a Compiler Is (and What It Is Not)

**What is it?** A compiler translates an *entire* program to a target language *once*, ahead of execution. The translated program then runs on its own.

**Why do we need it?** Humans want to write in readable languages (C, Java); hardware only understands binary machine instructions. Something must bridge that gap correctly and efficiently, checking that the program is well-formed before it ever runs.

**Intuition — think of it like this:** A *translator* who converts a whole book from English to French in advance (compiler) versus an *interpreter* standing beside you translating sentence-by-sentence as you speak (interpreter). The compiler does more work up front but the result runs fast and repeatedly with no translator present.

### Compiler vs Interpreter vs Assembler

| Feature | Compiler | Interpreter | Assembler |
|---|---|---|---|
| Input | High-level source | High-level source | Assembly language |
| Output | Target/machine code | No separate output; executes directly | Machine code (object) |
| When translation happens | Once, before run | Line-by-line, at run time | Once |
| Error reporting | All errors after a full pass | Stops at first error line | Syntax errors |
| Speed of execution | Fast (native code) | Slow (re-translate each time) | Fast |
| Examples | gcc, javac (to bytecode) | CPython loop, old BASIC | as, MASM |

!!! trap "COMMON EXAM TRAP"
    A **compiler does not execute** the program — it only produces the target code. Only an **interpreter executes** while translating. Also, `javac` is a compiler (source → bytecode) while the **JVM** interprets/JIT-compiles the bytecode; Java uses *both* stages.

### The Analysis–Synthesis Model

Every compiler splits into two halves:

- **Analysis (front end):** breaks the source into pieces and builds an intermediate representation, checking for errors. Depends on the *source language*. Phases: lexical, syntax, semantic analysis + intermediate code generation.
- **Synthesis (back end):** builds the target program from the intermediate representation. Depends on the *target machine*. Phases: code optimisation, code generation.

```text
      SOURCE
        |
   +----v-----------------------------+   FRONT END (analysis)
   | Lexical -> Syntax -> Semantic ->  |   language-dependent
   | Intermediate Code Generation     |
   +----v-----------------------------+
        |  (intermediate representation)
   +----v-----------------------------+   BACK END (synthesis)
   | Code Optimisation -> Code Gen    |   machine-dependent
   +----v-----------------------------+
      TARGET
```

The clean split lets us reuse the front end across many target machines and reuse the back end across many source languages (the idea behind a retargetable compiler and behind LLVM/GCC intermediate representations).

---

## 9.2 Phases of a Compiler

**What is it?** A compiler is organised as a sequence of **phases**, each transforming one representation of the program into the next.

There are six classic phases (plus two cross-cutting components — the **symbol table** and the **error handler** — that interact with all phases):

```text
 char stream
     |
 [1] LEXICAL ANALYSER (Scanner)   -> token stream
     |
 [2] SYNTAX ANALYSER (Parser)     -> syntax/parse tree
     |
 [3] SEMANTIC ANALYSER            -> annotated tree (type checks)
     |
 [4] INTERMEDIATE CODE GENERATOR  -> three-address code
     |
 [5] CODE OPTIMISER               -> better intermediate code
     |
 [6] CODE GENERATOR               -> target machine code
     |
  target program

  SYMBOL TABLE  <----> talks to every phase
  ERROR HANDLER <----> talks to every phase
```

### 9.2.1 The Six Phases in Plain Language

1. **Lexical Analysis (Scanner):** groups characters into **tokens** (keyword, identifier, number, operator). Removes whitespace and comments.
2. **Syntax Analysis (Parser):** checks that the token sequence follows the grammar and builds a **parse/syntax tree**.
3. **Semantic Analysis:** checks meaning — type compatibility, declaration before use, correct number of arguments. Inserts type conversions.
4. **Intermediate Code Generation:** produces a machine-independent representation (typically **three-address code**).
5. **Code Optimisation:** improves the intermediate code (fewer instructions, faster, less memory) without changing meaning.
6. **Code Generation:** produces the final target code, assigning registers and memory.

### 9.2.2 Worked Example — Tracing `position = initial + rate * 60`

This is the single most tested example in compiler design. Assume `position`, `initial`, `rate` are declared `float` and `60` is an integer constant. Follow it through every phase.

**Phase 1 — Lexical Analysis.** The scanner reads the characters and produces tokens. Identifiers are entered into the symbol table; each identifier token carries a pointer (id1, id2, id3) to its symbol-table entry.

```text
Input : position = initial + rate * 60
Tokens: <id,1> <=> <id,2> <+> <id,3> <*> <number,60>
        id1=position  id2=initial  id3=rate
```

**Phase 2 — Syntax Analysis.** The parser builds a syntax tree honouring precedence (`*` binds tighter than `+`, `=` is lowest):

```text
            =
          /   \
      <id,1>    +
              /   \
          <id,2>    *
                  /   \
              <id,3>  60
```

**Phase 3 — Semantic Analysis.** Types are checked. `rate` is `float` but `60` is `int`; the analyser inserts an **inttofloat** coercion so the multiply is float × float:

```text
            =
          /   \
      <id,1>    +
              /   \
          <id,2>    *
                  /   \
              <id,3>  inttofloat
                          |
                         60
```

**Phase 4 — Intermediate Code Generation.** Three-address code (each instruction has at most one operator and three addresses):

```text
t1 = inttofloat(60)
t2 = id3 * t1
t3 = id2 + t2
id1 = t3
```

**Phase 5 — Code Optimisation.** `inttofloat(60)` is a compile-time constant `60.0`, so fold it and eliminate the temporary; `t3` can be removed by writing directly:

```text
t1 = id3 * 60.0
id1 = id2 + t1
```

**Phase 6 — Code Generation.** Target code (registers R1, R2; `F` = floating instructions):

```text
LDF   R2, id3
MULF  R2, R2, #60.0
LDF   R1, id2
ADDF  R1, R1, R2
STF   id1, R1
```

!!! important "IMPORTANT TO REMEMBER"
    - Phase order: **Lexical → Syntax → Semantic → Intermediate → Optimisation → Code Gen.**
    - **Symbol table** and **error handler** are *not* phases; they interact with *all* phases.
    - The **inttofloat** coercion is inserted during **semantic analysis**, not lexical or syntax.
    - Type checking happens in **semantic analysis**; the parser only checks *structure*.

### 9.2.3 Which Errors Are Caught in Which Phase?

| Phase | Example error it detects |
|---|---|
| Lexical | Illegal character/token, e.g. `@` in C, an ill-formed number `12ab` |
| Syntax | Missing `;`, unbalanced `)`, `int x = ;` (structure violates grammar) |
| Semantic | Type mismatch, undeclared variable, wrong number of args, `int a[10]; a="hi";` |
| — (runtime) | Divide by zero, array out of bounds, null dereference — **not** caught at compile time |

!!! trap "COMMON EXAM TRAP"
    `int a = "hello";` is a **semantic** (type) error, not syntax — the tokens and structure are perfectly legal. Undeclared-variable use is also **semantic**, caught with the help of the symbol table.

### 9.2.4 Passes vs Phases

- A **phase** is a logical stage of translation.
- A **pass** is one physical read of the whole program (or of the intermediate form). One pass may perform several phases.
- A **single-pass** compiler does everything in one sweep (fast, less optimisation, e.g. Pascal). A **multi-pass** compiler reads several times (more optimisation, needed for languages allowing use-before-declaration).

!!! trap "COMMON EXAM TRAP"
    "Number of phases" (6) is fixed by the design; "number of passes" is an implementation choice. Do not equate them.

---

## 9.3 Lexical Analysis

**What is it?** The lexical analyser (scanner) reads the source character-by-character and groups characters into **tokens**, the smallest meaningful units.

**Why do we need it?** Parsing raw characters is clumsy. Splitting off a scanner (a) simplifies the parser, (b) strips whitespace/comments, (c) handles machine-specific issues like character sets, and (d) is efficient because it can be built from a finite automaton.

**Intuition:** Reading a sentence, your eye groups letters into *words* before you parse grammar. The scanner produces the "words" (tokens); the parser handles the "grammar".

### 9.3.1 Key Terminology

| Term | Meaning | Example |
|---|---|---|
| **Token** | A category/class name with an optional attribute | `id`, `num`, `relop`, `if` |
| **Lexeme** | The actual string of characters matched | `position`, `60`, `<=` |
| **Pattern** | The rule describing the set of lexemes for a token | letter followed by letters/digits (for `id`) |

**Think of it like this:** *Token* = the word class ("noun"); *lexeme* = the actual word ("dog"); *pattern* = the dictionary rule that says what counts as that class.

```text
Source:  count = count + 10 ;

Lexeme   count  =    count  +    10   ;
Token     id  assign  id   plus  num  semi
```

!!! important "IMPORTANT TO REMEMBER"
    - **Token** is a *class* (finite set of them); **lexeme** is a concrete string; **pattern** is the rule. One token, many lexemes: `count`, `sum`, `x` are all lexemes of the token `id`.
    - Keywords like `if`, `while` are usually their own tokens (and are *reserved*, so they cannot be identifiers).

### 9.3.2 Role of Finite Automata and Regular Expressions

Patterns are described by **regular expressions**; the scanner is implemented as a **finite automaton** (DFA) recognising those expressions. Tools like **lex/flex** take regular expressions and generate a DFA-based scanner automatically.

- **Regular expression → NFA (Thompson's construction) → DFA (subset construction) → minimised DFA → scanner table.**
- Identifiers: `letter (letter | digit)*`
- Numbers: `digit+ ( . digit+ )? ( E [+-]? digit+ )?`

Because the token language is **regular**, a finite automaton suffices — the scanner needs no stack. (A parser needs a stack because context-free grammars are more powerful.)

```text
DFA for identifier   letter(letter|digit)*

        letter            letter|digit
 (start)------> ((accept))<------+
                    |            |
                    +------------+
```

### 9.3.3 The Longest-Match (Maximal Munch) Rule

When several prefixes could match, the scanner picks the **longest** possible lexeme; ties are broken by the rule listed **first**.

- `>=` is one token `relop`, not `>` then `=`.
- `intx` is a single identifier `id`, **not** keyword `int` followed by `x` (longest match wins).
- In `elsex`, the scanner reads the whole identifier `elsex`, not keyword `else`.

!!! trap "COMMON EXAM TRAP"
    Longest match means the scanner reads as far as it can, then backs up to the last accepting state. So `<=` is *one* token. But whitespace can force a split: `int x` is `int` then `x` because the blank ends the first lexeme.

### 9.3.4 Input Buffering (Two-Buffer Scheme)

To read efficiently the scanner uses two halves of a buffer with two pointers: `lexemeBegin` (start of current lexeme) and `forward` (scanning ahead). A **sentinel** (`eof`) at the end of each half avoids testing for end-of-buffer at every character. This supports lookahead for longest match.

!!! important "IMPORTANT TO REMEMBER"
    - Lexical analysis produces **tokens**; it uses **regular expressions / finite automata** and has **no stack**.
    - The longest-match rule and first-listed tie-breaking resolve overlaps.
    - Comments and whitespace are discarded (they produce no token) in most languages.

---

## 9.4 The Symbol Table

**What is it?** A data structure holding information about every identifier (variables, functions, types) in the program — one entry per name.

**Why do we need it?** Every phase needs a shared place to record and look up facts about names: the scanner inserts new names, semantic analysis records types, and code generation records memory addresses.

**Typical fields:** name, type, scope, storage class, memory offset/address, size, dimensions (for arrays), and for functions the parameter list and return type.

| Name | Type | Scope | Offset | Extra |
|---|---|---|---|---|
| position | float | global | 0 | — |
| initial | float | global | 4 | — |
| rate | float | global | 8 | — |
| sum | int | function f | 0 | local |

### 9.4.1 Implementations and Their Trade-offs

| Structure | Insert | Lookup | Notes |
|---|---|---|---|
| Unordered list/array | O(1) | O(n) | Simple, slow lookup |
| Ordered array | O(n) | O(log n) | Binary search; costly insert |
| Binary search tree | O(log n) avg | O(log n) avg | Degrades to O(n) if skewed |
| **Hash table** | O(1) avg | O(1) avg | **Most common in practice** |

### 9.4.2 Scope Handling

Languages with nested scopes use a **stack of hash tables** (or a chained scope structure). Entering a block pushes a new table; leaving pops it. Lookup searches from the innermost scope outward — this is how the compiler resolves which `x` a use refers to.

!!! trap "COMMON EXAM TRAP"
    The symbol table stores compile-time information (type, address). It does **not** store the runtime *values* of variables — those live in activation records at run time. Also, keywords are usually **not** placed in the symbol table (they are recognised directly).

---

## 9.5 Parsing (Syntax Analysis) Overview

**What is it?** The parser takes the token stream and checks it against a **context-free grammar (CFG)**, building a parse tree (or reporting a syntax error).

**Why a CFG and not a regular expression?** Programming-language structure is nested and balanced (matching parentheses, nested blocks, arithmetic precedence) — patterns that regular languages *cannot* express. A CFG (with its stack-based recognisers) can.

### 9.5.1 Context-Free Grammar Terminology

A CFG is a 4-tuple **G = (V, T, P, S)**:

- **T** — **terminals**: the tokens (leaves of the parse tree).
- **V** — **non-terminals**: syntactic variables (e.g. `expr`, `stmt`).
- **P** — **productions**: rules `A → α` (α is a string of terminals/non-terminals).
- **S** — the **start symbol**.

**Derivation:** repeatedly replacing a non-terminal by a production's right side.
- **Leftmost derivation:** always expand the leftmost non-terminal. (Top-down parsers trace this.)
- **Rightmost derivation (canonical):** always expand the rightmost non-terminal. (Bottom-up parsers trace this *in reverse*.)

**Parse tree:** a tree whose leaves read left-to-right give the input; interior nodes are non-terminals.

**Ambiguity:** a grammar is **ambiguous** if some string has *two or more* parse trees (equivalently, two leftmost or two rightmost derivations).

```text
Ambiguous:  E -> E + E | E * E | id
"id + id * id" has TWO parse trees (which binds first?).

Unambiguous fix (encodes precedence + left assoc.):
   E -> E + T | T
   T -> T * F | F
   F -> ( E ) | id
```

!!! trap "COMMON EXAM TRAP"
    Ambiguity is a property of the **grammar**, not the language. Some languages have *only* ambiguous grammars (inherently ambiguous), but most programming languages can be given an unambiguous grammar. Also, "two leftmost derivations" ⇒ ambiguous; a single string having both a leftmost and a rightmost derivation is *normal* and does **not** imply ambiguity.

### 9.5.2 The Two Families of Parsers

| | Top-down | Bottom-up |
|---|---|---|
| Builds tree | Root → leaves | Leaves → root |
| Derivation traced | Leftmost | Reverse of rightmost |
| Typical methods | Recursive descent, LL(1) | LR(0), SLR(1), LALR(1), CLR(1), operator precedence |
| Grammar restriction | No left recursion; must be left-factored | Handles left recursion; larger class |
| Power | Weaker (LL ⊂ LR) | Stronger |

```text
Parser family (by power, smallest to largest CFG subclass):
  LL(1)  ⊂  SLR(1)  ⊂  LALR(1)  ⊂  CLR/LR(1)  ⊂  all CFGs
```

### 9.5.3 Preparing a Grammar for Top-Down Parsing

Top-down parsers cannot handle **left recursion** and need **left factoring**.

**Eliminating immediate left recursion.** Replace `A → Aα | β` with:

```text
A  -> β A'
A' -> α A' | ε
```

Example — the expression grammar becomes:

```text
E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id
```

**Left factoring.** Replace `A → αβ1 | αβ2` (common prefix α) with:

```text
A  -> α A'
A' -> β1 | β2
```

Example: `S → if E then S | if E then S else S` becomes `S → if E then S S'` with `S' → else S | ε`.

!!! important "IMPORTANT TO REMEMBER"
    - **Left recursion** (`A → Aα`) makes a recursive-descent parser loop forever — eliminate it.
    - **Left factoring** removes the common prefix so the parser can decide with one token of lookahead.
    - These transformations preserve the language but may change the grammar's parse trees.

---

## 9.6 Top-Down Parsing

### 9.6.1 Recursive Descent and Predictive Parsing

**Recursive descent:** one function per non-terminal; the function body mirrors the production. A **predictive parser** is a recursive-descent parser that never backtracks — it chooses the right production by looking at the next input token, using **FIRST** and **FOLLOW** sets. When implemented with an explicit stack and a table it is the **table-driven LL(1) parser**.

- **LL(1):** scan **L**eft-to-right, produce a **L**eftmost derivation, using **1** token of lookahead.

**Predictive parser architecture:**

```text
   input:  a + b $        (stack grows downward)
           ^ lookahead        +-----+
                              | ... |
   [ Parsing Table M ] <----> |  E' |  stack (with $ at bottom)
                              |  T  |
                              |  $  |
                              +-----+
   M[A, a] tells which production to apply for non-terminal A on token a.
```

### 9.6.2 Computing FIRST

**FIRST(α)** = the set of terminals that can begin any string derived from α (include **ε** if α can derive the empty string).

**Rules:**
1. If `X` is a terminal, FIRST(X) = { X }.
2. If `X → ε` is a production, add **ε** to FIRST(X).
3. If `X → Y1 Y2 … Yk`: add FIRST(Y1)−{ε}. If ε ∈ FIRST(Y1), add FIRST(Y2)−{ε}; continue. If ε is in *all* FIRST(Yi), add ε to FIRST(X).

### 9.6.3 Computing FOLLOW

**FOLLOW(A)** = the set of terminals that can appear *immediately to the right* of A in some sentential form. (ε is never in FOLLOW.)

**Rules:**
1. Put **$** (end marker) in FOLLOW(S), the start symbol.
2. For a production `A → α B β`: add FIRST(β)−{ε} to FOLLOW(B).
3. For `A → α B` (B at the end) or `A → α B β` where **ε ∈ FIRST(β)**: add FOLLOW(A) to FOLLOW(B).

### 9.6.4 Worked FIRST/FOLLOW — the Expression Grammar

Grammar (already left-recursion-free):

```text
E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id
```

**Step 1 — FIRST (work from terminals upward):**

- FIRST(F) = { **(** , **id** }  (from `F → (E)` and `F → id`)
- FIRST(T') = { **\*** , **ε** }  (from `T' → *F T'` and `T' → ε`)
- FIRST(T) = FIRST(F) = { **(** , **id** }  (T → F T'; F cannot be ε)
- FIRST(E') = { **+** , **ε** }
- FIRST(E) = FIRST(T) = { **(** , **id** }

| Symbol | FIRST |
|---|---|
| E | { (, id } |
| E' | { +, ε } |
| T | { (, id } |
| T' | { *, ε } |
| F | { (, id } |

**Step 2 — FOLLOW:**

- FOLLOW(E) = { **$** , **)** }  ($ because E is start; ) because `F → ( E )`).
- FOLLOW(E') = FOLLOW(E) = { **$** , **)** }  (E' is last in `E → T E'` and in `E' → + T E'`).
- FOLLOW(T): T is followed by E' in `E → T E'`. Add FIRST(E')−{ε} = {+}. Since ε ∈ FIRST(E'), add FOLLOW(E) = {$, )}. So FOLLOW(T) = { **+** , **$** , **)** }.
- FOLLOW(T') = FOLLOW(T) = { **+** , **$** , **)** }  (T' is last in `T → F T'` and in `T' → * F T'`).
- FOLLOW(F): F is followed by T' in `T → F T'`. Add FIRST(T')−{ε} = {*}. Since ε ∈ FIRST(T'), add FOLLOW(T) = {+, $, )}. So FOLLOW(F) = { **\*** , **+** , **$** , **)** }.

| Symbol | FOLLOW |
|---|---|
| E | { $, ) } |
| E' | { $, ) } |
| T | { +, $, ) } |
| T' | { +, $, ) } |
| F | { *, +, $, ) } |

### 9.6.5 Building the LL(1) Parsing Table

**Rule:** For each production `A → α`:
- For every terminal `a` in FIRST(α), set **M[A, a] = A → α**.
- If **ε ∈ FIRST(α)**, then for every terminal `b` in FOLLOW(A), set **M[A, b] = A → α** (and if $ ∈ FOLLOW(A), set M[A, $] too).

Applying this to our grammar:

| | id | + | * | ( | ) | $ |
|---|---|---|---|---|---|---|
| **E** | E→TE' | | | E→TE' | | |
| **E'** | | E'→+TE' | | | E'→ε | E'→ε |
| **T** | T→FT' | | | T→FT' | | |
| **T'** | | T'→ε | T'→*FT' | | T'→ε | T'→ε |
| **F** | F→id | | | F→(E) | | |

Every cell has **at most one** entry ⇒ the grammar is **LL(1)**.

**Condition for LL(1):** A grammar is LL(1) iff for every pair of productions `A → α | β`:
1. FIRST(α) ∩ FIRST(β) = ∅, **and**
2. if ε ∈ FIRST(β) then FIRST(α) ∩ FOLLOW(A) = ∅ (and vice-versa).

A **conflict** (two productions in one cell) means the grammar is **not** LL(1).

!!! trap "COMMON EXAM TRAP"
    Any grammar with **left recursion** or that is **ambiguous** is **not LL(1)**. But eliminating left recursion / left factoring does **not** guarantee LL(1) — you must still check the FIRST/FOLLOW conditions.

### 9.6.6 Trace: Parsing `id + id * id` with the LL(1) Table

Stack shown top-first; start with `E $` on stack, input `id + id * id $`.

```text
STACK           INPUT              ACTION
E $             id + id * id $     E -> T E'
T E' $          id + id * id $     T -> F T'
F T' E' $       id + id * id $     F -> id
id T' E' $      id + id * id $     match id
T' E' $         + id * id $        T' -> ε
E' $            + id * id $        E' -> + T E'
+ T E' $        + id * id $        match +
T E' $          id * id $          T -> F T'
F T' E' $       id * id $          F -> id
id T' E' $      id * id $          match id
T' E' $         * id $             T' -> * F T'
* F T' E' $     * id $             match *
F T' E' $       id $               F -> id
id T' E' $      id $               match id
T' E' $         $                  T' -> ε
E' $            $                  E' -> ε
$               $                  ACCEPT
```

Accepted — the token string is a valid expression.

!!! important "IMPORTANT TO REMEMBER"
    - FIRST looks at what a symbol *starts with*; FOLLOW looks at what can come *after* it. ε lives in FIRST, **never** in FOLLOW.
    - Use FOLLOW in the table **only** when the production can derive ε.
    - A blank cell means a **syntax error** at that point.

---

## 9.7 Bottom-Up Parsing

**What is it?** Bottom-up parsers build the tree from the **leaves up to the root**, reducing substrings to non-terminals. The dominant family is **LR parsing** (**L**eft-to-right scan, **R**ightmost derivation in reverse).

**Why is it stronger?** LR parsers handle left recursion, need no left factoring, and accept a strictly larger class of grammars than LL. They are the basis of tools like **yacc/bison**.

### 9.7.1 Handles and Shift-Reduce Parsing

- A **handle** is a substring that matches the right side of a production **and** whose reduction is a step in the reverse of a rightmost derivation. Reducing the handle takes you one step back toward the start symbol.
- A **shift-reduce parser** uses a stack and does four actions:
  - **Shift** — push the next input token onto the stack.
  - **Reduce** — the top of the stack is a handle; pop it and push the left-hand non-terminal.
  - **Accept** — successful parse.
  - **Error** — syntax error.

**Trace (shift-reduce) of `id * id`** with `E → E+T | T`, `T → T*F | F`, `F → id`:

```text
STACK      INPUT       ACTION
$          id * id $   shift
$ id       * id $      reduce F -> id
$ F        * id $      reduce T -> F
$ T        * id $      shift
$ T *      id $        shift
$ T * id   $           reduce F -> id
$ T * F    $           reduce T -> T * F
$ T        $           reduce E -> T
$ E        $           ACCEPT
```

### 9.7.2 Conflicts

- **Shift-reduce conflict:** the parser cannot decide whether to shift or reduce (classic case: the **dangling else**).
- **Reduce-reduce conflict:** two different reductions are possible on the same state/lookahead.

An ambiguous grammar always produces conflicts in an LR table.

### 9.7.3 LR(0) Items and the Canonical Collection

An **LR(0) item** is a production with a dot marking how much has been seen: `A → α • β`. The dot before a symbol means "expecting to see it next."

- **Closure(I):** if `A → α • B β` is in I and `B → γ` is a production, add `B → • γ` (repeat).
- **Goto(I, X):** move the dot past X in every item of I, then take closure.

**Augment** the grammar with `E' → E` so acceptance is a single clean reduction.

Grammar (numbered):
```text
(1) E -> E + T   (2) E -> T
(3) T -> T * F   (4) T -> F
(5) F -> ( E )   (6) F -> id
```

Canonical LR(0) collection (states I0–I11):

```text
I0: E'->.E, E->.E+T, E->.T, T->.T*F, T->.F, F->.(E), F->.id
I1: E'->E.,  E->E.+T
I2: E->T.,   T->T.*F
I3: T->F.
I4: F->(.E), E->.E+T, E->.T, T->.T*F, T->.F, F->.(E), F->.id
I5: F->id.
I6: E->E+.T, T->.T*F, T->.F, F->.(E), F->.id
I7: T->T*.F, F->.(E), F->.id
I8: F->(E.), E->E.+T
I9: E->E+T., T->T.*F
I10: T->T*F.
I11: F->(E).
```

### 9.7.4 SLR(1) Parsing Table

**SLR(1)** = "Simple LR". Build the LR(0) automaton, then decide reductions using **FOLLOW**:
- If `A → α •` is in state Ii (a complete item), put **reduce A → α** in ACTION[i, a] for **every a ∈ FOLLOW(A)**.
- If `A → α • a β` (dot before terminal a) with Goto(Ii, a) = Ij, put **shift j** in ACTION[i, a].
- `E' → E •` gives **accept** on $.

FOLLOW(E) = {+, ), $}, FOLLOW(T) = {+, *, ), $}, FOLLOW(F) = {+, *, ), $}.

The SLR table (`sN` = shift to state N, `rN` = reduce by production N, `acc` = accept):

| State | id | + | * | ( | ) | $ | E | T | F |
|---|---|---|---|---|---|---|---|---|---|
| 0 | s5 | | | s4 | | | 1 | 2 | 3 |
| 1 | | s6 | | | | acc | | | |
| 2 | | r2 | s7 | | r2 | r2 | | | |
| 3 | | r4 | r4 | | r4 | r4 | | | |
| 4 | s5 | | | s4 | | | 8 | 2 | 3 |
| 5 | | r6 | r6 | | r6 | r6 | | | |
| 6 | s5 | | | s4 | | | | 9 | 3 |
| 7 | s5 | | | s4 | | | | | 10 |
| 8 | | s6 | | | s11 | | | | |
| 9 | | r1 | s7 | | r1 | r1 | | | |
| 10 | | r3 | r3 | | r3 | r3 | | | |
| 11 | | r5 | r5 | | r5 | r5 | | | |

No cell holds two actions ⇒ this grammar is **SLR(1)**.

**Trace `id * id $` with the SLR table** (stack holds states; symbol shown for clarity):

```text
STACK(states)   SYMBOLS    INPUT       ACTION
0               —          id * id $   s5
0 5             id         * id $      r6 (F->id); goto[0,F]=3
0 3             F          * id $      r4 (T->F);  goto[0,T]=2
0 2             T          * id $      s7
0 2 7           T *        id $        s5
0 2 7 5         T * id     $           r6 (F->id); goto[7,F]=10
0 2 7 10        T * F      $           r3 (T->T*F); goto[0,T]=2
0 2             T          $           r2 (E->T);   goto[0,E]=1
0 1             E          $           ACCEPT
```

### 9.7.5 LALR(1) and CLR(1) — the Ideas

The weakness of SLR is that it reduces on the *entire* FOLLOW set, which is sometimes too coarse and creates false conflicts. Two stronger methods attach a **lookahead** to each item, giving **LR(1) items** `A → α • β , a`:

- **CLR(1) / Canonical LR(1):** most powerful; keeps every distinct lookahead, producing many states (large tables). Handles the widest grammar class among these four.
- **LALR(1):** merges CLR states that have the **same core** (same items ignoring lookahead), combining their lookaheads. Table size equals SLR's (same number of states) but power is between SLR and CLR. This is what **yacc/bison** build.

**Key facts about merging:** Merging LR(1) states with the same core can **never create a shift-reduce conflict** (shifts depend only on cores), but it **can create a reduce-reduce conflict**. So an LALR reduce-reduce conflict may exist where CLR has none.

### 9.7.6 Comparison of the LR Family and LL(1)

| Feature | LL(1) | LR(0) | SLR(1) | LALR(1) | CLR(1) |
|---|---|---|---|---|---|
| Direction of parse | top-down | bottom-up | bottom-up | bottom-up | bottom-up |
| Lookahead | 1 | 0 | 1 (uses FOLLOW) | 1 | 1 |
| Item type | — | LR(0) | LR(0)+FOLLOW | LR(1) merged | LR(1) |
| Number of states | — | n | n | n (= SLR) | ≥ n (largest) |
| Power (grammar class) | smallest | weakest LR | > LR(0) | between SLR & CLR | largest LR |
| Handles left recursion | No | Yes | Yes | Yes | Yes |
| Tool | — | — | — | yacc/bison | — |

```text
Containment of grammar classes:
  LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)      (bottom-up power)
  LL(1) ⊂ LR(1)   ;   LL(1) and SLR(1) are not comparable in general
Number of states:  LR(0) = SLR = LALR  <  CLR (usually)
```

!!! important "IMPORTANT TO REMEMBER"
    - **Same number of states:** LR(0), SLR(1), LALR(1). **CLR(1) has the most.**
    - **Power ordering:** LR(0) < SLR(1) < LALR(1) < CLR(1).
    - Merging LR(1) states (SLR→LALR direction) can introduce **reduce-reduce** but never **shift-reduce** conflicts.
    - yacc/bison generate **LALR(1)** parsers.

!!! trap "COMMON EXAM TRAP"
    "Every SLR(1) grammar is LALR(1)" and "every LALR(1) is CLR(1)" — **true** (containment). But the reverse is false. Also, LALR having the *same states* as SLR does **not** mean same power: LALR is strictly more powerful.

---

## 9.8 Operator-Precedence Parsing

**What is it?** A simple bottom-up (shift-reduce) technique for **operator grammars** — grammars with no ε-production and no two adjacent non-terminals on any right side. Precedence relations between terminals decide handles.

**Precedence relations** between terminals a, b:
- **a ⋖ b** : a "yields precedence to" b (b has higher precedence / begins a handle).
- **a ⋗ b** : a "takes precedence over" b (a ends a handle).
- **a ≐ b** : a and b have equal precedence (appear together, e.g. `(` ≐ `)`).

A parse uses these to locate handles between `⋖ … ⋗`.

**Advantages:** easy to build by hand, fast. **Disadvantages:** works only for a small grammar class, cannot handle unary minus cleanly, and gives poor error recovery. It is mainly of theoretical/quiz interest today.

!!! trap "COMMON EXAM TRAP"
    Operator grammars forbid **ε-productions** and **two non-terminals side by side**. `E → E O E`, `O → + | *` is *not* an operator grammar (two non-terminals adjacent in `E O E`? actually O is between them, so it is fine) — but `E → EE` would be disallowed.

---

## 9.9 Syntax-Directed Definitions and Translation

**What is it?** A **syntax-directed definition (SDD)** attaches **attributes** to grammar symbols and **semantic rules** to productions. **Syntax-directed translation (SDT)** embeds **semantic actions** (code fragments in `{ }`) inside the productions to compute those attributes during parsing.

**Why do we need it?** Parsing gives structure; we still must compute *meaning* — types, values, generated code. SDDs let us specify "when you reduce/expand this rule, do this computation" cleanly.

### 9.9.1 Synthesized vs Inherited Attributes

| | **Synthesized** | **Inherited** |
|---|---|---|
| Computed from | children (and the node itself) | parent and/or siblings |
| Flows | **up** the tree | **down/sideways** |
| Example | value of an expression | a type passed to a declaration list |
| Evaluable during | bottom-up parse (LR) | needs care; top-down friendly |

**Think of it like this:** A synthesized attribute is a *report a child sends up to its parent* (sum of subtree). An inherited attribute is an *instruction a parent hands down to its children* (the shared type in `int a, b, c;`).

```text
Synthesized (E.val up the tree):        Inherited (T.type down to L):
        E(.val=8)                              D
       / | \                                  / \
   E(3) + T(5)                             T(int) L(type=int)
   value flows UPWARD                     type flows DOWNWARD to a,b,c
```

### 9.9.2 S-Attributed and L-Attributed Definitions

- **S-attributed SDD:** uses **only synthesized** attributes. Can be evaluated in a single **bottom-up (LR)** pass; actions go at the *end* of the production.
- **L-attributed SDD:** allows synthesized attributes **and** inherited attributes that depend only on the parent and on **left siblings** (attributes to the left). Can be evaluated in one **left-to-right depth-first** pass; fits **top-down (LL)** parsing and also LR with markers.

```text
Every S-attributed SDD is L-attributed, but not vice-versa.
   S-attributed  ⊂  L-attributed
```

**Worked SDD — a desk calculator (S-attributed):**

| Production | Semantic rule |
|---|---|
| L → E `\n` | print(E.val) |
| E → E1 + T | E.val = E1.val + T.val |
| E → T | E.val = T.val |
| T → T1 * F | T.val = T1.val * F.val |
| T → F | T.val = F.val |
| F → ( E ) | F.val = E.val |
| F → **digit** | F.val = digit.lexval |

For input `3 * 5 + 2`: F→3, T→3; F→5, T=3*5=15; F→2; E = 15 + 2 = **17**. Printed 17.

**Worked SDD — declaration (uses an inherited attribute):**

| Production | Semantic rule |
|---|---|
| D → T L | L.inh = T.type |
| T → int | T.type = integer |
| T → float | T.type = real |
| L → L1 , id | L1.inh = L.inh; addType(id.entry, L.inh) |
| L → id | addType(id.entry, L.inh) |

Here `L.inh` is **inherited** (the type flows down into the identifier list) — an S-attributed grammar could not express this.

!!! important "IMPORTANT TO REMEMBER"
    - **Synthesized → up**, **inherited → down/across**.
    - **S-attributed = only synthesized**, evaluable bottom-up (LR).
    - **L-attributed** allows inherited-from-left; evaluable in one L-to-R DFS pass (LL-friendly).
    - Terminals have only synthesized attributes (given by the scanner); the start symbol cannot have an inherited attribute (no parent).

!!! trap "COMMON EXAM TRAP"
    A **bottom-up (LR) parser** naturally evaluates **S-attributed** SDDs. Inherited attributes are awkward for LR; you either restrict to L-attributed with marker non-terminals or store attributes on the stack. Do not claim LR "cannot handle" inherited attributes at all — L-attributed ones can be handled with care.

---

## 9.10 Intermediate Code

**What is it?** A machine-independent representation between the front and back ends. The most common form is **three-address code (TAC)**.

**Why do we need it?** It decouples the front end from the target, enables machine-independent optimisation, and is easier to generate code from than a syntax tree.

### 9.10.1 Three-Address Code

Each instruction has **at most one operator** and **at most three addresses** (two operands + one result). Complex expressions are broken up using **temporaries** t1, t2, …

**Common TAC instruction forms:**

| Form | Example | Meaning |
|---|---|---|
| Binary assignment | `x = y op z` | apply op to y,z |
| Unary assignment | `x = op y` | e.g. `x = -y` |
| Copy | `x = y` | copy |
| Unconditional jump | `goto L` | branch |
| Conditional jump | `if x relop y goto L` | branch if true |
| Indexed | `x = a[i]`, `a[i] = x` | array access |
| Pointer | `x = *p`, `*p = y` | dereference |
| Function call | `param x`, `call p, n`, `y = call p, n` | call with n params |

**Example — TAC for `a = b * -c + b * -c`:**

```text
t1 = minus c
t2 = b * t1
t3 = minus c
t4 = b * t3
t5 = t2 + t4
a  = t5
```

### 9.10.2 Quadruples, Triples, and Indirect Triples

These are three *representations* of three-address code.

- **Quadruple:** a record `(op, arg1, arg2, result)`. Uses an explicit `result`/temporary name. Easy to **reorder** and to change a temporary's value → best for optimisation.
- **Triple:** `(op, arg1, arg2)`; the *result is referred to by the triple's own index* (position number). Saves the temporary names but is **hard to reorder** (positions are baked into references).
- **Indirect triple:** a list of *pointers* to triples; you reorder by permuting the pointer list, keeping the triples fixed → regains reordering ease while saving temporaries.

**Quadruples for `a = b * -c + b * -c`:**

```text
#   op      arg1   arg2   result
0   minus   c      _      t1
1   *       b      t1     t2
2   minus   c      _      t3
3   *       b      t3     t4
4   +       t2     t4     t5
5   =       t5     _      a
```

**Triples for the same expression** (references in parentheses are triple indices):

```text
#   op      arg1   arg2
0   minus   c      _
1   *       b      (0)
2   minus   c      _
3   *       b      (2)
4   +       (1)    (3)
5   =       a      (4)
```

| | Quadruple | Triple | Indirect triple |
|---|---|---|---|
| Fields | op, arg1, arg2, result | op, arg1, arg2 | pointer → triple |
| Temporary names | explicit (uses more space) | implicit (index) | implicit |
| Reordering (optimisation) | Easy | Hard | Easy (permute pointers) |
| Space | Most | Least | Medium |

!!! trap "COMMON EXAM TRAP"
    In **triples**, an operand can be a **reference to another triple's position number**, e.g. `(0)`. If you insert/delete/move a triple, all these position references break — that is why triples are hard to optimise, and why **indirect triples** exist. **Quadruples** avoid this by naming results explicitly.

---

## 9.11 Code Optimisation

**What is it?** Transforming intermediate (or target) code to run faster or use less space/memory **without changing its meaning**.

**Why do we need it?** Naive code generation is wasteful — redundant computations, dead statements, constants recomputed at run time. Optimisation removes this waste.

### 9.11.1 Scope: Local, Global, Loop, Peephole

- **Local optimisation:** within one **basic block** (a straight-line sequence with one entry and one exit).
- **Global optimisation:** across basic blocks, using **data-flow analysis** and the **control-flow graph (CFG)**.
- **Loop optimisation:** targets loop bodies, where most execution time is spent.
- **Peephole optimisation:** a small sliding window over target code, replacing short inefficient sequences with better ones.

A **basic block** starts at a **leader** (first statement, any jump target, any statement right after a jump) and runs until the next leader.

### 9.11.2 Machine-Independent Techniques

**1. Common Subexpression Elimination (CSE).** If `x op y` was already computed and its operands are unchanged, reuse the result.

```text
Before:              After:
t1 = b * c           t1 = b * c
t2 = b * c           a  = t1 + t1
a  = t1 + t2         (t2 = b*c is a common subexpression → reuse t1)
```

**2. Constant Folding.** Evaluate constant expressions at compile time.

```text
Before:  x = 3 * 4 + 5      After:  x = 17
```

**3. Constant Propagation.** Replace a variable known to hold a constant by that constant.

```text
Before:  a = 5;  b = a + 3;   After:  a = 5;  b = 8;   (then a may be dead)
```

**4. Dead-Code Elimination.** Remove code whose result is never used.

```text
Before:  x = a + b;   // x never used afterward
After:   (statement removed)
```

**5. Copy Propagation.** After `x = y`, replace later uses of `x` by `y` (may enable dead-code elimination of the copy).

**6. Strength Reduction.** Replace an expensive operation by a cheaper one.

```text
x * 2   ->  x + x   or   x << 1
i * 4   ->  (inside a loop) add 4 each iteration instead of multiplying
```

**7. Algebraic Simplification.** `x + 0 → x`, `x * 1 → x`, `x * 0 → 0`, `x - x → 0`.

### 9.11.3 Loop Optimisations

- **Code motion / loop-invariant code motion:** move a computation that gives the same value every iteration to *before* the loop.

```text
Before:                       After:
while (i < n) {               t = limit + 2;      // invariant, hoisted
  x = limit + 2;              while (i < n) {
  a[i] = x;                     a[i] = t;
  i = i + 1;                    i = i + 1;
}                             }
```

- **Induction-variable elimination:** an induction variable changes by a fixed amount each iteration; several such variables can be collapsed and combined with **strength reduction** (turn `j = 4*i` into an `add 4`).
- **Loop unrolling:** replicate the body to cut loop-control overhead.
- **Loop fusion/jamming:** merge two loops over the same range.

### 9.11.4 Peephole Optimisations (on target code)

- Remove **redundant loads/stores**: `MOV R0,a` then `MOV a,R0` → drop the second.
- Eliminate **unreachable code** and **jumps to jumps** (`goto L1; … L1: goto L2` → `goto L2`).
- Use machine idioms (increment instruction for `x = x + 1`).

!!! important "IMPORTANT TO REMEMBER"
    - **Constant folding** happens at **compile time** (`3*4 → 12`); **constant propagation** substitutes a known constant for a variable.
    - **Basic block leaders:** (i) first statement, (ii) any jump target, (iii) statement immediately after a conditional/unconditional jump.
    - **Loop-invariant code motion** targets the hottest region — the loop — for the biggest gain.
    - Optimisation must **preserve program meaning** (semantics).

!!! trap "COMMON EXAM TRAP"
    Do **not** confuse **strength reduction** (replace `*` by `+`/shift) with **constant folding** (compute constants). And **dead code** (result unused) differs from **unreachable code** (control never reaches it) — both are removed but for different reasons.

---

## 9.12 Runtime Environment and Activation Records

**What is it?** The runtime environment is the set of conventions and data structures (stack, heap, static area, registers) that support a program *while it executes*. The **activation record** (stack frame) holds the information for one call of a procedure.

**Why do we need it?** Function calls, recursion, local variables, and parameter passing all need memory laid out and managed at run time. The compiler generates code assuming this layout.

### 9.12.1 Runtime Memory Organisation

```text
   HIGH ADDRESS
  +------------------+
  |   Stack          |  grows DOWN  (activation records; local vars, calls)
  |     |            |
  |     v            |
  |                  |
  |     ^            |
  |     |            |
  |   Heap           |  grows UP    (dynamic allocation: malloc/new)
  +------------------+
  |   Static/Global  |  fixed-size, lifetime = whole program
  +------------------+
  |   Code (text)    |  the compiled instructions
  +------------------+
   LOW ADDRESS
```

- **Code area:** the target instructions (fixed size).
- **Static area:** globals and static variables (allocated once).
- **Stack:** activation records for procedure calls; supports recursion.
- **Heap:** dynamically allocated data whose lifetime is not tied to a call.

### 9.12.2 Activation Record (Stack Frame) Layout

A typical frame contains (order varies by convention):

```text
  +-----------------------------+  <- higher address
  | Actual parameters           |   arguments passed in
  +-----------------------------+
  | Returned value              |   space for the result
  +-----------------------------+
  | Control link (dynamic link) |   pointer to CALLER's frame
  +-----------------------------+
  | Access link (static link)   |   for non-local names (nested scopes)
  +-----------------------------+
  | Saved machine status        |   return address, saved registers
  +-----------------------------+
  | Local variables             |   this call's locals
  +-----------------------------+
  | Temporaries                 |   compiler-generated temps
  +-----------------------------+  <- top of stack
```

| Field | Purpose |
|---|---|
| Return value | where the callee leaves its result |
| Actual parameters | arguments from caller to callee |
| **Control (dynamic) link** | points to the **caller's** activation record — used to restore the stack on return |
| **Access (static) link** | points to the frame of the **lexically enclosing** procedure — resolves non-local variables |
| Saved status | return address + saved registers |
| Local data | callee's local variables |
| Temporaries | intermediate values |

### 9.12.3 Storage Allocation Strategies

| Strategy | When memory is bound | Supports recursion? | Example |
|---|---|---|---|
| **Static** | Compile time | **No** | Fortran-77 style; global/static vars |
| **Stack** | At each call (push/pop) | **Yes** | C, Pascal locals |
| **Heap** | Explicit/garbage-collected | Yes | `malloc`, Java objects |

!!! trap "COMMON EXAM TRAP"
    - **Static (dynamic) link** vs **access (static) link** — the naming is the classic trap:
      - **Control link = dynamic link → the CALLER** (who called me; the runtime call chain).
      - **Access link = static link → the lexically ENCLOSING procedure** (where I was defined; the source nesting).
    - **Recursion requires a stack**; pure static allocation cannot support it because each call needs its own frame.

!!! important "IMPORTANT TO REMEMBER"
    - **Stack grows down toward the heap**; heap grows up. If they meet you get a stack/heap collision (out of memory).
    - Locals and parameters live in **activation records** on the **stack**; dynamically allocated data lives on the **heap**; globals in the **static** area.
    - The **control link** restores the caller's frame on return; the **access link** finds non-local variables.

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **Phases (in order):** Lexical → Syntax → Semantic → Intermediate code → Optimisation → Code generation. Symbol table + error handler span all phases (they are not phases).
    - **Front end** = analysis (source-dependent): lexical, syntax, semantic, intermediate. **Back end** = synthesis (machine-dependent): optimisation, code gen.
    - **Lexical:** produces **tokens**; uses **regular expressions + finite automata** (no stack); **longest-match** rule. Token = class, lexeme = string, pattern = rule.
    - **Errors:** lexical = bad token; syntax = structure/grammar (missing `;`); semantic = type mismatch / undeclared var; runtime = divide-by-zero (not compile-time).
    - **Parser families:** top-down (LL, recursive descent — no left recursion, needs left factoring) vs bottom-up (LR — handles left recursion). Power: LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1); LL(1) ⊂ LR(1).
    - **FIRST/FOLLOW:** ε ∈ FIRST only, never FOLLOW; $ ∈ FOLLOW(start). Use FOLLOW in LL(1) table only for ε-productions.
    - **LL(1) condition:** for A → α|β, FIRST(α)∩FIRST(β)=∅ and (if ε∈FIRST(β)) FIRST(α)∩FOLLOW(A)=∅. Left recursion or ambiguity ⇒ not LL(1).
    - **States:** LR(0)=SLR=LALR (same count); CLR has the most. **yacc/bison = LALR(1).** Merging LR(1) states can create **reduce-reduce** but never **shift-reduce** conflicts.
    - **Attributes:** synthesized = up (children); inherited = down/across (parent, left siblings). S-attributed = only synthesized (LR-evaluable); S-attributed ⊂ L-attributed.
    - **Intermediate code:** three-address code (≤1 operator). Quadruple (op,a1,a2,result) = easy to reorder; Triple (op,a1,a2) uses position refs = hard to reorder; indirect triple = pointers to triples.
    - **Optimisation:** constant folding (`3*4→12`, compile time), constant/copy propagation, CSE, dead-code elimination, strength reduction (`*→+/shift`), loop-invariant code motion. Preserves semantics. Basic-block leaders: first stmt, jump targets, stmt after a jump.
    - **Runtime:** stack (activation records, recursion) grows down; heap grows up; static area for globals. **Control/dynamic link → caller; access/static link → enclosing procedure.** Recursion needs a stack.

---

## 10 Quick Revision Questions

1. **Q:** In which phase is the `inttofloat` coercion inserted for `x = y + i` (y float, i int)?
   **A:** Semantic analysis (type checking inserts coercions).

2. **Q:** Is `<=` one token or two by the longest-match rule?
   **A:** One token (`relop`); the scanner reads the longest lexeme.

3. **Q:** ε can belong to FIRST but never to which set?
   **A:** FOLLOW.

4. **Q:** Which parser generators produce LALR(1) tables?
   **A:** yacc and bison.

5. **Q:** Merging same-core LR(1) states can create which conflict but never which?
   **A:** Can create reduce-reduce; never shift-reduce.

6. **Q:** Which attribute type flows *up* the parse tree?
   **A:** Synthesized.

7. **Q:** Which IR representation is hardest to reorder for optimisation and why?
   **A:** Triples — operands reference triples by position number.

8. **Q:** `x = 2 * 3` becoming `x = 6` is which optimisation?
   **A:** Constant folding.

9. **Q:** Which activation-record link points to the caller's frame?
   **A:** The control (dynamic) link.

10. **Q:** Why can pure static allocation not support recursion?
    **A:** Each recursive call needs its own activation record; only a stack (dynamic allocation) provides fresh frames per call.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    Which of the following is the correct order of compiler phases?
    A. Syntax → Lexical → Semantic → Code generation
    B. Lexical → Syntax → Semantic → Intermediate code → Optimisation → Code generation
    C. Lexical → Semantic → Syntax → Optimisation → Code generation
    D. Semantic → Lexical → Syntax → Code generation

!!! solution "Solution"
    **Answer: B.** The pipeline is Lexical (chars→tokens) → Syntax (tokens→tree) → Semantic (type checks) → Intermediate code → Optimisation → Code generation. A and D scramble lexical/syntax; C puts semantic before syntax, impossible since semantic analysis works on the parse tree the syntax phase builds.
    *Exam takeaway:* Memorise the six-phase order; the symbol table and error handler are cross-cutting, not phases.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    A lexical analyser is best modelled by which computational device?
    A. Pushdown automaton
    B. Turing machine
    C. Finite automaton
    D. Linear bounded automaton

!!! solution "Solution"
    **Answer: C.** Tokens are described by regular expressions, and regular languages are exactly those recognised by finite automata — no stack is needed. A parser (context-free grammar) needs a pushdown automaton. B and D are far more powerful than required.
    *Exam takeaway:* Lexical = regular = finite automaton; syntax = context-free = pushdown automaton.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    For the string `intx = 5;` in C, the scanner produces the first lexeme as:
    A. keyword `int` then identifier `x`
    B. a single identifier `intx`
    C. an error, `intx` is illegal
    D. keyword `int` only, discarding `x`

!!! solution "Solution"
    **Answer: B.** By the **longest-match (maximal munch)** rule the scanner reads as many characters as form a valid identifier: `intx`. There is no whitespace to split `int` from `x`, and identifiers may contain the letters of a keyword. It is a legal identifier (assuming not previously reserved by context).
    *Exam takeaway:* Longest match wins; a keyword is only recognised when the whole lexeme equals it.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    `int a[10]; a = 3.14;` — this program contains a:
    A. Lexical error
    B. Syntax error
    C. Semantic error
    D. No error

!!! solution "Solution"
    **Answer: C.** All tokens are valid (no lexical error) and the statement structure `id = num ;` follows the grammar (no syntax error). The fault is *meaning*: assigning a floating value to an array name is a **type/semantic** error, detected in semantic analysis with symbol-table type information.
    *Exam takeaway:* Type mismatches and undeclared-variable errors are semantic, not syntax.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    Consider `S → aSb | ε`. What is FIRST(S)?
    A. { a }
    B. { a, b }
    C. { a, ε }
    D. { ε }

!!! solution "Solution"
    **Answer: C.** From `S → aSb`, FIRST includes `a`. From `S → ε`, FIRST includes ε. So FIRST(S) = { a, ε }. `b` is not in FIRST because no string derived from S *begins* with b (b only appears after the recursive part).
    *Exam takeaway:* Include ε in FIRST when the non-terminal can derive the empty string.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    For the grammar `E → TE'`, `E' → +TE' | ε`, `T → FT'`, `T' → *FT' | ε`, `F → (E) | id`, what is FOLLOW(T)?
    A. { +, $, ) }
    B. { *, +, $, ) }
    C. { +, * }
    D. { $, ) }

!!! solution "Solution"
    **Answer: A.** T is followed by E' in `E → T E'`. Add FIRST(E')−{ε} = {+}. Since ε ∈ FIRST(E'), add FOLLOW(E) = {$, )}. Therefore FOLLOW(T) = { +, $, ) }. Option B mistakenly adds `*` (that belongs to FOLLOW(F), not T).
    *Exam takeaway:* When the following symbol can vanish (ε), propagate the parent's FOLLOW.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    In the LL(1) parsing table for the grammar of Q6, what is entry M[T', *]?
    A. T' → ε
    B. T' → *FT'
    C. blank (error)
    D. T' → +TE'

!!! solution "Solution"
    **Answer: B.** For `T' → *FT'`, FIRST(*FT') = {*}, so M[T', *] = T' → *FT'. The other T' production is `T' → ε`, placed under FOLLOW(T') = {+, $, )}. Since `*` ∉ FOLLOW(T'), there is no conflict.
    *Exam takeaway:* Put A→α under FIRST(α); put the ε-production under FOLLOW(A).

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    A grammar with left recursion is:
    A. always ambiguous
    B. not LL(1)
    C. not LR(1)
    D. not context-free

!!! solution "Solution"
    **Answer: B.** Left recursion (`A → Aα`) makes top-down predictive (LL(1)) parsing impossible — a recursive-descent parser would loop. It is *not* necessarily ambiguous, LR parsers *do* handle left recursion (so C is false), and it is still context-free (D false).
    *Exam takeaway:* Left recursion breaks LL but is fine for LR.

!!! question "Q9 [L3] [PYQ-INSPIRED]"
    Which statement about the number of states is correct?
    A. CLR(1) has the same number of states as SLR(1)
    B. LALR(1) usually has fewer states than SLR(1)
    C. LR(0), SLR(1), and LALR(1) have the same number of states
    D. LR(0) has more states than CLR(1)

!!! solution "Solution"
    **Answer: C.** LR(0), SLR(1) and LALR(1) are all built on the LR(0) automaton (LALR merges same-core LR(1) states back down to that count), so they share the same number of states. CLR(1) generally has **more** states because it keeps distinct lookaheads unmerged.
    *Exam takeaway:* Same states: LR(0)=SLR=LALR; CLR has the most.

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    Merging two LR(1) states that have identical cores (to form LALR(1)) can introduce which conflict?
    A. Shift-reduce only
    B. Reduce-reduce only
    C. Both shift-reduce and reduce-reduce
    D. Neither

!!! solution "Solution"
    **Answer: B.** Shift actions depend only on the core (the LR(0) items), which is unchanged by merging, so shift-reduce conflicts cannot appear. Merging combines lookahead sets, which can make two reductions applicable on the same lookahead → a possible **reduce-reduce** conflict.
    *Exam takeaway:* LALR merging risk = reduce-reduce; never shift-reduce.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    Which parser produces a rightmost derivation in reverse?
    A. LL(1)
    B. Recursive descent
    C. LR parser
    D. Operator precedence is top-down

!!! solution "Solution"
    **Answer: C.** LR parsers scan Left-to-right and construct a **R**ightmost derivation in reverse (bottom-up). LL(1) and recursive descent are top-down and trace a *leftmost* derivation. Operator-precedence parsing is bottom-up, so D's claim is false.
    *Exam takeaway:* LR = leftmost scan, rightmost derivation reversed.

!!! question "Q12 [L4] [PYQ-INSPIRED]"
    The dangling-else grammar `S → if E then S | if E then S else S | other` in an LR parser causes a:
    A. reduce-reduce conflict
    B. shift-reduce conflict
    C. no conflict
    D. lexical error

!!! solution "Solution"
    **Answer: B.** After `if E then S` with `else` as the next token, the parser cannot decide whether to **reduce** `S → if E then S` or **shift** the `else` — a classic **shift-reduce** conflict. It is resolved conventionally by preferring **shift** (the `else` binds to the nearest unmatched `if`).
    *Exam takeaway:* Dangling else = shift-reduce conflict; default resolution = shift (nearest if).

!!! question "Q13 [L2] [PYQ-INSPIRED]"
    Which of the following is an inherited attribute in the SDD `D → T L; L.type = T.type`?
    A. T.type
    B. L.type
    C. D itself
    D. none

!!! solution "Solution"
    **Answer: B.** `L.type` is computed from `L`'s parent/sibling (the sibling `T`), so it flows *down/across* the tree — an **inherited** attribute. `T.type` is synthesized (from the token `int`/`float`).
    *Exam takeaway:* Value from parent or left sibling = inherited; value from children = synthesized.

!!! question "Q14 [L3] [PYQ-INSPIRED]"
    An S-attributed definition uses:
    A. only inherited attributes
    B. only synthesized attributes
    C. synthesized and inherited from the right
    D. no attributes

!!! solution "Solution"
    **Answer: B.** S-attributed SDDs use **only synthesized** attributes, which lets them be evaluated during a bottom-up (LR) parse with actions placed at the end of each production. Inherited-attribute definitions that depend only on parent and left siblings are the broader **L-attributed** class.
    *Exam takeaway:* S-attributed = synthesized-only ⊂ L-attributed.

!!! question "Q15 [L4] [PYQ-INSPIRED]"
    Every S-attributed grammar is:
    A. not L-attributed
    B. L-attributed
    C. ambiguous
    D. LL(1)

!!! solution "Solution"
    **Answer: B.** Since S-attributed definitions have only synthesized attributes and L-attributed definitions *allow* synthesized attributes (plus restricted inherited ones), every S-attributed SDD trivially satisfies the L-attributed rules. The converse is false. A grammar's attribute class says nothing about ambiguity or LL(1)-ness.
    *Exam takeaway:* S-attributed ⊂ L-attributed.

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    Three-address code for `d = (a - b) * (a - b)` uses how many temporaries at minimum after common-subexpression elimination?
    A. 3
    B. 2
    C. 1
    D. 0

!!! solution "Solution"
    **Answer: C.** Without CSE: `t1 = a - b; t2 = a - b; t3 = t1 * t2; d = t3` (three temps). With CSE, `a - b` is computed once: `t1 = a - b; d = t1 * t1` — only **1** temporary.
    *Exam takeaway:* CSE reuses a repeated computation, saving temporaries and instructions.

!!! question "Q17 [L3] [PYQ-INSPIRED]"
    In the **triple** representation, the result of an operation is referred to by:
    A. an explicit temporary name
    B. the position (index) of the triple
    C. a register number
    D. the operator symbol

!!! solution "Solution"
    **Answer: B.** Triples have only (op, arg1, arg2); wherever the result is needed, other triples cite it by **position number**, e.g. `(0)`. This is exactly why moving a triple breaks references and makes triples hard to optimise — quadruples avoid it with explicit result names.
    *Exam takeaway:* Triples reference results by index; quadruples name them explicitly.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    Which representation of three-address code is easiest to reorder during optimisation without breaking references?
    A. Triples
    B. Quadruples
    C. Postfix
    D. Syntax tree

!!! solution "Solution"
    **Answer: B.** Quadruples name their results with explicit temporaries, so instructions can be reordered freely; references stay valid. Triples embed position numbers and break on reordering. (Indirect triples also allow reordering, but among the options quadruples are the intended answer.)
    *Exam takeaway:* For optimisation, quadruples > indirect triples > triples in reordering ease.

!!! question "Q19 [L2] [PYQ-INSPIRED]"
    Replacing `x = 4 * 8` with `x = 32` at compile time is:
    A. constant propagation
    B. constant folding
    C. strength reduction
    D. dead-code elimination

!!! solution "Solution"
    **Answer: B.** Evaluating a constant expression at compile time is **constant folding**. Constant *propagation* replaces a variable known to be constant by that value; strength reduction swaps an expensive op for a cheaper one; dead-code elimination removes unused statements.
    *Exam takeaway:* Fold = compute constants; propagate = substitute a known constant.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Converting `y = x * 2` to `y = x << 1` (or `x + x`) is:
    A. constant folding
    B. common subexpression elimination
    C. strength reduction
    D. copy propagation

!!! solution "Solution"
    **Answer: C.** Replacing an expensive operation (multiply) by a cheaper equivalent (shift/add) is **strength reduction**. It is common inside loops (turning multiplications on an induction variable into additions).
    *Exam takeaway:* Strength reduction = expensive op → cheaper op.

!!! question "Q21 [L3] [PYQ-INSPIRED]"
    In basic-block construction, which of these is NOT a leader?
    A. The first statement of the program
    B. The target of a conditional/unconditional jump
    C. The statement immediately following a jump
    D. Every assignment statement

!!! solution "Solution"
    **Answer: D.** Leaders are: (i) the first statement, (ii) any jump target, and (iii) the statement right after a jump. Ordinary assignments are *not* leaders unless they satisfy one of these — otherwise nearly every statement would start a new block, defeating the purpose.
    *Exam takeaway:* Only three kinds of statements are leaders; plain assignments are not.

!!! question "Q22 [L4] [PYQ-INSPIRED]"
    Consider:
    ```text
    while (i < n) { x = a + b; c[i] = x; i = i + 1; }
    ```
    Moving `x = a + b` out of the loop is called:
    A. induction-variable elimination
    B. loop-invariant code motion
    C. loop unrolling
    D. constant folding

!!! solution "Solution"
    **Answer: B.** `a + b` does not change across iterations (a and b are not modified in the loop), so it is **loop-invariant** and can be hoisted before the loop — **loop-invariant code motion**. Induction-variable elimination targets variables that step by a fixed amount (like `i`); unrolling replicates the body.
    *Exam takeaway:* Hoisting an invariant computation out of a loop = code motion.

!!! question "Q23 [L2] [PYQ-INSPIRED]"
    Local optimisation is performed:
    A. across the whole program
    B. within a single basic block
    C. only on target machine code
    D. only inside loops

!!! solution "Solution"
    **Answer: B.** **Local** optimisation is confined to one **basic block**. Global optimisation spans multiple blocks using data-flow analysis; loop optimisation targets loops; peephole works on a small window of target code.
    *Exam takeaway:* Local = within one basic block; global = across blocks.

!!! question "Q24 [L3] [PYQ-INSPIRED]"
    In an activation record, the link pointing to the **caller's** activation record is the:
    A. access link (static link)
    B. control link (dynamic link)
    C. return address
    D. base pointer of globals

!!! solution "Solution"
    **Answer: B.** The **control (dynamic) link** points to the **caller's** frame and is used to pop the stack correctly on return. The **access (static) link** points to the *lexically enclosing* procedure's frame for resolving non-local variables — a common trap.
    *Exam takeaway:* Control/dynamic link → caller; access/static link → enclosing procedure.

!!! question "Q25 [L3] [PYQ-INSPIRED]"
    Which storage-allocation strategy is mandatory to support recursion?
    A. Static
    B. Stack
    C. Register-only
    D. Read-only code area

!!! solution "Solution"
    **Answer: B.** Each recursive invocation needs its own activation record with fresh locals; only **stack** allocation (push on call, pop on return) provides this. Static allocation binds each variable to one fixed location, so recursive calls would overwrite each other.
    *Exam takeaway:* Recursion ⇒ needs a runtime stack.

!!! question "Q26 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A grammar is given as `S → (S) | SS | ε`. This grammar is:
    A. unambiguous
    B. ambiguous
    C. not context-free
    D. LL(1)

!!! solution "Solution"
    **Answer: B.** This balanced-parentheses grammar is **ambiguous**: e.g. the empty string, or `()()`, can be derived by different parse trees because `S → SS` combined with `S → ε` lets you split a string in multiple ways (e.g. `S ⇒ SS ⇒ S ⇒ …`). Being ambiguous, it is also **not LL(1)** (so D is false). It is certainly context-free.
    *Exam takeaway:* `S → SS | … | ε` patterns are a red flag for ambiguity.

!!! question "Q27 [L4] [PYQ-INSPIRED]"
    Consider the grammar `S → Aa | bAc | dc | bda`, `A → d`. Using LR(1)/LALR analysis, the languages of the strings `bda` present a conflict of which type when only one token of lookahead is available in a weaker parser? (Focus: this classic grammar is LR(1)/LALR(1) but **not** SLR(1).) Which is the strongest of the following it belongs to *minimally*?
    A. LL(1)
    B. SLR(1)
    C. LALR(1)
    D. Not any LR

!!! solution "Solution"
    **Answer: C.** This is a standard example (Aho–Ullman) of a grammar that is **LALR(1)/LR(1)** but **not SLR(1)**: SLR reduces on the whole FOLLOW set and gets a conflict distinguishing when to reduce `A → d` (before `a` vs before `c`), while the finer LR(1) lookahead resolves it. It is not LL(1) either. Hence the minimal class among the options is **LALR(1)**.
    *Exam takeaway:* SLR ⊊ LALR: some grammars need true LR(1) lookahead, not just FOLLOW.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    For `A → α • β , a` (an LR(1) item), the second component `a`:
    A. is a non-terminal that follows A
    B. is the lookahead terminal expected after reducing this item
    C. is always $
    D. is the FIRST set of β

!!! solution "Solution"
    **Answer: B.** In an LR(1) item the lookahead `a` is the terminal expected *after* the handle when this item's reduction applies. This finer lookahead (as opposed to SLR's whole FOLLOW set) gives LR(1)/LALR(1) their extra power. It is a single terminal, not necessarily $.
    *Exam takeaway:* LR(1) items carry a precise lookahead terminal per item.

!!! question "Q29 [L2] [PYQ-INSPIRED]"
    A token, a lexeme, and a pattern for the C fragment `count`: which mapping is correct?
    A. token = count, lexeme = id, pattern = count
    B. token = id, lexeme = count, pattern = letter(letter|digit)*
    C. token = letter, lexeme = id, pattern = count
    D. token = count, lexeme = pattern, pattern = id

!!! solution "Solution"
    **Answer: B.** The **token** is the class `id`; the **lexeme** is the actual matched string `count`; the **pattern** is the rule `letter(letter|digit)*` describing all identifiers. The others swap these roles.
    *Exam takeaway:* Token = class, lexeme = actual text, pattern = rule.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    A compiler uses the grammar below and builds the SLR table. After processing input `( id + id ) * id`, what is the final action?
    ```text
    (1) E->E+T (2) E->T (3) T->T*F (4) T->F (5) F->(E) (6) F->id
    ```
    A. Reject — unbalanced parentheses
    B. Accept
    C. Shift-reduce conflict at `*`
    D. Reduce-reduce conflict at `)`

!!! solution "Solution"
    **Answer: B.** The string `( id + id ) * id` is a valid expression: `(id+id)` reduces to `F` (via `F → (E)`), then `F * id` reduces `T → T * F`, then `E → T`. Following the SLR table in §9.7.4 the parser shifts and reduces cleanly to `E` with `$` remaining → **Accept**. There is no conflict because this grammar is SLR(1).
    *Exam takeaway:* The classic expression grammar is SLR(1) — no conflicts; verify by reducing parenthesised subexpressions first.

!!! question "Q31 [L2] [PYQ-INSPIRED]"
    Peephole optimisation operates on:
    A. the parse tree
    B. a small sliding window of target instructions
    C. the symbol table
    D. the token stream

!!! solution "Solution"
    **Answer: B.** Peephole optimisation examines a **short window** of target (or intermediate) instructions and replaces inefficient sequences (redundant loads/stores, jumps to jumps, unreachable code) with better ones. It is local and machine-oriented.
    *Exam takeaway:* Peephole = small window over generated code, near the back end.

!!! question "Q32 [L4] [PYQ-INSPIRED]"
    Assertion (A): An LL(1) grammar cannot be left-recursive.
    Reason (R): A left-recursive production causes a predictive parser to loop indefinitely without consuming input.
    A. Both A and R true, R is the correct explanation of A
    B. Both A and R true, R is NOT the correct explanation
    C. A true, R false
    D. A false, R true

!!! solution "Solution"
    **Answer: A.** Both statements are true, and R correctly explains A. In `A → Aα`, a top-down predictive parser trying to expand A would recursively expand A again with no terminal consumed → infinite loop. Hence LL(1) grammars must be free of left recursion.
    *Exam takeaway:* Left recursion ⇒ not LL(1); the cause is the non-terminating leftmost expansion.

!!! question "Q33 [L3] [PYQ-INSPIRED]"
    Which of the following pairs is INCORRECTLY matched?
    A. Heap — dynamic memory (malloc/new)
    B. Stack — activation records / recursion
    C. Static area — global and static variables
    D. Code area — local variables of functions

!!! solution "Solution"
    **Answer: D.** Local variables of functions live in **activation records on the stack**, not in the code area. The code (text) area holds the compiled instructions. A, B, C are correctly matched.
    *Exam takeaway:* Locals → stack; globals/statics → static area; dynamic data → heap; instructions → code area.

!!! question "Q34 [L4] [PYQ-INSPIRED]"
    Given TAC:
    ```text
    1: t1 = a + b
    2: t2 = t1 * c
    3: t3 = a + b
    4: t4 = t3 + d
    5: x  = t2 + t4
    ```
    After common-subexpression elimination and dead-code removal, the minimum number of TAC statements is:
    A. 5
    B. 4
    C. 3
    D. 2

!!! solution "Solution"
    **Answer: B.** `t3 = a + b` (line 3) is the same subexpression as `t1 = a + b` (line 1), so reuse `t1`. The code becomes: `t1 = a + b`; `t2 = t1 * c`; `t4 = t1 + d`; `x = t2 + t4` — **4** statements. No statement is dead (all feed into `x`), so nothing further is removed.
    *Exam takeaway:* CSE collapses repeated computations; count remaining live statements carefully.

!!! question "Q35 [L5] [GATE PYQ — SUPPLEMENTARY]"
    A grammar `S → aSa | bSb | a | b | ε` generates which language, and can such a grammar be LL(1)?
    A. All palindromes over {a,b}; yes, LL(1)
    B. All palindromes over {a,b}; no, not LL(1)
    C. Only even-length strings; yes, LL(1)
    D. Only strings starting with a; no

!!! solution "Solution"
    **Answer: B.** The grammar generates all **palindromes** over {a, b} (odd via the `a`/`b` middle, even via ε). It is **not LL(1)**: to decide between `S → aSa` and `S → a` on seeing an `a`, a predictive parser would need to know whether more input mirrors on both sides — unbounded lookahead. In fact palindrome grammars are not deterministic (not even LR), because a stack parser cannot know when it has reached the middle.
    *Exam takeaway:* Palindromes need to "find the middle" — impossible for LL(1)/deterministic parsers.

!!! question "Q36 [L3] [PYQ-INSPIRED]"
    Which of these is a machine-INdependent optimisation?
    A. Register allocation
    B. Instruction selection
    C. Common subexpression elimination
    D. Choosing addressing modes

!!! solution "Solution"
    **Answer: C.** CSE works on the intermediate representation and does not depend on the target machine — it is **machine-independent**. Register allocation, instruction selection, and addressing-mode choice all depend on the specific machine (back-end, machine-dependent) tasks.
    *Exam takeaway:* CSE, constant folding, dead-code, code motion = machine-independent; register allocation & instruction selection = machine-dependent.

!!! question "Q37 [L4] [PYQ-INSPIRED]"
    In an SDT scheme, to evaluate an **inherited** attribute during a single left-to-right pass, the grammar's SDD must be at least:
    A. S-attributed
    B. L-attributed
    C. ambiguous
    D. right-recursive

!!! solution "Solution"
    **Answer: B.** **L-attributed** definitions restrict inherited attributes to depend only on the parent and **left** siblings, which is exactly what a single left-to-right depth-first traversal can supply. S-attributed grammars have *no* inherited attributes at all, so they cannot be the answer when inherited attributes are required.
    *Exam takeaway:* Inherited attributes in one L-to-R pass ⇒ need L-attributed.

!!! question "Q38 [L2] [PYQ-INSPIRED]"
    The output of the syntax-analysis phase is:
    A. a stream of tokens
    B. a parse tree / syntax tree
    C. three-address code
    D. target machine code

!!! solution "Solution"
    **Answer: B.** Syntax analysis (parsing) consumes tokens and produces a **parse/syntax tree** (or reports a syntax error). Tokens are the output of lexical analysis; three-address code comes from intermediate code generation; machine code from code generation.
    *Exam takeaway:* Parser input = tokens, output = parse tree.

!!! question "Q39 [L5] [PYQ-INSPIRED]"
    Consider the number of states in the LR(0) automaton of the augmented expression grammar (`E'→E`, `E→E+T|T`, `T→T*F|F`, `F→(E)|id`). It is:
    A. 10
    B. 11
    C. 12
    D. 14

!!! solution "Solution"
    **Answer: C.** The canonical LR(0) collection for this grammar has states **I0 through I11 = 12 states** (as constructed in §9.7.3). SLR(1) and LALR(1) share these same 12 states; CLR(1) would generally have more.
    *Exam takeaway:* The classic dragon-book expression grammar has 12 LR(0) states.

!!! question "Q40 [L3] [PYQ-INSPIRED]"
    Which statement is FALSE?
    A. Every LL(1) grammar is unambiguous.
    B. Every SLR(1) grammar is LALR(1).
    C. Every LALR(1) grammar is SLR(1).
    D. Every LALR(1) grammar is CLR(1).

!!! solution "Solution"
    **Answer: C.** The containment runs SLR(1) ⊆ LALR(1) ⊆ CLR(1). So "every LALR(1) is SLR(1)" is the **reverse** and is **false** — there exist LALR(1) grammars (e.g. the Q27 grammar) that are not SLR(1). A is true (LL(1) grammars are unambiguous); B and D are true by containment.
    *Exam takeaway:* Containment is one-directional: SLR ⊆ LALR ⊆ CLR; the reverse fails.

!!! revision "QUICK REVISION"
    - **One-line differentiators to keep sharp:** token vs lexeme vs pattern; syntax vs semantic error; LL leftmost vs LR reverse-rightmost; synthesized (up) vs inherited (down); quadruple (explicit result, reorderable) vs triple (position ref, not reorderable); constant folding vs propagation vs strength reduction; control link (caller) vs access link (enclosing procedure).
    - **Golden numeric facts:** classic expression grammar → 12 LR(0)/SLR/LALR states; power chain LR(0) ⊂ SLR ⊂ LALR ⊂ CLR; LL(1) ⊂ LR(1); yacc = LALR(1); merging → reduce-reduce only.
