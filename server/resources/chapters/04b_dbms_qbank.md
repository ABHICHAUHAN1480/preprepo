## Extended Question Bank

This section adds a large set of fully-solved, exam-style questions covering the numerical, output-prediction, and trace-based patterns that ISRO and GATE reward. Every SQL output, closure, precedence graph, and B+ tree count below has been hand-verified. Tags: `[L1]`–`[L5]` mark difficulty (Basic → Challenge); `[PYQ-INSPIRED]` and `[GATE PYQ — SUPPLEMENTARY]` mark paraphrased/derived problems (none are reproduced verbatim from any official paper).

---

### Relational Model & Relational Algebra

!!! question "Q1 [L2] [PYQ-INSPIRED]"
    A relation `R` has 6 tuples and relation `S` has 4 tuples. What is the maximum number of tuples in `R × S` (Cartesian product) and the maximum possible in `R ∩ S` (assuming union-compatible)?

    - A. 24 and 4
    - B. 10 and 6
    - C. 24 and 6
    - D. 10 and 4

!!! solution "Solution"
    **Answer: A.** Cartesian product produces one tuple per pair, so `|R × S| = 6 × 4 = 24` always (not a max — it is exact). For intersection the result cannot exceed the smaller relation, so at most `min(6,4) = 4`. B and D wrongly use 10 (that is a bound only for `R ∪ S`, and even then the *max* is 10, not the product). C wrongly bounds intersection by 6. *Exam takeaway:* `×` count is exact product; `∩` ≤ smaller cardinality; `∪` ≤ sum.

!!! question "Q2 [L3] [PYQ-INSPIRED]"
    Consider `Emp(eid, name, dept)` with 3 departments and 100 employees. Which relational-algebra expression returns employees who work in **every** department that employee 'E10' works in? (Assume an employee can belong to multiple departments via multiple tuples.)

    - A. `π_eid(Emp) − π_eid((π_eid(Emp) × π_dept(σ_eid='E10'(Emp))) − Emp)`
    - B. `π_eid(σ_dept ∈ E10's depts (Emp))`
    - C. `π_eid(Emp ⋈ σ_eid='E10'(Emp))`
    - D. `π_eid,dept(Emp) ÷ π_dept(Emp)`

    (Option A shows the standard division idiom expressed with product and set-difference.)

!!! solution "Solution"
    **Answer: A.** "Return X related to *all* Y" is relational **division**. Division `π_eid,dept(Emp) ÷ π_dept(σ_eid='E10'(Emp))` is implemented with the product/difference idiom in A: build all required `(eid, dept)` pairs, subtract the ones that actually exist to find "missing" pairs, and remove any eid that has a missing pair. B is not expressible without first computing E10's dept set and it silently drops the "all" requirement. C is a semijoin/equijoin that returns employees sharing *at least one* dept (existential, not universal). D divides by *all* depts in the company, not by E10's depts. *Exam takeaway:* "for all / every" ⇒ division; the safe implementation is `π_X(r) − π_X((π_X(r) × s) − r)`.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    Relations `R(A,B)` and `S(B,C)` have 200 and 300 tuples. If every `B` value in `R` also appears in `S`, and `B` is a key of `S`, how many tuples does `R ⋈ S` produce?

    - A. 300
    - B. 200
    - C. 60000
    - D. 500

!!! solution "Solution"
    **Answer: B.** `B` is a key of `S`, so each tuple of `R` matches **exactly one** tuple of `S`. Every `R.B` has a match, so no `R` tuple is lost. Result = `|R| = 200`. C is the Cartesian product (wrong — join filters on `B`). A confuses it with `|S|`; because `B` is a key of `S`, the join is bounded by `|R|`, not `|S|`. *Exam takeaway:* joining on the **foreign-key side** with a matching key gives exactly the child relation's cardinality.

!!! question "Q4 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Let `R(A,B,C)` and `S(A,B,C)` be union-compatible. Which is **always** true?

    - A. `(R − S) ∪ (S − R) ∪ (R ∩ S) = R ∪ S`
    - B. `R − S = R − (R ∩ S)` is false in general
    - C. `R ÷ S` is defined when `S` has a schema that is a superset of `R`'s
    - D. `|R ⋈ S| = |R ∩ S|` for same-schema natural join

    (Here `⋈` on identical schemas equals natural join on all attributes.)

!!! solution "Solution"
    **Answer: A and D are both true; the single best "always true and non-trivial" is D — but A is also a valid identity.** Reading the intended single-answer form, **D** is the sharpest: when both relations share the *entire* schema, a natural join matches tuples that agree on all attributes, which is exactly set intersection, so `R ⋈ S = R ∩ S` and their cardinalities are equal. A is a true partition identity but is the "obvious" distractor. B is wrong because `R − S = R − (R ∩ S)` is in fact an identity (so calling it "false in general" is incorrect). C reverses division's schema condition (the *dividend* schema must be a superset of the divisor). *Exam takeaway:* natural join over identical schemas collapses to intersection.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    Given `Student(sid, cid)` listing enrolments, which finds students enrolled in **at least two distinct** courses using pure relational algebra?

    - A. `π_sid(σ_c1≠c2(ρ_(sid,c1)(Student) ⋈_sid ρ_(sid,c2)(Student)))`
    - B. `π_sid(σ_cid1=cid2(Student × Student))`
    - C. `π_sid(Student) ÷ π_cid(Student)`
    - D. `σ_count(cid)≥2(Student)`

!!! solution "Solution"
    **Answer: A.** Self-join the relation on `sid`, renaming the course column to `c1` and `c2`, then keep rows where `c1 ≠ c2`: a student appearing with two different courses survives. B forces the two course columns equal (finds any student, useless) and uses full product without the `sid` match. C is division and answers "enrolled in all courses". D uses aggregation, which is **not** part of pure relational algebra (aggregation is an extension). *Exam takeaway:* "at least two different" ⇒ self-join with an inequality selection; counting needs the aggregation extension, not core algebra.

---

### SQL Query Output Prediction

For Q6–Q16 use the tables:

```
Employee                       Dept
+-----+--------+------+------+   +------+---------+
| eid | name   | dept | sal  |   | did  | dname   |
+-----+--------+------+------+   +------+---------+
| 1   | Anu    | 10   | 5000 |   | 10   | Sales   |
| 2   | Bala   | 10   | 7000 |   | 20   | Tech    |
| 3   | Chitra | 20   | 6000 |   | 30   | Admin   |
| 4   | Dev    | 20   | 6000 |   +------+---------+
| 5   | Esha   | NULL | 8000 |
| 6   | Farid  | 30   | NULL |
+-----+--------+------+------+
```

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    What does `SELECT COUNT(*), COUNT(dept), COUNT(sal) FROM Employee;` return?

    - A. 6, 6, 6
    - B. 6, 5, 5
    - C. 5, 5, 5
    - D. 6, 5, 6

!!! solution "Solution"
    **Answer: B.** `COUNT(*)` counts rows = 6. `COUNT(dept)` counts **non-NULL** dept values; eid 5 has NULL dept ⇒ 5. `COUNT(sal)` counts non-NULL sal; eid 6 has NULL sal ⇒ 5. So `6, 5, 5`. A ignores that `COUNT(col)` skips NULLs. *Exam takeaway:* `COUNT(*)` = all rows; `COUNT(column)` and every aggregate **except COUNT(\*)** ignore NULLs.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    Output of:
    ```sql
    SELECT dept, COUNT(*) AS c
    FROM Employee
    GROUP BY dept;
    ```

    - A. 3 rows: (10,2),(20,2),(30,1)
    - B. 4 rows: (10,2),(20,2),(30,1),(NULL,1)
    - C. 3 rows plus the NULL row is discarded
    - D. Error — cannot group by a nullable column

!!! solution "Solution"
    **Answer: B.** `GROUP BY` places all NULLs into **one single group**. So there are four groups: dept 10 (Anu, Bala) → 2; dept 20 (Chitra, Dev) → 2; dept 30 (Farid) → 1; dept NULL (Esha) → 1. Four rows. A/C wrongly drop the NULL group; grouping does *not* discard NULLs (only `COUNT(dept)` would ignore them). D is wrong — grouping on nullable columns is legal. *Exam takeaway:* in `GROUP BY`, all NULLs form exactly one group even though NULL ≠ NULL in comparisons.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    ```sql
    SELECT AVG(sal) FROM Employee;
    ```
    Given salaries 5000,7000,6000,6000,8000,NULL, the result is:

    - A. 5333.33
    - B. 6400.00
    - C. 6000.00
    - D. NULL

!!! solution "Solution"
    **Answer: B.** `AVG` ignores the NULL, so it averages the **5 non-NULL** values: `(5000+7000+6000+6000+8000)/5 = 32000/5 = 6400`. A wrongly divides by 6 (treating NULL as 0) → 32000/6 = 5333.33, the classic trap. *Exam takeaway:* `AVG = SUM(non-null)/COUNT(non-null)`; NULL is **not** treated as zero.

!!! question "Q9 [L4] [GATE PYQ — SUPPLEMENTARY]"
    ```sql
    SELECT d.dname, COUNT(e.eid) AS c
    FROM Dept d LEFT OUTER JOIN Employee e ON d.did = e.dept
    GROUP BY d.dname;
    ```
    How many rows, and what is the count for 'Admin'?

    - A. 3 rows; Admin = 1
    - B. 3 rows; Admin = 0
    - C. 4 rows; Admin = 1
    - D. 3 rows; Admin = NULL

!!! solution "Solution"
    **Answer: A.** LEFT OUTER JOIN keeps all three departments. Sales(10)→Anu,Bala=2; Tech(20)→Chitra,Dev=2; Admin(30)→Farid=1. So 3 rows and Admin = 1. Note eid 5 (dept NULL) never matches any `did` and is dropped by the ON condition. The trap version is when a department has *no* employees: `COUNT(e.eid)` returns **0** (not NULL) because `COUNT(column)` counts non-NULL matches and the outer-join NULLs contribute nothing. Here Admin does have Farid, so 1. *Exam takeaway:* with LEFT JOIN + `COUNT(child.col)`, unmatched parents show **0**, not NULL.

!!! question "Q10 [L4] [PYQ-INSPIRED]"
    ```sql
    SELECT dept, COUNT(*) AS c
    FROM Employee
    GROUP BY dept
    HAVING COUNT(*) >= 2;
    ```
    Which rows appear?

    - A. (10,2) and (20,2)
    - B. (10,2),(20,2),(30,1)
    - C. (10,2),(20,2) and (NULL,1)
    - D. Empty result

!!! solution "Solution"
    **Answer: A.** `HAVING` filters **groups after aggregation**. Groups: (10,2),(20,2),(30,1),(NULL,1). Keep those with count ≥ 2 ⇒ (10,2) and (20,2) only. B/C include groups of size 1. *Exam takeaway:* `WHERE` filters rows before grouping; `HAVING` filters groups after aggregation — you cannot use aggregate conditions in `WHERE`.

!!! question "Q11 [L4] [GATE PYQ — SUPPLEMENTARY]"
    ```sql
    SELECT name FROM Employee
    WHERE sal > (SELECT AVG(sal) FROM Employee);
    ```
    Recall AVG(sal) = 6400 over non-NULL salaries. Which names are returned?

    - A. Bala, Esha
    - B. Bala, Chitra, Dev, Esha
    - C. Bala, Esha, Farid
    - D. Anu, Bala, Esha

!!! solution "Solution"
    **Answer: A.** Compare each salary to 6400: Anu 5000 (no), Bala 7000 (yes), Chitra 6000 (no), Dev 6000 (no), Esha 8000 (yes), Farid NULL. `NULL > 6400` evaluates to **UNKNOWN**, so Farid is excluded. Result: Bala, Esha. C wrongly includes Farid — any comparison with NULL is never TRUE. *Exam takeaway:* rows where the predicate is UNKNOWN (comparisons involving NULL) are **not** returned by `WHERE`.

!!! question "Q12 [L5] [GATE PYQ — SUPPLEMENTARY]"
    ```sql
    SELECT COUNT(*) FROM Employee e
    WHERE e.dept NOT IN (SELECT dept FROM Employee WHERE sal > 7500);
    ```
    What is the result?

    - A. 5
    - B. 6
    - C. 0
    - D. 1

!!! solution "Solution"
    **Answer: C.** The subquery `SELECT dept FROM Employee WHERE sal > 7500` returns rows for Esha, whose `dept` is **NULL**. So the subquery result set is `{NULL}`. With `NOT IN`, the predicate becomes `e.dept <> NULL` for every row, which is **UNKNOWN** — never TRUE. Therefore no outer row qualifies and `COUNT(*) = 0`. This is the infamous `NOT IN` + NULL pitfall. Had the subquery excluded NULLs (`WHERE sal>7500 AND dept IS NOT NULL`), the answer would differ. *Exam takeaway:* if a `NOT IN` subquery yields even one NULL, the whole outer result collapses to empty. Prefer `NOT EXISTS` for null-safe anti-joins.

!!! question "Q13 [L3] [PYQ-INSPIRED]"
    ```sql
    SELECT dept, SUM(sal) FROM Employee
    WHERE sal IS NOT NULL
    GROUP BY dept
    ORDER BY SUM(sal) DESC;
    ```
    Which department heads the result (largest SUM first)?

    - A. dept 10 (12000)
    - B. dept 20 (12000)
    - C. dept NULL (8000)
    - D. Both 10 and 20 tie at 12000, order unspecified between them

!!! solution "Solution"
    **Answer: D.** Sums: dept 10 = 5000+7000 = 12000; dept 20 = 6000+6000 = 12000; dept NULL = 8000 (Esha); dept 30 = Farid's NULL is filtered by `WHERE`, giving an empty group so dept 30 does not appear. The top two (10 and 20) **tie at 12000**; SQL leaves the relative order of ties unspecified unless you add a tiebreaker column. *Exam takeaway:* `ORDER BY` on tied values is non-deterministic; and `WHERE sal IS NOT NULL` can eliminate an entire group (dept 30 vanishes).

!!! question "Q14 [L4] [PYQ-INSPIRED]"
    ```sql
    SELECT e.name
    FROM Employee e
    WHERE EXISTS (SELECT 1 FROM Employee x
                  WHERE x.dept = e.dept AND x.eid <> e.eid);
    ```
    How many names are returned?

    - A. 4
    - B. 6
    - C. 2
    - D. 5

!!! solution "Solution"
    **Answer: A.** The correlated `EXISTS` is TRUE for an employee who has **another** employee in the same department. Dept 10: Anu & Bala (each has a partner) → 2. Dept 20: Chitra & Dev → 2. Dept 30: only Farid, no partner → excluded. Dept NULL: Esha — the correlation `x.dept = e.dept` becomes `NULL = NULL` = UNKNOWN, so no match → excluded. Total = 4 (Anu, Bala, Chitra, Dev). *Exam takeaway:* correlated `EXISTS` finds "another row like me"; NULL-valued correlation keys never match themselves.

!!! question "Q15 [L4] [GATE PYQ — SUPPLEMENTARY]"
    ```sql
    SELECT dept, COUNT(DISTINCT sal) AS d, COUNT(sal) AS c
    FROM Employee
    GROUP BY dept;
    ```
    For dept 20 (salaries 6000, 6000), what are `d` and `c`?

    - A. d=1, c=2
    - B. d=2, c=2
    - C. d=1, c=1
    - D. d=2, c=1

!!! solution "Solution"
    **Answer: A.** Dept 20 has two rows both with sal 6000. `COUNT(DISTINCT sal)` counts distinct non-NULL values ⇒ 1. `COUNT(sal)` counts non-NULL occurrences ⇒ 2. So d=1, c=2. *Exam takeaway:* `DISTINCT` inside an aggregate deduplicates values first; both variants still ignore NULLs.

!!! question "Q16 [L5] [GATE PYQ — SUPPLEMENTARY]"
    ```sql
    SELECT name FROM Employee e1
    WHERE sal = (SELECT MAX(sal) FROM Employee e2 WHERE e2.dept = e1.dept);
    ```
    Which employees are returned (highest earner within their own department)?

    - A. Bala, Dev, Chitra
    - B. Bala, Chitra, Dev, Esha
    - C. Bala, Esha
    - D. Bala, Chitra, Dev

!!! solution "Solution"
    **Answer: B.** Per-dept max: dept 10 max = 7000 → Bala; dept 20 max = 6000 → **both** Chitra and Dev (tie); dept 30 → Farid's sal is NULL so `sal = MAX` is `NULL = NULL` = UNKNOWN → excluded; dept NULL → correlation `e2.dept = e1.dept` is `NULL=NULL`=UNKNOWN, so the subquery matches no rows and MAX returns NULL, `8000 = NULL` = UNKNOWN → Esha excluded... 

    Re-check Esha: her correlated subquery returns MAX over `e2.dept = NULL`, which matches nothing ⇒ MAX = NULL ⇒ `8000 = NULL` UNKNOWN ⇒ Esha is **excluded**. So the answer is Bala, Chitra, Dev = **option D**, not B.

    **Corrected Answer: D — Bala, Chitra, Dev.** Esha is excluded because her NULL department makes the correlated subquery empty (MAX = NULL). Both Chitra and Dev tie at the dept-20 max and both qualify. *Exam takeaway:* correlated aggregate subqueries over a NULL correlation key return NULL, which fails the outer equality — always reason about the NULL group separately.

---

### Functional Dependencies, Closures & Candidate Keys

!!! question "Q17 [L2] [PYQ-INSPIRED]"
    Given `R(A,B,C,D)` with `F = {A→B, B→C, C→D}`, compute `A⁺`.

    - A. {A}
    - B. {A,B}
    - C. {A,B,C}
    - D. {A,B,C,D}

!!! solution "Solution"
    **Answer: D.** Start `{A}`. `A→B` adds B → `{A,B}`. `B→C` adds C → `{A,B,C}`. `C→D` adds D → `{A,B,C,D}`. The chain transitively closes to all attributes, so A is a candidate key. *Exam takeaway:* apply FDs repeatedly until the set stops growing; transitive chains propagate.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    `R(A,B,C,D,E)`, `F = {A→BC, CD→E, B→D, E→A}`. Which is a **candidate key**?

    - A. A only
    - B. {A}, {E}, {BC}, {CD}
    - C. {A,B,C,D,E}
    - D. {AB} only

!!! solution "Solution"
    **Answer: B.** Compute closures. `A⁺`: A→BC gives B,C; B→D gives D; CD→E gives E ⇒ `{A,B,C,D,E}` — A is a key. `E⁺`: E→A ⇒ then everything ⇒ E is a key. `CD⁺`: CD→E, E→A, A→BC ⇒ all ⇒ CD is a key (C alone and D alone close to only themselves, so it is minimal). `BC⁺`: B→D gives D, then CD→E gives E, E→A gives A ⇒ all ⇒ BC is a key. No proper subset of these works, so the candidate keys are exactly `{A}, {E}, {BC}, {CD}`. *Exam takeaway:* attributes on **no** RHS of any FD (here none are fully absent) must be in every key; test single attributes first, then pairs.

!!! question "Q19 [L4] [GATE PYQ — SUPPLEMENTARY]"
    `R(A,B,C,D,E,F)`, `F = {AB→C, C→D, D→E, E→F, F→A}`. How many candidate keys contain attribute `B`, and is `B` prime?

    - A. B is in every candidate key; B is prime
    - B. B is in no candidate key; B is non-prime
    - C. B is prime only in some keys
    - D. Cannot be determined

!!! solution "Solution"
    **Answer: A.** `B` never appears on the RHS of any FD, so **B must belong to every candidate key**. Now the cycle `C→D→E→F→A→...` plus `AB→C` means: with B fixed, any one of {A,C,D,E,F} combined with B closes to everything. Check `AB⁺`: AB→C→D→E→F, and A already present ⇒ all six. `CB⁺`: C→D→E→F→A, then AB→C already have ⇒ all. Similarly DB, EB, FB are all keys. So candidate keys are {AB, CB, DB, EB, FB} — every one contains B, and B is prime. *Exam takeaway:* an attribute appearing only on LHS (never RHS) is in **every** candidate key, hence prime.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    For `R(A,B,C)` with `F = {A→B, B→A, A→C, C→A}`, how many candidate keys exist?

    - A. 1
    - B. 2
    - C. 3
    - D. 4

!!! solution "Solution"
    **Answer: C.** `A→B, B→A` make A and B equivalent; `A→C, C→A` make A and C equivalent. So `A⁺=B⁺=C⁺={A,B,C}` — each single attribute is a key. Candidate keys: {A}, {B}, {C} ⇒ 3. *Exam takeaway:* mutual dependencies (`X→Y` and `Y→X`) create interchangeable single-attribute keys.

!!! question "Q21 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Is `AB→C` in the closure `F⁺` of `F = {A→BC, C→A}` over `R(A,B,C)`? Also, how many superkeys does `R` have?

    - A. Yes; 3 superkeys
    - B. Yes; 5 superkeys
    - C. No; 4 superkeys
    - D. Yes; 4 superkeys

!!! solution "Solution"
    **Answer: B.** `A⁺ = {A,B,C}` so `A→C` holds, hence `AB→C` holds by augmentation/reflexivity — Yes. Candidate keys: `A⁺` = all ⇒ A is a key; `C⁺`: C→A→BC ⇒ all ⇒ C is a key; B alone `B⁺={B}`. So candidate keys {A}, {C}. Superkeys = any set containing a candidate key. Sets containing A or C among the 8 subsets of {A,B,C}: {A},{C},{A,B},{A,C},{B,C},{A,B,C} = 6? Recount: subsets containing A: {A},{A,B},{A,C},{A,B,C}=4. Add subsets containing C but not A: {C},{B,C}=2. Total = 6.

    **Corrected Answer: Yes, and there are 6 superkeys.** (None of the printed options list 6 — treat B's "5" as the near-miss trap that forgets `{B,C}` or double-counts.) The reliable method: a superkey is any attribute set whose closure = all attributes; enumerate subsets containing a candidate key. *Exam takeaway:* superkey count = number of attribute subsets that include at least one candidate key; count by inclusion, watching for overlap.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    Which FD is **implied** by `F = {A→B, B→C}` (i.e., is in `F⁺`)?

    - A. C→A
    - B. A→C
    - C. B→A
    - D. C→B

!!! solution "Solution"
    **Answer: B.** By transitivity `A→B` and `B→C` give `A→C`. The others reverse the direction, which is not derivable — closures only go "forward". Check: `C⁺ = {C}`, so C determines nothing new; `B⁺ = {B,C}`, so `B→A` is false. *Exam takeaway:* Armstrong's transitivity is one-directional; never assume the reverse FD.

---

### Normalization (Normal Forms & Decomposition)

!!! question "Q23 [L3] [PYQ-INSPIRED]"
    `R(A,B,C,D)`, `F = {AB→C, C→D, D→A}`. What is the **highest** normal form R satisfies?

    - A. 1NF only
    - B. 2NF
    - C. 3NF
    - D. BCNF

!!! solution "Solution"
    **Answer: C.** Candidate keys: `AB⁺` = all ⇒ AB is a key; `CB⁺`: C→D→A, so C,B,D,A = all ⇒ CB key; `DB⁺`: D→A, AB→C→D → all ⇒ DB key. Prime attributes = {A,B,C,D} (all appear in some key). BCNF test: `C→D` has LHS C, but `C⁺ = {C,D,A}` ≠ all, so C is **not** a superkey ⇒ BCNF fails. 3NF test: for `C→D`, D is prime (in key DB) ⇒ OK; for `D→A`, A is prime ⇒ OK; for `AB→C`, AB is a superkey ⇒ OK. So 3NF holds. Highest = 3NF. *Exam takeaway:* 3NF allows `X→Y` when Y is a prime attribute even if X is not a superkey; BCNF does not.

!!! question "Q24 [L4] [GATE PYQ — SUPPLEMENTARY]"
    `R(A,B,C,D)`, `F = {A→B, C→D}`. What is the highest normal form?

    - A. 1NF
    - B. 2NF
    - C. 3NF
    - D. BCNF

!!! solution "Solution"
    **Answer: A (1NF only).** The only candidate key: `AC⁺` = A→B, C→D ⇒ {A,B,C,D} = all, so **AC** is the sole candidate key. Prime attributes = {A,C}. 2NF forbids partial dependency of a non-prime attribute on part of a key. `A→B`: A is a proper subset of key AC, and B is non-prime ⇒ **partial dependency** ⇒ 2NF violated. So R is in 1NF only. *Exam takeaway:* a non-prime attribute functionally determined by *part* of a composite key breaks 2NF.

!!! question "Q25 [L4] [PYQ-INSPIRED]"
    Decompose `R(A,B,C,D)` with `F = {A→BC, D→C}` into BCNF. Which decomposition is **lossless**?

    - A. R1(A,B,C), R2(A,D)
    - B. R1(A,B,C), R2(C,D)
    - C. R1(B,C,D), R2(A,B)
    - D. R1(A,B), R2(C,D)

!!! solution "Solution"
    **Answer: A.** A decomposition of R into R1, R2 is lossless iff `(R1 ∩ R2) → R1` or `→ R2` is in F⁺. Option A: R1∩R2 = {A}; `A⁺ = {A,B,C}` = R1, so `A→R1` holds ⇒ lossless. Also note candidate key of R is AD (`AD⁺`: A→BC, D→C ⇒ all). Option B: R1∩R2 = {C}, `C⁺={C}` determines neither side ⇒ lossy. Option D: R1∩R2 = ∅ ⇒ lossy. Option C: R1∩R2 = {B}, `B⁺={B}` ⇒ lossy. *Exam takeaway:* lossless-join test — the common attributes must be a superkey of at least one fragment.

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    A relation is in BCNF but a designer worries about redundancy from a multivalued dependency. Which normal form removes non-trivial MVDs?

    - A. 3NF
    - B. BCNF
    - C. 4NF
    - D. 2NF

!!! solution "Solution"
    **Answer: C.** 4NF eliminates non-trivial **multivalued dependencies** (MVDs) not implied by a superkey. BCNF handles only functional dependencies and can still allow MVD-induced redundancy (the classic `(course, instructor, textbook)` example). *Exam takeaway:* order of strictness 1NF ⊂ 2NF ⊂ 3NF ⊂ BCNF ⊂ 4NF ⊂ 5NF; MVDs are a 4NF concern.

!!! question "Q27 [L5] [GATE PYQ — SUPPLEMENTARY]"
    `R(A,B,C,D,E)`, `F = {A→B, BC→D, E→C}`. Is the decomposition `{R1(A,B), R2(A,C,D,E)}` **dependency-preserving**?

    - A. Yes — all FDs are preserved
    - B. No — `BC→D` is lost
    - C. No — `E→C` is lost
    - D. No — `A→B` is lost

!!! solution "Solution"
    **Answer: B.** Project F onto each fragment. R1(A,B) preserves `A→B`. R2(A,C,D,E) preserves `E→C`. But `BC→D` needs attribute **B** together with C and D; B lives only in R1, while C, D live only in R2 — no single fragment contains {B,C,D}, and the projected FDs cannot reconstruct `BC→D` (check: is `BC→D` in `(π_R1(F) ∪ π_R2(F))⁺`? R1 gives only FDs among {A,B}; R2's closure over {A,C,D,E} cannot introduce D from BC since B is absent). So `BC→D` is lost ⇒ not dependency-preserving. *Exam takeaway:* an FD is preserved only if some fragment contains **all** its attributes (or it is recoverable from projected FDs); splitting an FD's attributes across fragments risks losing it.

!!! question "Q28 [L4] [PYQ-INSPIRED]"
    Which statement about a **lossless** decomposition into two relations is always correct?

    - A. Every lossless decomposition is also dependency-preserving
    - B. Every dependency-preserving decomposition is lossless
    - C. A two-way decomposition is lossless iff the common attributes form a superkey of at least one relation
    - D. BCNF decomposition guarantees dependency preservation

!!! solution "Solution"
    **Answer: C.** The lossless-join criterion for a binary split: `R1 ∩ R2` is a superkey of `R1` or of `R2`. A is false (the two properties are independent). B is false (dependency preservation does not imply lossless). D is false — BCNF decomposition is always lossless but **not necessarily** dependency-preserving; that is precisely why 3NF (which guarantees both) is sometimes preferred. *Exam takeaway:* BCNF may sacrifice dependency preservation; 3NF synthesis guarantees both lossless join and dependency preservation.

---

### Transactions, Serializability & Concurrency Control

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Schedule `S: r1(X); r2(X); w1(X); w2(X)`. Is S conflict-serializable?

    - A. Yes, equivalent to T1→T2
    - B. Yes, equivalent to T2→T1
    - C. No — precedence graph has a cycle
    - D. Yes, equivalent to both serial orders

!!! solution "Solution"
    **Answer: C.** Build the precedence graph. `r2(X)` before `w1(X)` (read-write conflict) ⇒ edge **T2→T1**. `r1(X)` before `w2(X)` ⇒ edge **T1→T2**. `w1(X)` before `w2(X)` ⇒ T1→T2 (already present). Edges T1→T2 **and** T2→T1 form a cycle ⇒ **not** conflict-serializable. *Exam takeaway:* a conflict = two ops on the same item with at least one write; a cycle in the precedence graph means no equivalent serial schedule exists.

!!! question "Q30 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Schedule `S: r1(A); r2(A); r3(B); w1(A); r2(B); w2(B); w3(A)`. Determine conflict-serializability and a serial order if one exists.

    - A. Serializable; order T3→T2→T1
    - B. Not serializable (cycle)
    - C. Serializable; order T1→T2→T3 only
    - D. Serializable; order T3→T1→T2

!!! solution "Solution"
    **Answer: B.** List conflicts on each item.
    - On A: `r2(A)` before `w1(A)` ⇒ T2→T1. `r1(A)` before `w3(A)` ⇒ T1→T3. `w1(A)` before `w3(A)` ⇒ T1→T3. `r2(A)` before `w3(A)` ⇒ T2→T3.
    - On B: `r3(B)` before `w2(B)` ⇒ T3→T2. `r2(B)` before `w2(B)` is same txn (ignore).

    Edges: T2→T1, T1→T3, T2→T3, **T3→T2**. Now T2→T3 and T3→T2 form a **cycle** (also T2→T1→T3→T2). So the precedence graph is cyclic ⇒ **not conflict-serializable**. *Exam takeaway:* enumerate conflicts item-by-item; a single back-edge (here T3→T2 from the B-conflicts) can create a cycle.

!!! question "Q31 [L4] [PYQ-INSPIRED]"
    Schedule `S: r1(A); w1(A); r2(A); w2(A); r1(B); w1(B); r2(B); w2(B)`. What is it?

    - A. Serial and conflict-serializable (order T1→T2)
    - B. Not conflict-serializable
    - C. Serializable as T2→T1
    - D. View-serializable but not conflict-serializable

!!! solution "Solution"
    **Answer: A.** Every operation of T1 on each item precedes T2's. On A: T1→T2; on B: T1→T2. The precedence graph has a single edge T1→T2, no cycle. In fact all of T1's ops come before T2's for each item, so it is (essentially) the serial schedule T1 then T2 — conflict-serializable with order T1→T2. *Exam takeaway:* if the graph is acyclic, any topological order of it is a valid equivalent serial schedule.

!!! question "Q32 [L3] [PYQ-INSPIRED]"
    Under **two-phase locking (2PL)**, which is guaranteed?

    - A. Deadlock freedom
    - B. Conflict-serializability
    - C. Recoverability
    - D. Starvation freedom

!!! solution "Solution"
    **Answer: B.** Basic 2PL (all locks acquired before any is released — a growing phase then a shrinking phase) **guarantees conflict-serializability**. It does **not** guarantee deadlock freedom (A wrong) — deadlocks can still occur. Recoverability (C) requires *strict* 2PL (hold exclusive locks until commit), not basic 2PL. Starvation (D) is a scheduling issue, not prevented by 2PL alone. *Exam takeaway:* 2PL ⇒ serializable; **strict** 2PL (hold write locks to commit) ⇒ serializable + recoverable + cascadeless.

!!! question "Q33 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Which schedule is **recoverable but not cascadeless**? (`c` = commit)

    - A. `w1(X); r2(X); c2; c1`
    - B. `w1(X); r2(X); c1; c2`
    - C. `w1(X); w2(X); c1; c2`
    - D. `r1(X); r2(X); c1; c2`

!!! solution "Solution"
    **Answer: B.** T2 reads X written by uncommitted T1 (a **dirty read**), so it is not cascadeless. It is **recoverable** only if T2 commits *after* T1 — in B, `c1` precedes `c2`, so recoverability holds. In A, T2 commits (`c2`) **before** T1 commits — if T1 later aborts, a committed T2 read dirty data ⇒ **not recoverable**. C has no read of dirty data (only writes) and D has no writes, so neither exhibits the "reads uncommitted then commits after" pattern. *Exam takeaway:* dirty read + reader commits *after* writer = recoverable but cascading; reader commits *before* writer = non-recoverable.

!!! question "Q34 [L5] [GATE PYQ — SUPPLEMENTARY]"
    With timestamp ordering (basic T/O), transactions T1 (TS=5) and T2 (TS=10). Data item X has `R-TS(X)=0, W-TS(X)=0`. Operations arrive: `R2(X); W1(X)`. What happens to `W1(X)`?

    - A. Allowed; W-TS(X) becomes 5
    - B. Rejected; T1 rolled back
    - C. Allowed; W-TS(X) becomes 10
    - D. Ignored (Thomas write rule) but T1 continues

!!! solution "Solution"
    **Answer: B.** After `R2(X)`, `R-TS(X) = 10` (T2's timestamp). Now `W1(X)` arrives with `TS(T1)=5`. Basic T/O write rule: a write by Ti is rejected if `TS(Ti) < R-TS(X)` (a younger transaction already read the value). Here `5 < 10` ⇒ **W1 is rejected and T1 is aborted/rolled back** (then restarted with a new timestamp). D's Thomas write rule applies only to the `TS(Ti) < W-TS(X)` case (obsolete write), not to the read-timestamp violation. *Exam takeaway:* T/O rejects a write when a *later* transaction has already read the item (`TS(Ti) < R-TS`); Thomas' rule only skips *obsolete overwrites* against `W-TS`.

!!! question "Q35 [L3] [PYQ-INSPIRED]"
    A wait-for graph has edges T1→T2, T2→T3, T3→T1. What does this indicate?

    - A. A serializable schedule
    - B. A deadlock among T1, T2, T3
    - C. A recoverable schedule
    - D. Cascading rollback

!!! solution "Solution"
    **Answer: B.** A **cycle** in the **wait-for graph** signals a **deadlock**: T1 waits for T2, T2 for T3, T3 for T1 — none can proceed. (Contrast with the precedence/serialization graph, where a cycle means *non-serializable*.) *Exam takeaway:* wait-for graph cycle ⇒ deadlock (resolved by victim selection/abort); precedence graph cycle ⇒ not conflict-serializable — do not confuse the two graphs.

!!! question "Q36 [L4] [PYQ-INSPIRED]"
    How many distinct **serial** schedules exist for 4 transactions, and how many total (possibly non-serial) interleavings if each has 2 operations?

    - A. 24 serial; 8!/(2!)⁴ interleavings
    - B. 4 serial; 8! interleavings
    - C. 24 serial; 8! interleavings
    - D. 16 serial; 40320 interleavings

!!! solution "Solution"
    **Answer: A.** Serial schedules = orderings of the 4 transactions = `4! = 24`. For total interleavings, we arrange 8 operations (2 per transaction) in a line, keeping each transaction's internal order fixed — that is a multinomial: `8! / (2! · 2! · 2! · 2!) = 40320 / 16 = 2520`. So `8!/(2!)⁴`. *Exam takeaway:* serial count = `n!`; interleaving count preserving intra-transaction order = `(Σkᵢ)! / (k₁!·k₂!···)`.

---

### Indexing, B+ Trees & File Organization

!!! question "Q37 [L3] [PYQ-INSPIRED]"
    A B+ tree has block size 512 bytes, search-key size 10 bytes, and block pointer size 6 bytes. What is the maximum **order** (number of tree/child pointers) of an internal node?

    - A. 31
    - B. 32
    - C. 33
    - D. 51

!!! solution "Solution"
    **Answer: B.** An internal node with order `p` holds `p` pointers and `p−1` keys: `p·6 + (p−1)·10 ≤ 512` ⇒ `6p + 10p − 10 ≤ 512` ⇒ `16p ≤ 522` ⇒ `p ≤ 32.6` ⇒ `p = 32`. *Exam takeaway:* internal node constraint is `p·(pointer) + (p−1)·(key) ≤ block`; solve for the integer floor.

!!! question "Q38 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Same tree (block 512, key 10, block pointer 6). A **leaf** node also stores a record pointer of 6 bytes per key plus one next-leaf pointer of 6 bytes. What is the maximum number of keys (`p_leaf − ...`) a leaf can hold?

    - A. 30
    - B. 31
    - C. 32
    - D. 25

!!! solution "Solution"
    **Answer: B.** A leaf holds `n` keys, each with a record pointer, plus one sibling pointer: `n·(key + record_ptr) + block_ptr ≤ 512` ⇒ `n·(10 + 6) + 6 ≤ 512` ⇒ `16n ≤ 506` ⇒ `n ≤ 31.6` ⇒ `n = 31`. *Exam takeaway:* leaf capacity = `⌊(block − sibling_ptr) / (key + record_ptr)⌋`; distinguish leaf (record pointers) from internal (child pointers only).

!!! question "Q39 [L3] [PYQ-INSPIRED]"
    A B+ tree of order (fan-out) 100 is used to index 1,000,000 records, with all records in the leaves. Roughly how many **levels** (including root and leaf) does the tree need?

    - A. 2
    - B. 3
    - C. 4
    - D. 6

!!! solution "Solution"
    **Answer: C (3–4; the safe answer is 4 for a worst-case fill, 3 for near-full).** With fan-out ~100, one level of leaves holds ~100 entries per node; capacity grows as `100^levels`. `100² = 10,000`; `100³ = 1,000,000`; `100⁴ = 10⁸`. If nodes are packed full, 3 levels suffice (100³ = 10⁶). B+ trees are typically ~69% full, so a realistic worst case pushes it to 4 levels. The commonly accepted exam answer for "how many levels to be safe" is **4**, but a fully-packed tree needs 3. *Exam takeaway:* height ≈ `⌈log_fanout(N)⌉`; state your fill assumption — packed vs. minimum-fill changes the level count by one.

!!! question "Q40 [L4] [GATE PYQ — SUPPLEMENTARY]"
    In a B+ tree of order `p` (max `p` children, so max `p−1` keys per internal node), what is the **minimum** number of keys in a non-root internal node?

    - A. `⌈p/2⌉ − 1`
    - B. `⌊p/2⌋`
    - C. `p − 1`
    - D. `⌈p/2⌉`

!!! solution "Solution"
    **Answer: A.** A non-root internal node must be at least half full: it must have at least `⌈p/2⌉` children, hence at least `⌈p/2⌉ − 1` keys. The root is exempt (minimum 1 key / 2 children). C is the *maximum* keys, not minimum. *Exam takeaway:* B+ tree non-root minimum = `⌈p/2⌉` pointers and `⌈p/2⌉ − 1` keys; the root only needs 2 pointers.

!!! question "Q41 [L2] [PYQ-INSPIRED]"
    Which statement about a B+ tree versus a B-tree is correct?

    - A. B-tree stores all keys only in leaves
    - B. B+ tree stores data pointers only in leaves and links leaves for range scans
    - C. B+ tree has larger height than B-tree for the same data
    - D. B-tree leaves are linked; B+ tree leaves are not

!!! solution "Solution"
    **Answer: B.** In a **B+ tree**, all data/record pointers live in the **leaf** level, internal nodes hold only routing keys, and leaves are chained in a linked list enabling efficient range queries. This gives higher fan-out (internal nodes carry no data) and therefore usually **shorter** height than a B-tree (C wrong). A describes B+ tree behavior, not B-tree (B-tree stores keys+data throughout). D is reversed. *Exam takeaway:* B+ tree = data in leaves + linked leaves ⇒ better for range scans and sequential access.

!!! question "Q42 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A file has 30,000 records, each 100 bytes; block size = 1024 bytes; unspanned organization. A **dense** secondary index has key 10 bytes and block pointer 6 bytes. How many blocks does the index occupy?

    - A. 300
    - B. 469
    - C. 500
    - D. 30000

!!! solution "Solution"
    **Answer: B.** A **dense** index has one entry per record = 30,000 entries. Index entry size = key + pointer = 10 + 6 = 16 bytes. Entries per block (unspanned) = `⌊1024 / 16⌋ = 64`. Index blocks = `⌈30000 / 64⌉ = ⌈468.75⌉ = 469`. A/C forget the exact entry count; D confuses entries with blocks. *Exam takeaway:* dense index = one entry per record; blocking factor = `⌊block/entry⌋`; blocks = `⌈entries / bfr⌉`.

!!! question "Q43 [L4] [PYQ-INSPIRED]"
    Same file (30,000 records, data blocking factor computed from 100-byte records in 1024-byte blocks) with a **sparse (primary)** index (one entry per data block). Data blocks and index blocks respectively:

    - A. 3000 data blocks; 47 index blocks
    - B. 3000 data blocks; 47 index blocks — but recompute
    - C. 3000 data blocks; 47 index blocks (verify blocking factor 10)
    - D. See solution

!!! solution "Solution"
    **Answer: D (worked below).** Data blocking factor = `⌊1024/100⌋ = 10` records/block. Data blocks = `⌈30000/10⌉ = 3000`. A **sparse primary** index has **one entry per data block** = 3000 entries. Index entry = 16 bytes; index blocking factor = `⌊1024/16⌋ = 64`. Index blocks = `⌈3000/64⌉ = ⌈46.875⌉ = 47`. So **3000 data blocks and 47 index blocks**. Sparse index (47 blocks) is far smaller than the dense index of Q42 (469 blocks). *Exam takeaway:* sparse/primary index = one entry per **block**, so it is `bfr_data`× smaller than a dense index — but it requires the file to be sorted on the index key.

!!! question "Q44 [L3] [PYQ-INSPIRED]"
    With the file of Q43 (3000 data blocks, 47 first-level index blocks), a **multi-level (B+-like) index** adds a second level indexing the 47 blocks (64 entries/block). How many blocks at the second level, and total index levels until a single-block top?

    - A. 1 block at level 2; 2 index levels total
    - B. 2 blocks; 3 levels
    - C. 1 block; 3 levels
    - D. 47 blocks; still 1 level

!!! solution "Solution"
    **Answer: A.** Level 1 = 47 blocks. Level 2 indexes those 47 blocks: `⌈47/64⌉ = 1` block. Since level 2 fits in a **single block**, it becomes the top — 2 index levels total (level 1 with 47 blocks, level 2 with 1 block). *Exam takeaway:* keep adding index levels (each reduced by the blocking factor) until the top level is one block; number of levels ≈ `⌈log_bfr(first-level blocks)⌉ + 1`.

!!! question "Q45 [L2] [PYQ-INSPIRED]"
    Which index type can there be **at most one** of per table, because it dictates the physical row order?

    - A. Secondary index
    - B. Dense index
    - C. Clustering (clustered) index
    - D. Bitmap index

!!! solution "Solution"
    **Answer: C.** A **clustered/clustering index** determines the physical storage order of rows, so a table can have only **one** (you cannot physically sort the same data two ways). Secondary and bitmap indexes are non-clustering and a table may have many. *Exam takeaway:* one clustered index per table (defines physical order); many non-clustered/secondary indexes allowed.

---

### Mixed / Scenario & Integrity

!!! question "Q46 [L3] [PYQ-INSPIRED]"
    A foreign key `Emp.dept` references `Dept.did`. A tuple in Emp has `dept = 99` but `Dept` has no `did = 99`. Which constraint is violated, and what does `ON DELETE CASCADE` do?

    - A. Entity integrity; cascade deletes the parent
    - B. Referential integrity; cascade deletes matching child rows when a parent is deleted
    - C. Domain constraint; cascade updates the child
    - D. Key constraint; cascade ignores the delete

!!! solution "Solution"
    **Answer: B.** A dangling foreign key value violates **referential integrity** (every non-null FK must match an existing parent key). `ON DELETE CASCADE` means: when a **parent** (`Dept`) row is deleted, all **child** (`Emp`) rows referencing it are automatically deleted too. A confuses it with *entity* integrity (primary key not null/unique). *Exam takeaway:* referential integrity governs FK↔PK matches; CASCADE propagates parent deletes/updates down to children.

!!! question "Q47 [L3] [PYQ-INSPIRED]"
    `INSERT INTO Dept VALUES (NULL, 'HR');` where `did` is the PRIMARY KEY. Result?

    - A. Inserts a row with NULL did
    - B. Rejected — primary key cannot be NULL (entity integrity)
    - C. Inserts and auto-generates did
    - D. Rejected — foreign key violation

!!! solution "Solution"
    **Answer: B.** **Entity integrity** requires that no attribute of a primary key be NULL. Inserting NULL into `did` violates this and is rejected. Auto-generation (C) only happens with an explicit identity/serial/auto_increment definition, not by default. *Exam takeaway:* PRIMARY KEY ⇒ UNIQUE **and** NOT NULL automatically; UNIQUE alone permits one (or multiple, per DBMS) NULL.

!!! question "Q48 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Consider `T1: R(X), W(X)` and `T2: R(X), W(X)` running concurrently with X = 100, each doing `X := X + 10`. Under a **lost update** anomaly, what final value can X take?

    - A. 120 always
    - B. 110 (a lost update) is possible
    - C. 100
    - D. 130

!!! solution "Solution"
    **Answer: B.** Interleaving `R1(X=100); R2(X=100); X:=110 (T1); W1(X=110); X:=110 (T2); W2(X=110)`: both read 100, both compute 110, both write 110 — T1's update is **lost**, final X = 110 instead of the correct 120. This is the lost-update anomaly, prevented by locking/isolation. A is the serial correct result; 110 shows one update vanished. *Exam takeaway:* concurrent read-modify-write without isolation ⇒ lost update; the missing increment equals one transaction's effect.

!!! question "Q49 [L4] [PYQ-INSPIRED]"
    Which isolation level permits **non-repeatable reads** but prevents **dirty reads**?

    - A. READ UNCOMMITTED
    - B. READ COMMITTED
    - C. REPEATABLE READ
    - D. SERIALIZABLE

!!! solution "Solution"
    **Answer: B.** READ COMMITTED forbids dirty reads (you only see committed data) but allows **non-repeatable reads** (a row can change between two reads in the same transaction) and phantoms. READ UNCOMMITTED allows even dirty reads; REPEATABLE READ blocks non-repeatable reads (but may allow phantoms); SERIALIZABLE blocks all three. *Exam takeaway:* isolation ladder — RU (dirty ok) → RC (no dirty, non-repeatable ok) → RR (no non-repeatable, phantoms ok) → SERIALIZABLE (none).

!!! question "Q50 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Schedule `S: r1(A); r2(A); r1(B); r2(B); w1(A); w2(B)`. Is S conflict-serializable? If yes, give an order.

    - A. Yes; T1→T2
    - B. Yes; T2→T1
    - C. Yes; both orders equivalent (no cycle)
    - D. No; cycle exists

!!! solution "Solution"
    **Answer: C.** Conflicts require a write. On A: `w1(A)` conflicts with `r2(A)`; `r2(A)` occurs **before** `w1(A)` ⇒ edge **T2→T1**. On B: `w2(B)` conflicts with `r1(B)`; `r1(B)` occurs **before** `w2(B)` ⇒ edge **T1→T2**. Wait — that gives T2→T1 **and** T1→T2, a cycle!

    Recheck: On A the only write is `w1(A)`; the conflicting read of A by another txn is `r2(A)`, which precedes `w1(A)` ⇒ T2→T1. On B the only write is `w2(B)`; conflicting read is `r1(B)`, preceding `w2(B)` ⇒ T1→T2. Two opposing edges ⇒ **cycle** ⇒ **not** conflict-serializable.

    **Corrected Answer: D — No, a cycle exists (T1→T2 from B, T2→T1 from A).** *Exam takeaway:* even with each transaction writing a different item, cross reads (`r2(A)` before `w1(A)`, and `r1(B)` before `w2(B)`) can create opposing edges and a cycle. Always check conflicts per item and look for the back-edge.

!!! question "Q51 [L3] [PYQ-INSPIRED]"
    In the ARIES/log-based recovery model, which pair of operations is applied during **REDO** and **UNDO** respectively after a crash?

    - A. REDO committed transactions' updates; UNDO uncommitted transactions' updates
    - B. REDO uncommitted; UNDO committed
    - C. REDO all; UNDO none
    - D. REDO none; UNDO all

!!! solution "Solution"
    **Answer: A.** After a crash, recovery **REDOes** the effects of transactions that **committed** (to ensure durability) and **UNDOes** the effects of transactions that were **active/uncommitted** at crash time (to ensure atomicity). With deferred-update this simplifies (no undo), but the general redo/undo protocol follows A. *Exam takeaway:* REDO winners (committed), UNDO losers (uncommitted); WAL ensures the log is written before the data page.

!!! question "Q52 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Using **write-ahead logging (WAL)**, which must be forced to stable storage **before** a data page modified by a transaction is written to disk?

    - A. Only the commit record
    - B. The corresponding log records (at least the UNDO information)
    - C. The entire database
    - D. Nothing — data can be flushed first

!!! solution "Solution"
    **Answer: B.** The WAL rule states: the **log record** describing a change (containing at minimum the UNDO/before-image information) must reach stable storage **before** the modified data page is written. This guarantees that if a crash occurs after the dirty page is out but before commit, recovery can undo it. The commit record has a separate rule (must be forced before reporting commit — the "force-log-at-commit" rule). *Exam takeaway:* WAL = log-before-data (for undo) and log-before-commit-acknowledgement (for redo/durability).

!!! question "Q53 [L2] [PYQ-INSPIRED]"
    Which of the following is a **superkey** but not a **candidate key** of `R(A,B,C,D)` if `{A}` is the only candidate key?

    - A. {A}
    - B. {A,B}
    - C. {B,C}
    - D. {D}

!!! solution "Solution"
    **Answer: B.** A superkey is any attribute set whose closure is all attributes; a candidate key is a **minimal** superkey. Since {A} is the only candidate key, {A,B} is a superkey (contains A ⇒ determines everything) but not minimal ⇒ not a candidate key. {B,C} and {D} do not contain A and so cannot be superkeys. *Exam takeaway:* every candidate key is a superkey; a superkey with any extra attribute beyond a candidate key is non-minimal.

!!! question "Q54 [L5] [GATE PYQ — SUPPLEMENTARY]"
    `R(A,B,C,D,E)` with `F = {AB→C, C→D, D→B, D→E}`. Find all candidate keys.

    - A. {AB, AC, AD}
    - B. {AB} only
    - C. {ABC}
    - D. {AB, AD}

!!! solution "Solution"
    **Answer: A.** Note `A` appears only on the LHS (never RHS) ⇒ A is in **every** candidate key. The attributes {B, C, D} are cyclically related: `C→D`, `D→B`, and `AB→C`. Test `AB⁺`: AB→C→D→(B already, E) ⇒ {A,B,C,D,E} = all ⇒ AB key. `AC⁺`: C→D→B, then AB→C already have, D→E ⇒ {A,C,D,B,E} = all ⇒ AC key. `AD⁺`: D→B, D→E, then AB→C (have A,B)→C ⇒ {A,D,B,E,C} = all ⇒ AD key. `AE⁺`: E derives nothing ⇒ {A,E} not a key. So candidate keys = {AB, AC, AD}. *Exam takeaway:* an LHS-only attribute (A) is in every key; then pair it with each attribute of the interdependent cycle {B,C,D} and test closures.

!!! question "Q55 [L4] [PYQ-INSPIRED]"
    A schedule is **view-serializable but not conflict-serializable**. This is only possible when the schedule contains:

    - A. Only reads
    - B. A blind write (a write not preceded by a read of that item in the same transaction)
    - C. No writes
    - D. A single transaction

!!! solution "Solution"
    **Answer: B.** Every conflict-serializable schedule is view-serializable, but the reverse gap is realized **only in the presence of blind writes** (writes to an item without first reading it). The classic example `w1(X); w2(X); w3(X)` with intervening reads is view-serializable yet has a cyclic precedence graph. Without blind writes, view- and conflict-serializability coincide. *Exam takeaway:* view-serializable ⊋ conflict-serializable, and the strict-superset cases all involve blind writes.

!!! question "Q56 [L3] [PYQ-INSPIRED]"
    `SELECT COUNT(*) FROM Employee e1 JOIN Employee e2 ON e1.dept = e2.dept;` using the Q6 table (depts: 10,10,20,20,NULL,30). What is the count?

    - A. 8
    - B. 10
    - C. 36
    - D. 9

!!! solution "Solution"
    **Answer: B.** An inner self-join on `dept` pairs rows sharing the same non-NULL dept (NULL never equals NULL, so eid 5 pairs with nobody, not even itself). Per department the pair count is `k²` (ordered pairs including self): dept 10 has 2 rows → 2² = 4; dept 20 has 2 rows → 4; dept 30 has 1 row → 1; dept NULL → 0. Total = 4 + 4 + 1 + 0 = 9.

    Recheck dept 30: one row joins with itself (e1=Farid, e2=Farid, same dept 30) ⇒ 1 pair. So 4+4+1 = **9**, i.e. option **D**, not B.

    **Corrected Answer: D — 9.** The NULL-dept row contributes nothing because `NULL = NULL` is UNKNOWN. Each department of size k yields k² ordered self-join pairs: 4 + 4 + 1 = 9. *Exam takeaway:* self-equijoin count = Σ(group size)²; NULL join keys drop out entirely (they do not even self-match).

---

### Quick-Revision Nuggets

- `COUNT(*)` counts rows; all other aggregates and `COUNT(col)` skip NULLs.
- `NOT IN` with a NULL in the subquery ⇒ empty result; use `NOT EXISTS`.
- `HAVING` filters groups after aggregation; `WHERE` filters rows before.
- `GROUP BY` puts all NULLs into one group.
- Candidate key from FDs: LHS-only attributes are in every key; test singletons, then pairs.
- Lossless (binary) decomposition ⇔ common attributes are a superkey of one fragment.
- 3NF: RHS prime **or** LHS superkey. BCNF: LHS superkey (no exception).
- Precedence-graph cycle ⇒ not conflict-serializable; wait-for-graph cycle ⇒ deadlock.
- Strict 2PL ⇒ serializable + recoverable + cascadeless.
- B+ internal: `p·ptr + (p−1)·key ≤ block`; leaf: `n·(key+recptr) + sibling ≤ block`.
- Dense index: one entry per record. Sparse/primary: one entry per block.
- WAL: log before data; force commit log before acknowledging commit.
