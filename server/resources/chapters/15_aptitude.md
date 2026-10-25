# CHAPTER 15 — Part-B: Aptitude & Reasoning

Part B of the ISRO Scientist/Engineer 'SC' paper tests your raw reasoning and numerical ability — the skills that survive after the Computer Science formulas fade. Unlike Part A, **Part B has no negative marking** (per the ICRB pattern), which changes your strategy completely: you should mark an answer for *every* Part B question, because a blind guess costs nothing and a smart elimination often wins. This chapter does not just throw questions at you. It teaches the **actual solving methods** — the reusable machinery — for each family of aptitude and reasoning problems, then shows the shortcuts that turn a 90-second problem into a 20-second one, and only then gives you graded, fully-solved practice. Read it front to back once for the methods, then use the Question Bank as a drill.

A word on mindset before we begin. Aptitude is not about being "clever" on the day. It is about *recognising the type* of a question within five seconds and then applying a rehearsed template. Every section below gives you that template.

---

## 15.1 How to Attack Part B (Strategy First)

!!! important "IMPORTANT TO REMEMBER"
    - Part B has **no negative marking** — never leave a question blank. Eliminate what you can, then guess.
    - Speed comes from *pattern recognition*, not from computing faster. Learn to name the question type instantly.
    - Keep a mental "unit" discipline: percentages as fractions, speeds in the same unit, time in consistent units.
    - Do the easy, high-certainty questions first; flag the long arrangements for a second pass.

The reasoning families you must master, and the order this chapter teaches them:

| Family | Sub-topics | Core weapon |
|---|---|---|
| Numerical reasoning | %, ratio, average, profit/loss, SI/CI, TSD, time & work, series | Fraction sense + formulas |
| Logical reasoning | Syllogism, blood relations, directions, coding, seating, analogy | Diagrams (Venn, family tree, grid) |
| Abstract/diagrammatic | Figure series, pattern completion, odd-one-out | Rule-hunting on shape attributes |
| Deductive reasoning | Statement–conclusion, assumptions | Strict "must be true" logic |

---

## 15.2 Numerical Reasoning

### 15.2.1 Percentages

**What is it?** A percentage is a fraction whose denominator is fixed at 100. "37%" simply means 37/100. That is the entire idea.

**Why do we need it?** Percentages let us compare quantities on a common scale (out of 100) even when the underlying totals differ. Comparing "45 correct out of 60" with "70 out of 100" is hard until both become 75% and 70%.

**Intuition / analogy.** Think of it like this: a percentage is a *rubber ruler* stretched so its full length is always 100 marks, no matter the real object. You read positions on that stretched ruler.

**Core concepts and the fraction equivalents you must memorise.** The single biggest speed gain in the whole numerical section is knowing common percentages as fractions:

| Fraction | Percentage | Fraction | Percentage |
|---|---|---|---|
| 1/2 | 50% | 1/8 | 12.5% |
| 1/3 | 33.33% | 3/8 | 37.5% |
| 1/4 | 25% | 1/9 | 11.11% |
| 1/5 | 20% | 1/11 | 9.09% |
| 1/6 | 16.67% | 1/12 | 8.33% |
| 1/7 | 14.28% | 1/16 | 6.25% |

**Important terminology.**
- **Base / original value:** the number the percentage is taken *of*. Percentage change is always on the *base*, not the new value — this is the #1 trap.
- **Percentage point:** an absolute difference between two percentages (from 40% to 45% is a 5 *percentage-point* rise but a 12.5% *relative* rise).

**Important formulas.**

| Formula | Meaning | When to use |
|---|---|---|
| `x% of N = (x/100)·N` | fraction of a whole | "find 15% of 240" |
| `% change = (New−Old)/Old · 100` | growth/decline on original | price rose from 80 to 100 |
| Successive change net = `a + b + ab/100` | combine two % changes | +20% then −10% |
| If A is x% more than B, B is less than A by `100x/(100+x)` % | reverse comparison | salary trap questions |

**Worked example (step by step).** A number is increased by 20% and then decreased by 20%. What is the net change?

- Step 1: Use successive-change formula with a = +20, b = −20.
- Step 2: Net = a + b + ab/100 = 20 − 20 + (20·−20)/100 = 0 − 400/100 = −4.
- Final Answer: a **4% net decrease**. (Not 0% — that is the trap.)

**Shortcut.** For "increase by x% then decrease by x%", the net is *always* a decrease of `x²/100 %`. Here 20²/100 = 4% decrease, instantly.

!!! trap "COMMON EXAM TRAP"
    "A is 25% more than B" does NOT mean "B is 25% less than A." If A = 125 and B = 100, then B is less than A by 25/125 = 20%. Percentage change flips its base when you reverse the comparison. Always ask: *percent of what?*

!!! trap "COMMON EXAM TRAP"
    A percentage *point* change is not a percentage change. Unemployment moving from 5% to 6% is a **1 percentage-point** rise but a **20% relative** rise. Read the question's exact wording.

---

### 15.2.2 Ratio and Proportion

**What is it?** A ratio a : b compares two quantities by division. A proportion states two ratios are equal, a : b = c : d.

**Why do we need it?** Ratios let us scale recipes, split money, and mix ingredients without knowing absolute amounts — only the *relative* sizes.

**Intuition.** Think of a ratio as the shape of a share-out, and the actual numbers as that shape blown up by a common multiplier k. If profits are shared 3 : 5, the real amounts are 3k and 5k for some k.

**Core concepts.**
- Ratios are dimensionless and can be scaled: 3 : 5 = 6 : 10 = 9 : 15.
- The "k trick": convert a : b : c into ak, bk, ck, use one given fact to find k, done.
- **Proportion cross-multiplication:** a/b = c/d ⇒ ad = bc.

**Terminology.** In a : b, a is the *antecedent*, b the *consequent*. In a proportion a : b :: c : d, a and d are *extremes*, b and c are *means*; product of extremes = product of means.

**Worked example.** Divide ₹4200 among A, B, C in the ratio 2 : 3 : 5.

- Step 1: Total ratio parts = 2 + 3 + 5 = 10.
- Step 2: One part k = 4200/10 = 420.
- Step 3: A = 2k = 840, B = 3k = 1260, C = 5k = 2100.
- Final Answer: **840, 1260, 2100** (check: sum = 4200 ✓).

**Shortcut — combining ratios.** If A : B = 2 : 3 and B : C = 4 : 5, make B common. LCM of 3 and 4 is 12. Scale first to 8 : 12, second to 12 : 15. So A : B : C = **8 : 12 : 15**.

!!! important "IMPORTANT TO REMEMBER"
    - To add a fixed number to each part of a ratio, you cannot just add to the ratio — convert to actual values first.
    - "Ratio of ages 5 years ago" means subtract 5 from *each actual* age, not from the ratio numbers.

---

### 15.2.3 Averages

**What is it?** The average (arithmetic mean) is the single value that, if every item had it, would give the same total. Average = Sum ÷ Count.

**Why do we need it?** It collapses a list into one representative number — the "centre of mass" of the data.

**Intuition.** Think of it like levelling sandcastles: pour all the sand together and spread it evenly; the flat height is the average.

**Key formulas.**

| Situation | Formula |
|---|---|
| Basic | Average = Sum / n |
| New item added | New avg = (old sum + x)/(n+1) |
| Average of first n natural numbers | (n+1)/2 |
| Average of first n odd numbers | n |
| Average speed (equal distances) | 2xy/(x+y) — harmonic mean |

**Worked example.** The average of 10 numbers is 45. If one number 25 is replaced by 55, find the new average.

- Step 1: Old sum = 10·45 = 450.
- Step 2: Change in sum = 55 − 25 = +30. New sum = 480.
- Step 3: New average = 480/10 = 48.
- Final Answer: **48**.

**Shortcut.** Replacing one item changes the average by (change in that item)/n = 30/10 = +3, so 45 → 48 without computing the sum.

!!! trap "COMMON EXAM TRAP"
    Average speed for a there-and-back trip is **not** (v₁+v₂)/2. For equal distances it is the harmonic mean **2v₁v₂/(v₁+v₂)**. Only when equal *times* are spent at each speed does the simple mean apply.

---

### 15.2.4 Profit and Loss

**What is it?** The arithmetic of buying at a Cost Price (CP) and selling at a Selling Price (SP), and the gain or loss that results.

**Intuition.** Profit% is a percentage change from CP to SP, always measured on CP (the base). Get the base right and every question falls apart cleanly.

**Terminology.**
- **CP** — cost price (what the seller paid). **SP** — selling price. **MP** — marked/list price. **Discount** — reduction on MP.
- **Profit = SP − CP** (if positive); **Loss = CP − SP** (if positive).

**Formulas.**

| Formula | Notes |
|---|---|
| Profit% = (SP−CP)/CP · 100 | always on CP |
| SP = CP · (100 + P%)/100 | forward |
| CP = SP · 100/(100 + P%) | recover CP from SP and profit |
| Discount% = (MP−SP)/MP · 100 | always on MP |
| SP = MP · (100 − d%)/100 | after discount |

**Worked example.** A shopkeeper marks goods 40% above cost and gives a 25% discount. Find profit%.

- Step 1: Let CP = 100. MP = 140.
- Step 2: SP = 140 · (100−25)/100 = 140 · 0.75 = 105.
- Step 3: Profit% = (105 − 100)/100 · 100 = 5%.
- Final Answer: **5% profit**.

!!! trap "COMMON EXAM TRAP"
    Profit% is on **CP**; discount% is on **MP**. Mixing the two bases is the classic error. A "40% markup with 40% discount" is a *loss*, not break-even: SP = 140·0.6 = 84 < 100.

!!! trap "COMMON EXAM TRAP"
    "Sold two articles at the same SP, one at +20%, one at −20%": there is always a **net loss** of (20/10)²% = 4% (formula x²/100). Equal-percentage gain and loss on the same SP never cancels.

---

### 15.2.5 Simple and Compound Interest

**What is it?** Interest is the rent paid for borrowed money. **Simple interest (SI)** is charged only on the original principal each period; **compound interest (CI)** is charged on principal plus accumulated interest.

**Intuition.** SI grows in a straight line (same brick added each year). CI grows like a snowball — each year's interest itself earns interest next year.

**Formulas.**

| Quantity | Formula | Variables |
|---|---|---|
| SI | `P·R·T/100` | P principal, R rate% p.a., T years |
| Amount (SI) | `P + SI` | |
| Amount (CI, annual) | `P·(1 + R/100)^T` | compounded yearly |
| CI | `A − P` | |
| CI ½-yearly | `P·(1 + R/200)^(2T)` | rate halves, periods double |

**Worked example.** Find CI on ₹10000 at 10% p.a. for 2 years, compounded annually.

- Step 1: A = 10000·(1 + 10/100)² = 10000·(1.1)² = 10000·1.21 = 12100.
- Step 2: CI = 12100 − 10000 = 2100.
- Final Answer: **₹2100**.

**Key shortcut — the SI/CI gap.** For 2 years, `CI − SI = P·(R/100)²`. Here 10000·(0.1)² = ₹100. Check: SI = 10000·10·2/100 = 2000; CI = 2100; difference = 100 ✓. For 3 years, `CI − SI = P·(R/100)²·(3 + R/100)`.

!!! important "IMPORTANT TO REMEMBER"
    - For the *first year* SI and CI are always equal.
    - CI 2-year extra over SI = P(R/100)². Memorise this; it appears constantly.
    - "Doubling": SI doubling time = 100/R years; CI doubling uses the rule of 72 (≈72/R).

---

### 15.2.6 Time, Speed and Distance (TSD)

**What is it?** The relationship Distance = Speed × Time, and everything built on it (trains, boats, relative motion).

**Intuition.** Speed is distance per unit time. If two of the three (D, S, T) are known, the third is forced. Keep units consistent — that is 90% of the battle.

**Core conversions and formulas.**

| Formula | Use |
|---|---|
| D = S · T | fundamental |
| km/h → m/s: multiply by 5/18 | trains |
| m/s → km/h: multiply by 18/5 | |
| Relative speed (opposite dirs) = v₁ + v₂ | approaching |
| Relative speed (same dir) = v₁ − v₂ | overtaking |
| Average speed (equal dist) = 2v₁v₂/(v₁+v₂) | round trips |
| Boat downstream = b + s; upstream = b − s | b boat, s stream |

**Train length rule.** To cross a *pole/point*, a train travels its **own length**. To cross a *platform/bridge*, it travels **its length + the platform length**.

**Worked example.** A 150 m train runs at 72 km/h. How long to cross a 250 m platform?

- Step 1: Speed = 72 · 5/18 = 20 m/s.
- Step 2: Distance to cross = 150 + 250 = 400 m.
- Step 3: Time = 400 / 20 = 20 s.
- Final Answer: **20 seconds**.

!!! trap "COMMON EXAM TRAP"
    Crossing a *man standing on a platform* uses only the train's length (the man is a point). Crossing the *platform itself* uses length + platform. Read whether the object has length.

!!! trap "COMMON EXAM TRAP"
    Two trains crossing *each other* travel the **sum of both lengths** at the **relative** speed. Do not use one length or the ground speed.

---

### 15.2.7 Time and Work

**What is it?** How long a job takes given how fast each worker operates. The trick is to think in **units of work done per day**, not in days.

**Intuition — the LCM method.** Instead of fractions, assume the *total work* equals the LCM of the given days. Then each worker's daily output is a whole number, and everything becomes clean addition.

**Worked example.** A does a job in 12 days, B in 18 days. Together, how long?

- Step 1: Total work = LCM(12, 18) = 36 units.
- Step 2: A's rate = 36/12 = 3 units/day; B's rate = 36/18 = 2 units/day.
- Step 3: Combined = 5 units/day. Time = 36/5 = 7.2 days.
- Final Answer: **7.2 days (7 days and 4.8 hours / 36/5 days)**.

**Formulas / shortcuts.**

| Result | Formula |
|---|---|
| Together (two workers) | `xy/(x+y)` days |
| Efficiency ∝ 1/time | faster worker = more units/day |
| Pipes: fill + empty | net rate = fill rate − leak rate |
| Man-days | M₁D₁H₁/W₁ = M₂D₂H₂/W₂ |

!!! trap "COMMON EXAM TRAP"
    You cannot average *days*. If A takes 10 days and B takes 20, together is not 15 — it is xy/(x+y) = 200/30 = 6.67 days. Always add *rates*, never *times*.

---

### 15.2.8 Number Series

**What is it?** A sequence of numbers governed by a hidden rule; you must find the next term or the odd one.

**Method — the difference ladder.** Compute successive differences. If they are constant, it is arithmetic. If they grow multiplicatively, look for a ratio (geometric). If second differences are constant, it is quadratic. Also test: squares, cubes, primes, and alternating patterns.

**Common patterns to test, in order:**

| Pattern | Signature | Example |
|---|---|---|
| Arithmetic | constant difference | 3, 7, 11, 15 (+4) |
| Geometric | constant ratio | 2, 6, 18, 54 (×3) |
| Square-based | n² or n²±k | 2, 5, 10, 17 (n²+1) |
| Cube-based | n³ | 1, 8, 27, 64 |
| Add growing amount | +1,+2,+3… | 1, 2, 4, 7, 11 |
| Alternating / two interleaved series | zig-zag | 1, 4, 2, 8, 3, 12 |
| Prime numbers | 2,3,5,7,11 | primes |

**Worked example.** 2, 5, 10, 17, 26, ? 

- Differences: 3, 5, 7, 9 — odd numbers increasing by 2. Next difference = 11.
- 26 + 11 = 37. Confirm as n² + 1: 6²+1 = 37 ✓.
- Final Answer: **37**.

!!! important "IMPORTANT TO REMEMBER"
    - Always compute the difference sequence *first*; it exposes arithmetic and quadratic rules immediately.
    - If differences look random, suspect *two interleaved series* (odd-position terms vs even-position terms).
    - Keep the small squares (up to 25²) and cubes (up to 12³) memorised for instant recognition.

---

## 15.3 Logical Reasoning

### 15.3.1 Syllogisms (the Venn method)

**What is it?** From two (or more) premises about categories ("All A are B", "Some B are C"), decide which conclusions *must* follow.

**Why a diagram?** Language is slippery; circles are not. Draw the premises as overlapping regions and read only what is *forced* in every possible drawing.

**The four standard statement types:**

| Type | Form | Venn meaning |
|---|---|---|
| A (universal +) | All S are P | S-circle entirely inside P |
| E (universal −) | No S is P | S and P circles disjoint |
| I (particular +) | Some S are P | circles overlap (at least one point) |
| O (particular −) | Some S are not P | part of S lies outside P |

**Golden rules (quick checks):**
1. Two particular premises (Some/Some) give **no** valid conclusion.
2. Two negative premises give **no** valid conclusion.
3. A conclusion is *negative* only if a premise is negative.
4. "Some A are B" always allows "Some B are A" (conversion of I).
5. "No A is B" allows "No B is A" (conversion of E).
6. A universal conclusion needs both premises universal.

**Worked example.** Premises: (1) All pens are books. (2) All books are red. Conclusion candidates: (a) All pens are red. (b) Some red are pens.

- Draw: pens ⊂ books ⊂ red. Pens sit fully inside red ⇒ (a) All pens are red **follows**.
- Since some region is both red and pens, (b) Some red are pens **follows** (converse of "all pens are red").
- Final Answer: **both conclusions follow**.

!!! trap "COMMON EXAM TRAP"
    "Some A are B" does NOT imply "Some A are not B." Overlap does not force a part *outside*. Similarly "All A are B" does not give "All B are A." Only what is true in *every* valid diagram counts.

!!! important "IMPORTANT TO REMEMBER"
    - Test a candidate conclusion by trying to draw a counter-diagram where premises hold but the conclusion fails. If you can, it does not follow.
    - For "Either–or" conclusions: when neither of two conclusions individually follows but together they cover all cases (complementary I–O pair on the same terms), the **either/or** is valid.

---

### 15.3.2 Blood Relations

**What is it?** Puzzles that describe family links ("A is the son of B's only brother") and ask a relationship.

**Method — draw a family tree with symbols.** Use a fixed notation and never hold relations in your head.

```text
Legend:
  +  male            -  female
  =  married couple  |  parent-to-child (line down)
  ── siblings (horizontal)

Example: "A is B's father, B is C's mother"
        A(+)
         |
        B(-)
         |
        C
So A is C's grandfather.
```

**Pointer-notation trick for one-line statements.** "Pointing to a photo, a man said, 'His father is my father's son, and I have no siblings.'" — "my father's son" with no siblings = the speaker himself; so the photo's father is the speaker ⇒ the photo is the speaker's **son**.

**Worked example.** "P is Q's brother. R is Q's mother. S is R's father. How is P related to S?"

- P and Q are siblings; R is their mother; S is R's father ⇒ S is P's mother's father = P's **maternal grandfather**. Since P is male: P is S's **grandson**.
- Final Answer: **P is the grandson of S**.

!!! trap "COMMON EXAM TRAP"
    Gender is not always given. "Child", "spouse", "in-law" can be either sex — do not assume. Also "brother-in-law" can arise two ways (sister's husband or spouse's brother); keep both open unless pinned.

---

### 15.3.3 Directions

**What is it?** Track a person's position after a series of turns; find final displacement or direction.

**Method — always draw a compass and move on paper.**

```text
        N
        |
  W ----+---- E
        |
        S
Left turn / Right turn are RELATIVE to the direction you currently face.
```

**Right/left rule.** If facing **North**: right → East, left → West. If facing **South**, they *swap*: right → West, left → East. When unsure, physically rotate the page.

**Shortest distance** between start and end (after perpendicular legs) is the hypotenuse: `√(x² + y²)` where x, y are net east–west and north–south displacements.

**Worked example.** A man walks 3 km north, turns right and walks 4 km. How far is he from start and in which direction?

- North 3, then right (facing north ⇒ right = East) 4.
- Net: 3 north, 4 east. Distance = √(3² + 4²) = √25 = 5 km.
- Direction from start = North-East.
- Final Answer: **5 km, North-East of start**.

!!! trap "COMMON EXAM TRAP"
    At night / facing your shadow: at sunrise the sun is in the **east**, so your shadow falls to your **west**; at sunset the shadow falls to the **east**. Shadow-direction questions hinge on this.

---

### 15.3.4 Coding–Decoding

**What is it?** A word/number is transformed by a rule; you reverse-engineer the rule and apply it.

**Common coding schemes:**

| Scheme | Idea | Example |
|---|---|---|
| Letter shift | +n / −n in the alphabet | CAT → DBU (+1) |
| Reverse alphabet | A↔Z, B↔Y (position 27−n) | A → Z |
| Position numbering | A=1 … Z=26 | CAB → 3,1,2 |
| Substitution (word=word) | compare across statements | logic puzzle style |

**Alphabet position anchors to memorise:** A=1, E=5, J=10, O=15, T=20, Z=26. From these you can count to any letter in one or two steps. Reverse position = 27 − n.

**Worked example.** If "TEACHER" is coded as "VGCEJGT", find the code for "STUDENT".

- Compare: T→V (+2), E→G (+2), A→C (+2)… rule is +2 shift.
- S(+2)=U, T=V, U=W, D=F, E=G, N=P, T=V ⇒ **UVWFGPV**.
- Final Answer: **UVWFGPV**.

!!! important "IMPORTANT TO REMEMBER"
    - Test the +1, +2, −1, −2, and reverse-alphabet rules first; they cover most ISRO-style items.
    - For "substitution" (each real word replaced by a code word), line up sentences that share a common word to isolate mappings.

---

### 15.3.5 Seating Arrangement

**What is it?** People placed in a row, a circle, or facing directions, constrained by clues; you deduce positions.

**Method.**
1. Read *all* clues before drawing.
2. Fix the most concrete clue first (an absolute position, or two people definitely adjacent).
3. For **circular** tables, decide facing: *facing centre* → the person's left is your right as you look. Draw the ring and mark left/right carefully.
4. Use elimination; keep a small table of "possible/impossible" if branches appear.

```text
Linear (all facing North), left→right:
  seat: 1   2   3   4   5
        _   _   _   _   _
"A is immediately left of B" ⇒ A B adjacent with A on lower seat number.

Circular facing centre (clockwise):
        A
     E     B
     D     C
For a person facing the centre, their RIGHT is the clockwise neighbour... 
(actually anticlockwise) — always fix ONE person and reason from them.
```

**Worked example.** Five friends A, B, C, D, E sit in a row facing north. C is at one end. B is next to C. A is exactly in the middle. Where can E sit?

- Row seats 1–5. A is seat 3. C at an end: seat 1 or 5. B next to C.
- If C=1, B=2. Remaining D,E in 4,5. If C=5, B=4, remaining D,E in 1,2.
- So E is in {4,5} or {1,2}. Final Answer: **E is not in the middle; sits at an end-region seat (with D)**.

!!! trap "COMMON EXAM TRAP"
    In circular arrangements, "to the immediate right of X" depends on whether people face the **centre** or face **outward**. Facing outward flips left and right. State the facing before you assign neighbours.

---

### 15.3.6 Analogies

**What is it?** "A is to B as C is to ?" — find the relationship in the first pair and apply it to the second.

**Relationship types to scan:** synonym, antonym, part–whole, tool–worker, cause–effect, category–member, degree/intensity, function, and for letter/number analogies: fixed shift, position sum, squares.

**Worked example (verbal).** Doctor : Hospital :: Teacher : ?  
- Relationship: worker : workplace. Teacher works in a **School**. Answer: **School**.

**Worked example (letter).** AZ : BY :: CX : ?  
- A↔Z, B↔Y are mirror pairs (n and 27−n). CX continues: next mirror pair is D↔W ⇒ **DW**.

!!! trap "COMMON EXAM TRAP"
    Pick the *most specific* relationship, and keep the **order** of the pair. "Bird : Sky" is habitat; do not answer with a general "animal" word — mirror the exact relation and direction.

---

## 15.4 Abstract / Diagrammatic Reasoning

Because this is a text handbook, we describe figures by their **attributes** and the **rules** that change them. Train yourself to catalogue every figure by: shape count, shape type, rotation, shading (black/white/striped), size, position, and number of sides/lines.

**What is it?** Sequences or grids of shapes governed by a rule; you pick the figure that continues or completes the pattern, or the one that breaks it.

**The universal method — list the attributes, find the rule per attribute.** Treat each attribute (rotation, shading, count) as an independent "channel" and find its own rule. The correct answer satisfies *all* channels.

**Common transformation rules:**

| Rule | Description (in words) |
|---|---|
| Rotation | shape rotates 45°/90° each step, one direction |
| Reflection | mirror across an axis |
| Addition/removal | one element (dot, line, side) added or removed each step |
| Shading cycle | white → grey → black → white |
| Movement | a marker moves one position clockwise around a frame each step |
| Count progression | number of sides/dots follows a series (3,4,5,6…) |

**Worked example (figure series, described).** Step 1: an arrow points North. Step 2: it points East. Step 3: it points South. What is Step 4?
- Rule: 90° clockwise rotation each step. Step 4 points **West**.

**Odd-one-out method.** Find the single attribute that all-but-one share. E.g., four figures each have a shape with an *even* number of sides (square, hexagon, octagon, rectangle) and one has a triangle (odd sides) → the triangle is the odd one.

**Pattern-completion (matrix) method.** In a 3×3 grid with one cell missing, read rules **across rows** and **down columns** independently; the missing cell must satisfy both. Often each row's third figure is the *combination* (or *difference*) of the first two — elements common to both, or elements in exactly one.

!!! important "IMPORTANT TO REMEMBER"
    - Separate the attributes (shape, count, shading, rotation, position) and solve each as its own mini-series.
    - The trap answer usually satisfies *most* channels but breaks one. Verify every channel before committing.
    - For odd-one-out, the discriminating rule is often *number of enclosed regions* or *number of line intersections*, not the obvious shape.

---

## 15.5 Deductive Reasoning

### 15.5.1 Statement and Conclusions

**What is it?** Given a statement (treated as *true*), decide which conclusions *definitely* follow. This is strict logic: only what is *necessarily* implied counts, not what is merely plausible.

**Method.**
1. Accept the statement as fully true, even if unrealistic.
2. A conclusion follows only if it *must* be true given the statement — no outside knowledge, no probability.
3. Reject conclusions that are "too strong", introduce new information, or merely restate the statement.

**Worked example.** Statement: "Regular exercise improves health." Conclusions: (I) People who never exercise are unhealthy. (II) Exercise is one factor affecting health.
- (I) is too strong — "improves" does not mean it is the *only* factor, so non-exercisers are not necessarily unhealthy. Does **not** follow.
- (II) directly implied (exercise affects health). **Follows**.
- Final Answer: **Only II follows**.

!!! trap "COMMON EXAM TRAP"
    Beware absolute words in conclusions — "all", "never", "only", "always". A statement rarely justifies an absolute. Also reject conclusions that need real-world knowledge; use *only* the statement.

### 15.5.2 Statement and Assumptions

**What is it?** An *assumption* is something *taken for granted* — an unstated belief the statement's author must hold for the statement to make sense.

**Method — the negation test.** Negate the candidate assumption. If the statement collapses (becomes pointless or contradictory), the assumption is **made**. If the statement still stands, it is **not** an assumption.

**Worked example.** Statement: "Please book me a window seat on the morning flight." Assumption: (I) Window seats are available. 
- Negate: "Window seats are NOT available." Then the request is pointless. Statement collapses ⇒ assumption **is made**.
- Final Answer: **Assumption I is implicit**.

!!! important "IMPORTANT TO REMEMBER"
    - Assumptions are *unstated* and *necessary* — never things explicitly said, never mere possibilities.
    - The **negation test** is your reliable tool: negate → does the statement fall apart? Yes ⇒ it is an assumption.

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **No negative marking in Part B — attempt every question.**
    - **Percentages:** memorise fraction ⇔ % table. % change on the *base*. "x% up then x% down" = x²/100 net *loss*. Reverse comparison: A is x% more than B ⇒ B is 100x/(100+x)% less than A.
    - **Ratio:** use the k-trick (parts × k). Combine ratios via a common middle term.
    - **Average:** Sum/n. Round-trip average speed = 2v₁v₂/(v₁+v₂) (harmonic, not simple mean).
    - **Profit/Loss:** profit% on **CP**, discount% on **MP**. Same-SP ±x% ⇒ 4% loss for x=20 (x²/100). CP = SP·100/(100+P%).
    - **Interest:** SI = PRT/100. CI amount = P(1+R/100)^T. CI−SI (2 yr) = P(R/100)². First-year SI = CI.
    - **TSD:** D=ST; km/h→m/s ×5/18. Opposite dirs add speeds; same dir subtract. Platform crossing = train len + platform len. Trains crossing each other = sum of lengths at relative speed.
    - **Time & Work:** total work = LCM(days); add *rates* not *times*; together = xy/(x+y).
    - **Series:** difference ladder first; test squares/cubes/primes; suspect interleaved series if erratic.
    - **Syllogism:** Venn; two particulars → no conclusion; two negatives → no conclusion; only what holds in every diagram follows.
    - **Blood relations:** draw a symboled tree. Directions: draw compass; net displacement = √(x²+y²); right/left swap when facing south.
    - **Coding:** test ±1, ±2, reverse alphabet (27−n). Position anchors A1 E5 J10 O15 T20 Z26.
    - **Seating:** fix the most concrete clue first; state facing before assigning left/right.
    - **Abstract:** treat each attribute (shape/count/shading/rotation/position) as its own series; odd-one-out often by enclosed regions or intersections.
    - **Deductive:** statement is true; only necessary conclusions follow; assumptions via the **negation test**.

---

## 10 Quick Revision Questions

1. **Q:** A price rises 10% then falls 10%. Net change? **A:** −1% (x²/100 = 100/100 = 1% loss).
2. **Q:** If A : B = 2 : 3 and B : C = 4 : 5, then A : B : C = ? **A:** 8 : 12 : 15 (make B = 12).
3. **Q:** Average speed for 60 km/h out, 40 km/h back (equal distance)? **A:** 2·60·40/100 = 48 km/h.
4. **Q:** Markup 25%, discount 20% — profit%? **A:** 100→125→125·0.8=100 ⇒ 0% (break-even).
5. **Q:** CI − SI on ₹5000 at 8% for 2 years? **A:** 5000·(0.08)² = ₹32.
6. **Q:** 72 km/h in m/s? **A:** 72·5/18 = 20 m/s.
7. **Q:** A in 15 days, B in 10 days; together? **A:** xy/(x+y) = 150/25 = 6 days.
8. **Q:** Next term: 3, 6, 11, 18, 27, ? **A:** differences 3,5,7,9,11 ⇒ 27+11 = 38.
9. **Q:** "All cats are animals; all animals breathe." Does "All cats breathe" follow? **A:** Yes (transitive; cats ⊂ animals ⊂ breathers).
10. **Q:** Facing south, you turn left. Which way now? **A:** East (facing south, left = east).

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    What is 35% of 60% of 500?
    A. 95   B. 105   C. 115   D. 120

!!! solution "Solution"
    **Answer: B.** 60% of 500 = 300. 35% of 300 = 0.35·300 = 105. (Order does not matter: 0.35·0.60·500 = 0.21·500 = 105.)
    *Exam takeaway:* Chain percentages by multiplying the decimal fractions in any order.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    If A : B = 3 : 4 and the sum A + B = 63, find B.
    A. 27   B. 28   C. 36   D. 42

!!! solution "Solution"
    **Answer: C.** Parts = 3+4 = 7; k = 63/7 = 9. B = 4k = 36. (A = 27; check 27+36 = 63 ✓.)
    *Exam takeaway:* Sum of parts × k = total; k unlocks every share.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    A shopkeeper marks his goods 50% above cost and allows a discount of 20%. His gain percent is:
    A. 20%   B. 25%   C. 30%   D. 15%

!!! solution "Solution"
    **Answer: A.** Let CP = 100. MP = 150. SP = 150·0.80 = 120. Gain = 20 on CP 100 = 20%. Why not 30% (=50−20): you cannot subtract a discount-on-MP from a markup-on-CP directly — different bases. 
    *Exam takeaway:* Compute SP through MP·(1−d), then compare to CP. Never subtract the two percentages.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    The average age of 30 students is 15 years. If the teacher's age is included, the average rises by 1 year. Find the teacher's age.
    A. 30   B. 45   C. 46   D. 31

!!! solution "Solution"
    **Answer: C.** Old sum = 30·15 = 450. New count = 31, new average = 16, new sum = 31·16 = 496. Teacher = 496 − 450 = 46. 
    Shortcut: teacher's age = new average + (people already there)·(rise) = 16 + 30·1 = 46. Option A/D forget that the teacher must also *pull* everyone's average up.
    *Exam takeaway:* New member's value = new avg + (old count)·(change in avg).

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    A train 120 m long crosses a man standing on a platform in 6 seconds. Its speed is:
    A. 72 km/h   B. 60 km/h   C. 20 km/h   D. 36 km/h

!!! solution "Solution"
    **Answer: A.** Crossing a *man* = travelling own length = 120 m in 6 s ⇒ 20 m/s. Convert: 20·18/5 = 72 km/h. Option C is the m/s value left unconverted — a classic trap.
    *Exam takeaway:* Man = point (own length only). Convert m/s→km/h with ×18/5.

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    Pipe A fills a tank in 6 hours, pipe B in 4 hours. Both opened together fill it in:
    A. 2.4 h   B. 2.5 h   C. 5 h   D. 10 h

!!! solution "Solution"
    **Answer: A.** Total work = LCM(6,4) = 12. A = 2 units/h, B = 3 units/h, together = 5. Time = 12/5 = 2.4 h. Option D (=6+4) adds *times* — never valid.
    *Exam takeaway:* Add rates. Together time = xy/(x+y) = 24/10 = 2.4 h.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    The compound interest on a sum for 2 years at 10% p.a. is ₹525. The simple interest on the same sum, same rate and time, is:
    A. ₹500   B. ₹525   C. ₹510   D. ₹550

!!! solution "Solution"
    **Answer: A.** CI = P[(1.1)² − 1] = P·0.21 = 525 ⇒ P = 2500. SI = 2500·10·2/100 = 500. Cross-check: CI − SI = P(R/100)² = 2500·0.01 = 25, and 525 − 500 = 25 ✓.
    *Exam takeaway:* Recover P from CI, then SI is straightforward; the ₹25 gap confirms it.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    Two articles are sold at the same price. On one the seller gains 25%, on the other he loses 25%. His overall result is:
    A. no profit no loss   B. 6.25% loss   C. 6.25% profit   D. 12.5% loss

!!! solution "Solution"
    **Answer: B.** Same-SP equal ±x% always gives a loss of (x/10)² % = (25/10)² = 6.25% loss. Verify: SP = 100 each. CP₁ = 100/1.25 = 80, CP₂ = 100/0.75 = 133.33. Total CP = 213.33, total SP = 200 ⇒ loss 13.33 on 213.33 = 6.25%.
    *Exam takeaway:* Equal %-gain and %-loss on the *same SP* never cancel; net loss = (x/10)%².

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    Find the next number: 4, 9, 19, 39, 79, ?
    A. 149   B. 159   C. 155   D. 160

!!! solution "Solution"
    **Answer: B.** Rule: each term = previous·2 + 1. 79·2+1 = 159. Check: 4→9 (×2+1), 9→19, 19→39, 39→79 all fit.
    *Exam takeaway:* When differences double (5,10,20,40), suspect a ×2 + constant recurrence.

!!! question "Q10 [L2] [PYQ-INSPIRED]"
    In a certain code, "MANGO" is written as "OCPIQ". How is "APPLE" written?
    A. CRRNG   B. CRRNF   C. BQQMF   D. CSSNG

!!! solution "Solution"
    **Answer: A.** M→O, A→C, N→P, G→I, O→Q: each letter +2. APPLE: A+2=C, P+2=R, P+2=R, L+2=N, E+2=G ⇒ CRRNG.
    *Exam takeaway:* Confirm the shift on *all* letters of the given code before applying; here uniformly +2.

!!! question "Q11 [L3] [PYQ-INSPIRED]"
    Pointing to a woman, a man says, "She is the daughter of my grandfather's only son." How is the woman related to the man?
    A. Sister   B. Mother   C. Aunt   D. Cousin

!!! solution "Solution"
    **Answer: A.** "My grandfather's only son" = the man's father (only son ⇒ the father). The woman is the daughter of the man's father ⇒ his **sister**. Option C (aunt) would need "grandfather's daughter's..." reasoning; not here.
    *Exam takeaway:* Resolve "only son/only child" phrases to a single concrete person before tracing.

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    A walks 10 m south, turns left and walks 10 m, turns left and walks 10 m, turns right and walks 10 m. Which direction is he now facing?
    A. North   B. East   C. South   D. West

!!! solution "Solution"
    **Answer: B (East).** Track the *facing* direction after each turn: start facing South → turn left → East → turn left → North → turn right (facing North, right = East) → **East**. The distances do not affect the final facing.
    *Exam takeaway:* Track the *facing* direction after each turn on paper; do not track only position.

!!! question "Q13 [L3] [PYQ-INSPIRED]"
    Statements: All roses are flowers. Some flowers fade quickly. Conclusions: (I) Some roses fade quickly. (II) Some flowers are roses.
    A. Only I follows   B. Only II follows   C. Both follow   D. Neither follows

!!! solution "Solution"
    **Answer: B.** Draw: roses ⊂ flowers; a *separate* "fade-quickly" region overlaps flowers but need not touch roses. So (I) is not forced — the fading flowers might all be non-roses. (II) is the valid converse of "All roses are flowers" (I-type: some flowers are roses) since roses exist inside flowers. 
    *Exam takeaway:* "Some flowers fade" does not reach into the rose sub-region unless forced; converse of "All A are B" gives "Some B are A".

!!! question "Q14 [L1] [PYQ-INSPIRED]"
    Doctor : Stethoscope :: Carpenter : ?
    A. Wood   B. Saw   C. Chair   D. Nail

!!! solution "Solution"
    **Answer: B.** Relationship = worker : primary tool. A carpenter's characteristic tool is a **saw**. Wood/chair are material/product, nail is a supply — not the *tool the worker uses to work*.
    *Exam takeaway:* Match the *exact* relation (tool), not a loosely related noun.

!!! question "Q15 [L4] [PYQ-INSPIRED]"
    A sum doubles itself in 8 years at simple interest. In how many years will it become five times at the same rate?
    A. 32   B. 40   C. 24   D. 20

!!! solution "Solution"
    **Answer: A.** Doubling means SI equals the principal in 8 years, so SI per year = P/8, i.e. rate gives P/8 interest annually. To become 5×, interest needed = 4P. Time = 4P ÷ (P/8) = 32 years.
    Shortcut: for SI, "n times in T years" ⇒ interest = (n−1)P; here (5−1)/(2−1) × 8 = 4×8 = 32.
    *Exam takeaway:* Under SI, times-multiple scales linearly: (n−1) is proportional to time.

!!! question "Q16 [L3] [PYQ-INSPIRED]"
    Two trains 140 m and 160 m long run in opposite directions at 60 km/h and 48 km/h. Time to cross each other?
    A. 8 s   B. 10 s   C. 12 s   D. 15 s

!!! solution "Solution"
    **Answer: B.** Relative speed (opposite) = 60 + 48 = 108 km/h = 108·5/18 = 30 m/s. Distance = sum of lengths = 140 + 160 = 300 m. Time = 300/30 = 10 s.
    *Exam takeaway:* Crossing each other → add lengths, add speeds (opposite direction).

!!! question "Q17 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A boat goes 12 km downstream in 2 hours and returns the same distance in 3 hours. Find the speed of the stream.
    A. 1 km/h   B. 2 km/h   C. 3 km/h   D. 0.5 km/h

!!! solution "Solution"
    **Answer: A.** Downstream speed = 12/2 = 6 km/h = b + s. Upstream = 12/3 = 4 km/h = b − s. Add: 2b = 10 ⇒ b = 5; subtract: 2s = 2 ⇒ s = 1 km/h.
    *Exam takeaway:* Stream speed = (down − up)/2; boat speed = (down + up)/2.

!!! question "Q18 [L2] [PYQ-INSPIRED]"
    Complete the series (letters): B, D, G, K, ?
    A. P   B. O   C. N   D. M

!!! solution "Solution"
    **Answer: A.** Positions: B=2, D=4, G=7, K=11. Differences +2, +3, +4 ⇒ next +5 = 16 = P. 
    *Exam takeaway:* Convert letters to positions; a growing-gap pattern is invisible in letters but obvious in numbers.

!!! question "Q19 [L3] [PYQ-INSPIRED]"
    Statement: "The government has decided to charge a fee for entry to all public museums." Assumptions: (I) People will still visit museums despite the fee. (II) The fee will generate revenue.
    A. Only I   B. Only II   C. Both I and II   D. Neither

!!! solution "Solution"
    **Answer: C.** Negation test: (I) if *no one* visits after the fee, charging is pointless — statement collapses ⇒ assumed. (II) if the fee generates *no* revenue, there is no reason to charge ⇒ assumed. Both are necessary underlying beliefs.
    *Exam takeaway:* Apply the negation test to each assumption independently; a policy to charge presumes both continued use and revenue.

!!! question "Q20 [L4] [PYQ-INSPIRED]"
    In a row of 40 children, R is 11th from the left and M is 31st from the right. How many children are between R and M?
    A. 0   B. 1   C. 2   D. Cannot be determined

!!! solution "Solution"
    **Answer: A.** M's position from left = 40 − 31 + 1 = 10th. R is 11th from left. So M(10th) and R(11th) are adjacent — **0 children between** them. 
    *Exam takeaway:* Convert both to the same reference end. Position from left = Total − (position from right) + 1.

!!! question "Q21 [L3] [PYQ-INSPIRED]"
    If the day before yesterday was Thursday, what will be the day after tomorrow?
    A. Sunday   B. Monday   C. Tuesday   D. Wednesday

!!! solution "Solution"
    **Answer: B (Monday).** Anchor the days: day before yesterday = Thursday ⇒ yesterday = Friday ⇒ **today = Saturday** ⇒ tomorrow = Sunday ⇒ day after tomorrow = **Monday**. In offsets from today: Thu(−2), Fri(−1), Sat(0), Sun(+1), Mon(+2).
    *Exam takeaway:* Anchor "today" first, then count forward/back; verify by walking the days out loud.

!!! question "Q22 [L2] [PYQ-INSPIRED]"
    Odd one out (described by sides): Triangle, Square, Pentagon, Hexagon, Rhombus.
    A. Triangle   B. Pentagon   C. Rhombus   D. Hexagon

!!! solution "Solution"
    **Answer: C.** Test attributes. By *number of sides* alone none is unique in a simple series. The discriminating rule: Triangle, Square, Pentagon, Hexagon are named purely by side-count (regular polygon family), while **Rhombus** is defined by a *property* (equal sides, oblique angles) — it is a special quadrilateral, i.e. a "square-family" member named differently. Among a side-count naming set, Rhombus breaks the naming rule.
    *Exam takeaway:* Odd-one-out can hinge on the *naming principle* (side-count vs shape-property), not just the count.

!!! question "Q23 [L3] [PYQ-INSPIRED]"
    A man's present age is 2/5 of his mother's. After 8 years he will be 1/2 of his mother's age. The mother's present age is:
    A. 32   B. 36   C. 40   D. 48

!!! solution "Solution"
    **Answer: C.** Let mother = M, son = 2M/5. After 8 years: (2M/5 + 8) = (M + 8)/2. Multiply by 10: 4M + 80 = 5M + 40 ⇒ M = 40. Son now = 16; in 8 yr 24 = 48/2 ✓.
    *Exam takeaway:* Set up one variable from the ratio, translate the future condition into an equation, solve.

!!! question "Q24 [L4] [PYQ-INSPIRED]"
    Figure series (described): Step1 = one dot in a square's top-left corner. Step2 = dot in top-right. Step3 = dot in bottom-right. What is Step4?
    A. Dot in bottom-left   B. Dot in centre   C. Two dots   D. No dot

!!! solution "Solution"
    **Answer: A.** The dot moves one corner clockwise each step: TL → TR → BR → **BL**. Single-attribute (position) rotation; count and shading are constant.
    *Exam takeaway:* Isolate the moving element and its cycle; a corner marker usually completes the square (4-cycle).

!!! question "Q25 [L4] [PYQ-INSPIRED]"
    Seven people P, Q, R, S, T, U, V sit in a row facing north. Clues: (1) S sits exactly in the middle. (2) P is at the extreme left end. (3) V is immediately to the right of S. (4) Q is at the extreme right end. (5) R is between P and S with T immediately to R's right. Who sits second from the right end?
    A. V   B. U   C. T   D. R

!!! solution "Solution"
    **Answer: B.** Seven seats, positions 1 (left) to 7 (right). Clue 1: S at position 4. Clue 2: P at 1. Clue 4: Q at 7. Clue 3: V immediately right of S ⇒ V at 5. Clue 5: R between P(1) and S(4) with T immediately right of R ⇒ R and T occupy 2 and 3 (R at 2, T at 3). Remaining person U takes the only empty seat, position 6. Second from right = position 6 = **U**.
    ```text
    pos:  1   2   3   4   5   6   7
          P   R   T   S   V   U   Q
    ```
    *Exam takeaway:* In a row, fix the middle and both ends first, then fill inward from the fixed anchors.

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    40% of a number is 240. What is 75% of that number?
    A. 360   B. 400   C. 450   D. 480

!!! solution "Solution"
    **Answer: C.** 40% = 240 ⇒ number = 240/0.4 = 600. 75% of 600 = 450. Shortcut: 75/40 × 240 = 1.875 × 240 = 450.
    *Exam takeaway:* Scale directly between percentages: (target%/known%) × known value.

!!! question "Q27 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A can do a work in 20 days and B in 30 days. They start together but A leaves after 5 days. In how many more days will B finish the remaining work?
    A. 15   B. 17.5   C. 20   D. 22.5

!!! solution "Solution"
    **Answer: B.** Total work = LCM(20,30) = 60. A = 3/day, B = 2/day. First 5 days both: (3+2)·5 = 25 units done. Remaining = 35. B alone at 2/day: 35/2 = 17.5 days.
    *Exam takeaway:* Track units completed in the joint phase, then divide the remainder by the solo rate.

!!! question "Q28 [L4] [PYQ-INSPIRED]"
    Statements (assertion–reason): **Assertion (A):** Doubling the radius of a circle quadruples its area. **Reason (R):** Area of a circle is proportional to the square of the radius.
    A. Both A and R true, R is the correct explanation of A
    B. Both true, R is NOT the correct explanation
    C. A true, R false
    D. A false, R true

!!! solution "Solution"
    **Answer: A.** Area = πr². Doubling r → π(2r)² = 4πr², so area ×4 — A is true. R states area ∝ r², which is exactly *why* doubling gives ×4 — R is true and is the correct explanation.
    *Exam takeaway:* For assertion–reason, first check each statement's truth, then whether R *causes* A.

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    The ratio of ages of A and B is 4 : 3. After 6 years the ratio becomes 6 : 5. Find A's present age.
    A. 8   B. 10   C. 12   D. 6

!!! solution "Solution"
    **Answer: C (12).** Let A = 4k, B = 3k. (4k+6)/(3k+6) = 6/5 ⇒ 5(4k+6) = 6(3k+6) ⇒ 20k+30 = 18k+36 ⇒ 2k = 6 ⇒ k = 3. So A = 4k = 12, B = 9. Verify after 6 years: 18/15 = 6/5 ✓.
    *Exam takeaway:* Solve for k, then A = 4k; always verify the future ratio.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    A number series follows: 2, 12, 36, 80, 150, ? Identify the next term.
    A. 240   B. 252   C. 210   D. 256

!!! solution "Solution"
    **Answer: B.** Recognise the form n²(n+1) or n³+n²: for n=1..5, n³+n² = 2, 12, 36, 80, 150 (1+1, 8+4, 27+9, 64+16, 125+25). For n=6: 216 + 36 = 252.
    *Exam takeaway:* When a series grows fast, test polynomial forms like n³+n² by fitting the first two or three terms.

---

### A note on distractor options

Notice how several questions (directions in Q12, calendar in Q21, ages in Q29) offer a distractor that matches an *incomplete* trace — the value you land on if you stop one step early. In a no-negative-marking Part B, always finish the trace before committing: a half-done directions, calendar, or age problem is exactly where careless errors and the examiner's distractor options meet. Trust the paper-trace, not the first instinct.

!!! important "IMPORTANT TO REMEMBER"
    - Because Part B has no negative marking, your expected score is maximised by attempting all questions — but your *rank* is decided by accuracy on the medium questions (L2–L3), which are the bulk. Drill those to reflex speed.
    - Every method in this chapter reduces to: (1) name the type, (2) draw or set up the standard template, (3) apply the memorised formula/shortcut, (4) verify with a quick sanity check.
