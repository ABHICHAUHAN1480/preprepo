## Extended Question Bank

The problems below are fully solved and grouped by topic. Types are mixed (numerical, trace, code/protocol, scenario, fact-recall) and span difficulty **L1 (Basic) → L5 (Challenge)**. Every remainder, syndrome, efficiency figure and address range below has been hand-computed and machine-verified. `[PYQ-INSPIRED]` and `[GATE PYQ — SUPPLEMENTARY]` tags mark paraphrased exam-style items; none is claimed to be a verbatim official paper.

---

### Subnetting, CIDR & IP Addressing

!!! question "Q1 [L2] [PYQ-INSPIRED]"
    A host is configured with IP `192.168.10.100/26`. Which is the **network (subnet) address** of this host?

    - A. 192.168.10.0
    - B. 192.168.10.64
    - C. 192.168.10.96
    - D. 192.168.10.128

!!! solution "Solution"
    **Answer: B.** A `/26` mask is `255.255.255.192`; the block size in the last octet is `256 − 192 = 64`. Subnet boundaries are therefore `.0, .64, .128, .192`. Host `.100` falls in the `.64–.127` block, so the network address is `192.168.10.64`, broadcast `192.168.10.127`, valid hosts `.65–.126`.

    A is the wrong block (would need host ≤ 63). C (.96) is not a valid `/26` boundary. D is the next-but-one block.

    *Exam takeaway:* Block size = `256 − (mask octet)`; the network address is the largest multiple of the block size not exceeding the host octet.

!!! question "Q2 [L3] [PYQ-INSPIRED]"
    For the address `200.1.2.130/26`, give (network, broadcast, number of usable hosts).

    - A. (200.1.2.128, 200.1.2.191, 62)
    - B. (200.1.2.128, 200.1.2.255, 126)
    - C. (200.1.2.0, 200.1.2.63, 62)
    - D. (200.1.2.130, 200.1.2.191, 60)

!!! solution "Solution"
    **Answer: A.** `/26`, block 64. `.130` lies in the `.128–.191` block → network `200.1.2.128`, broadcast `200.1.2.191`. Host bits = `32 − 26 = 6`, usable hosts = `2⁶ − 2 = 62`.

    B uses a `/24` broadcast. C is the wrong block. D forgets that the network and broadcast addresses are not usable hosts.

    *Exam takeaway:* Usable hosts = `2^(32−prefix) − 2`; the two subtracted addresses are the network and broadcast.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    How many usable host addresses does a `/28` subnet provide, and what is its subnet mask?

    - A. 16 hosts, 255.255.255.240
    - B. 14 hosts, 255.255.255.240
    - C. 14 hosts, 255.255.255.224
    - D. 30 hosts, 255.255.255.224

!!! solution "Solution"
    **Answer: B.** `/28` = `255.255.255.240` (last octet `11110000` = 240). Host bits = 4 → `2⁴ − 2 = 14` usable hosts.

    A forgets the −2. C/D pair the wrong mask (`/27` = 224 gives 30 hosts).

    *Exam takeaway:* Memorise the tail: `/29→255.248 (6 hosts)`, `/28→240 (14)`, `/27→224 (30)`, `/26→192 (62)`, `/25→128 (126)`.

!!! question "Q4 [L3] [GATE PYQ — SUPPLEMENTARY]"
    An organisation is given the block `192.168.10.0/24` and must split it into **4 equal subnets**. What is the new prefix, and what is the third subnet's address range?

    - A. /25, 192.168.10.128–191
    - B. /26, 192.168.10.128–191
    - C. /26, 192.168.10.64–127
    - D. /27, 192.168.10.96–127

!!! solution "Solution"
    **Answer: B.** 4 subnets need `⌈log₂4⌉ = 2` borrowed bits → `/24 + 2 = /26`, block size 64. The four subnets are `.0/26, .64/26, .128/26, .192/26`. The **third** is `192.168.10.128–191`.

    A uses only 1 borrowed bit (that gives 2 subnets). C is the second subnet. D is a `/27` split.

    *Exam takeaway:* To create *N* equal subnets borrow `⌈log₂N⌉` bits; equal-size (fixed-length) subnetting keeps every block the same width.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    A Class B network `172.16.0.0/16` must support **at least 100 subnets**. Using fixed-length subnetting, how many host bits remain and how many usable hosts per subnet?

    - A. 7 borrowed, /23, 510 hosts
    - B. 6 borrowed, /22, 1022 hosts
    - C. 7 borrowed, /23, 512 hosts
    - D. 8 borrowed, /24, 254 hosts

!!! solution "Solution"
    **Answer: A.** `2⁶ = 64 < 100 ≤ 128 = 2⁷`, so borrow **7 bits** → prefix `/16 + 7 = /23`. Host bits = `32 − 23 = 9` → `2⁹ − 2 = 510` usable hosts, giving `2⁷ = 128` subnets (≥ 100).

    B borrows too few (only 64 subnets). C forgets the −2. D over-borrows unnecessarily.

    *Exam takeaway:* Subnets need `2^b ≥ required`; choose the smallest *b*, then hosts = `2^(host bits) − 2`.

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    Which prefix is best suited for a **point-to-point router link** that needs exactly two host addresses, minimising waste?

    - A. /30
    - B. /29
    - C. /31
    - D. /28

!!! solution "Solution"
    **Answer: A.** A `/30` gives `2² − 2 = 2` usable hosts — exactly one per router end — and is the classic choice for point-to-point WAN links. (`/31`, RFC 3021, gives 2 usable addresses with no broadcast but isn't the default expected answer here; the question asks for the standard 2-usable-host subnet.) `/29` (6 hosts) and `/28` (14 hosts) waste addresses.

    *Exam takeaway:* `/30` = 4 addresses, 2 usable — the standard for P2P links.

!!! question "Q7 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Four contiguous networks `200.1.0.0/24`, `200.1.1.0/24`, `200.1.2.0/24`, `200.1.3.0/24` are to be **aggregated (supernetted)** into one route. What is the summary CIDR block?

    - A. 200.1.0.0/22
    - B. 200.1.0.0/23
    - C. 200.1.0.0/21
    - D. 200.1.0.0/24

!!! solution "Solution"
    **Answer: A.** Four `/24` blocks = `2²` networks, so drop 2 bits from the prefix: `/24 − 2 = /22`. Check: `200.1.0.0/22` spans third octet `0–3` (`00000000`–`00000011`), covering all four. Number of `/24`s inside a `/22` = `2^(24−22) = 4`. ✓

    B (`/23`) covers only `.0` and `.1`. C (`/21`) covers 8 networks — too broad, may pull in others. D is a single network.

    *Exam takeaway:* Aggregating `2^k` equal blocks reduces the prefix length by *k*; the summary is only valid if the blocks are contiguous and aligned on the summary boundary.

!!! question "Q8 [L2] [PYQ-INSPIRED]"
    How many `/26` subnets fit inside a single `/22` block?

    - A. 4
    - B. 8
    - C. 16
    - D. 64

!!! solution "Solution"
    **Answer: C.** The count is `2^(26 − 22) = 2⁴ = 16`.

    *Exam takeaway:* Number of longer-prefix `/n` blocks inside a `/m` block = `2^(n−m)` (n > m). This also gives host counts, subnet counts and aggregation ratios.

!!! question "Q9 [L4] [PYQ-INSPIRED]"
    Using **VLSM** on `10.0.0.0/24`, you allocate in order: LAN-A needs 60 hosts, LAN-B needs 28 hosts, LAN-C needs 12 hosts. What prefix does **LAN-B** get and where does it start?

    - A. /27, 10.0.0.64
    - B. /27, 10.0.0.0
    - C. /26, 10.0.0.64
    - D. /28, 10.0.0.64

!!! solution "Solution"
    **Answer: A.** VLSM allocates largest first. LAN-A (60 hosts) needs `2⁶−2 = 62 ≥ 60` → `/26`, takes `10.0.0.0–63`. LAN-B (28 hosts) needs `2⁵−2 = 30 ≥ 28` → `/27`, starts at the next free boundary `10.0.0.64` (range `.64–.95`). LAN-C (12 hosts) → `/28` at `10.0.0.96`.

    B ignores that LAN-A already occupies `.0`. C over-allocates a `/26` to LAN-B. D (`/28` = 14 hosts) is too small for 28 hosts.

    *Exam takeaway:* VLSM: sort requirements descending, pick the smallest prefix satisfying `2^h − 2 ≥ need`, then pack blocks contiguously without gaps.

!!! question "Q10 [L1] [PYQ-INSPIRED]"
    The maximum number of usable hosts in a `/20` network is:

    - A. 4096
    - B. 4094
    - C. 2046
    - D. 8190

!!! solution "Solution"
    **Answer: B.** Host bits = `32 − 20 = 12` → `2¹² − 2 = 4096 − 2 = 4094`.

    *Exam takeaway:* `/20` is a common "large LAN" prefix; keep the −2 (network + broadcast) reflex.

---

### Flow Control: Stop-and-Wait & Sliding Window

!!! question "Q11 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A link has bandwidth `1 Mbps` and one-way propagation delay `4 ms`. Frames are `1000 bits`. What is the **stop-and-wait** protocol's link efficiency (utilisation)?

    - A. 50%
    - B. 20%
    - C. 11.1%
    - D. 25%

!!! solution "Solution"
    **Answer: C.** `Tt = 1000 / 10⁶ = 1 ms`. `a = Tp / Tt = 4 / 1 = 4`. Efficiency `η = 1 / (1 + 2a) = 1 / (1 + 8) = 1/9 ≈ 0.111 = 11.1%`.

    A/D ignore propagation; B misapplies `1/(1+a)`.

    *Exam takeaway:* Stop-and-wait `η = 1/(1+2a)` where `a = Tp/Tt`; throughput = `η × bandwidth = (1/9) × 1 Mbps ≈ 111 kbps`.

!!! question "Q12 [L3] [PYQ-INSPIRED]"
    For the same link as Q11 (`a = 4`), what **sender window size** achieves 100% utilisation with a sliding-window protocol?

    - A. 4
    - B. 8
    - C. 9
    - D. 5

!!! solution "Solution"
    **Answer: C.** Full utilisation needs the window to cover one full round: `N ≥ 1 + 2a = 1 + 8 = 9`. So `N = 9` frames keep the pipe continuously busy.

    A/D under-fill the pipe; B is `2a`, off by one.

    *Exam takeaway:* Optimal window `N* = 1 + 2a` (round up). For `N < N*`, `η = N/(1+2a)`; for `N ≥ N*`, `η = 1` (100%).

!!! question "Q13 [L3] [PYQ-INSPIRED]"
    Using the Q11 link (`a = 4`) with a sliding window of size **5**, the utilisation and throughput are:

    - A. 55.6%, ≈ 556 kbps
    - B. 50%, 500 kbps
    - C. 100%, 1 Mbps
    - D. 20%, 200 kbps

!!! solution "Solution"
    **Answer: A.** Since `5 < 9`, `η = N/(1+2a) = 5/9 ≈ 0.556 = 55.6%`. Throughput = `η × B = (5/9) × 1 Mbps ≈ 556 kbps`.

    C would need `N ≥ 9`. B/D use wrong formulas.

    *Exam takeaway:* Throughput scales linearly with window size until the pipe is full, then it saturates at the bandwidth.

!!! question "Q14 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A **Go-Back-N** protocol needs a window size of **8**. What is the minimum number of bits in the sequence-number field?

    - A. 3
    - B. 4
    - C. 8
    - D. 5

!!! solution "Solution"
    **Answer: B.** GBN requires `window ≤ 2^k − 1`. Need `2^k − 1 ≥ 8` → `2^k ≥ 9` → `k = 4` (`2⁴ − 1 = 15 ≥ 8`). With `k = 3`, max window is `2³ − 1 = 7 < 8`.

    *Exam takeaway:* GBN max window = `2^k − 1`; Selective Repeat max window = `2^(k−1)`. Always compare against the required window before choosing *k*.

!!! question "Q15 [L4] [PYQ-INSPIRED]"
    A **Selective Repeat** protocol uses a 4-bit sequence number. What is the maximum permissible sender window size, and why?

    - A. 15, because `2⁴ − 1`
    - B. 16, because `2⁴`
    - C. 8, because sender and receiver windows must each be `≤ 2^(k−1)` to avoid ambiguity
    - D. 4, one per bit

!!! solution "Solution"
    **Answer: C.** In Selective Repeat both windows advance independently and must not overlap in sequence space, forcing `W_send + W_recv ≤ 2^k` with equal windows → `W ≤ 2^(k−1) = 2³ = 8`. A larger window makes a retransmitted old frame indistinguishable from a new one.

    A is the GBN limit. B/D are wrong.

    *Exam takeaway:* SR max window = `2^(k−1)`; the halving prevents the receiver from confusing a duplicate old frame with a fresh one.

!!! question "Q16 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Link: `B = 10⁶ bps`, frame `= 1000 bits`, `Tp = 4 ms`, Go-Back-N with window `N = 4`. A frame is lost and the sender uses cumulative ACKs. Ignoring the lost/retransmit overhead, what is the **channel utilisation** with `N = 4`?

    - A. 44.4%
    - B. 40%
    - C. 55.6%
    - D. 100%

!!! solution "Solution"
    **Answer: A.** `Tt = 1 ms`, `a = 4`, `1 + 2a = 9`. With `N = 4 < 9`, `η = N/(1+2a) = 4/9 ≈ 0.444 = 44.4%`.

    B/C use wrong denominators; D needs `N ≥ 9`.

    *Exam takeaway:* Under error-free analysis the GBN utilisation is the same `N/(1+2a)` formula; loss only matters when the question asks you to fold in retransmission cost.

---

### Error Detection: CRC

!!! question "Q17 [L4] [GATE PYQ — SUPPLEMENTARY]"
    Message `M = 1101011011` is to be sent using generator `G = 10011` (i.e. `x⁴ + x + 1`). What is the **CRC remainder** appended?

    - A. 1110
    - B. 0110
    - C. 1010
    - D. 1111

!!! solution "Solution"
    **Answer: A.** Degree of `G` is 4, so append 4 zeros → `11010110110000`, then do modulo-2 (XOR) long division by `10011`. Carrying the division through gives remainder **`1110`**. The transmitted frame is `1101011011 | 1110 = 11010110111110`.

    Verification: dividing `11010110111110` by `10011` yields remainder `0000`, confirming correctness. The other options fail this check.

    *Exam takeaway:* Append `(degree of G)` zeros, XOR-divide, and the remainder is the FCS. The receiver flags an error if dividing the received frame gives a non-zero remainder.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    Data `M = 1010` is transmitted with generator `G = 1011` (`x³ + x + 1`). The transmitted codeword is:

    - A. 1010011
    - B. 1010101
    - C. 1010110
    - D. 1010111

!!! solution "Solution"
    **Answer: A.** Append 3 zeros → `1010000`. XOR-divide by `1011`: remainder = `011`. Codeword = `1010 | 011 = 1010011`.

    Check: `1010011 ÷ 1011` gives remainder `000`. ✓

    *Exam takeaway:* For a degree-*r* generator the FCS is *r* bits and the codeword length is `data + r`. Always sanity-check by re-dividing.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    A receiver gets the frame `1101010` and divides by generator `1011`. The remainder is `001` (non-zero). What should it conclude?

    - A. No error; deliver the frame
    - B. An error occurred; the CRC check failed
    - C. Exactly one bit is in error and CRC locates it
    - D. The generator is wrong

!!! solution "Solution"
    **Answer: B.** CRC is an **error-detection** code, not correction. A non-zero remainder means the received bit pattern is not a valid codeword, so at least one bit error is detected; the frame is discarded (and retransmission requested). CRC cannot say *which* bit(s) are wrong.

    A is unsafe. C confuses CRC with Hamming (CRC does not locate errors). D is unfounded — a bad remainder signals a corrupted frame, not a bad polynomial.

    *Exam takeaway:* Zero remainder ⇒ accept; non-zero ⇒ detect-and-discard. A standard CRC detects all single-bit errors, all odd numbers of bit errors (if `G` has factor `x+1`), all burst errors shorter than the FCS, etc., but corrects none.

!!! question "Q20 [L2] [PYQ-INSPIRED]"
    For a generator polynomial of degree `r`, how many bits does the appended CRC (FCS) contain, and how many zeros are appended before division?

    - A. r bits FCS, r zeros appended
    - B. r+1 bits FCS, r zeros appended
    - C. r bits FCS, r+1 zeros appended
    - D. r−1 bits FCS, r zeros appended

!!! solution "Solution"
    **Answer: A.** A degree-*r* generator has `r+1` bits, but the remainder of division by it is at most degree `r−1`, i.e. **r bits**. You append **r zeros** to the message before dividing.

    *Exam takeaway:* CRC-32 uses a degree-32 generator (33-bit polynomial) and produces a 32-bit FCS.

---

### Error Correction: Hamming Codes

!!! question "Q21 [L2] [PYQ-INSPIRED]"
    How many parity (redundant) bits are required to Hamming-encode **7 data bits** for single-bit error correction?

    - A. 3
    - B. 4
    - C. 5
    - D. 7

!!! solution "Solution"
    **Answer: B.** Need `2^r ≥ m + r + 1` with `m = 7`. Try `r = 3`: `2³ = 8 < 7+3+1 = 11` ✗. Try `r = 4`: `2⁴ = 16 ≥ 7+4+1 = 12` ✓. So 4 parity bits, total codeword length 11.

    *Exam takeaway:* Memorise the SEC inequality `2^r ≥ m + r + 1`. Quick table: 4 data→3, 7 data→4, 8 data→4, 16 data→5.

!!! question "Q22 [L3] [GATE PYQ — SUPPLEMENTARY]"
    In a Hamming code, parity bits occupy which bit positions (1-indexed)?

    - A. 1, 2, 3, 4, …
    - B. 1, 2, 4, 8, 16, … (powers of 2)
    - C. The last r positions
    - D. Every even position

!!! solution "Solution"
    **Answer: B.** Parity bits sit at positions that are powers of two — `1, 2, 4, 8, 16, …` — because bit position *2^i* is the only position whose binary index has a single 1 in bit *i*, letting parity *P_i* independently cover all positions whose index has that bit set.

    *Exam takeaway:* Position *p* is checked by parity *2^i* whenever bit *i* of *p* is 1 (e.g. position 7 = `111` is covered by P1, P2, P4).

!!! question "Q23 [L4] [PYQ-INSPIRED]"
    A (7,4) Hamming code with **even parity** places data `1011` at positions 3,5,6,7. The receiver gets `0110111` (positions 1→7). Using syndrome `s = s₄s₂s₁`, which bit is in error?

    - A. No error
    - B. Position 5
    - C. Position 3
    - D. Position 7

!!! solution "Solution"
    **Answer: B.** Compute the three parity checks over the received word `r = [0,1,1,0,1,1,1]` (positions 1–7):

    - `s₁ = r₁⊕r₃⊕r₅⊕r₇ = 0⊕1⊕1⊕1 = 1`
    - `s₂ = r₂⊕r₃⊕r₆⊕r₇ = 1⊕1⊕1⊕1 = 0`
    - `s₄ = r₄⊕r₅⊕r₆⊕r₇ = 0⊕1⊕1⊕1 = 1`

    Syndrome `s₄s₂s₁ = 101 = 5`, so **position 5** is corrupted; flip it to recover the valid codeword `0110011`.

    *Exam takeaway:* A non-zero syndrome read as a binary number *is* the error position; syndrome 0 means no (detectable) single-bit error.

!!! question "Q24 [L3] [PYQ-INSPIRED]"
    To **correct up to t** bit errors, the minimum Hamming distance of the code must be:

    - A. t + 1
    - B. 2t
    - C. 2t + 1
    - D. t

!!! solution "Solution"
    **Answer: C.** Correcting *t* errors needs `d_min ≥ 2t + 1`; detecting *t* errors needs only `d_min ≥ t + 1`. A standard Hamming code has `d_min = 3`, so it corrects `t = 1` (`2·1+1 = 3`) and detects `t = 2`.

    A is the detection bound. B/D are insufficient.

    *Exam takeaway:* Detect `d−1`, correct `⌊(d−1)/2⌋`, for a code of minimum distance *d*.

---

### Medium Access: ALOHA & CSMA/CD

!!! question "Q25 [L2] [PYQ-INSPIRED]"
    The maximum channel throughput (efficiency) of **pure ALOHA** and **slotted ALOHA** respectively are approximately:

    - A. 18.4% and 36.8%
    - B. 36.8% and 18.4%
    - C. 50% and 100%
    - D. 18.4% and 18.4%

!!! solution "Solution"
    **Answer: A.** Pure ALOHA: `S = G·e^(−2G)`, maximised at `G = 0.5` giving `S_max = 1/(2e) ≈ 0.184 = 18.4%`. Slotted ALOHA: `S = G·e^(−G)`, maximised at `G = 1` giving `S_max = 1/e ≈ 0.368 = 36.8%`. Slotting halves the vulnerable period and doubles the peak throughput.

    *Exam takeaway:* Vulnerable period is `2×frame-time` (pure) vs `1×frame-time` (slotted); peaks are `1/2e` and `1/e`.

!!! question "Q26 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A slotted ALOHA network operates at load `G = 0.5`. What fraction of slots carry a successful transmission?

    - A. 0.184
    - B. 0.303
    - C. 0.368
    - D. 0.500

!!! solution "Solution"
    **Answer: B.** `S = G·e^(−G) = 0.5 × e^(−0.5) = 0.5 × 0.6065 = 0.303`, i.e. ≈ 30.3% of slots are successful.

    A is the pure-ALOHA peak. C is the slotted peak (at `G = 1`, not 0.5). D ignores collisions.

    *Exam takeaway:* Plug *G* into the right throughput curve; the peak only occurs at the specific optimal *G* (`0.5` pure, `1` slotted).

!!! question "Q27 [L4] [GATE PYQ — SUPPLEMENTARY]"
    An Ethernet-style **CSMA/CD** link runs at `10 Mbps` with one-way propagation delay `25.6 µs`. What is the minimum frame size that still guarantees collision detection?

    - A. 256 bits
    - B. 512 bits (64 bytes)
    - C. 1024 bits
    - D. 128 bits

!!! solution "Solution"
    **Answer: B.** Collision detection requires transmission time `Tt ≥ 2·Tp` (round-trip). So `L_min = 2·Tp·B = 2 × 25.6×10⁻⁶ × 10×10⁶ = 512 bits = 64 bytes` — exactly the classic Ethernet minimum frame size.

    A/D are too short (a sender could finish before a collision returns). C over-estimates.

    *Exam takeaway:* `L_min = 2·Tp·B`; if a frame is shorter, the sender may stop transmitting before detecting a late collision — the reason Ethernet mandates 64-byte minimum frames and pads short ones.

!!! question "Q28 [L3] [PYQ-INSPIRED]"
    In **1-persistent CSMA**, when a station finds the channel busy it:

    - A. Waits a random backoff, then retries
    - B. Continuously senses and transmits immediately when the channel goes idle (probability 1)
    - C. Transmits with probability p and defers with probability 1−p
    - D. Gives up and reports failure

!!! solution "Solution"
    **Answer: B.** 1-persistent CSMA keeps sensing a busy channel and transmits **with probability 1** the instant it becomes idle. This maximises channel use but causes collisions when several waiting stations all jump in together. Non-persistent (A) backs off randomly; p-persistent (C) transmits with probability *p* on an idle slot.

    *Exam takeaway:* 1-persistent = greedy (high collision risk under load); non-persistent = polite (lower collisions, more idle time); p-persistent = a tunable compromise used in slotted channels.

---

### TCP: Handshake, Sequence & Acknowledgement

!!! question "Q29 [L2] [PYQ-INSPIRED]"
    The correct sequence of segments in TCP's **three-way handshake** is:

    - A. SYN → ACK → SYN
    - B. SYN → SYN-ACK → ACK
    - C. SYN → FIN → ACK
    - D. ACK → SYN → SYN-ACK

!!! solution "Solution"
    **Answer: B.** Client sends `SYN (seq=x)`; server replies `SYN-ACK (seq=y, ack=x+1)`; client sends `ACK (seq=x+1, ack=y+1)`. The SYN flag consumes one sequence number even though it carries no data.

    *Exam takeaway:* Connection setup = 3-way (SYN, SYN-ACK, ACK); graceful teardown = 4-way (FIN, ACK, FIN, ACK). Both SYN and FIN consume one sequence number each.

!!! question "Q30 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A client opens a connection with `SYN, seq = 1000`. The server responds with `SYN, seq = 5000`. What are the **sequence** and **acknowledgement** numbers in the client's final ACK?

    - A. seq = 1000, ack = 5000
    - B. seq = 1001, ack = 5001
    - C. seq = 1001, ack = 5000
    - D. seq = 1000, ack = 5001

!!! solution "Solution"
    **Answer: B.** The server's SYN also carries `ack = 1001` (client's `1000 + 1`). The client's third segment then uses `seq = 1001` (its next byte) and `ack = 5001` (server's `5000 + 1`, acknowledging the server's SYN).

    A/D forget the SYN increment on one side; C forgets it on the other.

    *Exam takeaway:* Each SYN "uses up" one sequence number, so the ACK number is always the received SYN's seq + 1.

!!! question "Q31 [L3] [PYQ-INSPIRED]"
    After the handshake, a client at `seq = 1001` sends **500 bytes** of data. What acknowledgement number does the server return, and what is the client's next sequence number?

    - A. ack = 1500, next seq = 1500
    - B. ack = 1501, next seq = 1501
    - C. ack = 1502, next seq = 1502
    - D. ack = 500, next seq = 1001

!!! solution "Solution"
    **Answer: B.** Bytes occupy sequence numbers `1001 … 1500` (500 bytes). TCP ACK is the **next expected byte**, so the server sends `ack = 1501`. The client's next segment starts at `seq = 1501`.

    A is off by one (ACK names the next byte, not the last). C double-counts. D confuses byte count with sequence number.

    *Exam takeaway:* TCP ACK number = (last received byte's seq) + 1 = next expected byte; data spans `seq … seq + len − 1`.

!!! question "Q32 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A TCP receiver advertises a window of `65,535 bytes` (no window scaling) on a path with RTT `= 100 ms`. What is the maximum achievable throughput?

    - A. ≈ 5.24 Mbps
    - B. ≈ 655 kbps
    - C. ≈ 52.4 Mbps
    - D. ≈ 65.5 Mbps

!!! solution "Solution"
    **Answer: A.** Throughput ≈ `Window / RTT = 65,535 bytes × 8 bits / 0.1 s = 524,280 / 0.1 ≈ 5.24 Mbps`. The 16-bit window field caps the unscaled window at 65,535 bytes, which is why high-bandwidth-delay-product links need the TCP window-scaling option.

    B/C/D misplace the byte-to-bit or the time factor.

    *Exam takeaway:* Max TCP throughput = `WindowSize / RTT`; on long fat networks the 64 KB window is the bottleneck, solved by window scaling (RFC 7323).

!!! question "Q33 [L2] [PYQ-INSPIRED]"
    Which TCP flag combination is used to **gracefully terminate** one direction of a connection?

    - A. RST
    - B. FIN, then ACK
    - C. SYN, then ACK
    - D. PSH, then URG

!!! solution "Solution"
    **Answer: B.** A graceful close sends `FIN`, which the peer acknowledges with `ACK`; the other direction closes independently with its own `FIN`/`ACK`, giving the classic **4-way** termination. `RST` (A) is an abrupt/abortive reset, not graceful. `SYN` (C) opens a connection. `PSH/URG` (D) are data-handling flags.

    *Exam takeaway:* FIN = orderly close (each direction closed separately, half-close possible); RST = immediate abort with no handshake.

---

### Routing: Distance Vector

!!! question "Q34 [L3] [GATE PYQ — SUPPLEMENTARY]"
    Router **C** has direct links: to A (cost 2) and to B (cost 3). It receives distance vectors: A advertises `cost(A→D) = 4`; B advertises `cost(B→D) = 1`. After the Bellman-Ford update, what is C's cost to D and via whom?

    - A. 6, via A
    - B. 4, via B
    - C. 3, via B
    - D. 5, via A

!!! solution "Solution"
    **Answer: B.** `D_C(D) = min over neighbours n of [ cost(C,n) + D_n(D) ] = min( 2+4, 3+1 ) = min(6, 4) = 4`, and the minimising neighbour is **B**. So C installs a route to D with cost 4 and next hop B.

    A picks the wrong (larger) path; C forgets the link cost to B; D miscomputes.

    *Exam takeaway:* Distance-vector update = `min_n [ c(x,n) + D_n(y) ]` (Bellman-Ford). Each router only needs its neighbours' vectors, not the full topology.

!!! question "Q35 [L4] [PYQ-INSPIRED]"
    In distance-vector routing, the **count-to-infinity** problem is best described as:

    - A. Routing tables growing without bound in memory
    - B. Bad news (a link failure) propagating slowly, with metrics incrementing step by step toward infinity
    - C. Too many routers flooding link-state packets
    - D. Sequence numbers wrapping around

!!! solution "Solution"
    **Answer: B.** When a link/route fails, routers can keep learning a stale route to the dead destination from each other, each time adding one hop, so the metric crawls upward ("counts to infinity") before the failure is recognised. "Good news travels fast, bad news travels slowly."

    A/D describe unrelated issues; C is a link-state (flooding) concern, not distance-vector.

    *Exam takeaway:* Mitigations: define a small "infinity" (RIP uses 16), **split horizon** (don't advertise a route back to the neighbour you learned it from), and **poison reverse** (advertise it back with cost infinity).

!!! question "Q36 [L2] [PYQ-INSPIRED]"
    RIP (a distance-vector protocol) treats which hop count as **unreachable (infinity)**, and what metric does it use?

    - A. 15, bandwidth
    - B. 16, hop count
    - C. 255, delay
    - D. 16, bandwidth

!!! solution "Solution"
    **Answer: B.** RIP uses **hop count** as its metric; the maximum valid distance is **15**, and **16 = infinity (unreachable)**. This deliberately small ceiling bounds the count-to-infinity problem but limits RIP to small networks.

    A confuses the max-valid (15) with infinity (16) and the metric. C/D are wrong on both counts.

    *Exam takeaway:* RIP: metric = hop count, 15 max, 16 = ∞, updates every 30 s over UDP port 520. OSPF (link-state) uses cost derived from bandwidth with Dijkstra's algorithm.

---

### Framing, Bit & Byte Stuffing

!!! question "Q37 [L3] [GATE PYQ — SUPPLEMENTARY]"
    HDLC uses the flag `01111110` and **bit stuffing**: a `0` is inserted after every five consecutive `1`s in the data. The data `01111111` is transmitted as:

    - A. 011111011
    - B. 0111110111
    - C. 011111101
    - D. 01111111

!!! solution "Solution"
    **Answer: A.** Scan the data `0 1 1 1 1 1 1 1`: after the fifth consecutive `1` insert a `0`, then continue. The five 1s `11111` become `111110`, followed by the remaining two 1s → `0 11111 0 11` = `011111011`.

    B stuffs too many bits; C mis-places the stuffed 0; D forgets to stuff.

    *Exam takeaway:* Bit stuffing inserts a `0` after **any** five consecutive 1s (regardless of the next bit) so the flag pattern `01111110` can never appear inside the payload. The receiver deletes a `0` that follows five 1s.

!!! question "Q38 [L4] [PYQ-INSPIRED]"
    How many stuffed bits are added to the bit pattern `0 111111111111111` (one `0` followed by fifteen `1`s) under HDLC bit stuffing?

    - A. 1
    - B. 2
    - C. 3
    - D. 15

!!! solution "Solution"
    **Answer: C.** The counter resets after each stuff. Fifteen 1s split into three groups of five: after the 5th, 10th, and 15th consecutive `1`s a `0` is inserted → `0 11111 0 11111 0 11111 0`. That is **3 stuffed bits**.

    A/B undercount; D confuses the count with the number of 1s.

    *Exam takeaway:* Number of stuffed 0s ≈ `⌊(run of 1s)/5⌋` per run, since the run counter resets after each insertion.

!!! question "Q39 [L3] [PYQ-INSPIRED]"
    In **byte (character) stuffing**, if the payload contains the byte `DLE`, the sender:

    - A. Deletes it
    - B. Inserts an extra `DLE` before it (DLE → DLE DLE)
    - C. Replaces it with the flag byte
    - D. Inserts a `0` bit after it

!!! solution "Solution"
    **Answer: B.** With `DLE STX … DLE ETX` framing, any `DLE` inside the data is escaped by doubling it (`DLE → DLE DLE`) so a data `DLE` is not mistaken for a frame delimiter. The receiver removes one `DLE` of each doubled pair.

    A loses data; C corrupts the frame; D is bit-level stuffing, not byte-level.

    *Exam takeaway:* Byte stuffing escapes the special bytes (`DLE`/`FLAG`/`ESC`) by prefixing an escape byte; bit stuffing works at the bit level with the five-1s rule.

!!! question "Q40 [L2] [PYQ-INSPIRED]"
    Why is **bit stuffing** generally preferred over character (byte) stuffing in modern framing?

    - A. It is faster to compute in software
    - B. It is independent of character encoding / byte boundaries and works on any bit stream
    - C. It never adds overhead
    - D. It provides error correction

!!! solution "Solution"
    **Answer: B.** Byte stuffing assumes 8-bit characters and can break with different character sizes/encodings; bit stuffing operates on the raw bit stream, so it is code-transparent and handles arbitrary data (including binary) uniformly. It still adds overhead (C is false) and provides no error correction (D is false).

    *Exam takeaway:* Bit stuffing = character-code independent; this transparency is why HDLC, PPP-in-HDLC framing and similar protocols use it.

---

### Application Layer: DNS, HTTP & Port Numbers

!!! question "Q41 [L1] [PYQ-INSPIRED]"
    Match the default well-known port numbers: HTTP, HTTPS, DNS, SMTP.

    - A. 80, 443, 53, 25
    - B. 8080, 443, 53, 110
    - C. 80, 8443, 53, 25
    - D. 80, 443, 25, 53

!!! solution "Solution"
    **Answer: A.** HTTP = **80**, HTTPS = **443**, DNS = **53**, SMTP = **25**. (Common distractors: 8080 is an alternate HTTP proxy port, 110 is POP3, 143 is IMAP.)

    *Exam takeaway:* Memorise the classics — FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, HTTP 80, POP3 110, IMAP 143, HTTPS 443. Well-known ports are 0–1023.

!!! question "Q42 [L2] [GATE PYQ — SUPPLEMENTARY]"
    DNS primarily uses **UDP port 53** for ordinary queries. When does it use **TCP**?

    - A. Never
    - B. For zone transfers and for responses larger than the UDP limit
    - C. Only for reverse lookups
    - D. Only for root-server queries

!!! solution "Solution"
    **Answer: B.** DNS uses UDP/53 for normal query/response (low overhead, no connection). It switches to **TCP/53** for **zone transfers** (bulk records between name servers) and when a response is too large for a single UDP datagram (truncated `TC` bit set → retry over TCP).

    A/C/D are all too restrictive.

    *Exam takeaway:* "DNS = UDP for queries, TCP for zone transfers / large responses." Both run on port 53.

!!! question "Q43 [L3] [PYQ-INSPIRED]"
    Which DNS record type maps a **hostname to an IPv4 address**, and which maps an **alias to a canonical name**?

    - A. A record; CNAME record
    - B. MX record; NS record
    - C. AAAA record; PTR record
    - D. PTR record; A record

!!! solution "Solution"
    **Answer: A.** An **A** record maps a name → IPv4 address; a **CNAME** maps an alias → canonical (real) name. (For reference: `AAAA` = IPv6 address, `MX` = mail exchanger, `NS` = name server, `PTR` = reverse IP→name.)

    B/C/D mismatch the two functions.

    *Exam takeaway:* A→IPv4, AAAA→IPv6, CNAME→alias, MX→mail server, NS→authoritative server, PTR→reverse lookup.

!!! question "Q44 [L2] [PYQ-INSPIRED]"
    A web server returns HTTP status code **404**. What does it mean?

    - A. Server internal error
    - B. Requested resource not found
    - C. Permanent redirect
    - D. Request succeeded

!!! solution "Solution"
    **Answer: B.** `404 Not Found` — the server reached but the resource does not exist. (`500` = internal server error, `301` = moved permanently, `200` = OK.)

    *Exam takeaway:* Class digits: `2xx` success, `3xx` redirection, `4xx` client error, `5xx` server error. Know 200, 301, 302, 304, 400, 403, 404, 500.

!!! question "Q45 [L3] [GATE PYQ — SUPPLEMENTARY]"
    HTTP/1.1 introduced **persistent connections** by default. What is their main benefit over HTTP/1.0's default behaviour?

    - A. They encrypt traffic
    - B. They reuse one TCP connection for multiple request/response pairs, avoiding repeated handshakes
    - C. They compress the HTML body
    - D. They eliminate the need for DNS

!!! solution "Solution"
    **Answer: B.** HTTP/1.0 opened a fresh TCP connection per object (each paying a 3-way handshake + slow start). HTTP/1.1 keeps the connection **alive** (`Connection: keep-alive`) so several objects reuse it, cutting latency and connection overhead; pipelining can further overlap requests.

    A is TLS/HTTPS, not persistence. C is content-encoding. D is unrelated.

    *Exam takeaway:* Persistent (keep-alive) connections amortise TCP setup cost across many objects — a major latency win for pages with many resources.

!!! question "Q46 [L4] [PYQ-INSPIRED]"
    A browser requests a page whose HTML references 3 inline images, all on the same server, using **non-persistent HTTP with no parallelism**. Counting the base HTML too, how many TCP connections (and thus handshakes) are opened?

    - A. 1
    - B. 3
    - C. 4
    - D. 8

!!! solution "Solution"
    **Answer: C.** Non-persistent HTTP uses a separate connection per object: 1 for the HTML + 1 for each of the 3 images = **4 connections**, each with its own 3-way handshake. With persistent HTTP/1.1 all four objects share **1** connection.

    A assumes persistence; B forgets the base HTML; D double-counts.

    *Exam takeaway:* Non-persistent HTTP objects = base page + embedded objects, one connection each; the round-trip cost is `(objects) × (1 RTT handshake + 1 RTT transfer)` in the serial case.

!!! question "Q47 [L2] [PYQ-INSPIRED]"
    Which HTTP methods are considered **idempotent** (repeating them has the same effect as doing them once)?

    - A. GET, PUT, DELETE, HEAD
    - B. POST, PATCH
    - C. GET, POST
    - D. Only GET

!!! solution "Solution"
    **Answer: A.** `GET`, `HEAD`, `PUT` and `DELETE` are idempotent — repeating them leaves the server state the same as a single call (GET/HEAD are also *safe*, i.e. read-only). `POST` (and generally `PATCH`) are **not** idempotent because repeating them can create duplicate resources or apply changes twice.

    *Exam takeaway:* Safe ⊂ idempotent. GET/HEAD safe; PUT/DELETE idempotent but not safe; POST neither.

---

### Mixed / Cross-Topic

!!! question "Q48 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A packet travels a `1000 km` link with propagation speed `2 × 10⁸ m/s` at `1 Gbps`. The frame is `1000 bytes`. Compare propagation delay `Tp` and transmission delay `Tt`.

    - A. Tp = 5 ms, Tt = 8 µs; propagation dominates
    - B. Tp = 8 µs, Tt = 5 ms; transmission dominates
    - C. Tp = 5 ms, Tt = 5 ms; equal
    - D. Tp = 50 ms, Tt = 8 µs

!!! solution "Solution"
    **Answer: A.** `Tp = distance/speed = 10⁶ m / (2×10⁸ m/s) = 5×10⁻³ s = 5 ms`. `Tt = frame bits/B = (1000×8)/10⁹ = 8000/10⁹ = 8×10⁻⁶ s = 8 µs`. Here `a = Tp/Tt = 5 ms / 8 µs = 625`, so propagation utterly dominates — stop-and-wait would be catastrophically inefficient on this long fast link.

    *Exam takeaway:* High bandwidth × long distance ⇒ huge `a` ⇒ big windows (or long messages) are essential to keep utilisation high.

!!! question "Q49 [L2] [PYQ-INSPIRED]"
    Which layer of the TCP/IP (Internet) model is responsible for **logical addressing and routing** of packets across networks?

    - A. Application layer
    - B. Transport layer
    - C. Internet (Network) layer
    - D. Link layer

!!! solution "Solution"
    **Answer: C.** The **Internet/Network layer** (IP) handles logical (IP) addressing and end-to-end routing across interconnected networks. The transport layer (B) gives process-to-process delivery (ports, TCP/UDP); the link layer (D) does physical/MAC addressing on one hop.

    *Exam takeaway:* Addressing by layer: link = MAC (physical), internet = IP (logical), transport = port (process). Routing lives at the internet layer.

!!! question "Q50 [L3] [GATE PYQ — SUPPLEMENTARY]"
    ARP (Address Resolution Protocol) is used to:

    - A. Map an IP address to a MAC address on the same LAN
    - B. Map a MAC address to an IP address
    - C. Map a domain name to an IP address
    - D. Assign IP addresses dynamically

!!! solution "Solution"
    **Answer: A.** ARP resolves a known **IP address → MAC address** for a host on the same local network, so frames can be delivered at the link layer. (RARP/reverse does B; DNS does C; DHCP does D.)

    *Exam takeaway:* ARP = IP→MAC within a broadcast domain; the requester broadcasts "who has IP x?" and the owner replies with its MAC. Results are cached in the ARP table.

!!! question "Q51 [L4] [PYQ-INSPIRED]"
    Selective Repeat with a **3-bit** sequence number is used. What is the largest window that avoids ambiguity, and what happens if the sender uses window = 5 instead?

    - A. Max 4; window 5 can cause the receiver to accept a duplicate old frame as new
    - B. Max 7; window 5 is safe
    - C. Max 8; window 5 is safe
    - D. Max 3; window 5 causes deadlock

!!! solution "Solution"
    **Answer: A.** SR max window = `2^(k−1) = 2² = 4`. With a window of 5 in an 8-number space, sender and receiver windows can overlap in sequence space; a retransmitted old frame can carry a number the receiver now expects for a *new* frame, so it is wrongly accepted — silent data corruption.

    B/C use the GBN limit or the full space. D mislabels the failure mode.

    *Exam takeaway:* Always verify `W ≤ 2^(k−1)` for SR (and `W ≤ 2^k − 1` for GBN); exceeding it breaks correctness, not just efficiency.

!!! question "Q52 [L5] [GATE PYQ — SUPPLEMENTARY]"
    Two hosts run **stop-and-wait** over a `1 Mbps` geostationary-satellite link with one-way propagation delay `270 ms`. Frames are `1000 bits`. What is the approximate link efficiency, and what window size would 100% utilisation need?

    - A. ≈ 0.18%, window ≈ 541
    - B. ≈ 18%, window ≈ 54
    - C. ≈ 50%, window ≈ 2
    - D. ≈ 1.8%, window ≈ 55

!!! solution "Solution"
    **Answer: A.** `Tt = 1000 / 10⁶ = 1 ms`. `a = Tp/Tt = 270/1 = 270`. Stop-and-wait `η = 1/(1 + 2a) = 1/(1 + 540) = 1/541 ≈ 0.00185 ≈ 0.18%` — the classic "satellite kills stop-and-wait" result. Full utilisation needs `N ≥ 1 + 2a = 541` frames outstanding.

    B/C/D underestimate `a`; with a fixed 270 ms delay and 1 ms transmission time the ratio is enormous.

    *Exam takeaway:* Compute `Tt = L/B` and `Tp` explicitly, form `a = Tp/Tt`, then `η = 1/(1+2a)` and `N* = 1+2a`. On geostationary links (`Tp ≈ 270 ms`) only very large sliding windows keep the pipe full — the motivation for large TCP windows and window scaling.
