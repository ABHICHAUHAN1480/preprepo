# CHAPTER 95 — MASTER REVISION REFERENCE SHEETS

This chapter is a pure **last-day revision reference**. It contains no teaching prose, no worked examples, and no question bank — only dense, accurate tables and formula lists across every core Computer Science subject in the ISRO Scientist/Engineer 'SC' syllabus. Scan it in the final hours before the CBT to lock in complexities, formulas, layouts, and the exact distinctions the exam loves to test. Every figure has been verified. Read each sheet top-to-bottom; the traps noted in the boxes are the ones that convert a "known" topic into a lost mark.

---

## 95.1 Data Structures — Operation Complexity

Average / worst-case time for the fundamental operations.

| Structure | Access | Search | Insert | Delete | Space |
|---|---|---|---|---|---|
| Array (unsorted) | O(1) | O(n) | O(1) end / O(n) mid | O(n) | O(n) |
| Sorted array | O(1) | O(log n) | O(n) | O(n) | O(n) |
| Singly linked list | O(n) | O(n) | O(1)* | O(1)* | O(n) |
| Doubly linked list | O(n) | O(n) | O(1)* | O(1)* | O(n) |
| Stack (array/list) | O(n) | O(n) | O(1) push | O(1) pop | O(n) |
| Queue | O(n) | O(n) | O(1) enq | O(1) deq | O(n) |
| Hash table | — | O(1) avg / O(n) worst | O(1) avg / O(n) | O(1) avg / O(n) | O(n) |
| BST (balanced) | O(log n) | O(log n) | O(log n) | O(log n) | O(n) |
| BST (skewed) | O(n) | O(n) | O(n) | O(n) | O(n) |
| AVL / Red-Black | O(log n) | O(log n) | O(log n) | O(log n) | O(n) |
| B / B+ tree | O(log n) | O(log n) | O(log n) | O(log n) | O(n) |
| Binary heap | O(1) top | O(n) | O(log n) | O(log n) | O(n) |
| Trie | — | O(L) | O(L) | O(L) | O(ALPHABET·N·L) |

\* O(1) once the node/position reference is held; finding it first is O(n).

| Priority queue op | Binary heap | Binomial heap | Fibonacci heap (amortized) |
|---|---|---|---|
| Find-min | O(1) | O(log n) | O(1) |
| Insert | O(log n) | O(log n) | O(1) |
| Extract-min | O(log n) | O(log n) | O(log n) |
| Decrease-key | O(log n) | O(log n) | O(1) |
| Union/merge | O(n) | O(log n) | O(1) |

!!! important "IMPORTANT TO REMEMBER"
    - Hashing gives O(1) **average** but O(n) **worst** — never write O(1) worst-case.
    - Binary-heap **build-heap** (heapify n elements bottom-up) is **O(n)**, not O(n log n).
    - Linked-list insert/delete is O(1) only when you already have the node pointer.

---

## 95.2 Sorting Algorithm Comparison

| Algorithm | Best | Average | Worst | Space | Stable | In-place | Method |
|---|---|---|---|---|---|---|---|
| Bubble sort | O(n) | O(n²) | O(n²) | O(1) | Yes | Yes | Exchange |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | No | Yes | Selection |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | Yes | Yes | Insertion |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes | No | Divide & conquer |
| Quick sort | O(n log n) | O(n log n) | O(n²) | O(log n) | No | Yes | Divide & conquer |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | No | Yes | Selection (heap) |
| Counting sort | O(n+k) | O(n+k) | O(n+k) | O(k) | Yes | No | Non-comparison |
| Radix sort | O(d(n+k)) | O(d(n+k)) | O(d(n+k)) | O(n+k) | Yes | No | Non-comparison |
| Bucket sort | O(n+k) | O(n+k) | O(n²) | O(n+k) | Yes | No | Distribution |
| Shell sort | O(n log n) | O(n^1.25)approx | O(n²) | O(1) | No | Yes | Insertion |
| Tim sort | O(n) | O(n log n) | O(n log n) | O(n) | Yes | No | Merge+Insertion |

!!! trap "COMMON EXAM TRAP"
    - **Bubble & insertion** best case is O(n) (already sorted, with early-exit / few shifts). **Selection sort is always O(n²)** — no best case improvement, and it is **not stable**.
    - **Quick sort worst case O(n²)** occurs on already-sorted input with first/last-element pivot; median-of-three or random pivot avoids it. Quick sort is **not stable**.
    - **Heap sort** is O(n log n) in ALL cases and in-place, but **not stable**.
    - Comparison-based sorting lower bound is **Ω(n log n)**. Counting/radix/bucket beat it because they are non-comparison.

**Memory hooks:** Stable → "BIM-CRBT" (Bubble, Insertion, Merge, Counting, Radix, Bucket, Tim). Not stable → "Quick, Selection, Heap, Shell" (mnemonic: "Quick Sheikhs Have Shells").

---

## 95.3 Trees & Heaps — Properties

| Property | Formula / Fact |
|---|---|
| Max nodes at level i (root level 0) | 2^i |
| Max nodes in binary tree of height h | 2^(h+1) − 1 |
| Min height of binary tree with n nodes | ⌊log₂ n⌋ |
| Max height with n nodes | n − 1 |
| Leaf nodes vs degree-2 nodes | L = D₂ + 1 (n₀ = n₂ + 1) |
| Nodes with n internal in full binary tree | 2n + 1 total, n+1 leaves |
| Height of complete binary tree, n nodes | ⌊log₂ n⌋ |
| Number of binary trees with n nodes | Catalan Cₙ = (2n)! / ((n+1)! n!) |
| Number of BSTs with n distinct keys | Catalan Cₙ |

| Tree type | Defining property |
|---|---|
| Full (proper) binary tree | Every node has 0 or 2 children |
| Complete binary tree | All levels full except possibly last, filled left→right |
| Perfect binary tree | All internal nodes have 2 children, all leaves same level |
| Balanced (height-balanced) | Height = O(log n) |
| BST | left < root < right for every node |
| AVL | BST with |balance factor| ≤ 1 for every node; BF = h(left) − h(right) |
| Red-Black | BST; root & leaves black; red node → black children; equal black-height every path |
| B-tree of order m | Each node ≤ m children, ≥ ⌈m/2⌉ children (except root); all leaves same level |
| B+ tree | Keys/data only in leaves; leaves linked; internal nodes = index |

**Heap:** Array-based. For node at index i (0-based): parent = ⌊(i−1)/2⌋, left = 2i+1, right = 2i+2. Max-heap: parent ≥ children. Height of heap with n nodes = ⌊log₂ n⌋. Number of leaves = ⌈n/2⌉.

| AVL rotations | When |
|---|---|
| LL (single right) | Insert in left subtree of left child |
| RR (single left) | Insert in right subtree of right child |
| LR (left-right) | Insert in right subtree of left child |
| RL (right-left) | Insert in left subtree of right child |

Minimum nodes in AVL tree of height h: N(h) = N(h−1) + N(h−2) + 1, with N(0)=1, N(1)=2 (Fibonacci-like).

---

## 95.4 Graph Algorithm Complexities

Let V = vertices, E = edges.

| Algorithm | Time | Space | Purpose |
|---|---|---|---|
| BFS / DFS (adj list) | O(V+E) | O(V) | Traversal |
| BFS / DFS (adj matrix) | O(V²) | O(V) | Traversal |
| Topological sort | O(V+E) | O(V) | DAG ordering |
| Dijkstra (binary heap) | O((V+E) log V) | O(V) | SSSP, non-neg weights |
| Dijkstra (array) | O(V²) | O(V) | SSSP dense graphs |
| Dijkstra (Fibonacci heap) | O(E + V log V) | O(V) | SSSP optimal |
| Bellman-Ford | O(V·E) | O(V) | SSSP, handles −ve edges, detects −ve cycle |
| Floyd-Warshall | O(V³) | O(V²) | All-pairs shortest path |
| Johnson's | O(V² log V + VE) | O(V²) | All-pairs, sparse |
| Prim (binary heap) | O((V+E) log V) | O(V) | MST |
| Prim (array) | O(V²) | O(V) | MST dense |
| Kruskal | O(E log E) = O(E log V) | O(V) | MST |
| Union-Find (per op) | ~O(α(n)) ≈ O(1) | O(V) | Disjoint sets |
| Tarjan / Kosaraju SCC | O(V+E) | O(V) | Strongly connected comps |
| Articulation pts / bridges | O(V+E) | O(V) | Connectivity |

!!! important "IMPORTANT TO REMEMBER"
    - **Dijkstra fails with negative edges**; use **Bellman-Ford** (also detects negative cycles: extra V-th relaxation still improves).
    - **MST is unique** iff all edge weights are distinct.
    - Number of edges in a spanning tree = **V − 1**. A connected graph has ≥ V−1 edges.
    - A graph with V vertices has at most V(V−1)/2 edges (undirected simple).

---

## 95.5 OS CPU Scheduling — Formulas

| Term | Definition / Formula |
|---|---|
| Arrival Time (AT) | Time process enters ready queue |
| Burst Time (BT) | CPU time required |
| Completion Time (CT) | Time process finishes |
| Turnaround Time (TAT) | CT − AT = BT + WT |
| Waiting Time (WT) | TAT − BT |
| Response Time (RT) | First CPU allocation time − AT |
| Throughput | Processes completed / unit time |
| CPU utilization | Busy time / total time |

| Algorithm | Preemptive? | Selects | Notes |
|---|---|---|---|
| FCFS | No | Earliest arrival | Convoy effect; simple |
| SJF | No | Smallest BT | Optimal min avg WT (non-preempt) |
| SRTF | Yes | Smallest remaining BT | Optimal avg WT overall; starvation |
| Priority | Either | Highest priority | Starvation → aging fixes it |
| Round Robin | Yes | Next in ready queue | Time quantum q; fair; RT good |
| Multilevel Queue | Either | Queue by class | Fixed queues |
| MLFQ | Yes | Feedback between queues | Adapts; approximates SRTF |

!!! trap "COMMON EXAM TRAP"
    - **Waiting Time ≠ Turnaround Time.** WT = TAT − BT.
    - In **Round Robin**, if a process arrives at the same instant another's quantum expires, the **arriving process is usually placed in the queue before the preempted one** — state the assumption; ISRO questions specify it.
    - **SJF/SRTF give minimum average waiting time** but require knowing/predicting burst times.
    - RR with **q → ∞ behaves like FCFS**; q → 0 gives huge context-switch overhead.
    - Context-switch overhead is often assumed 0 unless stated.

---

## 95.6 Page Replacement — Summary

| Algorithm | Idea | Belady's anomaly? |
|---|---|---|
| FIFO | Evict oldest loaded page | **Yes** |
| Optimal (OPT/MIN) | Evict page not used for longest future | No (lower bound) |
| LRU | Evict least recently used (past) | No (stack algorithm) |
| LFU | Evict least frequently used | Possible |
| MRU | Evict most recently used | — |
| Second chance / Clock | FIFO + reference bit | reduces FIFO faults |

| Term | Formula |
|---|---|
| Page fault rate | faults / total references |
| Effective Access Time (EAT) | (1−p)·mem_access + p·page_fault_service_time |
| Hit ratio | 1 − page fault rate |

!!! important "IMPORTANT TO REMEMBER"
    - **Belady's anomaly** (more frames → more faults) occurs in **FIFO**, never in **stack algorithms (LRU, OPT, LFU-stack)**.
    - **Optimal** cannot be implemented (needs future) — it is the theoretical minimum benchmark.
    - Count faults including the initial loads (cold misses) unless told otherwise.

---

## 95.7 Deadlock — Coffman Conditions & Handling

All FOUR must hold simultaneously for deadlock:

| # | Condition | Meaning |
|---|---|---|
| 1 | Mutual Exclusion | Resource held in non-shareable mode |
| 2 | Hold and Wait | Process holds ≥1 resource while waiting for others |
| 3 | No Preemption | Resource released only voluntarily |
| 4 | Circular Wait | Closed chain P₀→P₁→…→P₀ each waiting on next |

| Strategy | Approach |
|---|---|
| Prevention | Negate one Coffman condition (e.g., request all at once; ordered resources) |
| Avoidance | Banker's algorithm — grant only if state stays **safe** |
| Detection | Wait-for graph (single instance) / detection algorithm; cycle → deadlock |
| Recovery | Kill process / preempt resource / rollback |
| Ignore | Ostrich algorithm (UNIX/Windows) |

**Banker's:** Need = Max − Allocation. State safe if there exists a sequence where each process's Need ≤ Available (Work), releasing Allocation back. Deadlock in **single-instance** resources ⇔ cycle in RAG; in **multi-instance**, cycle is necessary but not sufficient.

!!! trap "COMMON EXAM TRAP"
    - **Cycle in resource-allocation graph** ⇒ deadlock **only for single-instance** resources. Multi-instance: cycle is necessary, not sufficient.
    - **Safe state does not mean no deadlock ever**; it means a safe sequence exists now. Unsafe ≠ deadlocked (may still avoid it).

---

## 95.8 DBMS Normalization + ACID

| Normal Form | Requirement (removes) |
|---|---|
| 1NF | Atomic (indivisible) attribute values; no repeating groups/multivalued |
| 2NF | 1NF + no **partial dependency** (non-prime attr fully depends on whole candidate key) |
| 3NF | 2NF + no **transitive dependency** (non-prime → non-prime) |
| BCNF | For every FD X→Y, X is a **superkey** |
| 4NF | BCNF + no non-trivial **multivalued dependency** |
| 5NF (PJNF) | 4NF + no **join dependency** (lossless decomposable only trivially) |

3NF alternative test: for each FD X→A, either X is superkey **or** A is a prime attribute.

| Property | Meaning |
|---|---|
| **A**tomicity | All-or-nothing; transaction fully commits or fully rolls back |
| **C**onsistency | Takes DB from one valid state to another (constraints preserved) |
| **I**solation | Concurrent txns appear serial; no interference |
| **D**urability | Committed changes survive crashes (written to non-volatile store) |

!!! important "IMPORTANT TO REMEMBER"
    - **2NF only matters for composite keys.** If every candidate key is a single attribute, a 1NF relation is automatically 2NF.
    - **BCNF may not be dependency-preserving; 3NF always is** and is always achievable losslessly.
    - Every BCNF is 3NF ⊂ 2NF ⊂ 1NF. Higher form ⇒ satisfies all lower forms.
    - A relation with only prime attributes (all attrs part of some candidate key) is always in **3NF**.

---

## 95.9 SQL — Clause Order, Execution Order, Joins

**Written order:** `SELECT … FROM … JOIN … ON … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT`

**Logical execution order:**

```text
1. FROM / JOIN      (build working set)
2. WHERE            (filter rows — no aggregates allowed)
3. GROUP BY         (form groups)
4. HAVING           (filter groups — aggregates allowed)
5. SELECT           (compute columns, aliases assigned here)
6. DISTINCT
7. ORDER BY         (can use SELECT aliases)
8. LIMIT / OFFSET
```

| Join | Result |
|---|---|
| INNER JOIN | Matching rows in both tables |
| LEFT (OUTER) JOIN | All left rows + matched right (NULL if none) |
| RIGHT (OUTER) JOIN | All right rows + matched left |
| FULL OUTER JOIN | All rows both sides, NULLs where unmatched |
| CROSS JOIN | Cartesian product (m × n rows) |
| SELF JOIN | Table joined to itself (aliases) |
| NATURAL JOIN | Auto-join on same-named columns |

!!! trap "COMMON EXAM TRAP"
    - **WHERE filters rows before grouping; HAVING filters after** — aggregate functions (COUNT, SUM) go in HAVING, not WHERE.
    - **SELECT aliases can't be used in WHERE/GROUP BY/HAVING** (they don't exist yet) but **can in ORDER BY**.
    - `COUNT(*)` counts all rows incl. NULLs; `COUNT(col)` **ignores NULLs**.
    - `NULL = NULL` is **UNKNOWN**, not TRUE — use `IS NULL`. Any arithmetic/comparison with NULL → UNKNOWN.
    - `UNION` removes duplicates + sorts; `UNION ALL` keeps duplicates (faster).

---

## 95.10 Transactions & Serializability Cheat

| Schedule property | Test |
|---|---|
| **Conflict serializable** | Precedence (serialization) graph is **acyclic** |
| **View serializable** | Same reads-from, same initial reads, same final writes as some serial schedule |
| **Recoverable** | Txn commits only after all txns it read from have committed |
| **Cascadeless (ACA)** | Reads only committed data (no dirty reads) |
| **Strict** | No read/write of an item until the writer commits/aborts |

Relationship: **Serial ⊂ Conflict-serializable ⊂ View-serializable**; **Strict ⊂ Cascadeless ⊂ Recoverable ⊂ All schedules**.

Two operations **conflict** iff: different transactions, same data item, and at least one is a WRITE (R-W, W-R, W-W).

| Anomaly | Cause |
|---|---|
| Dirty read | Read uncommitted write |
| Lost update | Two writes, one overwrites the other |
| Unrepeatable read | Same read gives different values within a txn |
| Phantom read | New rows appear in a repeated range query |

| Isolation level | Dirty | Unrepeatable | Phantom |
|---|---|---|---|
| Read Uncommitted | Yes | Yes | Yes |
| Read Committed | No | Yes | Yes |
| Repeatable Read | No | No | Yes |
| Serializable | No | No | No |

**2PL (Two-Phase Locking):** Growing phase (acquire only) then shrinking phase (release only). Basic 2PL ⇒ conflict-serializable but can deadlock/cascade. **Strict 2PL** holds all exclusive locks till commit ⇒ strict + serializable. **Rigorous 2PL** holds all locks till commit.

!!! important "IMPORTANT TO REMEMBER"
    - Conflict-serializable ⇒ view-serializable, but **not** vice-versa. A view-serializable non-conflict-serializable schedule has **blind writes**.
    - Precedence graph edge Ti→Tj when Ti has a conflicting op **before** Tj's. Cycle ⇒ not conflict-serializable.

---

## 95.11 Networking — Protocols & Ports

| Protocol | Port(s) | Transport | Purpose |
|---|---|---|---|
| FTP | 20 (data), 21 (control) | TCP | File transfer |
| SSH | 22 | TCP | Secure shell |
| Telnet | 23 | TCP | Remote login (insecure) |
| SMTP | 25 | TCP | Send mail |
| DNS | 53 | UDP (query), TCP (zone transfer) | Name resolution |
| DHCP | 67 (server), 68 (client) | UDP | Dynamic IP |
| TFTP | 69 | UDP | Trivial FTP |
| HTTP | 80 | TCP | Web |
| POP3 | 110 | TCP | Retrieve mail |
| NTP | 123 | UDP | Time sync |
| IMAP | 143 | TCP | Retrieve mail (server-side) |
| SNMP | 161/162 | UDP | Network management |
| BGP | 179 | TCP | Routing between AS |
| HTTPS | 443 | TCP | Secure web (TLS) |
| SMTPS | 465/587 | TCP | Secure mail submit |
| RDP | 3389 | TCP | Remote desktop |

!!! important "IMPORTANT TO REMEMBER"
    - **DNS uses UDP 53** for normal queries (fast, small), **TCP 53** for zone transfers / responses > 512 bytes.
    - **TCP** = connection-oriented, reliable, ordered, flow+congestion control, 20-byte header. **UDP** = connectionless, unreliable, 8-byte header, faster.
    - Reliable/connection-oriented protocols use TCP; real-time/query (DNS, DHCP, TFTP, SNMP, NTP, VoIP) use UDP.

---

## 95.12 OSI vs TCP/IP Layers

| OSI (7) | TCP/IP (4/5) | Data unit / PDU | Devices / Protocols |
|---|---|---|---|
| 7 Application | Application | Data | HTTP, FTP, SMTP, DNS |
| 6 Presentation | Application | Data | TLS/SSL, JPEG, ASCII, encryption |
| 5 Session | Application | Data | RPC, NetBIOS, sessions |
| 4 Transport | Transport | Segment (TCP)/Datagram (UDP) | TCP, UDP; ports |
| 3 Network | Internet | Packet | IP, ICMP, routers |
| 2 Data Link | Network Access/Link | Frame | MAC, switches, bridges, ARP |
| 1 Physical | Network Access/Link | Bit | Cables, hubs, repeaters |

!!! trap "COMMON EXAM TRAP"
    - **ARP** maps IP→MAC and is a **Data Link/Network boundary** protocol (often labelled Layer 2/3). **RARP** does MAC→IP.
    - **Router = Layer 3**, **Switch/Bridge = Layer 2**, **Hub/Repeater = Layer 1**, **Gateway = up to Layer 7**.
    - TCP/IP has **no separate Session/Presentation layers** — folded into Application.

---

## 95.13 Subnetting / CIDR — Quick Formulas & Powers of 2

| Quantity | Formula |
|---|---|
| Hosts per subnet | 2^h − 2 (h = host bits; −2 for network & broadcast) |
| Subnets from borrowed bits | 2^s (s = borrowed bits) |
| Block size (subnet increment) | 256 − (octet mask value) |
| Total addresses | 2^h |
| Network address | IP AND mask |
| Broadcast address | network OR (NOT mask) |
| Wildcard mask | 255.255.255.255 − subnet mask |

| Class | Range (1st octet) | Default mask | /prefix |
|---|---|---|---|
| A | 1–126 | 255.0.0.0 | /8 |
| B | 128–191 | 255.255.0.0 | /16 |
| C | 192–223 | 255.255.255.0 | /24 |
| D (multicast) | 224–239 | — | — |
| E (reserved) | 240–255 | — | — |

Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Loopback 127.0.0.0/8.

| Powers of 2 | Value | | Powers of 2 | Value |
|---|---|---|---|---|
| 2⁰ | 1 | | 2⁸ | 256 |
| 2¹ | 2 | | 2⁹ | 512 |
| 2² | 4 | | 2¹⁰ | 1024 (1K) |
| 2³ | 8 | | 2¹² | 4096 |
| 2⁴ | 16 | | 2¹⁶ | 65 536 |
| 2⁵ | 32 | | 2²⁰ | ~1 M |
| 2⁶ | 64 | | 2³⁰ | ~1 G |
| 2⁷ | 128 | | 2⁴⁰ | ~1 T |

| CIDR | Mask | Hosts (usable) |
|---|---|---|
| /24 | 255.255.255.0 | 254 |
| /25 | 255.255.255.128 | 126 |
| /26 | 255.255.255.192 | 62 |
| /27 | 255.255.255.224 | 30 |
| /28 | 255.255.255.240 | 14 |
| /29 | 255.255.255.248 | 6 |
| /30 | 255.255.255.252 | 2 (point-to-point) |

!!! trap "COMMON EXAM TRAP"
    - Subtract 2 for usable hosts (network + broadcast) — **except /31** (RFC 3021 point-to-point, 2 usable) and /32 (single host).
    - Block size trick: for mask octet 192 → 256−192 = **64**; subnets increment by 64 (0, 64, 128, 192).

---

## 95.14 COA — Cache & Number Systems

| Cache quantity | Formula |
|---|---|
| Address = Tag + Index + Offset | |
| Offset bits | log₂(block size in bytes) |
| Index bits (direct) | log₂(number of lines) |
| Index bits (set-assoc) | log₂(number of sets); sets = lines / associativity |
| Tag bits | address bits − index − offset |
| Number of lines | cache size / block size |
| Hit ratio (h) | hits / total accesses |
| Miss ratio | 1 − h |
| Average Access Time (AAT) | h·T_cache + (1−h)·T_miss |
| AAT (miss penalty form) | T_cache + (1−h)·miss_penalty |
| Multi-level AAT | T_L1 + m₁(T_L2 + m₂·T_mem) |

Mapping: **Direct** (1 line per set), **Fully associative** (1 set), **k-way set associative** (k lines/set). Replacement (assoc): LRU, FIFO, Random.

**Number system conversions:**

| From→To | Method |
|---|---|
| Binary→Decimal | Σ bitᵢ × 2ⁱ |
| Decimal→Binary | Repeated division by 2, read remainders bottom-up |
| Binary→Octal | Group 3 bits from right |
| Binary→Hex | Group 4 bits from right |
| Fraction dec→bin | Multiply by 2, read integer parts top-down |

| Representation | −5 in 4-bit |
|---|---|
| Sign-magnitude | 1101 |
| 1's complement | 1010 |
| 2's complement | 1011 |

Range n-bit 2's complement: **−2^(n−1) to 2^(n−1) − 1**. 1's & sign-mag have **two zeros** (+0, −0); 2's complement has one zero and one extra negative value.

!!! important "IMPORTANT TO REMEMBER"
    - 2's complement = invert all bits + 1. It has a single zero and asymmetric range (one more negative).
    - Word-addressable vs byte-addressable changes offset bit count — read the question carefully.

---

## 95.15 Pipelining — Speedup Formulas

| Quantity | Formula |
|---|---|
| Time (non-pipelined) | n × k × τ (n instr, k stages, τ = cycle time) |
| Time (pipelined, ideal) | (k + n − 1) × τ |
| Speedup S | (n·k) / (k + n − 1) |
| Max speedup (n→∞) | k (number of stages) |
| Efficiency | S / k |
| Throughput | n / [(k + n − 1) × τ] |
| Ideal CPI | 1 (one instr per cycle at steady state) |

With stall cycles: CPI = 1 + stall cycles per instruction. Speedup vs non-pipelined = k / (1 + stalls per instr).

| Hazard | Cause | Fix |
|---|---|---|
| Structural | Resource conflict | Duplicate resource, stall |
| Data (RAW) | Instr needs prior result | Forwarding/bypassing, stall |
| Control | Branch changes PC | Branch prediction, delay slot, flush |

Cycle time τ = max stage delay + latch (register) delay.

!!! trap "COMMON EXAM TRAP"
    - Pipelined time is **(k + n − 1)** cycles, not k·n. First instruction takes k cycles; each subsequent one adds 1.
    - **WAR and WAW** are false/name dependencies (matter in out-of-order); **RAW is a true dependency**.

---

## 95.16 IEEE-754 Floating Point Layout

| Format | Total | Sign | Exponent | Mantissa | Bias | Precision |
|---|---|---|---|---|---|---|
| Single | 32 | 1 | 8 | 23 | 127 | ~7 dec digits |
| Double | 64 | 1 | 11 | 52 | 1023 | ~15–16 dec digits |

Value = (−1)^S × 1.M × 2^(E − bias) for **normalized** numbers (implicit leading 1).

| Case | Exponent | Mantissa |
|---|---|---|
| Zero | all 0 | 0 |
| Denormalized | all 0 | ≠ 0 (value = 0.M × 2^(1−bias)) |
| Normalized | 1 … (max−1) | any |
| Infinity | all 1 | 0 |
| NaN | all 1 | ≠ 0 |

```text
Single precision 32-bit:
[ S ][    E (8)    ][            M (23)             ]
 31   30        23   22                            0
```

!!! important "IMPORTANT TO REMEMBER"
    - Exponent is stored **biased** (excess-127/1023), not 2's complement.
    - Normalized numbers have an **implicit leading 1** — you get 24 mantissa bits (single) with only 23 stored.

---

## 95.17 Digital Logic — Identities & Flip-Flop Excitation

| Boolean identity | |
|---|---|
| A + 0 = A ; A · 1 = A | Identity |
| A + 1 = 1 ; A · 0 = 0 | Null |
| A + A = A ; A · A = A | Idempotent |
| A + A' = 1 ; A · A' = 0 | Complement |
| (A')' = A | Involution |
| A + AB = A ; A(A+B)=A | Absorption |
| A + A'B = A + B | Redundancy |
| (A+B)' = A'B' ; (AB)' = A'+B' | De Morgan |
| A + BC = (A+B)(A+C) | Distributive |

**Universal gates:** NAND and NOR (each alone can build any circuit). XOR: A⊕B = A'B + AB' (1 when odd number of 1s). XNOR = equality.

| FF | Characteristic eq | Excitation (Q→Q⁺) |
|---|---|---|
| SR | Q⁺ = S + R'Q (SR=0) | 0→0: S0 R× ; 0→1: S1 R0 ; 1→0: S0 R1 ; 1→1: S× R0 |
| JK | Q⁺ = JQ' + K'Q | 0→0: J0 K× ; 0→1: J1 K× ; 1→0: J× K1 ; 1→1: J× K0 |
| D | Q⁺ = D | 0→0: D0 ; 0→1: D1 ; 1→0: D0 ; 1→1: D1 |
| T | Q⁺ = T⊕Q | 0→0: T0 ; 0→1: T1 ; 1→0: T1 ; 1→1: T0 |

(× = don't care.)

Combinational blocks: n-to-2ⁿ decoder; 2ⁿ-to-1 mux (n select lines); half adder S = A⊕B, C = AB; full adder S = A⊕B⊕Cin, Cout = AB + Cin(A⊕B).

!!! trap "COMMON EXAM TRAP"
    - **JK flip-flop toggles when J=K=1**; SR is forbidden when S=R=1. T is toggle when T=1.
    - Mod-N counter needs ⌈log₂ N⌉ flip-flops.
    - A mux with n select lines implements any function of **n+1** variables (using one variable at data inputs).

---

## 95.18 TOC — Closure Properties & Chomsky Hierarchy

| Type | Grammar | Language | Machine | Production form |
|---|---|---|---|---|
| 0 | Unrestricted | Recursively enumerable | Turing machine | α → β (α ≠ ε) |
| 1 | Context-sensitive | CSL | Linear-bounded automaton | |α| ≤ |β| |
| 2 | Context-free | CFL | Pushdown automaton | A → γ |
| 3 | Regular | Regular | Finite automaton | A → aB / A → a |

| Operation | Regular | DCFL | CFL | CSL | Rec | RE |
|---|---|---|---|---|---|---|
| Union | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ |
| Intersection | ✓ | ✗ | ✗ | ✓ | ✓ | ✓ |
| Complement | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ |
| Concatenation | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ |
| Kleene star | ✓ | ✗ | ✓ | ✓ | ✓ | ✓ |
| Intersection with regular | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

!!! important "IMPORTANT TO REMEMBER"
    - **CFLs are NOT closed under intersection or complement**; regular ∩ CFL is a CFL.
    - **Recursively enumerable is NOT closed under complement** (if L and L' both RE ⇒ L recursive).
    - DFA = NFA = ε-NFA in power (all recognize regular languages). NPDA > DPDA in power. DTM = NTM in power.
    - Halting problem is **undecidable but RE** (semi-decidable). Its complement is not RE.

| Pumping lemma | Use |
|---|---|
| Regular | Prove a language is NOT regular |
| CFL | Prove a language is NOT context-free |

---

## 95.19 Compiler — FIRST/FOLLOW & Parser Comparison

**FIRST(X):** set of terminals that begin strings derivable from X.
- If X terminal: FIRST(X) = {X}.
- If X → ε: add ε.
- If X → Y₁Y₂…: add FIRST(Y₁)\{ε}; if Y₁ derives ε, continue to Y₂, etc.

**FOLLOW(A):** set of terminals that can appear immediately right of A.
- Put **$** in FOLLOW(start).
- For A → αBβ: add FIRST(β)\{ε} to FOLLOW(B).
- If β derives ε (or A → αB): add FOLLOW(A) to FOLLOW(B).

| Parser | Type | Grammar | Notes |
|---|---|---|---|
| Recursive descent | Top-down | Predictive (no left recursion) | Hand-written |
| LL(1) | Top-down | LL(1) | 1 lookahead; no left recursion, left-factored |
| LR(0) | Bottom-up | LR(0) | No lookahead |
| SLR(1) | Bottom-up | SLR | Uses FOLLOW sets |
| LALR(1) | Bottom-up | LALR | Merged LR(1) states; yacc/bison |
| CLR / LR(1) | Bottom-up | LR(1) | Most powerful; largest tables |

Power: **LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ CLR(1)**. LL(1) ⊂ LR(1). Every LL(1) grammar is LR(1) but not conversely.

| Compiler phase | Output |
|---|---|
| Lexical analysis | Tokens |
| Syntax analysis (parsing) | Parse/syntax tree |
| Semantic analysis | Annotated tree, type checks |
| Intermediate code gen | 3-address code / TAC |
| Code optimization | Optimized IR |
| Code generation | Target/machine code |

!!! trap "COMMON EXAM TRAP"
    - **LL(1) requires removing left recursion and left factoring; LR parsers handle left recursion fine.**
    - **LALR can introduce reduce-reduce conflicts** that CLR does not have (state merging). LALR & CLR have same number of states.
    - A grammar is **ambiguous** if it produces two parse trees / leftmost derivations for one string — no parser table can be conflict-free.

---

## 95.20 Discrete Math — Key Formulas

| Counting | Formula |
|---|---|
| Permutations nPr | n! / (n−r)! |
| Combinations nCr | n! / (r!(n−r)!) |
| Permutations with repetition | n^r |
| Combinations with repetition | (n+r−1)C r |
| Circular permutations | (n−1)! |
| Binomial theorem | (x+y)ⁿ = Σ nCk xⁿ⁻ᵏ yᵏ |
| Pigeonhole | ⌈n/m⌉ objects in some box |
| Inclusion-exclusion (2 sets) | |A∪B| = |A|+|B|−|A∩B| |
| Derangements | Dₙ = n!·Σ(−1)ᵏ/k! ≈ n!/e |

| Recurrence (Master Theorem T(n)=aT(n/b)+f(n)) | Result |
|---|---|
| f(n) = O(n^(log_b a − ε)) | T(n) = Θ(n^(log_b a)) (case 1) |
| f(n) = Θ(n^(log_b a)) | T(n) = Θ(n^(log_b a) log n) (case 2) |
| f(n) = Ω(n^(log_b a + ε)), regularity | T(n) = Θ(f(n)) (case 3) |

| Graph theory | Fact |
|---|---|
| Sum of degrees | 2E (handshaking) |
| Number of odd-degree vertices | always even |
| Max edges (simple undirected) | n(n−1)/2 |
| Tree edges | n − 1 |
| Labeled trees on n vertices | n^(n−2) (Cayley) |
| Complete graph Kₙ edges | n(n−1)/2 |
| Euler circuit exists | connected + all vertices even degree |
| Euler path exists | connected + exactly 0 or 2 odd-degree vertices |
| Hamiltonian | visits every vertex once (NP-complete to decide) |
| Chromatic number of bipartite | ≤ 2 |
| Planar graph (Euler) | V − E + F = 2 |
| Planar edge bound | E ≤ 3V − 6 (V ≥ 3) |

| Set / lattice | Fact |
|---|---|
| Power set size | 2^n |
| Number of relations on n-set | 2^(n²) |
| Number of functions A→B | |B|^|A| |
| Reflexive relations | 2^(n²−n) |
| Symmetric relations | 2^(n(n+1)/2) |
| Equivalence relations | Bell number Bₙ |

Group: closure, associativity, identity, inverse. Abelian adds commutativity. Lagrange: subgroup order divides group order.

---

## 95.21 C / C++ Key Rules & Operator Precedence

**Operator precedence (high → low):**

```text
1.  ()  []  ->  .  postfix ++/--          left→right
2.  ! ~ ++ -- +(unary) -(unary) * & sizeof (cast)   right→left
3.  *  /  %                                left→right
4.  +  -                                   left→right
5.  <<  >>                                 left→right
6.  <  <=  >  >=                           left→right
7.  ==  !=                                 left→right
8.  &   (bitwise AND)                      left→right
9.  ^   (bitwise XOR)                      left→right
10. |   (bitwise OR)                       left→right
11. &&                                     left→right
12. ||                                     left→right
13. ?:  (ternary)                          right→left
14. =  +=  -=  *= ...                       right→left
15. ,   (comma)                            left→right
```

| C rule | Note |
|---|---|
| `sizeof(char)` | Always 1 byte (by definition) |
| Array decay | Array name → pointer to first element in expressions |
| `a[i] == *(a+i) == i[a]` | Pointer arithmetic identity |
| Integer promotion | char/short → int in arithmetic |
| `&&`, `||` | Short-circuit; sequence points |
| String literal | Read-only; ends with `'\0'` |
| Uninitialized local | Garbage value (UB if used) |
| `i = i++` | Undefined behaviour (unsequenced) |

!!! trap "COMMON EXAM TRAP"
    - **`==` has higher precedence than `&` (bitwise)** — `a & 1 == 0` parses as `a & (1==0)`. Parenthesize.
    - **Ternary `?:` and assignment are right-associative.**
    - `*p++` → dereference then increment pointer (postfix `++` binds tighter than `*`).
    - Structure size may include **padding** (alignment) — sum of members is a lower bound.

| C vs C++ | |
|---|---|
| Paradigm | C procedural; C++ multi-paradigm (OOP) |
| Data hiding | No; Yes (classes/access specifiers) |
| Default struct access | (C: no access) ; C++ struct public, class private |
| Memory | malloc/free ; new/delete |
| Function overloading | No ; Yes |

---

## 95.22 OOP — Concept Differences

| Concept | Meaning |
|---|---|
| Encapsulation | Bundle data + methods, hide internals |
| Abstraction | Expose essential features, hide implementation |
| Inheritance | Derive class from base (code reuse, is-a) |
| Polymorphism | One interface, many forms |

| Comparison | Distinction |
|---|---|
| Overloading vs Overriding | Overload: same name diff params, **compile-time** (static). Override: redefine base virtual method, **run-time** (dynamic) |
| Static vs Dynamic binding | Static: resolved at compile (overloading, non-virtual). Dynamic: run-time via vtable (virtual) |
| Abstract class vs Interface | Abstract: can have implemented + abstract methods, single inheritance. Interface: pure contract, multiple |
| Composition vs Inheritance | Composition: has-a (runtime, flexible). Inheritance: is-a (compile-time, tight) |
| Association / Aggregation / Composition | weak ref / has-a (independent lifetime) / owns (dependent lifetime) |
| Deep vs Shallow copy | Shallow copies pointers (shared); deep clones pointed-to data |

!!! important "IMPORTANT TO REMEMBER"
    - **Overloading = compile-time (static) polymorphism; Overriding = run-time (dynamic) polymorphism** via virtual functions.
    - A class with ≥1 pure virtual function is **abstract** — cannot be instantiated.
    - Constructors are **not inherited** and **not virtual**; destructors **should be virtual** in a base class for polymorphic deletion.

---

## 95.23 Software Engineering — Terminology & CMM

| Model | Characteristic |
|---|---|
| Waterfall | Linear, sequential; no overlap; good for stable requirements |
| Prototype | Build throwaway/evolving prototype; unclear requirements |
| Incremental | Deliver in increments/builds |
| Iterative | Refine over iterations |
| Spiral | Risk-driven, iterative + prototyping; large risky projects |
| RAD | Rapid, component reuse, short cycles |
| Agile / Scrum | Iterative, adaptive, sprints, continuous delivery |
| V-model | Verification & validation paired with each dev phase |

| Term | Meaning |
|---|---|
| Cohesion | Intra-module relatedness — **high is good** |
| Coupling | Inter-module dependency — **low is good** |
| Cyclomatic complexity | V(G) = E − N + 2 = P + 1 (P = predicates) — number of independent paths |
| COCOMO | Effort = a·(KLOC)^b (Organic/Semi/Embedded) |
| Function Point | Size from functionality, language-independent |
| Verification vs Validation | "Building right?" (process) vs "Building the right product?" |
| Alpha/Beta testing | Alpha: in-house; Beta: real users |
| Regression testing | Re-test after change |
| MTBF / MTTR | Reliability / repair-time metrics |

**Cohesion (weak→strong):** Coincidental < Logical < Temporal < Procedural < Communicational < Sequential < Functional.
**Coupling (strong→weak):** Content > Common > External > Control > Stamp > Data.

| CMM Level | Name | Key process |
|---|---|---|
| 1 | Initial | Ad hoc, chaotic; success depends on individuals |
| 2 | Repeatable (Managed) | Basic project management; track cost/schedule |
| 3 | Defined | Standardized documented processes org-wide |
| 4 | Managed (Quantitatively) | Measured process; quantitative quality goals |
| 5 | Optimizing | Continuous improvement; defect prevention |

!!! important "IMPORTANT TO REMEMBER"
    - Aim for **high cohesion, low coupling**. Best coupling = **data**; worst = **content**. Best cohesion = **functional**; worst = **coincidental**.
    - Cyclomatic complexity V(G) = E − N + 2 (single connected graph) = number of decision points + 1 = number of linearly independent paths = minimum test cases for branch coverage.
    - COCOMO organic (a,b)=(2.4,1.05), semidetached (3.0,1.12), embedded (3.6,1.20).

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **Sorting:** Comparison lower bound Ω(n log n). Stable: bubble, insertion, merge, counting, radix, bucket, tim. In-place O(1) extra & O(n log n): heap sort. Quick worst O(n²) on sorted+bad pivot.
    - **Heap:** build-heap O(n); index i → children 2i+1, 2i+2 (0-based). Leaves = D₂+1 relation: n₀ = n₂ + 1.
    - **Graphs:** Dijkstra O((V+E)log V) no negatives; Bellman-Ford O(VE) handles negatives + detects cycle; Floyd-Warshall O(V³) all-pairs; MST edges = V−1, unique iff distinct weights.
    - **Scheduling:** TAT = CT−AT = WT+BT; WT = TAT−BT; RT = first-run−AT. SRTF min avg WT (preemptive). RR fair, q→∞ = FCFS.
    - **Page replacement:** Belady's anomaly only in FIFO; LRU/OPT are stack algorithms. EAT = (1−p)·mem + p·faultTime.
    - **Deadlock:** 4 Coffman conditions (mutual excl, hold-and-wait, no preemption, circular wait); RAG cycle ⇒ deadlock only single-instance. Banker's needs safe state.
    - **Normalization:** 1NF atomic; 2NF no partial dep; 3NF no transitive; BCNF LHS superkey. 3NF dependency-preserving + lossless always; BCNF may lose dependency preservation. ACID.
    - **SQL:** Logical order FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY→LIMIT. WHERE before groups, HAVING after. NULL comparisons = UNKNOWN. COUNT(col) ignores NULL.
    - **Serializability:** Conflict-serializable ⇔ acyclic precedence graph. Conflict ⊂ view. Strict 2PL ⇒ serializable + recoverable + cascadeless.
    - **Networking:** FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53 (UDP), HTTP 80, POP3 110, IMAP 143, HTTPS 443. TCP reliable 20B header; UDP 8B.
    - **OSI 7 / TCP-IP 4:** Router L3, Switch L2, Hub L1. TCP/IP folds session+presentation into application.
    - **Subnetting:** hosts = 2^h − 2; block size = 256 − mask octet; /30 = 2 usable. Know powers of 2 to 2²⁰.
    - **Cache:** address = tag+index+offset; offset = log₂(block bytes); AAT = T_cache + (1−h)·penalty. 2's comp range −2^(n−1)…2^(n−1)−1.
    - **Pipeline:** time (k+n−1)τ; speedup nk/(k+n−1) → k max; ideal CPI 1.
    - **IEEE-754:** single 1/8/23 bias 127; double 1/11/52 bias 1023; exp all 1 + mantissa 0 = ∞, ≠0 = NaN; exp all 0 = zero/denormal.
    - **Logic:** NAND & NOR universal. JK toggles at J=K=1. Mod-N counter ⌈log₂N⌉ FFs. De Morgan.
    - **TOC:** CFL not closed under ∩, complement. RE not closed under complement. LR(0)⊂SLR⊂LALR⊂CLR. Regular=DFA=NFA.
    - **Compiler:** phases lexical→syntax→semantic→ICG→optimize→codegen. LL(1) no left recursion; LR handles it. LALR may add reduce-reduce conflicts.
    - **Discrete:** nCr, handshaking ΣdegE=2E, odd-degree vertices even, tree n−1 edges, planar E≤3V−6, Master theorem.
    - **C:** `==` binds tighter than `&`; `?:` right-assoc; sizeof(char)=1; i=i++ is UB.
    - **OOP:** overload=static, override=dynamic (virtual/vtable). Abstract class ≥1 pure virtual. Virtual destructor in base.
    - **SE:** high cohesion (functional best) + low coupling (data best); V(G)=E−N+2; CMM 1 Initial→5 Optimizing.

## 10 Quick Revision Questions

1. **Q:** Time to build a heap from n elements? **A:** O(n) (bottom-up heapify), not O(n log n).
2. **Q:** Which sorting algorithm is O(n log n) worst-case AND in-place? **A:** Heap sort (but not stable).
3. **Q:** Which page-replacement algorithm shows Belady's anomaly? **A:** FIFO (stack algorithms LRU/OPT never do).
4. **Q:** WT in terms of TAT and BT? **A:** WT = TAT − BT.
5. **Q:** A relation with FD X→Y is in BCNF when? **A:** When X is a superkey for every non-trivial FD.
6. **Q:** DNS uses which transport protocol and port? **A:** UDP port 53 (TCP 53 for zone transfers / large responses).
7. **Q:** Usable hosts in a /29 subnet? **A:** 2³ − 2 = 6.
8. **Q:** Pipeline speedup upper bound with k stages? **A:** k (as n → ∞).
9. **Q:** Are CFLs closed under intersection? **A:** No (nor under complement); regular ∩ CFL is a CFL.
10. **Q:** Cyclomatic complexity formula? **A:** V(G) = E − N + 2 = P + 1 (P = number of predicates).

## Chapter Question Bank

This chapter is a reference-sheet compilation; per its purpose it carries the compact revision Q&A above rather than a full graded MCQ bank. Every fact, formula, and complexity in these sheets is drawn from the detailed subject chapters (DSA, OS, DBMS, CN, COA, TOC, Compilers, Discrete Math, Programming, OOP, and Software Engineering) — use those chapters' question banks for graded L1–L5 practice, and use this chapter to verify the underlying figures at a glance in the final hours before the exam.
