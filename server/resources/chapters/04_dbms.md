# CHAPTER 4 — DATABASE MANAGEMENT SYSTEMS

A database is where an organisation keeps its *facts* — employees, salaries, orders, seat bookings — and a **Database Management System (DBMS)** is the software that stores those facts safely, lets many people read and change them at the same time, answers questions about them quickly, and never loses them even when the power fails. This chapter builds DBMS from the ground up: how a database is organised (architecture), how we *design* one (ER model, normalization), how we *ask questions* of it (relational algebra and SQL), and how the engine keeps everything correct when hundreds of users hit it at once (transactions, concurrency control, recovery) and finds rows fast (indexing, B/B+ trees). Everything is taught from first principles with worked examples, verified SQL outputs, ASCII diagrams, exam traps, and a large graded question bank. You should be able to learn DBMS from this text alone.

Throughout the chapter we use one small running database so every query has a concrete answer you can check by hand.

```text
DEPARTMENT
+--------+----------+-----------+
| DeptId | DName    | Location  |
+--------+----------+-----------+
|   10   | HR       | Delhi     |
|   20   | Finance  | Mumbai    |
|   30   | IT       | Bangalore |
|   40   | Sales    | Chennai   |
+--------+----------+-----------+

EMPLOYEE
+-----+---------+--------+--------+-----+-------+
| EId | EName   | Salary | DeptId | Age | MgrId |
+-----+---------+--------+--------+-----+-------+
|  1  | Amit    | 50000  |   10   |  30 | NULL  |
|  2  | Bhavna  | 60000  |   20   |  35 |   1   |
|  3  | Chetan  | 55000  |   10   |  28 |   1   |
|  4  | Deepa   | 70000  |   30   |  40 |   2   |
|  5  | Esha    | 45000  |   30   |  26 |   4   |
|  6  | Farhan  | 80000  |  NULL  |  45 |   2   |
+-----+---------+--------+--------+-----+-------+
```

Note the deliberate features: department **40 (Sales)** has no employees, employee **6 (Farhan)** has no department (`DeptId = NULL`), and `MgrId` is a self-reference into EMPLOYEE (Amit is nobody's subordinate, so his manager is NULL). These "edge cases" are exactly where exam questions live.

---

## 4.1 DBMS Fundamentals and Architecture

### 4.1.1 What is it?

A **DBMS** is a collection of programs that lets you **define**, **construct**, **manipulate**, and **share** a database among many users and applications. "Define" means describing the structure (tables, types, constraints). "Construct" means storing the actual data on disk. "Manipulate" means querying and updating. "Share" means controlling who sees and changes what, concurrently.

### 4.1.2 Why do we need it? (the problem it solves)

Before databases, applications stored data in ordinary **files** (the *file-processing system*). That approach has serious problems, and every one of these problems is a feature the DBMS was invented to fix:

| Problem in file systems | What it means | How DBMS fixes it |
|---|---|---|
| **Data redundancy** | Same fact stored in many files | Central schema, normalization |
| **Data inconsistency** | Copies disagree after an update | One authoritative copy + constraints |
| **Difficulty accessing data** | Every new question needs a new program | Declarative query language (SQL) |
| **Data isolation** | Data scattered across formats | Uniform data model |
| **Integrity problems** | No enforced rules (e.g. salary ≥ 0) | Integrity constraints |
| **Atomicity problems** | Half-finished updates on crash | Transactions (all-or-nothing) |
| **Concurrent-access anomalies** | Two users corrupt shared data | Concurrency control |
| **Security problems** | Everyone sees everything | Authorization / views |

### 4.1.3 Intuition / analogy

Think of a DBMS like a **library with a smart librarian**. The books are the data. Without a librarian, you would wander the shelves (files) hoping to find a book. The librarian (DBMS) keeps a catalogue (schema + indexes), enforces rules ("no more than 3 books per member" = constraints), hands out books to many members at once without two people walking off with the same copy (concurrency control), and can rebuild the catalogue after a fire from the borrowing log (recovery).

### 4.1.4 The three-schema (ANSI/SPARC) architecture

The single most important architectural idea is **data abstraction** through three levels. Each level hides complexity from the one above it.

```text
        +--------------------------------------------------+
 VIEW   |  External schema (user views)                    |  <- what each user sees
 LEVEL  |  e.g. "IT staff names only", "payroll totals"    |
        +--------------------------------------------------+
                         ^   logical data independence
        +--------------------------------------------------+
 LOGICAL|  Conceptual schema (community view)              |  <- all tables, columns,
 LEVEL  |  EMPLOYEE(EId, EName, Salary, DeptId, ...)       |     relationships, constraints
        +--------------------------------------------------+
                         ^   physical data independence
        +--------------------------------------------------+
 PHYSICAL|  Internal schema (storage)                      |  <- files, pages, indexes,
 LEVEL  |  B+ tree on EId, records packed in 8KB pages      |     compression, layout
        +--------------------------------------------------+
```

- **Physical (internal) level**: *how* data is physically stored — file organisation, indexes, byte layout.
- **Logical (conceptual) level**: *what* data is stored and the relationships — the tables and columns. The DBA works here.
- **View (external) level**: the part of the database a particular user group sees. Hides the rest for simplicity and security.

**Data independence** = the ability to change one level without changing the level above it.

- **Logical data independence**: change the conceptual schema (add a column, split a table) without changing external views/applications. Harder to achieve.
- **Physical data independence**: change the internal schema (add an index, reorganise files) without changing the conceptual schema. Easier to achieve.

!!! trap "COMMON EXAM TRAP"
    **Physical vs Logical data independence — which is harder?** *Logical* data independence is harder to achieve because user application programs depend heavily on the logical structure; changing tables often breaks queries. Physical changes (indexes, storage) are invisible to logical schema, so physical independence is easier. Exam MCQs love "Which is more difficult to achieve?" → answer: **logical**.

### 4.1.5 Data models, schema vs instance, languages

- **Data model**: a set of concepts to describe structure + operations + constraints. Examples: relational, ER, object-oriented, hierarchical, network, semi-structured (XML/JSON).
- **Schema**: the *description/design* of the database (the column headers, the plan). Changes rarely. Also called *intension*.
- **Instance (state)**: the *actual data* in the database at a moment in time. Changes constantly. Also called *extension*.

- **DDL** (Data Definition Language): defines schema — `CREATE`, `ALTER`, `DROP`, `TRUNCATE`.
- **DML** (Data Manipulation Language): manipulates data — `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
- **DCL** (Data Control Language): permissions — `GRANT`, `REVOKE`.
- **TCL** (Transaction Control Language): transaction boundaries — `COMMIT`, `ROLLBACK`, `SAVEPOINT`.

The **data dictionary / system catalog** stores metadata (the schema, statistics, users, privileges) — "data about data".

### 4.1.6 DBMS engine components

```text
   Users / Applications / SQL
            |
   +--------v---------+
   |  Query Processor |  parser -> optimizer -> execution engine
   +--------+---------+
            |
   +--------v---------+     +------------------+
   | Storage Manager  |<--->| Transaction Mgr  | (concurrency + recovery)
   | (buffer, files,  |     +------------------+
   |  indexes, auth)  |
   +--------+---------+
            |
      +-----v------+
      |  Disk      |  data files, data dictionary, indexes, log
      +------------+
```

- **Query processor**: parses SQL, the **optimizer** picks the cheapest execution plan, the **execution engine** runs it.
- **Storage manager**: buffer manager (caches disk pages in RAM), file manager, authorization + integrity manager, transaction manager.
- **DBA (Database Administrator)**: defines schema, grants authority, tunes performance.

!!! important "IMPORTANT TO REMEMBER"
    - Three levels: **physical → logical → view** (bottom to top). Independence = change lower without disturbing upper.
    - **Logical** data independence is *harder* than **physical**.
    - Schema = design (rare change); Instance = data (frequent change).
    - DDL/DML/DCL/TCL keywords — memorise the buckets (see §4.4.8).
    - The **query optimizer** is the module that chooses the execution plan; the **data dictionary** stores metadata.

---

## 4.2 The Entity-Relationship (ER) Model

### 4.2.1 What is it? Why do we need it?

The **ER model** is a *high-level, diagrammatic* way to design a database before you write any tables. It answers: what real-world "things" do we track, what facts describe them, and how are they related? You need it because jumping straight to tables usually produces redundancy and missed relationships. ER is the blueprint; the relational schema is the building.

### 4.2.2 Core building blocks

- **Entity**: a real-world object distinguishable from others (an employee, a department). Drawn as a **rectangle**.
  - **Entity set**: a collection of similar entities (all employees).
  - **Strong entity**: has its own key attribute. **Weak entity**: cannot be identified by its own attributes alone; depends on a strong ("identifying/owner") entity through an **identifying relationship**. Drawn as a **double rectangle**; its key is a **partial key** (dashed underline) combined with the owner's key.
- **Attribute**: a property of an entity. Drawn as an **ellipse**. Types:

| Attribute type | Meaning | Example | Notation |
|---|---|---|---|
| Simple (atomic) | Cannot be divided | Age | plain ellipse |
| Composite | Divisible into parts | Name → (First, Last) | ellipse with sub-ellipses |
| Single-valued | One value per entity | DateOfBirth | plain ellipse |
| Multivalued | Many values per entity | PhoneNumbers | double ellipse |
| Derived | Computed from others | Age (from DOB) | dashed ellipse |
| Key | Uniquely identifies | EId | underlined |

- **Relationship**: an association among entities (an employee *works-in* a department). Drawn as a **diamond**.
  - **Degree**: number of entity sets in the relationship — unary (recursive), binary, ternary.
  - **Recursive (unary) relationship**: an entity set related to itself, e.g. EMPLOYEE *manages* EMPLOYEE (roles: manager / subordinate).

### 4.2.3 Cardinality and participation constraints

**Cardinality ratio** limits *how many* entities of one set relate to the other. For a binary relationship R between A and B:

| Ratio | Meaning | Example |
|---|---|---|
| **1 : 1** | Each A with at most one B and vice versa | Employee — manages — Department (each dept has 1 manager) |
| **1 : N** | One A relates to many B; each B to one A | Department — has — Employees |
| **M : N** | Many-to-many both directions | Employee — works-on — Project |

**Participation constraint** = whether *every* entity must participate:
- **Total participation** (double line): every entity of the set must be in at least one relationship (a weak entity always has total participation in its identifying relationship). Denotes *mandatory*.
- **Partial participation** (single line): participation is optional.

```text
  ER fragment: EMPLOYEE works-in DEPARTMENT (1 dept : many employees)

   +-----------+        /\        =============
   | EMPLOYEE  |=======<  >======= DEPARTMENT ||   ('=' double line = total)
   +-----------+   N    \/  works   =============
                        in   1
   Every employee must belong to a dept  => EMPLOYEE side is total.
   A dept may have zero employees        => DEPARTMENT side is partial.
```

**(min, max) notation**: an alternative that writes a pair on each edge. `(1,1)` on the EMPLOYEE edge means each employee participates minimum 1, maximum 1 time.

!!! trap "COMMON EXAM TRAP"
    In **(min, max)** notation the numbers are placed on the **opposite** intuition from the arrow-style cardinality. Also, *total participation* and *cardinality* are **independent**: 1:N tells you the count, total/partial tells you whether zero is allowed. A relationship can be 1:N with total participation on the N-side.

### 4.2.4 Specialisation, generalisation, aggregation

- **Generalisation** (bottom-up): combine several entity sets into a higher-level one (CAR, TRUCK → VEHICLE). "is-a".
- **Specialisation** (top-down): split a higher entity into subclasses (EMPLOYEE → MANAGER, ENGINEER).
- **Aggregation**: treat a relationship (with its entities) as a single higher-level entity so it can participate in another relationship. Used to model "a relationship of a relationship".
- Constraints on generalisation: **disjoint vs overlapping** (can an entity be in more than one subclass?), **total vs partial** (must every superclass entity be in some subclass?).

### 4.2.5 ER-to-Relational mapping (the algorithm)

This is heavily examined. Follow the steps:

1. **Strong entity** → one table with all simple attributes; choose the key attribute as primary key. Composite attribute → include only its leaf components. Multivalued attribute → *separate* table {entity-key, value} with composite PK.
2. **Weak entity** → table containing its own (partial-key) attributes **plus the primary key of the owner** as a foreign key; PK = owner-key + partial-key.
3. **1:1 relationship** → put the primary key of one side as a foreign key in the other (prefer the side with **total participation**, to avoid NULLs). Can also merge into one table.
4. **1:N relationship** → put the PK of the "1" side as a foreign key in the "N"-side table (**foreign key goes on the many side**). No new table needed.
5. **M:N relationship** → **new relationship table** containing the PKs of both sides (as FKs) forming a composite PK, plus any relationship attributes.
6. **Multivalued attribute** → its own table (see step 1).
7. **n-ary relationship** → a table with the PKs of all participating entities as FKs.

!!! important "IMPORTANT TO REMEMBER"
    - **M:N always needs a new table**; **1:N never does** (FK on the many side).
    - Number of tables for a schema of *E* strong entities + *W* weak + *M* many-to-many relationships (roughly): E + W + M + (one per multivalued attribute). 1:1 and 1:N add **no** new tables (they add foreign keys).
    - Foreign key for 1:N sits on the **N side**; for 1:1 prefer the **total-participation** side.

### 4.2.6 Worked example — mapping our schema

Entities: EMPLOYEE (key EId), DEPARTMENT (key DeptId). Relationships: *works-in* (Employee N : 1 Department), *manages* recursive on EMPLOYEE (1:N), *manages-dept* (Department 1 : 1 Employee, a dept has one manager).

- EMPLOYEE(EId **PK**, EName, Salary, Age, DeptId **FK→DEPARTMENT**, MgrId **FK→EMPLOYEE**).
- DEPARTMENT(DeptId **PK**, DName, Location).

The N:1 *works-in* placed `DeptId` on the EMPLOYEE (many) side. The recursive 1:N *manages* placed `MgrId` on EMPLOYEE referencing EMPLOYEE. Exactly the running tables.

!!! question "Q [L2] [PYQ-INSPIRED]"
    A binary relationship set R between entity sets A and B is many-to-many, and R has two descriptive attributes. The minimum number of relations (tables) needed to represent A, B, and R without redundancy is:
    A. 1   B. 2   C. 3   D. 4

!!! solution "Solution"
    **Answer: C. 3.** A → 1 table, B → 1 table, and an M:N relationship *must* become its own table (holding both keys + the two descriptive attributes). Total = 3. If R were 1:N we could fold it in and need only 2. *Exam takeaway:* count entities separately, add one table **per M:N relationship** and per multivalued attribute; 1:1 and 1:N add none.

---

## 4.3 The Relational Model and Keys

### 4.3.1 What is it?

The **relational model** (Codd, 1970) represents data as **relations** — two-dimensional tables of rows and columns — with a solid mathematical (set-theoretic) foundation. Its beauty: simple structure + a powerful algebra + declarative queries.

### 4.3.2 Terminology (define every term)

| Formal term | Everyday term | In EMPLOYEE |
|---|---|---|
| **Relation** | Table | EMPLOYEE |
| **Tuple** | Row / record | (2, Bhavna, 60000, 20, 35, 1) |
| **Attribute** | Column / field | Salary |
| **Domain** | Set of allowed values | Salary ∈ non-negative integers |
| **Degree (arity)** | Number of columns | 6 |
| **Cardinality** | Number of rows | 6 |
| **Relation schema** | Table structure | EMPLOYEE(EId, EName, ...) |
| **Relation instance** | Current rows | the 6 rows above |

**Properties of a relation** (from set theory): (1) tuples are **unordered**; (2) attributes are **unordered** (identified by name, not position); (3) each attribute value is **atomic** (no lists — this is "first normal form" built in); (4) **no duplicate tuples** in the pure model (a relation is a *set*). Note: SQL tables are technically *multisets/bags* — they can have duplicate rows and ordering — a key difference from the pure relational model.

### 4.3.3 Keys — the full hierarchy

- **Superkey**: any set of attributes that **uniquely identifies** each tuple. It may contain extra useless attributes. e.g. {EId}, {EId, EName}, {EId, Age} are all superkeys.
- **Candidate key**: a **minimal** superkey — remove any attribute and it stops being a superkey. e.g. {EId}. A relation can have several candidate keys.
- **Primary key**: the *one* candidate key chosen by the designer to identify tuples. Cannot be NULL (entity integrity).
- **Alternate key**: candidate keys not chosen as primary.
- **Composite (compound) key**: a key made of two or more attributes.
- **Foreign key**: an attribute (set) in one relation that references the primary key of another (or the same) relation. Enforces **referential integrity**: the value must either match an existing PK value or be NULL.
- **Prime attribute**: an attribute that is part of *some* candidate key. **Non-prime attribute**: not part of any candidate key. (Crucial for normalization.)

### 4.3.4 Integrity constraints

| Constraint | Rule |
|---|---|
| **Domain constraint** | Each value must belong to the attribute's domain |
| **Key constraint** | No two tuples share the same candidate-key value |
| **Entity integrity** | Primary key attributes cannot be NULL |
| **Referential integrity** | A foreign key value must match some PK value in the referenced relation, or be NULL |

Referential-integrity **actions** on delete/update of the parent: `CASCADE` (propagate), `SET NULL`, `SET DEFAULT`, `RESTRICT`/`NO ACTION` (forbid).

!!! trap "COMMON EXAM TRAP"
    **Superkey ⊇ Candidate key ⊇ (one is the) Primary key.** Every candidate key is a superkey, but not vice versa. A common counting question: "How many superkeys does a relation with candidate key {A} and 4 total attributes have?" If **only** {A} is a candidate key, any subset that *contains* A is a superkey → the other 3 attributes are each in-or-out → 2³ = **8 superkeys**. Always reason from the candidate keys outward.

!!! important "IMPORTANT TO REMEMBER"
    - Candidate key = **minimal** superkey. Primary key = the chosen candidate key, **never NULL**.
    - **Prime** attribute = belongs to some candidate key. This word is the hinge of 2NF/3NF.
    - Foreign key **may be NULL** (unless declared NOT NULL); a primary key never can.
    - Number of superkeys with a single candidate key {A} among *n* attributes = 2^(n−1).

---

## 4.4 Relational Algebra

### 4.4.1 What is it? Why?

**Relational algebra** is a *procedural* query language: a set of operators that take relations as input and produce a relation as output. It is the theoretical core the SQL optimizer compiles to. You need it to reason precisely about *what a query returns* and to prove query equivalences.

### 4.4.2 The operators

| Operator | Symbol | Meaning |
|---|---|---|
| Selection | σ (sigma) | pick **rows** satisfying a predicate |
| Projection | π (pi) | pick **columns** (removes duplicates) |
| Union | ∪ | rows in R or S (union-compatible) |
| Intersection | ∩ | rows in both |
| Difference | − | rows in R not in S |
| Cartesian product | × | every row of R paired with every row of S |
| Rename | ρ (rho) | rename relation/attributes |
| Join (theta/equi/natural) | ⋈ | product + selection on matching attributes |
| Division | ÷ | "for all" queries |

The first six (σ, π, ∪, −, ×, ρ) form a **complete set** — every other operator can be built from them. (∩, ⋈, ÷ are derived.)

### 4.4.3 Selection and Projection (worked)

- **σ_{Salary > 55000}(EMPLOYEE)** → rows with salary above 55000:

```text
| EId | EName  | Salary | DeptId | Age | MgrId |
|  2  | Bhavna | 60000  |   20   |  35 |   1   |
|  4  | Deepa  | 70000  |   30   |  40 |   2   |
|  6  | Farhan | 80000  |  NULL  |  45 |   2   |
```

- **π_{EName, Salary}(σ_{DeptId = 30}(EMPLOYEE))** → names+salary of IT (dept 30):

```text
| EName | Salary |
| Deepa | 70000  |
| Esha  | 45000  |
```

Projection **removes duplicate rows** (algebra works on sets). So `π_{DeptId}(EMPLOYEE)` = {10, 20, 30, NULL} — four rows, not six.

### 4.4.4 Set operations

Union, intersection, difference require **union compatibility**: same number of attributes and matching domains.

Example: `π_{DeptId}(EMPLOYEE)` = {10, 20, 30, NULL}; `π_{DeptId}(DEPARTMENT)` = {10, 20, 30, 40}.
- Difference `π_{DeptId}(DEPARTMENT) − π_{DeptId}(EMPLOYEE)` = **{40}** → departments with no employees.

### 4.4.5 Joins

- **Cartesian product** R × S: |R| × |S| rows. EMPLOYEE(6) × DEPARTMENT(4) = **24** rows. Rarely useful alone.
- **Theta join** R ⋈_θ S = σ_θ(R × S): product filtered by condition θ.
- **Equijoin**: theta join where θ uses only equality.
- **Natural join** R ⋈ S: equijoin on **all commonly-named attributes**, keeping one copy of each. Here EMPLOYEE ⋈ DEPARTMENT joins on `DeptId`.

`EMPLOYEE ⋈ DEPARTMENT` (natural join on DeptId):

```text
| EId | EName  | Salary | DeptId | Age | MgrId | DName   | Location  |
|  1  | Amit   | 50000  |   10   |  30 | NULL  | HR      | Delhi     |
|  2  | Bhavna | 60000  |   20   |  35 |   1   | Finance | Mumbai    |
|  3  | Chetan | 55000  |   10   |  28 |   1   | HR      | Delhi     |
|  4  | Deepa  | 70000  |   30   |  40 |   2   | IT      | Bangalore |
|  5  | Esha   | 45000  |   30   |  26 |   4   | IT      | Bangalore |
```

Only **5 rows**: Farhan (DeptId NULL) matches nothing, and Sales (40) has no employee — both dropped. This is an **inner** join.

- **Outer joins** keep unmatched rows padded with NULLs: **left** keeps all of the left relation, **right** all of the right, **full** all of both. A left outer join `EMPLOYEE ⟕ DEPARTMENT` would add Farhan with NULL department columns.

### 4.4.6 Division (the "for all" operator)

**R ÷ S** answers "which values in R are associated with *all* rows of S?" Formally, if R(A, B) and S(B), then R ÷ S = { a | for every b in S, (a, b) ∈ R }.

**Worked example.** Let `ENROLLED(Student, Course)` and `COURSE_REQ(Course)` = {C1, C2}.

```text
ENROLLED                 COURSE_REQ = {C1, C2}
| Student | Course |
|  S1     |  C1    |
|  S1     |  C2    |     ENROLLED ÷ COURSE_REQ
|  S1     |  C3    |     = students enrolled in BOTH C1 and C2
|  S2     |  C1    |     = { S1, S3 }
|  S3     |  C1    |     (S2 lacks C2 -> excluded)
|  S3     |  C2    |
```

Identity: `R ÷ S = π_x(R) − π_x( (π_x(R) × S) − R )`, where x are R's attributes not in S. Division is the algebraic form of SQL's "for all" / "NOT EXISTS ... NOT EXISTS" pattern.

!!! trap "COMMON EXAM TRAP"
    - **Projection removes duplicates**, `SELECT` in SQL does not (need `DISTINCT`). Algebra ≠ SQL bag semantics.
    - **Natural join keeps one copy** of the common column; a Cartesian product / equijoin keeps both.
    - `σ` filters rows, `π` filters columns — students reverse them under pressure.
    - Division corresponds to "for **all**", which in SQL becomes double-negation with `NOT EXISTS`.

!!! important "IMPORTANT TO REMEMBER"
    - Complete basis: **{σ, π, ∪, −, ×, ρ}**. Everything else is derived.
    - |R × S| = |R|·|S|. Natural join size ≤ |R|·|S| and can be 0.
    - Union/intersection/difference need **union compatibility**.
    - Selectivity: `σ` reduces rows; `π` reduces columns (and may reduce rows via duplicate removal).

---

## 4.5 SQL In Depth

SQL (Structured Query Language) is the practical, declarative language for relational databases. It has sub-languages DDL/DML/DCL/TCL. We now go query-by-query on the running tables, always showing **query → result → why**.

### 4.5.1 Logical processing order (the master key)

SQL is *written* SELECT-first but *evaluated* in this order — memorise it, most trace questions rely on it:

```text
FROM/JOIN  ->  WHERE  ->  GROUP BY  ->  HAVING  ->  SELECT  ->  DISTINCT  ->  ORDER BY  ->  LIMIT
```

Consequence: you **cannot** use a `SELECT` column alias in `WHERE` (WHERE runs before SELECT), but you **can** in `ORDER BY`. You cannot use an aggregate in `WHERE` (use `HAVING`).

### 4.5.2 SELECT / WHERE / ORDER BY

```sql
SELECT EName, Salary
FROM EMPLOYEE
WHERE Salary BETWEEN 50000 AND 70000
ORDER BY Salary DESC;
```

Result:

```text
| EName  | Salary |
| Deepa  | 70000  |
| Bhavna | 60000  |
| Chetan | 55000  |
| Amit   | 50000  |
```

`BETWEEN a AND b` is **inclusive**. Farhan (80000) and Esha (45000) fall outside. `DESC` sorts high→low.

### 4.5.3 Aggregate functions, GROUP BY, HAVING

Aggregates: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. Key NULL rule: **aggregates (except `COUNT(*)`) ignore NULLs.**

```sql
SELECT DeptId, COUNT(*) AS Cnt, AVG(Salary) AS AvgSal
FROM EMPLOYEE
GROUP BY DeptId
HAVING COUNT(*) >= 2;
```

Group the 6 rows by DeptId: {10: Amit, Chetan}, {20: Bhavna}, {30: Deepa, Esha}, {NULL: Farhan}. `HAVING COUNT(*) >= 2` keeps only groups 10 and 30:

```text
| DeptId | Cnt | AvgSal |
|   10   |  2  | 52500  |   (50000+55000)/2
|   30   |  2  | 57500  |   (70000+45000)/2
```

- `WHERE` filters **rows before** grouping; `HAVING` filters **groups after**. 
- `COUNT(*)` counts rows including NULLs; `COUNT(col)` counts non-NULL values; `COUNT(DISTINCT col)` counts distinct non-NULL.

`SELECT COUNT(*), COUNT(DeptId), COUNT(DISTINCT DeptId) FROM EMPLOYEE;`

```text
| COUNT(*) | COUNT(DeptId) | COUNT(DISTINCT DeptId) |
|    6     |      5        |          3             |
```

`COUNT(*)`=6 rows; `COUNT(DeptId)`=5 (Farhan's NULL excluded); distinct non-NULL depts = {10,20,30} = 3.

!!! trap "COMMON EXAM TRAP"
    `AVG(Salary)` divides by the count of **non-NULL** salaries, not by the number of rows. And `COUNT(column)` ≠ `COUNT(*)` whenever the column has NULLs. Also, any non-aggregated column in `SELECT` **must** appear in `GROUP BY` (in standard SQL) — otherwise it is an error.

### 4.5.4 JOIN types (all six)

Sample question: pair each employee with department name.

**INNER JOIN** — only matching rows (5 rows, as in §4.4.5):

```sql
SELECT E.EName, D.DName
FROM EMPLOYEE E
JOIN DEPARTMENT D ON E.DeptId = D.DeptId;
```

```text
| EName  | DName   |
| Amit   | HR      |
| Bhavna | Finance |
| Chetan | HR      |
| Deepa  | IT      |
| Esha   | IT      |
```

**LEFT (OUTER) JOIN** — all employees, NULL where no dept (adds Farhan):

```sql
SELECT E.EName, D.DName
FROM EMPLOYEE E
LEFT JOIN DEPARTMENT D ON E.DeptId = D.DeptId;
```

```text
| EName  | DName   |
| Amit   | HR      |
| Bhavna | Finance |
| Chetan | HR      |
| Deepa  | IT      |
| Esha   | IT      |
| Farhan | NULL    |    <- kept from left, no match
```

**RIGHT (OUTER) JOIN** — all departments, NULL where no employee (adds Sales):

```sql
SELECT E.EName, D.DName
FROM EMPLOYEE E
RIGHT JOIN DEPARTMENT D ON E.DeptId = D.DeptId;
```

```text
| EName  | DName   |
| Amit   | HR      |
| Chetan | HR      |
| Bhavna | Finance |
| Deepa  | IT      |
| Esha   | IT      |
| NULL   | Sales   |    <- kept from right, no employee
```

**FULL (OUTER) JOIN** — everything from both, NULLs on both sides (Farhan and Sales):

```text
| EName  | DName   |
| Amit   | HR      |
| Bhavna | Finance |
| Chetan | HR      |
| Deepa  | IT      |
| Esha   | IT      |
| Farhan | NULL    |
| NULL   | Sales   |
```

**CROSS JOIN** — Cartesian product, 6 × 4 = **24 rows** (no ON clause).

**SELF JOIN** — join a table to itself; here find each employee and their manager's name via `MgrId`:

```sql
SELECT E.EName AS Emp, M.EName AS Manager
FROM EMPLOYEE E
LEFT JOIN EMPLOYEE M ON E.MgrId = M.EId;
```

```text
| Emp    | Manager |
| Amit   | NULL    |   (MgrId NULL)
| Bhavna | Amit    |
| Chetan | Amit    |
| Deepa  | Bhavna  |
| Esha   | Deepa   |
| Farhan | Bhavna  |
```

Using an INNER self join would drop Amit (NULL manager). LEFT keeps him.

| Join | Rows kept | Our count |
|---|---|---|
| INNER | only matches | 5 |
| LEFT | all left + matches | 6 |
| RIGHT | all right + matches | 6 |
| FULL | union of both | 7 |
| CROSS | product | 24 |

### 4.5.5 Subqueries — non-correlated vs correlated

- **Non-correlated**: inner query runs **once**, independent of the outer row.

```sql
SELECT EName, Salary
FROM EMPLOYEE
WHERE Salary > (SELECT AVG(Salary) FROM EMPLOYEE);
```

Average salary = (50000+60000+55000+70000+45000+80000)/6 = 360000/6 = **60000**. Rows with `Salary > 60000`: Deepa (70000), Farhan (80000).

```text
| EName  | Salary |
| Deepa  | 70000  |
| Farhan | 80000  |
```

(Bhavna is exactly 60000, so **not** `>` — a classic off-by-one trap.)

- **Correlated**: inner query references the outer row, so it re-runs **per outer row**. Find employees earning more than the average of *their own* department:

```sql
SELECT E.EName, E.Salary, E.DeptId
FROM EMPLOYEE E
WHERE E.Salary > (SELECT AVG(E2.Salary)
                  FROM EMPLOYEE E2
                  WHERE E2.DeptId = E.DeptId);
```

Dept averages: dept10 = 52500, dept20 = 60000, dept30 = 57500, dept NULL: `E2.DeptId = NULL` yields no rows → `AVG` = NULL → comparison unknown → Farhan excluded.

```text
| EName  | Salary | DeptId |
| Chetan | 55000  |   10   |   55000 > 52500
| Deepa  | 70000  |   30   |   70000 > 57500
```

Amit(50000<52500) no; Bhavna(60000 not > 60000) no; Esha(45000<57500) no; Farhan → NULL comparison → no.

Common predicates: `IN`, `NOT IN`, `EXISTS`, `NOT EXISTS`, `ANY/SOME`, `ALL`.

!!! trap "COMMON EXAM TRAP"
    **`NOT IN` with NULLs is dangerous.** `x NOT IN (subquery that returns a NULL)` evaluates to **UNKNOWN** for every x, so the outer query returns **zero rows**. Example: `WHERE DeptId NOT IN (SELECT DeptId FROM EMPLOYEE)` — because EMPLOYEE contains a NULL DeptId, this returns nothing even though Sales(40) "should" appear. Use `NOT EXISTS` instead, which handles NULLs correctly.

### 4.5.6 NULL handling — the three-valued logic

SQL uses **three-valued logic**: TRUE, FALSE, **UNKNOWN**. Any comparison with NULL (`= NULL`, `> NULL`, even `NULL = NULL`) yields **UNKNOWN**. Rows are returned by `WHERE` only when the predicate is **TRUE** (not UNKNOWN, not FALSE).

| A | B | A AND B | A OR B |
|---|---|---|---|
| T | U | U | T |
| F | U | F | U |
| U | U | U | U |

- Test NULL with `IS NULL` / `IS NOT NULL`, never `= NULL`.
- `NULL + 5` = NULL; `SUM`/`AVG` skip NULLs; `COUNT(*)` includes them.
- `COALESCE(x, y, ...)` returns first non-NULL; `NULLIF(a,b)` returns NULL if a=b.

### 4.5.7 Constraints (DDL)

```sql
CREATE TABLE DEPARTMENT (
  DeptId   INT PRIMARY KEY,
  DName    VARCHAR(30) NOT NULL UNIQUE,
  Location VARCHAR(30) DEFAULT 'Delhi'
);

CREATE TABLE EMPLOYEE (
  EId    INT PRIMARY KEY,
  EName  VARCHAR(30) NOT NULL,
  Salary INT CHECK (Salary >= 0),
  DeptId INT,
  Age    INT,
  MgrId  INT,
  FOREIGN KEY (DeptId) REFERENCES DEPARTMENT(DeptId) ON DELETE SET NULL,
  FOREIGN KEY (MgrId)  REFERENCES EMPLOYEE(EId)
);
```

| Constraint | Enforces |
|---|---|
| `PRIMARY KEY` | unique + not null |
| `UNIQUE` | unique, but allows one NULL (per SQL standard) |
| `NOT NULL` | value required |
| `CHECK` | boolean condition per row |
| `DEFAULT` | value when none supplied |
| `FOREIGN KEY` | referential integrity |

### 4.5.8 DDL / DML / DCL / TCL

| Category | Commands | Purpose | Auto-commit? |
|---|---|---|---|
| **DDL** | CREATE, ALTER, DROP, TRUNCATE, RENAME | define/change schema | Yes (implicit commit) |
| **DML** | SELECT, INSERT, UPDATE, DELETE | manipulate data | No |
| **DCL** | GRANT, REVOKE | privileges | — |
| **TCL** | COMMIT, ROLLBACK, SAVEPOINT | transaction control | — |

- `GRANT SELECT, UPDATE ON EMPLOYEE TO clerk;`  `REVOKE UPDATE ON EMPLOYEE FROM clerk;`
- `DELETE` (DML) removes rows one-by-one, logged, can be rolled back, keeps structure; `TRUNCATE` (DDL) deallocates pages, is faster, resets identity, and **cannot be rolled back** in most systems; `DROP` removes the table itself.

!!! trap "COMMON EXAM TRAP"
    **DELETE vs TRUNCATE vs DROP:**
    | | DELETE | TRUNCATE | DROP |
    |---|---|---|---|
    | Type | DML | DDL | DDL |
    | WHERE allowed | Yes | No | No |
    | Rollback | Yes | No (auto-commit) | No |
    | Removes structure | No | No | **Yes** |
    | Speed | Slow | Fast | Fast |
    | Fires triggers | Yes | No | No |
    `TRUNCATE` auto-commits, so you cannot `ROLLBACK` it. Also `DELETE FROM T;` (no WHERE) empties the table but keeps it.

!!! important "IMPORTANT TO REMEMBER"
    - Evaluation order FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY. Aliases usable in ORDER BY, not WHERE.
    - `HAVING` filters groups; `WHERE` filters rows. Aggregates never go in `WHERE`.
    - Comparisons with NULL give **UNKNOWN**; only TRUE rows survive `WHERE`; `NOT IN (…NULL…)` → empty.
    - INNER join drops unmatched; LEFT/RIGHT/FULL keep them with NULLs; CROSS = product.
    - DDL auto-commits; TRUNCATE can't be rolled back.

---

## 4.6 Functional Dependencies, Closure, Armstrong's Axioms

### 4.6.1 What is a functional dependency?

A **functional dependency (FD)** X → Y ("X determines Y") means: whenever two tuples agree on all attributes of X, they must agree on all attributes of Y. It captures a real-world rule, e.g. `EId → EName, Salary` (each employee id fixes the name and salary). FDs are the raw material of normalization — they tell us where redundancy hides.

- **Trivial FD**: X → Y where Y ⊆ X (always holds, e.g. AB → A).
- **Non-trivial**: Y ⊄ X.
- **Full FD**: X → Y and no proper subset of X determines Y.
- **Partial FD**: some proper subset of X already determines Y (only matters when X is composite).
- **Transitive FD**: X → Y and Y → Z (with Y not a key) imply X → Z.

### 4.6.2 Armstrong's Axioms (sound and complete inference rules)

**Primary rules:**
1. **Reflexivity**: if Y ⊆ X then X → Y. (trivial)
2. **Augmentation**: if X → Y then XZ → YZ.
3. **Transitivity**: if X → Y and Y → Z then X → Z.

**Derived rules** (provable from the three):
4. **Union**: X → Y and X → Z ⟹ X → YZ.
5. **Decomposition**: X → YZ ⟹ X → Y and X → Z.
6. **Pseudotransitivity**: X → Y and WY → Z ⟹ WX → Z.

Armstrong's axioms are **sound** (derive only true FDs) and **complete** (derive *all* implied FDs).

### 4.6.3 Attribute closure X⁺ (the workhorse)

**X⁺ (closure of X)** = the set of all attributes functionally determined by X. Algorithm:

```text
result := X
repeat until no change:
    for each FD  A -> B  in F:
        if A ⊆ result:  result := result ∪ B
X+ := result
```

Uses of closure:
- **Is X → Y implied?** Yes iff Y ⊆ X⁺.
- **Is X a superkey?** Yes iff X⁺ = all attributes (R).
- **Is X a candidate key?** X⁺ = R **and** no proper subset of X has closure = R.

### 4.6.4 Worked example — finding candidate keys

Relation R(A, B, C, D, E), F = { A → B, B → C, CD → E, E → A }.

Compute closures:
- **A⁺**: A → B → C. A⁺ = {A, B, C}. Not all → A alone is not a key.
- **AD⁺**: start {A,D}; A→B→C gives {A,B,C,D}; CD→E gives E → {A,B,C,D,E}. = R. **AD is a superkey.** Minimal? A⁺≠R, D⁺={D}≠R, so **AD is a candidate key**.
- **E⁺**: E→A→B→C = {E,A,B,C}. Add D? no. Not key. **ED⁺**: {E,D}→A,B,C then CD→E already; = {A,B,C,D,E} = R → **ED candidate key** (E⁺≠R, D⁺≠R).
- **B⁺** = {B,C}; **CD⁺**: CD→E→A→B = {C,D,E,A,B} = R → **CD candidate key**.

Candidate keys: **{AD, ED, CD}**. Prime attributes = A, C, D, E (union of candidate keys). Non-prime = **B** only.

!!! trap "COMMON EXAM TRAP"
    To find candidate keys fast, first classify attributes: an attribute appearing **only on the left** of all FDs must be in *every* key; one appearing **only on the right** is in *no* key; attributes on neither side must also be in every key. Here D appears only on the left (in CD→E) → **D is in every candidate key** — note all three keys contain D. Use this to prune the search instead of testing every subset.

### 4.6.5 Canonical (minimal) cover

A **minimal cover** F_c is an equivalent FD set that is irreducible: (1) every RHS is a single attribute, (2) no FD has a redundant LHS attribute (no *extraneous* attribute), (3) no FD is redundant. Used to build 3NF decompositions. Procedure: split RHS → remove extraneous LHS attributes → remove redundant FDs.

!!! important "IMPORTANT TO REMEMBER"
    - `X → Y` holds iff `Y ⊆ X⁺`. `X` is a superkey iff `X⁺ = R`.
    - Attribute only on LHS (or on neither side) → in **every** candidate key. Only on RHS → in **no** key.
    - Armstrong: Reflexivity, Augmentation, Transitivity (the 3 sound+complete rules).
    - Prime = in some candidate key; the rest are non-prime.

---

## 4.7 Normalization (1NF → 2NF → 3NF → BCNF)

### 4.7.1 What and why

**Normalization** is the process of decomposing relations to eliminate **redundancy** and the **update/insertion/deletion anomalies** it causes, guided by functional dependencies. Goals: lossless-join decomposition, dependency preservation (where possible), minimal redundancy.

The three **anomalies** we are fighting (illustrated on an un-normalized table):

```text
STUDENT_COURSE (unnormalized / redundant)
+--------+--------+----------+-------------+---------+
| StuId  | StuCity| CourseId | CourseName  | Grade   |
+--------+--------+----------+-------------+---------+
| S1     | Delhi  | C1       | DBMS        | A       |
| S1     | Delhi  | C2       | OS          | B       |
| S2     | Mumbai | C1       | DBMS        | A       |
+--------+--------+----------+-------------+---------+
FDs: StuId -> StuCity ;  CourseId -> CourseName ;  (StuId,CourseId) -> Grade
```

- **Insertion anomaly**: cannot store a new course that has no enrolled student (Grade/StuId would be NULL, but StuId is part of the key).
- **Update anomaly**: if S1 moves city, "Delhi" must be changed in every one of S1's rows; miss one → inconsistency.
- **Deletion anomaly**: deleting the last enrollment of a course also erases the course's name.

### 4.7.2 The normal forms — definitions

| NF | Requirement (informal) |
|---|---|
| **1NF** | All attribute values are **atomic** (no repeating groups / multivalued cells) |
| **2NF** | 1NF **and** no **partial** dependency (no non-prime attribute depends on *part* of a candidate key) |
| **3NF** | 2NF **and** no **transitive** dependency (no non-prime attribute depends on a non-prime attribute); formally, for every non-trivial X→A, either X is a superkey **or** A is prime |
| **BCNF** | For **every** non-trivial FD X→Y, **X is a superkey** (stricter than 3NF) |

### 4.7.3 Worked decomposition of STUDENT_COURSE

Candidate key = **(StuId, CourseId)**. Prime = {StuId, CourseId}; non-prime = {StuCity, CourseName, Grade}.

**1NF** — already atomic (assuming no multivalued cells). Good.

**Check 2NF** — look for partial dependencies (non-prime depending on part of the key):
- `StuId → StuCity`: StuId is *part* of the key → **partial dependency** → violates 2NF.
- `CourseId → CourseName`: **partial** → violates 2NF.
- `(StuId,CourseId) → Grade`: full dependency → fine.

**Decompose to 2NF** — separate each partial dependency:

```text
STUDENT(StuId PK, StuCity)                 -- StuId -> StuCity
COURSE(CourseId PK, CourseName)            -- CourseId -> CourseName
ENROLL(StuId, CourseId, Grade)             -- PK (StuId,CourseId); (StuId,CourseId)->Grade
```

Now no partial dependencies. Insertion anomaly for a studentless course is gone (store it in COURSE).

**Check 3NF** — transitive dependencies (non-prime → non-prime)? In each table the only determinant is the key. None. So these are already in **3NF** (and, since every determinant is a candidate key, also **BCNF**).

### 4.7.4 A 3NF-but-not-BCNF example (the important corner case)

Relation R(A, B, C) with FDs: **AB → C** and **C → B**.
- Candidate keys: AB (AB⁺ = ABC) and AC (AC⁺: A,C then C→B → ABC). Prime = {A, B, C} (all attributes are prime!).
- **3NF?** Check each FD: `AB→C` (AB is a superkey ✓). `C→B` — C is not a superkey, **but** B is a **prime** attribute → 3NF's escape clause is satisfied → **R is in 3NF**.
- **BCNF?** `C→B`: C is **not** a superkey → **violates BCNF**.

So R is 3NF but not BCNF. Decomposing for BCNF: `R1(C, B)` and `R2(A, C)`. This is **lossless** but **not dependency-preserving** — the FD `AB→C` cannot be checked within either single table. This illustrates the fundamental trade-off:

!!! important "IMPORTANT TO REMEMBER"
    - **3NF** is always achievable with a decomposition that is **both lossless and dependency-preserving.**
    - **BCNF** is always achievable **lossless**, but **may not preserve dependencies.**
    - 3NF allows an FD X→A when A is prime even if X isn't a superkey; **BCNF forbids it** — that gap is the whole difference.
    - Every BCNF relation is in 3NF; not vice versa. Ordering: 1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF ⊃ 4NF ⊃ 5NF.

### 4.7.5 Lossless-join and dependency preservation tests

- **Lossless (non-additive) join** for a binary decomposition of R into R1, R2: it is lossless **iff** (R1 ∩ R2) → R1 **or** (R1 ∩ R2) → R2. That is, the common attributes form a key of at least one piece.
  - Example: R(A,B,C) split into R1(A,B), R2(B,C). Common = {B}. Lossless iff B→AB or B→BC, i.e. B is a key of a piece. If FD is B→C then R2's key is B → **lossless**. If only A→B holds, B determines nothing → **lossy** (spurious tuples appear on rejoin).
- **Dependency preserving**: (F1 ∪ F2 ∪ …)⁺ = F⁺, where Fi is the projection of F onto Ri. Every original FD must be enforceable by looking at a single table.

### 4.7.6 Higher normal forms (brief)

- **4NF**: eliminates **multivalued dependencies** (X ↠ Y). A relation is in 4NF if for every non-trivial MVD X ↠ Y, X is a superkey.
- **5NF (PJNF)**: eliminates **join dependencies** not implied by candidate keys.

!!! trap "COMMON EXAM TRAP"
    "Higher normal form ⟹ less redundancy but possibly worse performance (more joins) and possibly lost dependency preservation." Also: **2NF only matters when the key is composite** — a table whose candidate key is a single attribute is automatically in 2NF (no proper subset of a single attribute exists to cause a partial dependency). Many questions hinge on spotting that a single-attribute key ⇒ 2NF is free.

!!! question "Q [L3] [PYQ-INSPIRED]"
    R(A,B,C,D) with FDs {A→B, B→C, C→D, D→A}. The highest normal form R satisfies is:
    A. 1NF   B. 2NF   C. 3NF   D. BCNF

!!! solution "Solution"
    **Answer: D. BCNF.** Each of A, B, C, D determines all others (A→B→C→D→A is a cycle), so A⁺=B⁺=C⁺=D⁺ = {A,B,C,D}. Every single attribute is a **candidate key**, hence every attribute is prime and every determinant (A, B, C, D) is a superkey. For every FD the LHS is a superkey → **BCNF**. *Exam takeaway:* an FD cycle among all attributes makes every attribute a candidate key → automatically BCNF.

---

## 4.8 Transactions and ACID

### 4.8.1 What is a transaction?

A **transaction** is a logical unit of work — a sequence of read/write operations that must execute as an **all-or-nothing** whole. Classic example: transfer ₹100 from account A to B = read A, A−=100, write A, read B, B+=100, write B. If the system crashes after debiting A but before crediting B, money vanishes — unless the transaction is atomic.

### 4.8.2 ACID properties

| Property | Guarantee | Enforced by |
|---|---|---|
| **Atomicity** | All operations happen or none do (no partial effects) | Recovery manager (undo log) |
| **Consistency** | A transaction takes the DB from one valid state to another (constraints hold) | Application + integrity constraints |
| **Isolation** | Concurrent transactions don't interfere; result equals *some* serial order | Concurrency-control manager |
| **Durability** | Once committed, effects survive crashes | Recovery manager (redo log, flush) |

### 4.8.3 Transaction states

```text
        begin
  ------------------>  [ Active ]
                          |  last operation done
                          v
                   [ Partially Committed ]
                     /              \
              commit ok           failure
                   |                  |
                   v                  v
             [ Committed ]        [ Failed ]
                                      |
                                      v  rollback done
                                 [ Aborted ]
```

- **Active**: executing.
- **Partially committed**: final statement executed, changes still in buffer.
- **Committed**: changes made durable.
- **Failed**: cannot proceed → must roll back.
- **Aborted**: rolled back to state before it started (may be restarted).

### 4.8.4 Read/write operations & the buffer

Operations are modelled as `R(X)` (read data item X into a local variable) and `W(X)` (write it back). Data lives on disk; the DBMS reads pages into a **buffer** in RAM; writes go to the buffer and are flushed later — this deferral is exactly why crashes are dangerous and why we need logging.

!!! trap "COMMON EXAM TRAP"
    **Consistency vs Isolation** — Consistency is about *constraints* being satisfied (business rules like "total money constant"); Isolation is about *concurrency* (transactions not seeing each other's intermediate states). Also: **atomicity** and **durability** are both handled by the recovery/log manager, but atomicity uses **undo** and durability uses **redo** — don't merge them.

!!! important "IMPORTANT TO REMEMBER"
    - ACID = Atomicity, Consistency, Isolation, Durability.
    - Atomicity ↔ **undo**; Durability ↔ **redo**; Isolation ↔ concurrency control; Consistency ↔ constraints + app logic.
    - A committed transaction cannot be undone; an aborted one leaves no trace.

---

## 4.9 Schedules and Serializability

### 4.9.1 What is a schedule?

A **schedule** is an interleaving of the operations of two or more transactions preserving the order within each transaction. We want interleavings that behave *as if* the transactions ran one after another (**serial**), because serial execution is trivially correct.

- **Serial schedule**: transactions run one at a time, no interleaving — always correct but low concurrency.
- **Serializable schedule**: an interleaved schedule *equivalent* to some serial schedule — the gold standard for correctness with concurrency.

### 4.9.2 Anomalies from bad interleaving

| Anomaly | Pattern | Problem |
|---|---|---|
| **Dirty read** (WR conflict) | T1 writes X, T2 reads X, T1 aborts | T2 read uncommitted data |
| **Lost update** (WW) | T1 & T2 both read X then write X | one update overwritten |
| **Unrepeatable read** (RW) | T1 reads X, T2 writes X, T1 reads X again | T1 sees two values |
| **Phantom read** | T1 reads a set, T2 inserts a row matching it | new "phantom" row appears |

### 4.9.3 Conflict serializability

Two operations **conflict** iff they (1) belong to different transactions, (2) access the **same** data item, and (3) at least one is a **write**. Conflict pairs: RW, WR, WW (not RR).

A schedule is **conflict-serializable** if it can be transformed into a serial schedule by swapping **adjacent non-conflicting** operations.

**Precedence (serializability) graph** test:
- Node per transaction.
- Edge Ti → Tj if an operation of Ti conflicts with and comes **before** a conflicting operation of Tj on the same item (Ti reads/writes, then Tj writes; or Ti writes then Tj reads/writes).
- The schedule is conflict-serializable **iff the graph has no cycle**. A topological sort gives an equivalent serial order.

### 4.9.4 Worked example

Schedule S: `R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B)`.

Conflicts on A: W1(A) before R2(A) and W2(A) → T1 → T2. On B: W1(B) before R2(B)/W2(B) → T1 → T2. Graph: T1 → T2, no cycle → **conflict-serializable**, equivalent serial order **T1, T2**.

Now S2: `R1(A) R2(A) W1(A) W2(A)`.
- R1(A) then W2(A): T1 → T2. 
- R2(A) then W1(A): T2 → T1. 
- Graph has cycle T1 ⇄ T2 → **not conflict-serializable** (this is the lost-update pattern).

```text
Precedence graph for S2:
     T1  --->  T2
      ^          |
      +----------+     cycle  =>  NOT serializable
```

### 4.9.5 View serializability

A schedule is **view-serializable** if it is *view-equivalent* to some serial schedule. Two schedules are view-equivalent when, for every data item:
1. **Initial read**: the same transaction reads the initial value.
2. **Read-from (updated read)**: if Ti reads a value written by Tj in one schedule, the same holds in the other.
3. **Final write**: the same transaction performs the last write of each item.

Relationship: **Conflict-serializable ⊂ View-serializable ⊂ all schedules.** Every conflict-serializable schedule is view-serializable, but not conversely — the extra view-serializable schedules involve **blind writes** (a write not preceded by a read of that item by the same transaction).

```text
   +-----------------------------------------+
   |            All schedules                |
   |   +---------------------------------+   |
   |   |     View serializable           |   |
   |   |   +-------------------------+    |   |
   |   |   | Conflict serializable   |    |   |
   |   |   |   +-----------------+   |    |   |
   |   |   |   | Serial          |   |    |   |
   |   |   |   +-----------------+   |    |   |
   |   |   +-------------------------+    |   |
   |   +---------------------------------+   |
   +-----------------------------------------+
```

!!! trap "COMMON EXAM TRAP"
    Testing **conflict** serializability is easy (precedence graph, polynomial). Testing **view** serializability is **NP-hard** in general. A schedule that is view-serializable but not conflict-serializable **must contain a blind write** — look for a `W(X)` with no preceding `R(X)` by that same transaction. If there is no blind write, view-serializable ⟺ conflict-serializable.

!!! important "IMPORTANT TO REMEMBER"
    - Conflict = different txns, same item, ≥1 write. RR never conflicts.
    - Conflict-serializable ⟺ **acyclic** precedence graph. Cycle ⇒ not conflict-serializable.
    - CSR ⊂ VSR ⊂ all. Extra VSR schedules need **blind writes**.
    - **Recoverable** schedule: a txn commits only after all txns it read from have committed. **Cascadeless (ACA)**: reads only committed data. **Strict**: no read or write of an uncommitted written item. Strict ⊂ Cascadeless ⊂ Recoverable.

---

## 4.10 Concurrency Control

### 4.10.1 Why? 

Serializability tells us *which* schedules are correct; concurrency-control **protocols** *produce* only correct schedules while allowing concurrency. Two main families: **locking** and **timestamps**.

### 4.10.2 Locks and Two-Phase Locking (2PL)

- **Shared lock S(X)**: read lock — many transactions may hold S on X simultaneously.
- **Exclusive lock X(X)**: write lock — only one transaction, and no S locks coexist.

Lock **compatibility**:

| Requested \ Held | S | X |
|---|---|---|
| **S** | ✓ | ✗ |
| **X** | ✗ | ✗ |

**Two-Phase Locking (2PL)**: each transaction has a **growing phase** (acquires locks, releases none) followed by a **shrinking phase** (releases locks, acquires none). The point of the last acquire = **lock point**.

**Theorem: 2PL guarantees conflict-serializability.** (Serial order = order of lock points.)

Variants:
- **Basic 2PL**: as above. Serializable but can cause **cascading rollbacks** and **deadlocks**.
- **Strict 2PL**: holds all **exclusive** locks until commit/abort → avoids cascading rollbacks (cascadeless). Most common in practice.
- **Rigorous 2PL**: holds **all** locks (S and X) until commit.
- **Conservative (static) 2PL**: acquires all locks *before* starting → **deadlock-free** but hard to use (must predeclare).

```text
   locks
 held ^          growing        shrinking
      |         ___________
      |        /           \
      |       /             \____
      |      /                   \___
      +-----+---------------------------> time
          begin   lock point        commit
```

!!! trap "COMMON EXAM TRAP"
    - **2PL guarantees serializability but NOT deadlock freedom.** Only *conservative* 2PL is deadlock-free (and it's rarely usable).
    - **Strict 2PL guarantees cascadeless/strict schedules** (releases X-locks at commit) but still can deadlock.
    - 2PL is *sufficient* for conflict-serializability, not *necessary* — some serializable schedules can't be produced by 2PL.

### 4.10.3 Timestamp Ordering (TO) protocol

Each transaction Ti gets a unique **timestamp TS(Ti)** at start (older = smaller). Each item X keeps **read_TS(X)** (largest TS that read X) and **write_TS(X)** (largest TS that wrote X). The rule enforces that conflicting operations execute in timestamp order; a transaction that would violate it is **aborted and restarted** (with a new, later timestamp).

- On `Ti` **reads** X: if TS(Ti) < write_TS(X) → too late (someone younger already wrote) → **abort Ti**. Else read; set read_TS(X) = max(read_TS(X), TS(Ti)).
- On `Ti` **writes** X: if TS(Ti) < read_TS(X) **or** TS(Ti) < write_TS(X) → **abort Ti**. Else write; set write_TS(X) = TS(Ti).

**Thomas's Write Rule** optimisation: if TS(Ti) < write_TS(X) on a write, simply **ignore** the obsolete write (don't abort) — allows more (view-serializable) schedules.

Timestamp ordering is **deadlock-free** (no waiting — victims abort) but can cause **starvation** and **cascading rollbacks** (unless made strict).

### 4.10.4 Deadlocks

A **deadlock** is a cycle of transactions each waiting for a lock the next holds. Conditions (Coffman): mutual exclusion, hold-and-wait, no preemption, circular wait.

```text
   T1 holds X on A, wants B
   T2 holds X on B, wants A
        T1 ---wait--> B(held by T2)
        T2 ---wait--> A(held by T1)   => circular wait = deadlock
```

**Handling:**
- **Prevention** — timestamp-based schemes (never form a cycle):
  - **Wait-Die** (non-preemptive): if requester is **older** (smaller TS) it **waits**; if **younger** it **dies** (aborts). "Old waits, young dies."
  - **Wound-Wait** (preemptive): if requester is **older** it **wounds** (aborts the younger holder); if **younger** it **waits**. "Old wounds, young waits."
- **Avoidance**: banker's-style (rare in DBs).
- **Detection**: build a **wait-for graph** (edge Ti → Tj if Ti waits for a lock held by Tj); a **cycle = deadlock**; pick a victim to abort.
- **Timeout**: abort a transaction that waits too long.

| Scheme | Older requester | Younger requester | Preemptive? |
|---|---|---|---|
| Wait-Die | waits | dies (aborts) | No |
| Wound-Wait | wounds (aborts holder) | waits | Yes |

!!! trap "COMMON EXAM TRAP"
    In **both** wait-die and wound-wait, the **older** transaction is favoured (never permanently killed), guaranteeing no starvation because an aborted transaction restarts with its *original* timestamp (so it eventually becomes the oldest). Memorise: **Wait-Die = non-preemptive** (older just waits); **Wound-Wait = preemptive** (older kills). Students swap these constantly.

!!! important "IMPORTANT TO REMEMBER"
    - S-lock compatible with S only; X compatible with nothing.
    - 2PL ⇒ conflict-serializable; **Strict 2PL** ⇒ cascadeless; **Conservative 2PL** ⇒ deadlock-free.
    - Timestamp ordering & wait-die/wound-wait are **deadlock-free** (they abort instead of wait).
    - Deadlock detection = **cycle in wait-for graph**.

---

## 4.11 Recovery

### 4.11.1 Why? 

Buffers hold uncommitted and committed changes in RAM; a crash loses RAM. Recovery restores the database to the last **consistent** state, guaranteeing **atomicity** (undo uncommitted) and **durability** (redo committed).

### 4.11.2 Log-based recovery

The **log** is an append-only sequence on **stable storage** recording every change *before* it touches the database (the **Write-Ahead Logging, WAL** rule). A typical update record: `<Ti, X, old_value, new_value>`. Also `<Ti start>`, `<Ti commit>`, `<Ti abort>`.

**Write-Ahead Logging (WAL) rule**: the log record for a change must reach stable storage **before** the changed data page is written to disk (and all log records must be flushed before commit). This is what makes undo/redo possible.

Two update strategies:
- **Deferred update (NO-UNDO/REDO)**: DB writes happen only *after* commit → never need undo; on recovery **redo** committed transactions.
- **Immediate update (UNDO/REDO)**: DB may be written before commit → on recovery **undo** uncommitted and **redo** committed.

### 4.11.3 Recovery algorithm (undo/redo)

On restart, scan the log and classify each transaction:
- If the log has `<Ti commit>` → Ti is in the **REDO** list (reapply new values).
- If the log has `<Ti start>` but **no** commit/abort → Ti is in the **UNDO** list (restore old values).

Order matters: **undo is done backwards, redo forwards.** (ARIES does: Analysis → Redo (repeat history) → Undo.)

### 4.11.4 Checkpoints

A **checkpoint** periodically flushes buffers and writes a `<checkpoint L>` record (L = list of active transactions), so recovery need not scan the *entire* log — only back to the last checkpoint.

**Worked recovery example.** Log (top = oldest):

```text
<T1 start>
<T1, A, 100, 200>
<checkpoint {T1}>
<T1 commit>
<T2 start>
<T2, B, 50, 80>
<T3 start>
<T3, C, 10, 40>
<T2 commit>
        --- CRASH ---
```

Recovery decision:
- **T1**: committed → **REDO** (A ← 200). (Redone even though before checkpoint, because ARIES repeats history from the checkpoint's dirty state; simple schemes redo all committed after checkpoint.)
- **T2**: committed after start → **REDO** (B ← 80).
- **T3**: started, no commit → **UNDO** (C ← 10).

So after recovery: A=200, B=80, C=10. T3's partial effect is erased (atomicity); T1, T2 preserved (durability).

!!! trap "COMMON EXAM TRAP"
    **Undo list vs Redo list at crash:** a transaction with a **commit** record → **REDO**; with a start but **no** commit → **UNDO**. A transaction that has an **abort** record needs no redo (already undone). Also, **WAL** means the *log*, not the data page, hits disk first — reverse it and durability breaks.

!!! important "IMPORTANT TO REMEMBER"
    - **WAL**: log record before data page; flush log before commit.
    - Committed ⇒ REDO (forward); uncommitted ⇒ UNDO (backward).
    - Deferred update = REDO only (no undo); immediate update = UNDO + REDO.
    - Checkpoint limits how far back recovery must scan.

---

## 4.12 Indexing, B-Trees and B+ Trees

### 4.12.1 What and why

An **index** is an auxiliary data structure that maps a **search key** to the disk location of records, turning a slow full-table scan (O(N) disk reads) into a fast lookup (O(log N)). Indexes speed up reads but slow down writes (they must be maintained) and take extra space.

### 4.12.2 Ordered indexes: dense vs sparse

- **Primary index**: on the attribute the file is physically **sorted** by (usually the primary key). Only one per table.
- **Secondary index**: on a non-ordering attribute. Must be **dense**.
- **Clustering index**: on a non-key ordering attribute.

| | **Dense index** | **Sparse index** |
|---|---|---|
| Entries | one index entry **per record** (per search-key value) | one entry per **block/page** (e.g. first key of each block) |
| Space | more | less |
| Lookup speed | faster (direct) | slightly slower (find block, then scan within) |
| Requires sorted file? | no | **yes** (sparse only works on ordered files) |

```text
Sparse index over a sorted data file (one entry per block):

  Index                 Data blocks (sorted by key)
 +------+              +----+----+----+
 | 10 --|------------> | 10 | 14 | 19 |   block 1
 | 25 --|-------+      +----+----+----+
 | 50 --|----+  +----> | 25 | 33 | 41 |   block 2
 +------+    |         +----+----+----+
             +-------> | 50 | 67 | 90 |   block 3
   Look up 33: largest index key <= 33 is 25 -> go to block 2 -> scan -> found.
```

- **Multilevel index**: an index on the index (used when the index itself is too big for memory) — this idea culminates in the B+ tree.

### 4.12.3 B-Tree

A **B-tree of order m** is a balanced multiway search tree with:
- Every node has at most **m** children and at most **m−1** keys.
- Every non-root internal node has at least **⌈m/2⌉** children (⌈m/2⌉−1 keys).
- The root has at least 1 key (2 children) unless it is a leaf.
- **All leaves at the same level** (perfectly balanced).
- Keys within a node are sorted; a node with k keys has k+1 child pointers.
- **B-tree stores data pointers (records) in *every* node** — internal and leaf.

### 4.12.4 B+ Tree (the database index of choice)

A **B+ tree** modifies the B-tree so that:
1. **All actual data pointers are in the leaves.** Internal nodes hold **only keys** (as a road-map / separators) — so a key may appear twice (once as a separator, once in a leaf).
2. **Leaves are linked** in a sorted linked list → excellent for **range queries** and sequential scans.

Because internal nodes carry no data pointers, each holds **more keys**, giving a **higher fan-out**, a **shorter tree**, and fewer disk I/Os. This is why virtually all RDBMS indexes are B+ trees.

```text
                B+ tree (order 3, i.e. max 2 keys / node)

                       [ 13 ]
                      /       \
               [ 7 ]           [ 17 ]
              /     \          /      \
        [1|4|...] [7|9|11]  [13|15]  [17|20]  <- leaves hold data, linked ->
        leaf ---> leaf ---> leaf ---> leaf ---> (sequential access)
        (Internal keys 13,7,17 are separators; real data lives in leaves.)
```

| | **B-tree** | **B+ tree** |
|---|---|---|
| Data pointers in internal nodes? | **Yes** | **No** (leaves only) |
| Keys duplicated? | No | Yes (separators repeat in leaves) |
| Leaf linked list? | No | **Yes** (fast range scan) |
| Fan-out / height | lower / taller | higher / shorter |
| Search cost | can end early at internal node | always reaches a leaf |
| Preferred for DB indexing | rarely | **yes** |

### 4.12.5 Order and capacity — the counting formulas

For a B+ tree where a node (block) holds keys of size K, block/record pointers of size P, and block size B:
- **Internal node**: n pointers + (n−1) keys must fit: `n·P + (n−1)·K ≤ B` → solve for max **order n**.
- A B+ tree of order n, height h, holds up to `n^h` records at the leaf level (roughly), so height ≈ `⌈log_⌈n/2⌉ N⌉` in the worst case and `log_n N` best case.

**Worked order computation.** Block B = 512 bytes, key K = 10 bytes, pointer P = 6 bytes. Internal node order n satisfies `6n + 10(n−1) ≤ 512` → `16n − 10 ≤ 512` → `16n ≤ 522` → `n ≤ 32.6` → **order n = 32** (max 32 pointers, 31 keys per internal node).

### 4.12.6 Insertion idea (splitting)

Insert a key into the correct leaf. If the leaf overflows (more than n−1 keys), **split** it into two leaves and **push the middle key up** to the parent (in a B+ tree the middle key is *copied* up and also kept in the right leaf; in a B-tree it is *moved* up). If the parent overflows, split it too, recursively — possibly growing a new root, which is the **only way a B+/B-tree increases in height** (it grows at the top, keeping all leaves level).

```text
B+ tree order 3 (max 2 keys/leaf). Insert 1,4,9,6,10:

insert 1,4:      [1|4]
insert 9:        [1|4|9] overflow -> split, copy middle(4) up
                    [4]
                   /   \
                [1]   [4|9]
insert 6:        [1] [4|6|9] overflow -> split, copy 6 up
                    [4|6]
                   /  |  \
                [1] [4] [6|9]
insert 10:       [1] [4] [6|9|10] overflow -> split, copy 9 up -> [4|6|9]
```

!!! trap "COMMON EXAM TRAP"
    **"Order m" ambiguity:** some texts count the max number of **children/pointers** (order = m), others the max **keys** (= m−1). Read the question's definition. Also, in a **B-tree** the middle key on split **moves** up (removed from the leaf); in a **B+ tree** it is **copied** up (stays in the right leaf) because all data must remain in leaves. And a B+ tree's **height only increases via a root split**, never by adding a leaf level at the bottom directly.

!!! important "IMPORTANT TO REMEMBER"
    - **Sparse index needs a sorted file; secondary indexes must be dense.**
    - B-tree stores data in all nodes; **B+ tree stores data only in leaves + links leaves** (best for range queries).
    - Internal-node order from `n·P + (n−1)·K ≤ B`.
    - Trees grow **upward** (root split) → all leaves stay at the same level (always balanced).
    - Higher fan-out (B+) ⇒ shorter tree ⇒ fewer disk I/Os.

---

## Quick Revision

!!! revision "QUICK REVISION — every key fact, formula, complexity"
    **Architecture**
    - 3 levels: physical → logical → view. **Logical** data independence harder than physical.
    - Schema = design (rare change); instance = data (frequent). DDL/DML/DCL/TCL buckets.
    - Query optimizer chooses plan; data dictionary = metadata.

    **ER & Relational**
    - M:N relationship → new table; 1:N → FK on many side; 1:1 → FK on total-participation side.
    - Weak entity → double rectangle, partial key; PK = owner-key + partial-key.
    - Superkey ⊇ candidate key; primary key never NULL; FK may be NULL.
    - Prime attribute = part of some candidate key. #superkeys with one CK {A} in n attrs = 2^(n−1).

    **Relational algebra**
    - Complete basis {σ, π, ∪, −, ×, ρ}; π removes duplicates. |R×S| = |R||S|. Division = "for all".

    **SQL**
    - Eval order FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY. WHERE before groups, HAVING after.
    - Aggregates ignore NULL except COUNT(*). NULL comparisons = UNKNOWN; NOT IN (…NULL…) = empty.
    - INNER drops unmatched; LEFT/RIGHT/FULL keep with NULLs; CROSS = product. TRUNCATE (DDL) can't rollback.

    **FD & Normalization**
    - X→Y iff Y⊆X⁺; X superkey iff X⁺=R. Armstrong: reflexivity, augmentation, transitivity.
    - 1NF atomic; 2NF no partial dep; 3NF no transitive dep (or A prime); BCNF every determinant is superkey.
    - 3NF: lossless + dependency-preserving always possible. BCNF: lossless yes, dependency-preserving not always.
    - Lossless binary decomposition iff common attributes → one of the pieces. Single-attribute key ⇒ auto 2NF.

    **Transactions & Concurrency**
    - ACID: Atomicity(undo), Consistency(constraints), Isolation(concurrency), Durability(redo).
    - Conflict = diff txn, same item, ≥1 write. Conflict-serializable ⟺ acyclic precedence graph.
    - CSR ⊂ VSR ⊂ all; extra VSR need blind writes. Strict ⊂ Cascadeless ⊂ Recoverable.
    - 2PL ⇒ serializable (not deadlock-free); Strict 2PL ⇒ cascadeless; Conservative 2PL ⇒ deadlock-free.
    - Wait-Die (non-preemptive, old waits/young dies); Wound-Wait (preemptive, old wounds/young waits). Both favour older. Timestamp ordering deadlock-free.
    - Deadlock detect = cycle in wait-for graph.

    **Recovery & Indexing**
    - WAL: log before data; committed ⇒ REDO, uncommitted ⇒ UNDO; checkpoint limits scan.
    - Dense = per record; sparse = per block (needs sorted file). Secondary index must be dense.
    - B-tree: data in all nodes. B+ tree: data only in leaves, leaves linked (range queries). Higher fan-out ⇒ shorter tree.
    - Order n internal node: n·P + (n−1)·K ≤ B. Tree grows upward via root split; all leaves same level.

---

## 10 Quick Revision Questions

1. **Which data independence is harder to achieve?** → *Logical* — applications depend on logical structure, so changing tables tends to break queries.
2. **Where does the foreign key go in a 1:N relationship?** → On the **N (many) side**, referencing the 1 side's primary key. No new table.
3. **Difference between candidate key and superkey?** → A candidate key is a **minimal** superkey; a superkey may contain extra attributes.
4. **What does `COUNT(*)` count that `COUNT(col)` doesn't?** → Rows where `col` is **NULL** (`COUNT(*)` counts all rows; `COUNT(col)` counts non-NULL).
5. **Why does `x NOT IN (subquery)` return no rows sometimes?** → If the subquery yields a **NULL**, every comparison is UNKNOWN → empty result. Use `NOT EXISTS`.
6. **A relation is in 3NF but not BCNF when?** → An FD X→A holds where X is not a superkey but A is a **prime** attribute (3NF allows it, BCNF forbids).
7. **How do you test conflict serializability?** → Build the **precedence graph**; the schedule is conflict-serializable **iff the graph is acyclic**.
8. **Does 2PL prevent deadlocks?** → No. 2PL guarantees serializability; only **conservative** 2PL is deadlock-free.
9. **In wait-die, what does an older transaction do when it needs a lock held by a younger one?** → It **waits** (non-preemptive; the younger would die if roles reversed).
10. **Where is data stored in a B+ tree?** → Only in the **leaf nodes** (internal nodes hold separator keys); leaves are linked for range scans.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    In the three-schema architecture, the level that describes the physical storage structure of the database is the:
    A. External schema   B. Conceptual schema   C. Internal schema   D. View schema

!!! solution "Solution"
    **Answer: C. Internal schema.** The internal (physical) schema describes *how* data is stored — files, indexes, byte layout. The conceptual (logical) schema describes *what* is stored (tables, relationships); the external/view schema is a user's partial picture. *Exam takeaway:* physical=internal, logical=conceptual, user=external. Bottom to top: internal → conceptual → external.

!!! question "Q2 [L2] [PYQ-INSPIRED]"
    A relation R has attributes {A, B, C, D} and its only candidate key is A. How many superkeys does R have?
    A. 4   B. 8   C. 15   D. 16

!!! solution "Solution"
    **Answer: B. 8.** A superkey must contain the candidate key A. The remaining 3 attributes (B, C, D) can each be present or absent → 2³ = **8** superkeys. *Why not 16:* that would be all subsets including those without A, which are not superkeys. *Exam takeaway:* with a single candidate key of size 1 among n attributes, #superkeys = 2^(n−1) = 2³ = 8.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    Using the running EMPLOYEE table, what does the following return?
    `SELECT COUNT(*) FROM EMPLOYEE WHERE DeptId NOT IN (SELECT DeptId FROM DEPARTMENT);`
    A. 0   B. 1   C. 5   D. 6

!!! solution "Solution"
    **Answer: A. 0.** The subquery `SELECT DeptId FROM DEPARTMENT` returns {10, 20, 30, 40}, all non-NULL. Every employee's DeptId is either in that set (10,20,30) → NOT IN is FALSE, or NULL (Farhan) → `NULL NOT IN (...)` is **UNKNOWN**. No row yields TRUE, so `COUNT(*)` = **0**. *Exam takeaway:* even a NULL on the *outer* side (Farhan) makes `NOT IN` fail — the predicate is never TRUE, so the count is zero. (Had the subquery itself contained a NULL, the result would also be 0 for all rows.)

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    From the running tables, how many rows does `EMPLOYEE FULL OUTER JOIN DEPARTMENT ON EMPLOYEE.DeptId = DEPARTMENT.DeptId` produce?
    A. 5   B. 6   C. 7   D. 24

!!! solution "Solution"
    **Answer: C. 7.** Inner matches = 5 (Amit, Bhavna, Chetan, Deepa, Esha). FULL join also keeps the unmatched left row **Farhan** (DeptId NULL) and the unmatched right row **Sales** (no employees) → 5 + 1 + 1 = **7**. *Exam takeaway:* FULL join count = inner matches + unmatched-left + unmatched-right. LEFT gives 6, RIGHT gives 6, INNER gives 5, CROSS gives 24.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    Consider relation R(A,B,C,D,E) with F = {A→B, A→C, CD→E}. The unique candidate key of R is:
    A. AD   B. A   C. CD   D. ACD

!!! solution "Solution"
    **Answer: A. AD.** First find attributes that must be in every key: **A** appears only on the left (A→B, A→C) and never on a right side, so A is in every key; **D** appears only on the left (in CD→E) and never on a right side, so D is in every key. So test **AD⁺**: {A,D} → (A→B, A→C) {A,B,C,D} → (CD→E) {A,B,C,D,E} = R → AD is a superkey. It is minimal because A⁺={A,B,C}≠R and D⁺={D}≠R. Since every key must contain both A and D, and AD already spans R, **AD is the unique candidate key.** Option B fails (A⁺≠R), C fails (CD⁺={C,D,E}≠R), D is a superkey but **not minimal** (AD suffices). *Exam takeaway:* attributes appearing only on the LHS (or on neither side) of the FDs are in **every** candidate key — nail those first, then extend.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    A relation R(A,B,C) has FDs {AB→C, C→A}. What is the highest normal form?
    A. 1NF   B. 2NF   C. 3NF   D. BCNF

!!! solution "Solution"
    **Answer: C. 3NF.** Candidate keys: AB (AB⁺=ABC) and BC (BC⁺: C→A gives {A,B,C}). Prime = {A,B,C} (all). Check 2NF: non-prime attributes? none → trivially 2NF. Check 3NF: FD `C→A` — C not a superkey, **but A is prime** → 3NF's condition satisfied → **3NF holds**. Check BCNF: `C→A` with C not a superkey → **BCNF violated**. *Exam takeaway:* the classic 3NF-not-BCNF pattern: a determinant (C) that isn't a superkey but whose RHS is a prime attribute.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    Schedule S: `R1(X) R2(X) W1(X) W2(X) R1(Y) W1(Y)`. Which is true?
    A. Conflict serializable, order T1→T2   B. Conflict serializable, order T2→T1   C. Not conflict serializable   D. Serial

!!! solution "Solution"
    **Answer: C. Not conflict serializable.** On X: R1(X) before W2(X) → T1→T2; R2(X) before W1(X) → T2→T1. The precedence graph has a **cycle** T1⇄T2 → not conflict-serializable. (Y operations are all in T1, no cross-conflict.) *Exam takeaway:* two reads of X followed by two writes in crossed order is the lost-update pattern → cycle → not serializable.

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    Which statement about Strict Two-Phase Locking (Strict 2PL) is correct?
    A. It is deadlock-free   B. It guarantees cascadeless (recoverable, no cascading rollback) schedules   C. It allows non-serializable schedules   D. It releases exclusive locks in the growing phase

!!! solution "Solution"
    **Answer: B.** Strict 2PL holds all **exclusive** locks until commit/abort, so no other transaction can read a value written by an uncommitted transaction → **no cascading rollbacks** (cascadeless), and the schedule is strict/recoverable. It is **not** deadlock-free (A wrong), it only produces serializable schedules (C wrong), and it releases X-locks at commit, not in the growing phase (D wrong). *Exam takeaway:* Strict 2PL = serializable + cascadeless, but deadlocks still possible.

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    In the Wound-Wait deadlock-prevention scheme, an **older** transaction requesting a lock held by a **younger** transaction will:
    A. Wait   B. Abort itself (die)   C. Abort the younger transaction (wound it)   D. Be blocked forever

!!! solution "Solution"
    **Answer: C. Wound the younger.** Wound-Wait is **preemptive**: an older transaction "wounds" (aborts) the younger holder and takes the lock; a younger requester instead **waits**. Contrast Wait-Die (non-preemptive): older **waits**, younger **dies**. *Exam takeaway:* Both schemes favour the **older** transaction so no starvation; the difference is who aborts — memorise "Wound-Wait = old kills young (preemptive)".

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    A B+ tree stores keys of size 12 bytes and block pointers of size 8 bytes in a block of 1024 bytes. The maximum order (number of tree/block pointers) of an internal node is:
    A. 51   B. 52   C. 42   D. 85

!!! solution "Solution"
    **Answer: A. 51.** *Given:* block B = 1024 bytes, pointer P = 8 bytes, key K = 12 bytes. *Formula:* an internal node of order n holds n pointers and n−1 keys, so `n·P + (n−1)·K ≤ B`. *Step 1:* 8n + 12(n−1) ≤ 1024. *Step 2:* 8n + 12n − 12 ≤ 1024 → 20n ≤ 1036 → n ≤ 51.8. *Step 3:* take the floor → **n = 51**. *Trap:* 52 is the tempting wrong answer if you forget to subtract the 12 bytes for the (n−1)th key or round up. *Exam takeaway:* always use `n·P + (n−1)·K ≤ B` and take the **floor**.

!!! question "Q11 [L1] [PYQ-INSPIRED]"
    Which SQL command is classified as DDL?
    A. UPDATE   B. GRANT   C. TRUNCATE   D. COMMIT

!!! solution "Solution"
    **Answer: C. TRUNCATE.** TRUNCATE changes schema-level storage (removes all rows, resets the table) and auto-commits → **DDL**. UPDATE is DML, GRANT is DCL, COMMIT is TCL. *Exam takeaway:* TRUNCATE is DDL (cannot be rolled back), while DELETE is DML (can be rolled back).

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    On the running tables, what does this return?
    `SELECT AVG(Salary) FROM EMPLOYEE WHERE DeptId = 30;`
    A. 45000   B. 57500   C. 55000   D. 60000

!!! solution "Solution"
    **Answer: B. 57500.** Dept 30 employees: Deepa (70000) and Esha (45000). AVG = (70000+45000)/2 = 115000/2 = **57500**. *Exam takeaway:* AVG divides by the count of non-NULL salaries in the filtered group.

!!! question "Q13 [L4] [PYQ-INSPIRED]"
    Consider `SELECT DeptId, COUNT(*) FROM EMPLOYEE GROUP BY DeptId;` on the running table. How many rows are in the result?
    A. 3   B. 4   C. 5   D. 6

!!! solution "Solution"
    **Answer: B. 4.** GROUP BY DeptId forms one group per distinct DeptId value, and SQL treats **all NULLs as one group**. Distinct values: 10, 20, 30, and NULL (Farhan) → **4 groups**. *Exam takeaway:* in `GROUP BY`, NULLs are grouped together into a single group (unlike `=` comparisons where NULL≠NULL). So Farhan's NULL forms its own group → 4 rows, not 3.

!!! question "Q14 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A schedule is view-serializable but **not** conflict-serializable. Which must it contain?
    A. A dirty read   B. A blind write   C. A deadlock   D. Only read operations

!!! solution "Solution"
    **Answer: B. A blind write.** The only schedules that are view-serializable but not conflict-serializable involve a **blind write** — a `W(X)` by a transaction that did not read X first. Without blind writes, view-serializability coincides with conflict-serializability. *Exam takeaway:* "VSR but not CSR ⟹ blind write present." Testing VSR is NP-hard; CSR is polynomial (precedence graph).

!!! question "Q15 [L4] [PYQ-INSPIRED]"
    Decompose R(A,B,C) into R1(A,B) and R2(B,C). Given only the FD **A→B**, the decomposition is:
    A. Lossless and dependency-preserving   B. Lossy   C. Lossless but not dependency-preserving   D. Dependency-preserving but lossy

!!! solution "Solution"
    **Answer: B. Lossy.** Common attribute = {B}. Lossless requires B → AB or B → BC, i.e. B must be a key of R1 or R2. But the only FD is A→B; B determines nothing. So neither condition holds → **lossy** (rejoining R1⋈R2 produces spurious tuples). *Exam takeaway:* binary decomposition is lossless iff the *shared* attributes functionally determine one of the two fragments. Here B is the shared attribute but is not a key of either piece.

!!! question "Q16 [L3] [PYQ-INSPIRED]"
    During recovery after a crash, transaction T has a `<T start>` record and a `<T commit>` record in the log. The recovery manager will:
    A. Undo T   B. Redo T   C. Ignore T entirely   D. Undo then redo T

!!! solution "Solution"
    **Answer: B. Redo T.** A committed transaction must have its effects made durable, so on recovery it is **redone** (reapply new values), because its buffer pages may not have reached disk before the crash. Only transactions with a start but **no** commit are undone. *Exam takeaway:* commit record present ⇒ REDO; commit record absent ⇒ UNDO. WAL guarantees the log records exist to do this.

!!! question "Q17 [L2] [PYQ-INSPIRED]"
    Which of the following is **NOT** a property guaranteed by conflict-serializability alone?
    A. Serializability   B. Freedom from deadlock   C. Equivalence to a serial schedule   D. Correctness of the final state

!!! solution "Solution"
    **Answer: B. Freedom from deadlock.** Conflict-serializability is a property of a *schedule's correctness* (equivalent to some serial order); it says nothing about *deadlocks*, which are a runtime concurrency-control issue. *Exam takeaway:* serializability ≠ deadlock freedom; they are orthogonal concerns (correctness vs liveness).

!!! question "Q18 [L4] [PYQ-INSPIRED]"
    In timestamp ordering, transaction Ti (timestamp 5) wants to **write** X where read_TS(X)=8 and write_TS(X)=3. What happens?
    A. Write succeeds, write_TS(X)=5   B. Ti is aborted (rolled back)   C. Write ignored (Thomas rule)   D. Ti waits

!!! solution "Solution"
    **Answer: B. Ti is aborted.** Write rule: abort if TS(Ti) < read_TS(X) **or** TS(Ti) < write_TS(X). Here TS(Ti)=5 < read_TS(X)=8 → a younger transaction (TS 8) has **already read** X, so Ti's write would invalidate that read → **abort Ti**. (Thomas's rule only applies to the write_TS case, not the read_TS case.) *Exam takeaway:* `TS < read_TS` on a write ⇒ mandatory abort; `TS < write_TS` alone ⇒ Thomas rule may just ignore the write.

!!! question "Q19 [L2] [PYQ-INSPIRED]"
    Which index type requires the data file to be sorted on the search key?
    A. Dense index   B. Sparse index   C. Secondary index   D. Bitmap index

!!! solution "Solution"
    **Answer: B. Sparse index.** A sparse index stores one entry per block (e.g. the first key of each block); to find a record you locate the block, then scan within it — this only works if records are physically **ordered** by the key. A dense index has an entry per record and can be on unsorted files; secondary indexes must be dense. *Exam takeaway:* sparse ⇒ ordered file required; secondary index ⇒ must be dense.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Which is a valid difference between a B-tree and a B+ tree?
    A. B+ tree stores record pointers in internal nodes; B-tree only in leaves
    B. B+ tree links its leaf nodes; B-tree does not, and B+ tree keeps all data in leaves
    C. B-tree is always shorter than a B+ tree for the same data
    D. B-tree supports range queries better than B+ tree

!!! solution "Solution"
    **Answer: B.** In a B+ tree, all record pointers are in the **leaves**, which are linked in a sorted list — perfect for range scans and sequential access; internal nodes hold only separator keys, raising fan-out and making the tree **shorter** (so C and D are backwards, and A is the reverse of the truth). *Exam takeaway:* B+ tree = data in leaves + linked leaves ⇒ better range queries and shorter tree; that's why databases use B+ trees.

!!! question "Q21 [L5] [PYQ-INSPIRED]"
    Assertion (A): A relation with a single-attribute primary key is always in 2NF.
    Reason (R): 2NF forbids partial dependencies, and a partial dependency requires a proper subset of a composite key.
    A. Both A and R true, R correctly explains A
    B. Both true, R does not explain A
    C. A true, R false
    D. A false

!!! solution "Solution"
    **Answer: A.** A partial dependency is a non-prime attribute depending on a *proper subset* of a candidate key. A single-attribute key has no proper (non-empty) subset that is itself part of the key, so no partial dependency can exist → the relation is automatically in 2NF (given it's already 1NF). R states exactly this mechanism and **correctly explains** A. *Exam takeaway:* single-attribute candidate key ⇒ 2NF is free; you only worry about 2NF for composite keys.

!!! question "Q22 [L4] [PYQ-INSPIRED]"
    Consider the correlated query on the running tables:
    `SELECT EName FROM EMPLOYEE E WHERE Salary = (SELECT MAX(Salary) FROM EMPLOYEE E2 WHERE E2.DeptId = E.DeptId);`
    How many rows are returned?
    A. 2   B. 3   C. 4   D. 5

!!! solution "Solution"
    **Answer: B. 3.** For each employee, compare their salary to the max in their department. Dept 10 max=55000 (Chetan) → Chetan qualifies (Amit 50000 no). Dept 20 max=60000 → Bhavna qualifies. Dept 30 max=70000 → Deepa qualifies (Esha no). Dept NULL: subquery `WHERE E2.DeptId = NULL` returns no rows → MAX = NULL → Farhan's `Salary = NULL` is UNKNOWN → excluded. Qualifiers: **Chetan, Bhavna, Deepa = 3 rows.** *Exam takeaway:* the correlated subquery re-evaluates per department; the NULL-department employee is silently dropped because `= NULL` is never TRUE.

!!! question "Q23 [L1] [PYQ-INSPIRED]"
    Which of the following correctly lists Armstrong's three primary axioms?
    A. Reflexivity, Union, Decomposition
    B. Reflexivity, Augmentation, Transitivity
    C. Augmentation, Union, Pseudotransitivity
    D. Transitivity, Decomposition, Composition

!!! solution "Solution"
    **Answer: B. Reflexivity, Augmentation, Transitivity.** These three are sound and complete; Union, Decomposition, and Pseudotransitivity are *derived* rules provable from them. *Exam takeaway:* memorise R-A-T as the primary axioms; the rest are derivable.

!!! question "Q24 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A schedule is **recoverable** if:
    A. It is conflict-serializable
    B. Every transaction commits only after all transactions from which it read have committed
    C. It never reads uncommitted data
    D. It holds all locks until commit

!!! solution "Solution"
    **Answer: B.** Recoverability requires that if Tj reads a value written by Ti, then Tj commits **only after** Ti commits — otherwise Ti could abort after Tj committed, an unrecoverable situation. Option C describes **cascadeless** (stronger); D describes **rigorous 2PL**; A is unrelated (serializability ≠ recoverability). *Exam takeaway:* Recoverable ⊃ Cascadeless ⊃ Strict. Recoverable only constrains **commit order**, not what you may read.

!!! question "Q25 [L4] [PYQ-INSPIRED]"
    On the running tables:
    `SELECT D.DName, COUNT(E.EId) AS Cnt FROM DEPARTMENT D LEFT JOIN EMPLOYEE E ON D.DeptId = E.DeptId GROUP BY D.DName;`
    What is the count for the Sales department?
    A. NULL   B. 0   C. 1   D. Error

!!! solution "Solution"
    **Answer: B. 0.** The LEFT JOIN keeps Sales (dept 40) with all EMPLOYEE columns NULL. `COUNT(E.EId)` counts **non-NULL** EId values in the group; Sales's single joined row has EId=NULL → count = **0** (not NULL, not 1). *Exam takeaway:* `COUNT(column)` on an all-NULL group returns 0; this is the standard idiom to count matches per department while still listing empty ones. (Using `COUNT(*)` here would wrongly give 1 for Sales because it counts the padded row.)

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    Which normal form directly deals with eliminating **transitive** dependencies of non-prime attributes on the primary key?
    A. 1NF   B. 2NF   C. 3NF   D. BCNF

!!! solution "Solution"
    **Answer: C. 3NF.** 3NF removes transitive dependencies (non-prime → non-prime → key). 1NF is atomicity, 2NF removes partial dependencies, BCNF is the stricter "every determinant is a superkey". *Exam takeaway:* 2NF = no partial dep; 3NF = no transitive dep; BCNF = every determinant a superkey.

!!! question "Q27 [L5] [PYQ-INSPIRED]"
    A B+ tree of order 4 (max 3 keys, max 4 child pointers per node) is built by inserting 1, 2, 3, 4, 5 in order. What is the height of the resulting tree (root at height 1, counting number of levels)?
    A. 1   B. 2   C. 3   D. 4

!!! solution "Solution"
    **Answer: B. 2.** Order 4 leaf holds up to 3 keys. Insert 1,2,3 → single leaf [1|2|3]. Insert 4 → overflow (4 keys), split: left leaf [1|2], right leaf [3|4], copy 3 up → root [3] with two leaf children (2 levels). Insert 5 → goes to right leaf [3|4|5] (3 keys, no overflow). Final tree: root [3], leaves [1|2] and [3|4|5] → **2 levels**. *Exam takeaway:* a B+ tree grows in height only when the **root** splits; inserting 5 fit without another split, so height stays 2.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    Two transactions T1, T2 run under a locking protocol and enter a state where T1 holds a lock T2 needs and T2 holds a lock T1 needs. This is detected by:
    A. A cycle in the precedence graph
    B. A cycle in the wait-for graph
    C. An acyclic wait-for graph
    D. Thomas's write rule

!!! solution "Solution"
    **Answer: B. A cycle in the wait-for graph.** Deadlock detection builds a **wait-for graph** (edge Ti→Tj if Ti waits for a lock held by Tj); a **cycle** indicates deadlock. The *precedence* graph tests serializability, not deadlock. *Exam takeaway:* precedence graph ⇒ serializability; wait-for graph ⇒ deadlock. Don't confuse the two graphs.

!!! question "Q29 [L4] [PYQ-INSPIRED]"
    Which relational-algebra expression finds departments (DeptId) that have **no** employees, using our tables?
    A. π_DeptId(DEPARTMENT) − π_DeptId(EMPLOYEE)
    B. π_DeptId(EMPLOYEE) − π_DeptId(DEPARTMENT)
    C. π_DeptId(DEPARTMENT) ∩ π_DeptId(EMPLOYEE)
    D. DEPARTMENT ⋈ EMPLOYEE

!!! solution "Solution"
    **Answer: A.** Departments with no employees = department ids that never appear in EMPLOYEE = π_DeptId(DEPARTMENT) **minus** π_DeptId(EMPLOYEE) = {10,20,30,40} − {10,20,30,NULL} = **{40}** (Sales). Option B gives employees whose dept isn't a real department. *Exam takeaway:* "exists in X but not Y" ⇒ set difference X − Y; direction matters.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    Relation R(A,B,C,D) with FDs {A→B, B→C}. R is decomposed into R1(A,B) and R2(A,C,D). Which is true?
    A. Lossless and dependency-preserving
    B. Lossless but B→C is not preserved
    C. Lossy
    D. Neither lossless nor dependency-preserving

!!! solution "Solution"
    **Answer: B. Lossless but B→C not preserved.** Common attribute = {A}. A → B (given), so A is a key of R1 → **lossless** (common attribute determines R1). Dependency check: R1(A,B) preserves A→B. R2(A,C,D) — can it enforce B→C? B is not even in R2, so **B→C is lost**. (Note A→C is derivable and holds across, but the specific FD B→C cannot be validated on a single relation.) *Exam takeaway:* losslessness (about the *join*) and dependency preservation (about *checking FDs locally*) are independent — a decomposition can be lossless yet lose an FD.

!!! question "Q31 [L2] [PYQ-INSPIRED]"
    Which SQL clause is evaluated **first** in logical processing order?
    A. SELECT   B. WHERE   C. FROM   D. GROUP BY

!!! solution "Solution"
    **Answer: C. FROM.** Logical order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. FROM produces the working row set first. *Exam takeaway:* because SELECT runs *after* WHERE, you can't reference a SELECT alias in WHERE — but you can in ORDER BY (which runs after SELECT).

!!! question "Q32 [L3] [PYQ-INSPIRED]"
    A transaction executes `W(X)` without a preceding `R(X)`. This is called:
    A. A dirty read   B. A blind write   C. An unrepeatable read   D. A phantom

!!! solution "Solution"
    **Answer: B. A blind write.** Writing a data item without first reading it is a blind write; these are what allow view-serializable-but-not-conflict-serializable schedules. *Exam takeaway:* blind write = write with no prior read of that item by the same transaction — the signature of VSR-only schedules.

---

*End of Chapter 4. You have now covered the complete DBMS syllabus for ISRO CSE: architecture and data independence, ER modelling and mapping, the relational model and keys, relational algebra including division, SQL in depth with verified outputs and NULL semantics, functional dependencies and closure, the full normalization ladder through BCNF, transactions and ACID, serializability with precedence graphs, concurrency control (2PL variants, timestamp ordering, deadlock schemes), log-based recovery with checkpoints, and B/B+ tree indexing. Re-work every solved question by hand until each answer is obvious — in the exam, the difference between candidate and BCNF-level marks is exactly the small traps flagged throughout this chapter.*
