## Extended Question Bank

A set of fully-solved, exam-style questions spanning CPU scheduling, deadlock and the Banker's algorithm, process synchronization, virtual memory and page replacement, address translation, effective access time, disk scheduling and memory fragmentation. Every Gantt chart, safe sequence, fault count and access-time figure below has been hand-traced. Work each stem yourself before opening the solution.

---

### CPU Scheduling — Gantt, Waiting Time, Turnaround, Response

!!! question "Q1 [L2] [PYQ-INSPIRED]"
    Four processes arrive as below and are scheduled by **FCFS** (non-preemptive).

    | Process | Arrival | Burst |
    |---|---|---|
    | P1 | 0 | 5 |
    | P2 | 1 | 3 |
    | P3 | 2 | 8 |
    | P4 | 3 | 6 |

    What is the **average waiting time**?

    - A. 4.75
    - B. 5.75
    - C. 6.25
    - D. 11.25

!!! solution "Solution"
    **Answer: B. 5.75.** FCFS runs in arrival order. Gantt: `P1(0–5) P2(5–8) P3(8–16) P4(16–22)`.
    Completion times: P1=5, P2=8, P3=16, P4=22.
    Turnaround (CT−AT): 5, 7, 14, 19.
    Waiting (TAT−Burst): 0, 4, 6, 13 → average = 23/4 = **5.75**.
    Option D (11.25) is the average *turnaround* time, a classic trap. C and A come from arithmetic slips. *Exam takeaway:* always write WT = TAT − Burst = (CT − AT) − Burst, and label whether the question wants WT or TAT.

!!! question "Q2 [L3] [PYQ-INSPIRED]"
    With the schedule below under **non-preemptive SJF**, find the average waiting time.

    | Process | Arrival | Burst |
    |---|---|---|
    | P1 | 0 | 7 |
    | P2 | 2 | 4 |
    | P3 | 4 | 1 |
    | P4 | 5 | 4 |

    - A. 3.0
    - B. 4.0
    - C. 5.0
    - D. 6.0

!!! solution "Solution"
    **Answer: B. 4.0.** At t=0 only P1 is present, so P1 runs 0–7 (SJF is non-preemptive; the CPU is not idle waiting for a shorter job). At t=7 the ready set is {P2=4, P3=1, P4=4}; pick the shortest, P3 (7–8). Then P2 and P4 both need 4 — tie broken by earlier arrival → P2 (8–12), then P4 (12–16).
    CT: P1=7, P2=12, P3=8, P4=16. TAT: 7, 10, 4, 11. WT: 0, 6, 3, 7 → 16/4 = **4.0**.
    *Exam takeaway:* non-preemptive SJF only re-decides when the running job finishes; jobs that arrive mid-burst cannot preempt.

!!! question "Q3 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Under **SRTF (preemptive SJF)**:

    | Process | Arrival | Burst |
    |---|---|---|
    | P1 | 0 | 8 |
    | P2 | 1 | 4 |
    | P3 | 2 | 9 |
    | P4 | 3 | 5 |

    The average waiting time is:

    - A. 5.5
    - B. 6.5
    - C. 7.75
    - D. 13.0

!!! solution "Solution"
    **Answer: B. 6.5.** Track remaining times and re-decide on every arrival.
    t0: P1 runs. t1: P2(4) < P1(7) → switch to P2. t2: P3 arrives (9), P2 still shortest (rem 3). t3: P4 (5); P2 rem 2 still shortest. t5: P2 done. Remaining {P1=7, P3=9, P4=5} → P4 runs 5–10. Then P1 (7) 10–17, then P3 17–26.
    Gantt: `P1(0–1) P2(1–5) P4(5–10) P1(10–17) P3(17–26)`.
    CT: P1=17, P2=5, P3=26, P4=10. TAT: 17, 4, 24, 7. WT: 9, 0, 15, 2 → 26/4 = **6.5**. (D=13 is the average TAT.)
    *Exam takeaway:* SRTF gives the provably minimum average waiting time, but only when preemption and remaining-time comparison are honoured at each arrival tick.

!!! question "Q4 [L4] [PYQ-INSPIRED]"
    **Round Robin**, quantum = 2. New arrivals join the ready queue *before* the just-preempted process.

    | Process | Arrival | Burst |
    |---|---|---|
    | P1 | 0 | 5 |
    | P2 | 1 | 4 |
    | P3 | 2 | 2 |
    | P4 | 3 | 1 |

    Average turnaround time is:

    - A. 6.5
    - B. 8.0
    - C. 9.0
    - D. 10.5

!!! solution "Solution"
    **Answer: B. 8.0.** Trace the queue with the stated tie rule.
    `P1(0–2)` rem3; queue [P2,P3,P1]. `P2(2–4)` rem2; P4 arrived at 3 → queue [P3,P1,P4,P2]. `P3(4–6)` done; queue [P1,P4,P2]. `P1(6–8)` rem1; queue [P4,P2,P1]. `P4(8–9)` done; queue [P2,P1]. `P2(9–11)` done; queue [P1]. `P1(11–12)` done.
    CT: P1=12, P2=11, P3=6, P4=9. TAT: 12, 10, 4, 6 → 32/4 = **8.0**. (WT would be 20/4 = 5.)
    *Exam takeaway:* RR answers depend on the queue-insertion convention. State it; the common one places arrivals ahead of the preempted process.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    For the Round-Robin schedule of Q4, the **average response time** (first-CPU minus arrival) is:

    - A. 1.5
    - B. 2.0
    - C. 3.0
    - D. 5.0

!!! solution "Solution"
    **Answer: B. 2.0.** First dispatch times: P1 at 0, P2 at 2, P3 at 4, P4 at 8.
    Response = first-run − arrival: P1 = 0, P2 = 2−1 = 1, P3 = 4−2 = 2, P4 = 8−3 = 5 → (0+1+2+5)/4 = **2.0**.
    *Exam takeaway:* response time measures *time to first service*, not completion — RR's whole selling point is a low response time for interactive jobs, distinct from waiting time.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    **Non-preemptive priority** (smaller number = higher priority):

    | Process | Arrival | Burst | Priority |
    |---|---|---|---|
    | P1 | 0 | 4 | 2 |
    | P2 | 1 | 3 | 1 |
    | P3 | 2 | 1 | 3 |
    | P4 | 3 | 2 | 2 |

    Average waiting time is:

    - A. 3.5
    - B. 4.0
    - C. 4.5
    - D. 6.0

!!! solution "Solution"
    **Answer: A. 3.5.** At t=0 only P1 → runs 0–4. At t=4 ready {P2(pri1), P3(pri3), P4(pri2)} → highest priority P2 (4–7). Then P4 (pri2) beats P3 (pri3) → P4 (7–9), then P3 (9–10).
    Gantt: `P1(0–4) P2(4–7) P4(7–9) P3(9–10)`.
    CT: P1=4, P2=7, P3=10, P4=9. TAT: 4, 6, 8, 6. WT: 0, 3, 7, 4 → 14/4 = **3.5**.
    *Exam takeaway:* with equal priorities (P1, P4) break ties by arrival/FCFS. Non-preemptive priority can starve low-priority jobs — aging is the standard cure.

!!! question "Q7 [L2] [PYQ-INSPIRED]"
    Which statement about Round Robin is **correct**?

    - A. As the time quantum → ∞, RR degenerates to SJF.
    - B. As the time quantum → ∞, RR degenerates to FCFS.
    - C. A very small quantum minimizes total execution time.
    - D. RR always minimizes average waiting time.

!!! solution "Solution"
    **Answer: B.** A quantum larger than the longest burst means no process is ever preempted, so RR behaves exactly like FCFS. As the quantum → 0 the number of context switches explodes (each costing overhead), so C is false — a tiny quantum *increases* effective completion time. SJF/SRTF, not RR, minimizes average waiting time (D false). A confuses the two limits.
    *Exam takeaway:* pick the quantum so that ~80% of bursts finish within one quantum — big enough to amortize context-switch cost, small enough to stay responsive.

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    The **convoy effect** is most associated with:

    - A. Round Robin
    - B. FCFS
    - C. Multilevel feedback queues
    - D. SRTF

!!! solution "Solution"
    **Answer: B. FCFS.** One long CPU-bound job at the head of the FCFS queue forces many short I/O-bound jobs to wait behind it, wrecking throughput and device utilization. Preemptive/short-job-favouring schemes (RR, SRTF, MLFQ) break the convoy. *Exam takeaway:* FCFS is non-preemptive and order-sensitive — its worst case is a big job first.

---

### Deadlock — Conditions and the Banker's Algorithm

!!! question "Q9 [L4] [GATE PYQ — SUPPLEMENTARY]"
    System state with 3 resource types (A, B, C), **Available = (3, 3, 2)**:

    | Proc | Alloc (A B C) | Max (A B C) |
    |---|---|---|
    | P0 | 0 1 0 | 7 5 3 |
    | P1 | 2 0 0 | 3 2 2 |
    | P2 | 3 0 2 | 9 0 2 |
    | P3 | 2 1 1 | 2 2 2 |
    | P4 | 0 0 2 | 4 3 3 |

    Which is a valid **safe sequence**?

    - A. ⟨P0, P1, P2, P3, P4⟩
    - B. ⟨P1, P3, P4, P0, P2⟩
    - C. ⟨P2, P0, P3, P4, P1⟩
    - D. No safe sequence exists

!!! solution "Solution"
    **Answer: B.** Need = Max − Alloc: P0=(7,4,3), P1=(1,2,2), P2=(6,0,0), P3=(0,1,1), P4=(4,3,1).
    Start Work=(3,3,2). P1 needs (1,2,2) ≤ Work → Work=(5,3,2). P3 (0,1,1) ≤ Work → (7,4,3). P4 (4,3,1) ≤ Work → (7,4,5). P0 (7,4,3) ≤ Work → (7,5,5). P2 (6,0,0) ≤ Work → (10,5,7). All finish → **safe**.
    A fails immediately: P0's need (7,4,3) exceeds Work (3,3,2). *Exam takeaway:* a safe sequence need not be unique, but at least one must let every process reach its Max with the running Work vector.

!!! question "Q10 [L4] [GATE PYQ — SUPPLEMENTARY]"
    In the state of Q9, **P1 requests (1, 0, 2)**. Under the Banker's algorithm this request is:

    - A. Denied — it exceeds P1's remaining need
    - B. Denied — it would leave the system unsafe
    - C. Granted — the resulting state is safe
    - D. Denied — insufficient resources are available

!!! solution "Solution"
    **Answer: C. Granted.** Check 1: Request (1,0,2) ≤ Need₁ (1,2,2) ✓. Check 2: (1,0,2) ≤ Available (3,3,2) ✓. Tentatively allocate: Available=(2,3,0), Alloc₁=(3,0,2), Need₁=(0,2,0).
    Safety test: Work=(2,3,0). P1(0,2,0)→(5,3,2); P3(0,1,1)→(7,4,3); P4(4,3,1)→(7,4,5); P0(7,4,3)→(7,5,5); P2(6,0,0)→(10,5,7). Safe → **grant**.
    *Exam takeaway:* Banker's grants a request only if it (1) is within the process's declared need, (2) fits current availability, and (3) leaves a state from which some safe sequence still exists.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    Which is **NOT** one of the four necessary conditions for deadlock?

    - A. Mutual exclusion
    - B. Hold and wait
    - C. Priority inversion
    - D. Circular wait

!!! solution "Solution"
    **Answer: C. Priority inversion.** The four Coffman conditions are mutual exclusion, hold-and-wait, no preemption, and circular wait — all four must hold simultaneously. Priority inversion is a *scheduling* pathology (a high-priority task blocked on a resource held by a low-priority one), unrelated to the deadlock conditions. *Exam takeaway:* deadlock *prevention* works by making at least one Coffman condition impossible to hold.

!!! question "Q12 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A single resource type has **3 processes, each of which may request at most 3 units**. The minimum number of units that **guarantees** the system is deadlock-free is:

    - A. 6
    - B. 7
    - C. 9
    - D. 10

!!! solution "Solution"
    **Answer: B. 7.** Deadlock-free is guaranteed when Σ(Max_i) < units + processes, i.e. 3×3 = 9 < m + 3 → m > 6 → m ≥ **7**. Equivalently n(k−1)+1 = 3(3−1)+1 = 7. With 6 units, each process could hold 2 (total 6) and each still need 1 — a deadlock. With 7, at least one process can always reach its max and release. *Exam takeaway:* memorise both forms — Σmax < m+n, and the identical-max shortcut n(k−1)+1.

!!! question "Q13 [L3] [PYQ-INSPIRED]"
    In a **resource-allocation graph** where every resource type has exactly one instance, a cycle implies:

    - A. Deadlock is possible but not certain
    - B. Deadlock has definitely occurred
    - C. The system is in a safe state
    - D. Nothing about deadlock

!!! solution "Solution"
    **Answer: B.** With single-instance resources a cycle in the RAG is a *necessary and sufficient* condition for deadlock. When resources have multiple instances, a cycle is only *necessary*, not sufficient — you must run detection to be sure. (A is the multiple-instance case.) *Exam takeaway:* single instance → cycle = deadlock; multiple instances → cycle = *maybe* deadlock.

---

### Process Synchronization — Semaphores and Reasoning

!!! question "Q14 [L3] [PYQ-INSPIRED]"
    A counting semaphore is initialized to **2**. The following operations execute atomically in order: `P, P, P, P, V, P` (P = wait, V = signal). Using the convention where a negative value's magnitude equals the number of blocked processes, the **final value** and **blocked count** are:

    - A. 0 and 0
    - B. −1 and 1
    - C. −2 and 2
    - D. −3 and 3

!!! solution "Solution"
    **Answer: C. −2 and 2.** Net change = initial + (#V − #P) = 2 + (1 − 5) = −2. Step by step: 2→1→0→−1(1 blocked)→−2(2 blocked)→−1(V wakes one, 1 blocked)→−2(P blocks another, 2 blocked). The magnitude **2** is the number of processes waiting in the semaphore's queue. *Exam takeaway:* in the negative-value model, `value = (initial resources) − (net acquired)`; a negative value literally counts the sleepers.

!!! question "Q15 [L4] [PYQ-INSPIRED]"
    In the bounded-buffer producer–consumer solution with semaphores `empty` (init n), `full` (init 0), `mutex` (init 1), a **producer** codes: `wait(mutex); wait(empty); … signal(mutex); signal(full);`. The most serious consequence is:

    - A. Nothing wrong; it is correct
    - B. Only a race condition on the buffer count
    - C. Possible deadlock
    - D. Buffer overflow only

!!! solution "Solution"
    **Answer: C. Possible deadlock.** Acquiring `mutex` *before* `empty` is the bug. If the buffer is full, the producer holds `mutex` and blocks on `wait(empty)`. The consumer needs `mutex` to remove an item and signal `empty`, but can never obtain it — classic hold-and-wait deadlock. The fix is to always take the counting semaphore (`empty`/`full`) **before** `mutex`. *Exam takeaway:* order matters — never block on a resource semaphore while holding the mutex.

!!! question "Q16 [L2] [PYQ-INSPIRED]"
    Peterson's two-process software solution guarantees all of the following **except**:

    - A. Mutual exclusion
    - B. Progress
    - C. Bounded waiting
    - D. Correctness on modern multiprocessors without memory fences

!!! solution "Solution"
    **Answer: D.** Peterson's algorithm provably satisfies mutual exclusion, progress and bounded waiting on a machine with sequentially consistent memory. On real out-of-order multiprocessors, instruction/store reordering can break it unless memory barriers (fences) are inserted — which is why hardware atomic instructions (test-and-set, compare-and-swap) are used in practice. *Exam takeaway:* the three formal properties always hold in theory; the reordering caveat is the modern-hardware footnote.

!!! question "Q17 [L2] [PYQ-INSPIRED]"
    The essential difference between a **binary semaphore/mutex** and a general counting semaphore is:

    - A. A mutex conveys ownership; only the locker may unlock it
    - B. A counting semaphore cannot exceed 1
    - C. A mutex allows multiple simultaneous holders
    - D. There is no difference

!!! solution "Solution"
    **Answer: A.** A mutex has the notion of *ownership* — the thread that locks it is expected to be the one that unlocks it — which enables priority-inheritance and deadlock detection. A counting semaphore has no owner: any thread may signal it, and its value can rise above 1 to guard N interchangeable units. *Exam takeaway:* "mutex = ownership + binary state; semaphore = signalling counter, no ownership."

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    `TestAndSet`-based spinlocks are criticized mainly because they:

    - A. Cannot guarantee mutual exclusion
    - B. Cause busy-waiting, wasting CPU cycles
    - C. Are impossible to implement in hardware
    - D. Violate bounded waiting inherently

!!! solution "Solution"
    **Answer: B.** A spinlock loops on the atomic `TestAndSet` until the lock is free, burning CPU the whole time (busy-waiting / spinning). It *does* guarantee mutual exclusion (A false) and is a single atomic hardware instruction (C false). Bounded waiting needs an extra `waiting[]` array but is achievable (D false). Spinlocks pay off only when the expected wait is shorter than a context switch. *Exam takeaway:* spinlock = correct but CPU-wasteful; good for very short critical sections on multiprocessors.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    In the **dining-philosophers** problem, the naive "pick up left fork, then right fork" solution can deadlock. Which fix does **NOT** prevent deadlock?

    - A. Allow at most 4 of the 5 philosophers to sit at once
    - B. Have odd philosophers pick left-then-right and even philosophers right-then-left
    - C. Require a philosopher to pick up both forks in one atomic step or neither
    - D. Give every philosopher an unlimited supply of forks so none ever blocks

!!! solution "Solution"
    **Answer: D** is the trick — it is not a real fix but a restatement that removes the resource contention entirely (and misreads the problem, which has exactly one fork between each pair). Among the genuine textbook solutions: (A) breaks circular wait by capping seated diners, (B) breaks symmetry so a full cycle of same-direction grabs cannot form, and (C) removes hold-and-wait via atomic acquisition. The question asks which does *not* prevent deadlock as a valid technique — **D**, because it is not a legitimate solution to the stated problem. *Exam takeaway:* every real fix attacks one Coffman condition; be suspicious of "answers" that quietly change the problem.

---

### Virtual Memory — Page Replacement and Fault Counts

!!! question "Q20 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Reference string `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1`, **3 frames**, **FIFO**. Number of page faults?

    - A. 12
    - B. 13
    - C. 15
    - D. 9

!!! solution "Solution"
    **Answer: C. 15.** FIFO evicts the oldest-loaded page. Tracing (F = fault): 7F 0F 1F 2F(evict 7) 0hit 3F(evict 0) 0F(evict 1) 4F(evict 2) 2F(evict 3) 3F(evict 0) 0F(evict 4) 3hit 2hit 1F(evict 2) 2F(evict 3) 0hit 1hit 7F(evict 0) 0F(evict 1) 1F(evict 2). Counting the F's gives **15**.
    *Exam takeaway:* FIFO uses load order, not use order — a frequently used page can still be evicted just for being old.

!!! question "Q21 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Same string and **3 frames**, but **LRU**. Page faults?

    - A. 15
    - B. 12
    - C. 10
    - D. 9

!!! solution "Solution"
    **Answer: B. 12.** LRU evicts the least-recently-used page. Faults occur at references: 7, 0, 1, 2, 3, 0, 4, 2, 3, 0, 1, 7 — twelve of them (the repeats of already-resident, recently-touched pages are hits). Same string under Optimal gives **9** (option D) and FIFO gives 15. LRU sits between FIFO and Optimal, as expected. *Exam takeaway:* LRU ≈ Optimal in practice because past use predicts future use, but it needs per-access bookkeeping (stack or aging bits).

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    For the same string and 3 frames, the **Optimal (MIN)** algorithm yields how many faults, and what is its practical limitation?

    - A. 9; it requires knowledge of future references
    - B. 12; it needs hardware timestamps
    - C. 15; it suffers Belady's anomaly
    - D. 9; it is trivially implementable

!!! solution "Solution"
    **Answer: A. 9; it requires future knowledge.** Optimal evicts the page whose *next* use is farthest in the future, giving the provably minimum fault count — here **9**. It is unrealizable online because it needs the entire future reference string; it serves only as a lower-bound benchmark. It never suffers Belady's anomaly (C false, that's FIFO). *Exam takeaway:* Optimal is the yardstick; LRU is the best *implementable* approximation of it.

!!! question "Q23 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Reference string `1 2 3 4 1 2 5 1 2 3 4 5` under **FIFO**. The fault counts with **3 frames** and **4 frames** respectively are:

    - A. 9 and 10
    - B. 10 and 9
    - C. 9 and 7
    - D. 12 and 10

!!! solution "Solution"
    **Answer: A. 9 and 10.** With **3 frames**: faults at 1,2,3,4,1,2,5,3,4 → **9**. With **4 frames**: 1,2,3,4,5,1,2,3,4,5 → **10**. Adding a frame *increased* faults — this is **Belady's anomaly**, the canonical example. *Exam takeaway:* only non-stack algorithms (FIFO, second-chance) can exhibit Belady's anomaly; LRU and Optimal are stack algorithms and are immune.

!!! question "Q24 [L2] [PYQ-INSPIRED]"
    Belady's anomaly can occur under:

    - A. LRU and Optimal
    - B. FIFO but never LRU or Optimal
    - C. Any page-replacement algorithm
    - D. Only Optimal

!!! solution "Solution"
    **Answer: B.** A "stack algorithm" satisfies the inclusion property: the set of pages in m frames is always a subset of the set in m+1 frames, so more frames can never increase faults. LRU and Optimal are stack algorithms; FIFO is not. Hence only FIFO (and relatives like second-chance) can show more faults with more frames. *Exam takeaway:* stack property ⇒ no Belady anomaly.

!!! question "Q25 [L3] [PYQ-INSPIRED]"
    A process references pages `2 3 2 1 5 2 4 5 3 2 5 2` with **4 frames** under **LRU**. Page faults?

    - A. 5
    - B. 6
    - C. 7
    - D. 8

!!! solution "Solution"
    **Answer: B. 6.** Trace (frames as sets, LRU eviction):
    2F, 3F, 2hit, 1F, 5F [frames {2,3,1,5}], 2hit, 4F(evict 3, LRU) [{2,1,5,4}], 5hit, 3F(evict 1) [{2,5,4,3}], 2hit, 5hit, 2hit.
    Faults at 2,3,1,5,4,3 → **6**. *Exam takeaway:* with LRU, keep a recency order; on a fault evict the page whose last use is oldest, then insert the new page as most-recent.

!!! question "Q26 [L2] [PYQ-INSPIRED]"
    **Thrashing** occurs when:

    - A. The CPU spends more time paging than executing useful work
    - B. Too many frames are allocated to one process
    - C. The page table becomes too large for memory
    - D. Disk seek time dominates

!!! solution "Solution"
    **Answer: A.** Thrashing is the collapse of throughput when the sum of processes' working sets exceeds physical memory: processes continually fault, steal each other's frames, and the CPU idles waiting on the paging disk. The working-set model and page-fault-frequency control combat it, and if a process's working set can't fit, the medium-term scheduler swaps it out. *Exam takeaway:* thrashing = high paging, low CPU utilization; adding *degree of multiprogramming* past the knee makes it worse, not better.

---

### Paging — Address Translation and Bit Arithmetic

!!! question "Q27 [L2] [PYQ-INSPIRED]"
    A logical address space of **2³² bytes** with a **page size of 4 KB** has how many bits for the page number and page offset respectively?

    - A. 22 and 10
    - B. 20 and 12
    - C. 12 and 20
    - D. 18 and 14

!!! solution "Solution"
    **Answer: B. 20 and 12.** Page size 4 KB = 2¹² bytes → **offset = 12 bits**. Remaining 32 − 12 = **20 bits** address 2²⁰ pages. *Exam takeaway:* offset bits = log₂(page size); page-number bits = (logical-address bits − offset bits). Never mix these with the *frame* count, which comes from physical memory size.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    With the system of Q27 and **physical memory of 2³⁰ bytes (1 GB)**, and one page-table entry per page storing only the frame number, the raw page table needs at least how much space (ignore extra flag bits)?

    - A. 4 MB
    - B. 2.25 MB
    - C. 512 KB
    - D. 1 MB

!!! solution "Solution"
    **Answer: B. 2.25 MB.** Frame number bits = 30 − 12 = 18 bits. There are 2²⁰ entries (one per page). Raw size = 2²⁰ × 18 bits = 2²⁰ × 2.25 bytes = **2.25 MB**. If each entry were rounded up to 4 bytes (32 bits) the answer would be 4 MB (option A — the common "aligned entry" version). *Exam takeaway:* watch whether the question wants the *minimum* bit-packed size or a *byte-aligned* entry size; state your assumption.

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Page size is **4 KB**. A logical address is given as **0x1A2B3**. Its (page number, offset) in decimal is:

    - A. (26, 691)
    - B. (0x1A, 0xB3)
    - C. (416, 179)
    - D. (13, 8883)

!!! solution "Solution"
    **Answer: A. (26, 691).** 4 KB → the low **12 bits (3 hex digits)** are the offset. 0x1A2B3 splits as page = 0x1A and offset = 0x2B3. Decimal: 0x1A = **26**, 0x2B3 = 2×256 + 11×16 + 3 = 512 + 176 + 3 = **691**. *Exam takeaway:* with a power-of-two page size, splitting is pure hex slicing — 3 hex digits per 4 KB of offset — no division needed.

!!! question "Q30 [L2] [PYQ-INSPIRED]"
    Which fragmentation type does **pure paging** introduce, and which does it eliminate?

    - A. Introduces internal, eliminates external
    - B. Introduces external, eliminates internal
    - C. Introduces both
    - D. Eliminates both

!!! solution "Solution"
    **Answer: A.** Paging divides memory into fixed-size frames, so a process's last page is usually partly unused → **internal fragmentation** (at most one page per process). Because any free frame can hold any page, there are no unusable gaps between allocations → **no external fragmentation**. Segmentation and variable-partition allocation are the opposite (external, not internal). *Exam takeaway:* fixed blocks ⇒ internal; variable blocks ⇒ external.

!!! question "Q31 [L3] [PYQ-INSPIRED]"
    A **two-level page table** is used mainly to:

    - A. Speed up address translation compared to a TLB
    - B. Avoid allocating page-table space for unused portions of the address space
    - C. Increase the page size automatically
    - D. Remove the need for a valid/invalid bit

!!! solution "Solution"
    **Answer: B.** Hierarchical paging pages the page table itself: second-level tables for unmapped regions simply aren't allocated, so a sparse address space costs far less than one giant flat table. It does *not* speed translation — it adds a memory reference per level (the TLB is what restores speed). *Exam takeaway:* multilevel tables trade a slower walk (more references) for large memory savings on sparse spaces; the TLB hides the extra latency on hits.

---

### Effective Access Time — TLB, Cache, Demand Paging

!!! question "Q32 [L3] [PYQ-INSPIRED]"
    TLB access = **20 ns**, main-memory access = **100 ns**, TLB **hit ratio = 80%**. On a miss the CPU reads the page table in memory (100 ns) then the data (100 ns). The **effective memory-access time** is:

    - A. 120 ns
    - B. 140 ns
    - C. 160 ns
    - D. 200 ns

!!! solution "Solution"
    **Answer: B. 140 ns.** Every access first probes the TLB (20 ns).
    Hit (0.80): 20 + 100 = 120 ns. Miss (0.20): 20 + 100 (page table) + 100 (data) = 220 ns.
    EAT = 0.80×120 + 0.20×220 = 96 + 44 = **140 ns**. *Exam takeaway:* always add the TLB probe time to *both* branches; a miss costs an extra memory reference for the page-table walk.

!!! question "Q33 [L3] [PYQ-INSPIRED]"
    TLB probe time is negligible, memory access = **100 ns**, TLB **hit ratio = 90%**, single-level page table. EAT is:

    - A. 100 ns
    - B. 110 ns
    - C. 190 ns
    - D. 200 ns

!!! solution "Solution"
    **Answer: B. 110 ns.** Hit (0.9): 1 memory access = 100 ns. Miss (0.1): page-table read + data = 200 ns. EAT = 0.9×100 + 0.1×200 = 90 + 20 = **110 ns**. *Exam takeaway:* when TLB time is "negligible," the hit path is one memory access and the miss path is two; EAT interpolates by hit ratio.

!!! question "Q34 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Memory access = **200 ns**, page-fault service time = **8 ms**. For the effective access time to stay within **10%** of the no-fault time, the page-fault probability *p* must satisfy roughly:

    - A. p < 1 in 400,000
    - B. p < 1 in 40,000
    - C. p < 1 in 4,000
    - D. p < 1 in 40

!!! solution "Solution"
    **Answer: A. p < 1 in ~400,000.** EAT = (1−p)×200 + p×8,000,000 ns. A 10% ceiling means EAT ≤ 220 ns:
    220 ≥ 200 + p×(8,000,000 − 200) → 20 ≥ p×7,999,800 → p ≤ 20 / 7,999,800 ≈ 2.5×10⁻⁶ ≈ **1 fault per 400,000 accesses**. *Exam takeaway:* because a fault (ms) is ~40,000× a memory access (ns), even a tiny fault rate dominates EAT — demand paging demands extremely low fault rates.

!!! question "Q35 [L4] [PYQ-INSPIRED]"
    A system has a **two-level page table**. TLB access = 10 ns, memory access = 100 ns, TLB **hit ratio = 90%**. On a TLB miss both levels of the page table (2 memory reads) plus the data (1 read) are fetched. EAT is:

    - A. 110 ns
    - B. 130 ns
    - C. 210 ns
    - D. 310 ns

!!! solution "Solution"
    **Answer: B. 130 ns.** Hit (0.9): 10 (TLB) + 100 (data) = 110 ns. Miss (0.1): 10 (TLB) + 100 + 100 (two page-table levels = 2 memory reads) + 100 (data) = 310 ns. EAT = 0.9×110 + 0.1×310 = 99 + 31 = **130 ns**. Option D (310) is the miss path alone; A (110) is the hit path alone. *Exam takeaway:* a two-level walk adds *two* memory references on a miss — count one reference per table level plus one for the datum, then weight by the hit ratio.

!!! question "Q36 [L3] [PYQ-INSPIRED]"
    Effective access time with a physically-indexed **cache**: cache access = 10 ns (hit ratio 95%), memory access = 100 ns on a cache miss. Ignoring paging overhead, EAT is:

    - A. 10 ns
    - B. 14.5 ns
    - C. 15 ns
    - D. 100 ns

!!! solution "Solution"
    **Answer: C. 15 ns.** Model: every access hits the cache first (10 ns); a miss then goes to memory (+100 ns). EAT = 10 + 0.05×100 = 10 + 5 = **15 ns**. (If the memory access *replaces* rather than adds to the cache time, EAT = 0.95×10 + 0.05×100 = 9.5 + 5 = 14.5 ns — option B, the "non-additive" model.) *Exam takeaway:* state whether the slower level's time is *added to* or *substituted for* the faster probe — that single assumption changes the answer.

---

### Disk Scheduling — Head Movement

!!! question "Q37 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Disk queue (cylinders): `98 183 37 122 14 124 65 67`; head starts at **53**. Total head movement under **FCFS**:

    - A. 236
    - B. 331
    - C. 640
    - D. 208

!!! solution "Solution"
    **Answer: C. 640.** FCFS services in request order: |53−98|+|98−183|+|183−37|+|37−122|+|122−14|+|14−124|+|124−65|+|65−67| = 45+85+146+85+108+110+59+2 = **640** cylinders. *Exam takeaway:* FCFS is fair but does the most seeking; it's the baseline every other algorithm beats.

!!! question "Q38 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Same queue and start (53), **SSTF**. Total head movement:

    - A. 640
    - B. 236
    - C. 208
    - D. 382

!!! solution "Solution"
    **Answer: B. 236.** SSTF always jumps to the nearest pending request. Order: 53→65→67→37→14→98→122→124→183. Movement = 12+2+30+23+84+24+2+59 = **236**. *Exam takeaway:* SSTF minimizes seek greedily but can starve far-away requests — a cylinder near the extremes may wait indefinitely while nearby requests keep arriving.

!!! question "Q39 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Same queue and start (53), **SCAN** (elevator), head initially moving **toward 0** on a disk of cylinders 0–199. Total head movement:

    - A. 208
    - B. 236
    - C. 331
    - D. 382

!!! solution "Solution"
    **Answer: B. 236.** Moving down, SCAN services 37, 14, continues to cylinder 0 (the end), reverses, then services 65, 67, 98, 122, 124, 183.
    Movement = (53→0) + (0→183) = 53 + 183 = **236**. *Exam takeaway:* pure SCAN travels to the disk *end* before reversing; if it stopped at the last request (14) instead, that's LOOK, giving 39 + 169 = 208 (option A).

!!! question "Q40 [L4] [PYQ-INSPIRED]"
    Same queue and start (53), **C-SCAN**, head moving **toward 199** first, disk 0–199, counting the full return sweep. Total head movement:

    - A. 236
    - B. 208
    - C. 382
    - D. 640

!!! solution "Solution"
    **Answer: C. 382.** C-SCAN sweeps up servicing 65,67,98,122,124,183 to the end (199), jumps back to 0, then services 14,37 going up.
    Movement = (53→199) + (199→0) + (0→37) = 146 + 199 + 37 = **382**. *Exam takeaway:* C-SCAN gives more *uniform* wait times than SCAN by always servicing in one direction, at the cost of the long return traversal.

!!! question "Q41 [L2] [PYQ-INSPIRED]"
    Which disk-scheduling algorithm is most prone to **starvation** of requests at the disk extremes?

    - A. FCFS
    - B. SSTF
    - C. C-SCAN
    - D. LOOK

!!! solution "Solution"
    **Answer: B. SSTF.** By always choosing the closest request, SSTF can indefinitely postpone a request at a far cylinder if a steady stream of nearby requests keeps arriving. FCFS is starvation-free (strict order); SCAN/C-SCAN/LOOK bound the wait by sweeping the whole disk. *Exam takeaway:* greedy nearest-first (SSTF) trades fairness for average seek time — the elevator variants restore bounded waiting.

---

### Memory Allocation and Fragmentation

!!! question "Q42 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Free holes (in order): **100, 500, 200, 300, 600 KB**. Requests arrive in order **212, 417, 112, 426 KB**. Under **first-fit**, which request cannot be placed?

    - A. 212
    - B. 417
    - C. 112
    - D. 426

!!! solution "Solution"
    **Answer: D. 426.** First-fit takes the first hole large enough. 212→500 (leaves 288); 417→600 (leaves 183); 112→288 (leaves 176). Remaining holes {100, 176, 200, 300, 183} — none ≥ 426, so **426 fails**. Under *best-fit*, 212→300, 417→500, 112→200, 426→600, and all four fit. *Exam takeaway:* first-fit is fast but can leave the exact large hole occupied by a smaller earlier request; best-fit often packs tighter here (though it tends to create many tiny slivers).

!!! question "Q43 [L3] [PYQ-INSPIRED]"
    For the holes and requests of Q42 under **best-fit**, which hole does the **112 KB** request receive?

    - A. The 100 KB hole
    - B. The 200 KB hole
    - C. The 300 KB hole
    - D. The 600 KB hole

!!! solution "Solution"
    **Answer: B. The 200 KB hole.** Best-fit picks the *smallest* hole that still fits. After 212→300 (leaves 88) and 417→500 (leaves 83), the free list is {100, 83, 200, 88, 600}. The smallest hole ≥ 112 is **200** → allocated there (leaving 88). *Exam takeaway:* best-fit minimizes leftover per allocation but produces many unusably small fragments; worst-fit does the opposite by always splitting the largest hole.

!!! question "Q44 [L2] [PYQ-INSPIRED]"
    The **50% rule** for first-fit dynamic allocation states that if N blocks are allocated, roughly how many are lost to external fragmentation?

    - A. N/2 blocks, so ~33% of memory is unusable
    - B. N/4 blocks
    - C. N blocks
    - D. Zero blocks

!!! solution "Solution"
    **Answer: A.** Statistically, for N allocated blocks about **0.5N** blocks are lost as fragmentation, meaning roughly one-third of memory may be wasted (of every 3 units, ~1 is fragmented). This motivates **compaction** (relocating processes to coalesce free space) or paging (which removes external fragmentation entirely). *Exam takeaway:* the 50%-rule number is N/2 *blocks lost*, translating to ~1/3 of memory wasted.

!!! question "Q45 [L3] [PYQ-INSPIRED]"
    **Compaction** to reduce external fragmentation is only feasible when:

    - A. Programs use static (compile-time) binding
    - B. Address binding is done at execution time with relocation hardware
    - C. The system uses pure segmentation without a base register
    - D. Paging is disabled

!!! solution "Solution"
    **Answer: B.** Compaction physically moves processes in memory to merge free holes; this requires that their addresses be relocatable at *run time* — i.e. dynamic binding with a base/relocation register (or an MMU). With compile-time or load-time binding, moving a process would break its baked-in addresses. *Exam takeaway:* compaction ⇔ runtime relocation; it's why pure paging (per-frame relocation) sidesteps the need for compaction altogether.

!!! question "Q46 [L2] [PYQ-INSPIRED]"
    **Internal fragmentation** in a fixed-partition (or paged) system is best described as:

    - A. Free memory scattered in small gaps between partitions
    - B. Memory allocated to a process but unused inside its own partition/page
    - C. Memory reserved by the OS kernel
    - D. Memory lost to the page table

!!! solution "Solution"
    **Answer: B.** Internal fragmentation is the *unused space inside an allocated block* — a process needing 5.2 KB in 4 KB pages gets two pages (8 KB) and wastes 2.8 KB inside the last page. Scattered inter-block gaps (A) are *external* fragmentation. *Exam takeaway:* internal = waste *within* an allocation (fixed blocks); external = waste *between* allocations (variable blocks).

---

### Mixed and Challenge

!!! question "Q47 [L3] [PYQ-INSPIRED]"
    A process makes a system call that puts it to sleep on I/O. Its state transition is:

    - A. Running → Ready
    - B. Running → Waiting (Blocked)
    - C. Ready → Running
    - D. Waiting → Running

!!! solution "Solution"
    **Answer: B. Running → Waiting.** A running process that issues a blocking I/O request moves to the Waiting/Blocked state until the I/O completes; on completion it goes Waiting → Ready (not directly to Running). Running → Ready happens on preemption/quantum expiry (D is impossible — a blocked process must pass through Ready first). *Exam takeaway:* only the scheduler dispatches Ready → Running; a blocked process cannot jump straight onto the CPU.

!!! question "Q48 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Under **SJF** the average waiting time for a *given* set of simultaneously-arriving jobs is:

    - A. Always ≤ that of any other non-preemptive schedule of the same jobs
    - B. Equal to FCFS
    - C. Minimized only if all bursts are equal
    - D. Dependent on the arrival order

!!! solution "Solution"
    **Answer: A.** For jobs available at the same time, SJF (shortest-job-first) provably yields the **minimum possible average waiting time** among all non-preemptive orderings — this is a classic exchange-argument result: swapping any out-of-order adjacent pair to shortest-first never increases total wait. With equal arrivals, order is chosen by the algorithm, not fixed (D false). *Exam takeaway:* "SJF is optimal for average waiting time" is exam gold — cite it directly.

!!! question "Q49 [L4] [PYQ-INSPIRED]"
    Five jobs with bursts **4, 1, 8, 1, 2** (all arrive at t=0) are scheduled by SJF. The minimum average waiting time is:

    - A. 3.0
    - B. 3.2
    - C. 4.0
    - D. 8.0

!!! solution "Solution"
    **Answer: A. 3.0.** SJF order (shortest first): 1, 1, 2, 4, 8. Each job's waiting time = sum of all *earlier-scheduled* bursts: 0, 1, (1+1)=2, (1+1+2)=4, (1+1+2+4)=8 → sum 15, average = 15/5 = **3.0**. If you wrongly add each job's own burst you get the turnaround (average 6.2), not the waiting time. *Exam takeaway:* waiting time counts only the bursts that run *before* a job; shortest-first minimizes that running sum, which is exactly why SJF is optimal for average WT.

!!! question "Q50 [L3] [PYQ-INSPIRED]"
    A **multilevel feedback queue** primarily improves on fixed multilevel queues by:

    - A. Allowing processes to move between queues based on observed CPU behaviour
    - B. Guaranteeing FCFS at every level
    - C. Removing the need for time quanta
    - D. Preventing all context switches

!!! solution "Solution"
    **Answer: A.** MLFQ lets a process migrate between priority queues: a job that uses its full quantum (CPU-bound) is demoted to a lower-priority, larger-quantum queue, while an interactive job that yields early stays high. Aging can promote starved jobs back up. This adapts to behaviour that a static multilevel queue cannot. *Exam takeaway:* MLFQ ≈ "learns" whether a job is interactive or batch and schedules accordingly, approximating SJF without knowing burst lengths in advance.

!!! question "Q51 [L4] [PYQ-INSPIRED]"
    Consider FCFS on bursts **8, 4, 2** (arrive together) versus SJF on the same. The reduction in average waiting time achieved by SJF is:

    - A. 0
    - B. 2.0
    - C. 4.0
    - D. 6.0

!!! solution "Solution"
    **Answer: C. 4.0.** FCFS order 8,4,2: waits 0, 8, 12 → avg = 20/3 ≈ 6.67. SJF order 2,4,8: waits 0, 2, 6 → avg = 8/3 ≈ 2.67. Reduction = 6.67 − 2.67 = **4.0**. *Exam takeaway:* putting the long job last (SJF) slashes the waiting the short jobs would otherwise inherit — the quantified convoy effect.

!!! question "Q52 [L2] [PYQ-INSPIRED]"
    Which deadlock-handling strategy does the **Banker's algorithm** implement?

    - A. Deadlock prevention
    - B. Deadlock avoidance
    - C. Deadlock detection and recovery
    - D. The ostrich approach (ignore it)

!!! solution "Solution"
    **Answer: B. Deadlock avoidance.** The Banker's algorithm uses advance knowledge of each process's *maximum* claim to keep the system in a safe state, granting a request only if a safe sequence still exists afterward. *Prevention* (A) instead structurally negates a Coffman condition; *detection* (C) allows deadlock then finds/breaks cycles; the *ostrich* approach (D, used by many general-purpose OSes) simply ignores rare deadlocks. *Exam takeaway:* avoidance = "look ahead using max claims and stay safe"; that's Banker's signature.

!!! question "Q53 [L3] [PYQ-INSPIRED]"
    In a demand-paged system, a **valid–invalid bit** in the page-table entry is used to:

    - A. Mark whether a page is dirty
    - B. Indicate whether the referenced page is currently in memory (or legal)
    - C. Store the frame's protection level
    - D. Track TLB residency

!!! solution "Solution"
    **Answer: B.** The valid–invalid (present) bit tells the MMU whether the page is resident in a frame; a reference to an invalid page traps to the OS as a **page fault**, which either brings the page in from disk or signals an illegal access. The *dirty/modify* bit (A) is separate and decides whether a victim must be written back on replacement. *Exam takeaway:* valid bit → page-fault trigger; dirty bit → write-back decision; they are different fields with different jobs.

!!! question "Q54 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A system uses **32-bit virtual addresses**, **4 KB pages**, and a **single-level page table with 4-byte entries**. How many pages does the page table itself occupy?

    - A. 512 pages
    - B. 1024 pages
    - C. 2²⁰ pages
    - D. 4096 pages

!!! solution "Solution"
    **Answer: B. 1024 pages.** Virtual pages = 2³²/2¹² = 2²⁰ entries. Table size = 2²⁰ × 4 bytes = 2²² bytes = 4 MB. In 4 KB (2¹²-byte) pages: 2²²/2¹² = 2¹⁰ = **1024 pages**. This is precisely why single-level tables are impractical for 32-bit spaces and multilevel/inverted tables are used. *Exam takeaway:* page-table pages = (table size in bytes) / (page size) — here 4 MB / 4 KB = 1024.

!!! question "Q55 [L3] [PYQ-INSPIRED]"
    An **inverted page table** has one entry per:

    - A. Virtual page in the address space
    - B. Physical frame in memory
    - C. Process in the system
    - D. Segment

!!! solution "Solution"
    **Answer: B. Physical frame.** An inverted page table holds one entry per *frame* of physical memory (recording which ⟨process, virtual-page⟩ occupies it), so its size scales with RAM, not with each process's virtual space — a huge saving for large/64-bit address spaces. The cost is that translation must *search* the table (mitigated with a hash table and TLB). *Exam takeaway:* inverted table = one entry per frame, shared across all processes; small table, slower lookup without hashing.

!!! question "Q56 [L4] [PYQ-INSPIRED]"
    A page reference string produces **exactly the same fault count** under LRU with 3 and with 4 frames on some strings but the count **never increases** when frames are added. This is guaranteed because LRU:

    - A. Uses future knowledge
    - B. Satisfies the stack (inclusion) property
    - C. Has O(1) replacement cost
    - D. Never evicts dirty pages

!!! solution "Solution"
    **Answer: B.** LRU is a stack algorithm: the set of pages held in *m* frames is always a subset of the set held in *m*+1 frames at every point in the reference string. Therefore any page present with fewer frames is also present with more frames, so faults can only stay the same or decrease — never Belady's anomaly. *Exam takeaway:* the inclusion property is the formal reason LRU and Optimal are anomaly-free, while FIFO is not.

---

*Coverage:* CPU scheduling (FCFS, SJF, SRTF, RR, priority, MLFQ — Gantt/WT/TAT/RT), deadlock conditions and Banker's safe-sequence/request tests, semaphore and synchronization reasoning (producer–consumer, Peterson, dining philosophers, spinlocks), page replacement (FIFO/LRU/Optimal/Belady's anomaly), paging address translation and bit arithmetic, effective access time (TLB/cache/demand-paging/two-level), disk scheduling (FCFS/SSTF/SCAN/C-SCAN/LOOK), and internal/external fragmentation with first-fit/best-fit and compaction. Always reproduce the trace, not the tempting distractor.
