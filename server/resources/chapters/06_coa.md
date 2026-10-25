# CHAPTER 6 — COMPUTER ORGANIZATION & ARCHITECTURE

Computer Organization & Architecture (COA) is the study of *how a computer is built and how it runs a program at the hardware level* — how numbers are stored as bits, how the CPU fetches and executes instructions, how memory is layered for speed, and how the machine talks to the outside world. For ISRO's CSE paper this is one of the highest-yield subjects: almost every year you will see a cache numerical, a pipeline speedup, a number-system conversion, an addressing-mode question, and a "which is faster/why" comparison. This chapter teaches every one of these from first principles, with each formula derived, every trace hand-verified, and a large graded question bank at the end. Read it once slowly and you will be able to solve COA MCQs without any other book.

---

## 6.1 Number Systems

### What is it?
A *number system* is just an agreement about how a sequence of symbols represents a quantity. Humans use **decimal (base 10)** because we have ten fingers. Computers use **binary (base 2)** because a wire is either ON (1) or OFF (0) — only two states are reliable in hardware. **Octal (base 8)** and **hexadecimal (base 16)** are shorthand for binary, because 8 = 2³ and 16 = 2⁴, so groups of bits map cleanly to a single octal/hex digit.

### Why do we need it?
A CPU cannot store the digit "7" or the letter "A" directly — it can only store bits. Every piece of data (integers, characters, colours, instructions) is ultimately a binary pattern. To read memory dumps, machine code, IP addresses, and colour codes you must fluently convert between bases. Hex exists purely so humans don't have to read 32 zeros and ones.

### Intuition / analogy
Think of it like this: a base-`b` number is an odometer where each wheel has `b` positions. When a wheel rolls past its last symbol it resets to 0 and bumps the wheel to its left. In decimal the wheel has symbols 0–9; in binary only 0–1; in hex the symbols are 0–9 then A(=10) B(=11) C(=12) D(=13) E(=14) F(=15).

### Core concept — positional value
Any number in base `b` with digits `dₙ…d₁d₀` equals:

```text
value = dₙ·bⁿ + … + d₁·b¹ + d₀·b⁰
```

Example: binary `1011` = 1·8 + 0·4 + 1·2 + 1·1 = **11** decimal.

### Important terminology
| Term | Meaning |
|------|---------|
| **Radix / Base** | Number of distinct digits (2, 8, 10, 16) |
| **Bit** | One binary digit (0 or 1) |
| **Nibble** | 4 bits (= one hex digit) |
| **Byte** | 8 bits |
| **MSB** | Most Significant Bit (leftmost, highest weight) |
| **LSB** | Least Significant Bit (rightmost, weight 2⁰) |
| **Word** | The machine's natural data width (e.g. 32 or 64 bits) |

### Base ↔ base conversion recipes

**Decimal → any base:** repeatedly divide by the base, collect **remainders bottom-up**.
**Any base → decimal:** multiply each digit by its positional weight and add.
**Binary ↔ Octal:** group bits in **3s** from the binary point.
**Binary ↔ Hex:** group bits in **4s** from the binary point.
**Octal ↔ Hex:** always go *through binary* (there is no clean direct mapping).

### Worked example 1 — Decimal 45 → binary
```text
45 / 2 = 22 r 1   (LSB)
22 / 2 = 11 r 0
11 / 2 = 5  r 1
 5 / 2 = 2  r 1
 2 / 2 = 1  r 0
 1 / 2 = 0  r 1   (MSB)
Read remainders bottom→top: 101101
Check: 32+8+4+1 = 45  ✓
```
So 45₁₀ = **101101₂**.

### Worked example 2 — Binary 101101 → octal and hex
```text
Octal: group by 3 from right → 101 101 → 5 5 → 55₈
Hex:   group by 4 from right → 0010 1101 → 2 D → 2D₁₆
Check octal: 5·8 + 5 = 45 ✓    Check hex: 2·16 + 13 = 45 ✓
```

### Worked example 3 — Fractional conversion, decimal 0.625 → binary
Multiply the fraction by 2 repeatedly; collect the **integer parts top-down**.
```text
0.625 × 2 = 1.25 → 1
0.25  × 2 = 0.50 → 0
0.50  × 2 = 1.00 → 1  (stop, fraction = 0)
Answer: 0.101₂
Check: 0.5 + 0.125 = 0.625 ✓
```

### Worked example 4 — Hex F2.4 → decimal
```text
F=15, 2=2, 4 (after point)
= 15·16 + 2·1 + 4·16⁻¹
= 240 + 2 + 0.25
= 242.25
```

!!! important "IMPORTANT TO REMEMBER"
    - `n` bits represent 2ⁿ distinct patterns (unsigned range 0 … 2ⁿ − 1).
    - 1 hex digit = 4 bits; 1 octal digit = 3 bits. This is the fastest way to convert.
    - For fractions: divide going **into** the integer part, **multiply** going into the fraction part.
    - Grouping for octal/hex always starts **at the binary point** and moves outward, padding with 0s at the far ends.

!!! trap "COMMON EXAM TRAP"
    When converting a fraction to binary, you read the carried integer digits **top-to-bottom** (first multiplication is the MSB of the fraction). For the integer part you read remainders **bottom-to-top**. Students often reverse one of them. Also: many decimal fractions (e.g. 0.1) **never terminate** in binary — that is the whole reason floating point has rounding error.

---

## 6.2 Complements & Signed Number Representation

### Why do we need it?
Hardware has no minus sign — only bits. We need a bit-pattern convention that lets the *same adder circuit* handle both addition and subtraction. The winning convention is **2's complement**, used by virtually every real machine.

### The three signed schemes
Assume `n` bits.

| Scheme | Negative of X | Range | Zeros | Notes |
|--------|---------------|-------|-------|-------|
| **Signed magnitude** | flip only the sign bit | −(2ⁿ⁻¹−1) … +(2ⁿ⁻¹−1) | **two** (+0, −0) | Simple to read, ugly to compute |
| **1's complement** | flip **all** bits | −(2ⁿ⁻¹−1) … +(2ⁿ⁻¹−1) | **two** (+0, −0) | Needs "end-around carry" |
| **2's complement** | flip all bits, **add 1** | −2ⁿ⁻¹ … +(2ⁿ⁻¹−1) | **one** | The standard; one extra negative |

The MSB is the sign bit in all three (1 = negative).

### How to take complements (the mechanical rules)
- **1's complement:** invert every bit. `0110 → 1001`.
- **2's complement:** invert every bit, then add 1. `0110 → 1001 → 1010`.
- **Shortcut for 2's comp:** starting from the LSB, copy bits up to and **including the first 1**, then invert everything after. `0110 → 10 copied then invert → 1010`.

### Worked example — represent −5 in 8-bit 2's complement
```text
+5           = 0000 0101
invert       = 1111 1010
add 1        = 1111 1011   ← −5 in 2's complement
Check by weights: −128 + 64+32+16+8+0+2+1 = −128 + 123 = −5 ✓
```

### Subtraction using 2's complement — 6 − 4 (4-bit)
```text
6      = 0110
−4  →  2's comp of 4 (0100) = 1100
  0110
+ 1100
------
 1 0010   ← carry-out of MSB is DISCARDED
Result = 0010 = +2  ✓
```
Rule: in 2's complement, a **carry out of the MSB is simply thrown away**; the answer is correct if there is no *overflow* (see below).

### 1's complement subtraction — needs end-around carry
```text
6 − 4 :  6 = 0110,  1's comp of 4 = 1011
 0110 + 1011 = 1 0001
End-around carry: add the carry back → 0001 + 1 = 0010 = +2 ✓
```

### Overflow detection (signed 2's complement)
Overflow occurs when the result won't fit. Two equivalent tests:
- Adding two numbers of the **same sign** gives a result of the **opposite sign** → overflow.
- **Carry into the MSB ≠ carry out of the MSB** → overflow.

Example (4-bit): 5 + 4 = `0101 + 0100 = 1001` = −7. Both operands positive, result negative → **overflow** (true 9 doesn't fit in −8…+7).

### BCD (Binary Coded Decimal)
Each **decimal digit** is stored in its own 4-bit binary code (0000–1001). Codes 1010–1111 are illegal.
```text
Decimal 59 in BCD = 0101 1001   (5 → 0101, 9 → 1001)
Note: pure binary of 59 = 111011, which is DIFFERENT.
```
Used in calculators, digital clocks, and financial systems where exact decimal (no 0.1 rounding error) matters. BCD wastes bits and needs a correction (+6) after addition when a nibble exceeds 9.

| Number 9 | Binary | BCD |
|----------|--------|-----|
| Value | 1001 | 1001 |
| Number 13 | 1101 | 0001 0011 |

!!! important "IMPORTANT TO REMEMBER"
    - 2's complement range is **asymmetric**: for `n` bits it is −2ⁿ⁻¹ … +(2ⁿ⁻¹−1). The most-negative number has **no positive counterpart**.
    - Taking the 2's complement of the most-negative number gives back **itself** (e.g. 8-bit −128 → −128).
    - `n`-bit 2's-complement value = −(MSB)·2ⁿ⁻¹ + (rest as unsigned). This one formula reads any signed number instantly.

!!! trap "COMMON EXAM TRAP"
    "Carry-out" ≠ "Overflow". In **unsigned** arithmetic a carry-out of the MSB signals out-of-range. In **signed** 2's-complement arithmetic the carry-out is discarded and *overflow* is the real error signal (carry-in≠carry-out at the MSB). A question can have a carry but no overflow, and vice-versa.

---

## 6.3 IEEE-754 Floating Point

### What is it?
A standard for storing **real numbers** (numbers with a fractional part, or very large/small values) in a fixed number of bits, in a form analogous to scientific notation: `± mantissa × 2^exponent`.

### Why do we need it?
Fixed-point integers can't represent 3.14 or 6.022×10²³ efficiently. Floating point trades some precision for an enormous dynamic range using the same 32 or 64 bits.

### The format
A number is stored as three fields:

```text
 Single precision (32 bits):
 ┌─┬────────────┬───────────────────────┐
 │S│  Exponent  │       Mantissa        │
 │1│   8 bits   │        23 bits        │
 └─┴────────────┴───────────────────────┘

 Double precision (64 bits): S=1, Exponent=11, Mantissa=52
```

Value of a **normalised** number:
```text
value = (−1)^S × 1.M × 2^(E − bias)
```
- **S** — sign bit (0 = +, 1 = −).
- **E** — stored (biased) exponent, an unsigned integer.
- **1.M** — the mantissa with an *implicit leading 1* (this "hidden bit" gives a free 24th/53rd bit of precision).
- **bias** — 127 for single, 1023 for double. Bias lets us store negative exponents as unsigned: actual exponent = E − bias.

| Property | Single (32) | Double (64) |
|----------|-------------|-------------|
| Sign | 1 | 1 |
| Exponent | 8 | 11 |
| Mantissa (stored) | 23 | 52 |
| Bias | 127 | 1023 |
| Precision (incl. hidden bit) | 24 bits ≈ 7 dec digits | 53 bits ≈ 15–16 dec digits |
| Exponent range (normalised) | 2⁻¹²⁶ … 2¹²⁷ | 2⁻¹⁰²² … 2¹⁰²³ |

### Special values (memorise the reserved exponents)
| E field | Mantissa | Meaning |
|---------|----------|---------|
| all 0s | 0 | ± zero |
| all 0s | ≠ 0 | **denormal** (no hidden 1, exponent = 1−bias) |
| all 1s | 0 | ± infinity |
| all 1s | ≠ 0 | **NaN** (Not a Number) |

### Worked example — convert −6.75 to single precision
```text
Step 1  Sign: negative → S = 1
Step 2  |6.75| in binary: 6 = 110, 0.75 = .11  → 110.11
Step 3  Normalise: 110.11 = 1.1011 × 2²  → exponent e = 2
Step 4  Biased E = e + 127 = 129 = 1000 0001
Step 5  Mantissa = the bits after the point, padded to 23:
        1011 0000 0000 0000 0000 000
Assemble:
 S=1 | E=10000001 | M=10110000000000000000000
= 1100 0000 1101 1000 0000 0000 0000 0000
= C0D80000 (hex)
```

### Worked example — decode 0 10000010 01000000000000000000000
```text
S = 0            → positive
E = 10000010 = 130 → e = 130 − 127 = 3
1.M = 1.01 (binary) = 1.25
value = +1.25 × 2³ = 1.25 × 8 = 10.0
```

### Normalisation intuition
Just like decimal scientific notation writes `6.02×10²³` (exactly one non-zero digit before the point), binary normalisation writes exactly `1.xxxx × 2^e`. Since the leading digit is *always* 1 in binary, we don't store it — that's the "hidden bit."

!!! important "IMPORTANT TO REMEMBER"
    - Actual exponent = stored E − bias. Bias = 127 (single), 1023 (double).
    - The leading `1.` is **implicit/hidden** in normalised numbers — 23 stored mantissa bits give **24 bits** of precision.
    - Largest normalised E is `all-1s minus 1` (E=254 single) because all-1s is reserved for ∞/NaN.
    - Denormals fill the gap between 0 and the smallest normalised number (gradual underflow).

!!! trap "COMMON EXAM TRAP"
    Do not add the hidden bit into the stored mantissa count. The stored field is 23 bits; precision is 24 bits *because of* the hidden 1. Also, `0.1` and `0.2` have **no exact** IEEE-754 representation — the classic `0.1+0.2 ≠ 0.3` bug. Finally, comparing two floats for exact equality is dangerous; exams love "why is `0.1+0.2==0.3` false?"

---

## 6.4 CPU Organization

### What is it?
The **CPU (Central Processing Unit)** is the part that actually executes instructions. It has three big pieces: the **ALU**, the **register set**, and the **Control Unit**, tied together by internal buses.

```text
        ┌──────────────── CPU ────────────────┐
        │   ┌─────────┐        ┌───────────┐  │
        │   │Registers│ <────> │    ALU    │  │
        │   │ PC MAR  │        │ add/and.. │  │
        │   │ MBR IR  │        └─────┬─────┘  │
        │   │ ACC ... │              │        │
        │   └────┬────┘         ┌────┴─────┐  │
        │        │  Control Unit│ decodes  │  │
        │        └──────────────┤ & signals│  │
        │                       └──────────┘  │
        └──────────┬──────────────────────────┘
              system bus (addr/data/control)
                   │
              Main Memory / I/O
```

### The ALU (Arithmetic Logic Unit)
Performs arithmetic (add, subtract, increment) and logic (AND, OR, NOT, XOR, shift) on data. It sets **status/condition flags** as a by-product:

| Flag | Set when |
|------|----------|
| **Z (Zero)** | result is all zeros |
| **C (Carry)** | carry/borrow out of MSB |
| **S/N (Sign)** | result MSB = 1 (negative) |
| **V/O (Overflow)** | signed overflow occurred |
| **P (Parity)** | result parity (even/odd) |

### Registers — the CPU's fastest storage
| Register | Full name | Role |
|----------|-----------|------|
| **PC** | Program Counter | address of the **next** instruction |
| **IR** | Instruction Register | the instruction currently being executed |
| **MAR** | Memory Address Register | address to read/write in memory |
| **MBR/MDR** | Memory Buffer/Data Register | data going to/from memory |
| **ACC** | Accumulator | ALU working value |
| **SP** | Stack Pointer | top of the stack |
| **PSW/FLAGS** | Program Status Word | condition flags + mode bits |
| **General regs** | R0…Rn | operands, temporaries |

### The Control Unit — hardwired vs microprogrammed
The Control Unit (CU) generates the sequence of control signals that make everything else move. There are two ways to build it:

| Aspect | Hardwired CU | Microprogrammed CU |
|--------|--------------|--------------------|
| Implementation | Fixed logic gates / FSM | Control signals stored as **microinstructions** in control memory (ROM) |
| Speed | **Faster** | Slower (must fetch microinstructions) |
| Flexibility | Hard to modify (redesign circuit) | **Easy** to modify/add instructions (rewrite microcode) |
| Cost / design time | High for complex ISAs | Lower; systematic |
| Typical use | **RISC**, simple/fast machines | **CISC**, complex instruction sets |
| Control memory | None | Required (holds microprogram) |

Microprogrammed control has two styles:
- **Horizontal microcode:** one bit per control signal — wide words, fast, minimal decoding, more memory.
- **Vertical microcode:** encoded fields — narrow words, needs a decoder, less parallelism.

!!! important "IMPORTANT TO REMEMBER"
    - Hardwired = fast + rigid; Microprogrammed = flexible + slower. RISC leans hardwired, CISC leans microprogrammed.
    - PC holds the *next* instruction address; IR holds the *current* instruction.
    - MAR width = number of address lines = decides addressable locations; MBR width = data bus width.

!!! trap "COMMON EXAM TRAP"
    Horizontal microprogramming uses **more memory but is faster** (little decoding); vertical uses **less memory but is slower** (more decoding). Students routinely swap these two.

---

## 6.5 Instruction Cycle & Instruction Formats

### The instruction cycle
Every instruction goes through a repeating cycle. The classic sub-phases:

```text
   ┌──────► FETCH ──► DECODE ──► (fetch operands) ──► EXECUTE ──┐
   │                                                            │
   └──────────────── check for interrupt ◄──────────────────────┘
```

Micro-operations of a simple **fetch**:
```text
t1:  MAR ← PC
t2:  MBR ← Memory[MAR];  PC ← PC + 1
t3:  IR  ← MBR
```

### Instruction formats — how many addresses?
An instruction = **opcode** + zero or more **operand/address fields**. Machines are classified by operand count:

| Type | Example | Computes | Comment |
|------|---------|----------|---------|
| **3-address** | `ADD R1,R2,R3` | R1 ← R2 + R3 | shortest programs, long instructions |
| **2-address** | `ADD R1,R2` | R1 ← R1 + R2 | one operand is also destination |
| **1-address** | `ADD X` | ACC ← ACC + X | uses implied accumulator |
| **0-address** | `ADD` | pop two, push sum | **stack** machine (uses PUSH/POP) |

**Evaluate X = (A+B)×(C+D):**
```text
3-address:            2-address:            0-address (stack):
ADD T1,A,B            MOV T1,A              PUSH A
ADD T2,C,D           ADD  T1,B            PUSH B
MUL X,T1,T2          MOV  T2,C            ADD
                      ADD  T2,D            PUSH C
                      MUL  T1,T2           PUSH D
                      MOV  X,T1            ADD
                                            MUL
                                            POP  X
```
Fewer addresses ⇒ shorter instructions but **more instructions** to do the same work.

### Opcode & the address-space trade-off
If an instruction word is fixed at `L` bits with an `m`-bit opcode and one `a`-bit address, then `L = m + a`. More opcode bits (more instructions) leaves fewer address bits (smaller addressable memory). **Expanding opcodes** relax this by giving short opcodes to multi-operand instructions and long opcodes to zero-operand ones.

!!! trap "COMMON EXAM TRAP"
    "Number of addresses" affects *program length* and *instruction length* in **opposite** directions. 0-address (stack) code has the most instructions but the shortest ones; 3-address has the fewest instructions but the longest.

---

## 6.6 Addressing Modes

### What is it?
An **addressing mode** is the rule the CPU uses to work out *where the operand actually is* from the bits in the instruction. The value in the address field is the **effective address (EA)** only after the mode is applied.

### Why do we need it?
Different modes make code compact, enable arrays, pointers, loops, position-independent code, and stack access. One instruction set supports many so the compiler can pick the cheapest form.

### The modes (this table is exam gold)
Let `A` = the address/value in the instruction, `R` = a register, `PC` = program counter, `[x]` = "contents of x".

| Mode | Effective address / operand | Example | Use case |
|------|------------------------------|---------|----------|
| **Immediate** | operand **is** A (no memory access) | `MOV R1,#5` → R1=5 | constants |
| **Register** | operand in register R | `MOV R1,R2` | fastest, no memory |
| **Direct (absolute)** | EA = A | `LOAD 500` → [500] | global variables |
| **Indirect** | EA = [A] | `LOAD (500)` → [[500]] | pointers |
| **Register indirect** | EA = [R] | `LOAD (R1)` → [[R1]] | pointer in register |
| **Indexed** | EA = A + [Rindex] | `LOAD A(Ri)` | array element A[i] |
| **Base + offset** | EA = [Rbase] + A | | records, relocatable code |
| **Relative** | EA = [PC] + A | branch targets | position-independent jumps |
| **Auto-increment** | EA = [R]; then R←R+d | | stepping through arrays |
| **Auto-decrement** | R←R−d; then EA = [R] | | stack push/pop |

### Worked example — count the memory accesses
Suppose `LOAD` puts a value into a register. Memory location 200 holds 300; location 300 holds 400; location 400 holds 500. Register R1 = 400.

| Instruction | Mode | EA | Operand loaded | Memory reads (for operand) |
|-------------|------|----|----------------|---------------------------|
| `LOAD #200` | Immediate | — | 200 | 0 |
| `LOAD 200` | Direct | 200 | 300 | 1 |
| `LOAD (200)` | Indirect | [200]=300 | 400 | 2 |
| `LOAD (R1)` | Reg indirect | [R1]=400 | 500 | 1 |
| `LOAD 100(R1)`* | Indexed | 400+100=500 | 500 | 1 |

*assuming index register = R1 = 400, offset 100.

### Intuition
- **Immediate** = "the number is written right here."
- **Direct** = "here's the house address, go fetch."
- **Indirect** = "here's the address of a sticky-note that has the real address."
- **Indexed** = "start of the street + house number in a register" (perfect for arrays).
- **Relative** = "go 12 houses forward from where you are" (used for branches).

!!! important "IMPORTANT TO REMEMBER"
    - Immediate & register modes make **no memory access** for the operand — fastest.
    - Indirect makes the **most** memory accesses (address then data → 2 for single indirect).
    - Indexed (A + [R]) is for arrays; Relative ([PC] + A) is for branches / position-independent code; Base+offset is for relocatable records.

!!! trap "COMMON EXAM TRAP"
    **Indexed vs Base**: mechanically both compute register + constant. The convention: **indexed** = *constant is the array base, register is the varying index*; **base** = *register holds the base, constant is the fixed field offset*. Also don't confuse **register** mode (operand is in the register) with **register-indirect** (register holds the *address* of the operand).

---

## 6.7 RISC vs CISC

| Feature | **RISC** (Reduced) | **CISC** (Complex) |
|---------|--------------------|--------------------|
| Instruction set | Small, simple | Large, many complex instructions |
| Instruction length | **Fixed** | **Variable** |
| Clocks per instruction | ~1 (uniform) | Varies (multi-cycle) |
| Addressing modes | Few | Many |
| Memory access | Only **LOAD/STORE** touch memory | Many instructions can access memory |
| Registers | Many | Fewer |
| Control unit | **Hardwired** | Microprogrammed |
| Pipelining | Easy (uniform instrs) | Harder |
| Code size | Larger (more instrs) | Smaller |
| Example | ARM, MIPS, RISC-V | x86, VAX |

**One-line intuition:** RISC pushes complexity into the *compiler/software* (many simple fast instructions); CISC pushes complexity into the *hardware* (few powerful instructions). RISC trades bigger programs for a simpler, faster, pipeline-friendly chip.

!!! trap "COMMON EXAM TRAP"
    RISC code is usually **larger** (more instructions) but each runs faster and pipelines better. Don't assume "reduced" means smaller programs — it means a *reduced/simpler instruction set*. Also, only **load/store** instructions access memory in a RISC (load–store architecture).

---

## 6.8 Pipelining

### What is it?
Pipelining overlaps the execution of several instructions, like an assembly line. While instruction 1 is being executed, instruction 2 is being decoded and instruction 3 is being fetched — all in the same clock cycle.

### Intuition — the laundry analogy
Think of it like this: one load of laundry is Wash → Dry → Fold. If you do them strictly one load at a time you waste the dryer while washing. Instead, as soon as load 1 leaves the washer, load 2 enters it. The *time for one load* is unchanged, but the *throughput* (loads per hour) rises dramatically.

### The classic 5-stage RISC pipeline
```text
IF  = Instruction Fetch
ID  = Instruction Decode / register read
EX  = Execute / ALU
MEM = Memory access
WB  = Write Back to register

Cycle:   1    2    3    4    5    6    7    8    9
I1:      IF   ID   EX   MEM  WB
I2:           IF   ID   EX   MEM  WB
I3:                IF   ID   EX   MEM  WB
I4:                     IF   ID   EX   MEM  WB
I5:                          IF   ID   EX   MEM  WB
```

### The key formulas
Let **k** = number of stages, **n** = number of instructions, **tₚ** = clock period (one stage time).

```text
Non-pipelined time      = n × k × tₚ
Pipelined time          = (k + n − 1) × tₚ
Speedup  S              = (n·k) / (k + n − 1)
Max (ideal) speedup     = k        (as n → ∞)
Throughput              = n / [(k + n − 1) × tₚ]
Max throughput          = 1 / tₚ   (one instruction per cycle)
```

**Why (k + n − 1)?** The first instruction takes the full `k` cycles to drain the pipe; after that, **one** instruction completes every cycle, so the remaining `n − 1` take `n − 1` cycles. Total = k + (n − 1).

### Clock period with register overhead
If the slowest stage takes `τ` and each pipeline latch adds delay `d`, then `tₚ = τ + d`. Balancing stages (making them equal length) maximises throughput; the slowest stage is the bottleneck.

### Worked numerical 1 — speedup
A 4-stage pipeline, each stage 1 ns, executes 100 instructions.
```text
Non-pipelined = n·k·tₚ = 100 × 4 × 1 = 400 ns
Pipelined     = (k + n − 1)·tₚ = (4 + 99) × 1 = 103 ns
Speedup       = 400 / 103 = 3.88×
(Ideal max = k = 4×; we approach it as n grows.)
```

### Worked numerical 2 — non-pipelined vs pipelined clocks
A non-pipelined CPU has a 10 ns cycle. We split it into 5 balanced stages; each latch adds 0.5 ns.
```text
Stage time (ideal) = 10/5 = 2 ns; add latch 0.5 → tₚ = 2.5 ns
For large n, speedup ≈ 10 / 2.5 = 4×  (not 5×, because of latch overhead)
```

### Hazards — the three things that break the flow

**1. Structural hazard** — two instructions need the *same hardware* in the same cycle (e.g. one memory port used by IF and MEM simultaneously). Fix: duplicate the resource (separate instruction & data caches — the **Harvard** split) or stall.

**2. Data hazard** — an instruction needs a result that a previous instruction hasn't written back yet.
```text
I1: ADD R1, R2, R3   ; R1 produced in WB (cycle 5)
I2: SUB R4, R1, R5   ; R1 needed in EX (cycle 4)  ← too early!
```
This is a **RAW (Read After Write)** hazard. Types: **RAW** (true dependency), **WAR** (anti), **WAW** (output). In a simple in-order pipeline only RAW matters.
Fixes:
- **Stall / bubble:** freeze I2 until R1 is ready (costs cycles).
- **Forwarding / bypassing:** route the ALU result directly from EX/MEM output back to the ALU input, *before* WB. Eliminates most RAW stalls.
- **Load-use hazard:** even *with* forwarding, a `LOAD` followed immediately by a use needs **one** stall, because the loaded value isn't ready until end of MEM.

**3. Control hazard (branch hazard)** — after a branch, the pipeline has already fetched the wrong instructions until the branch outcome is known.
Fixes: **stall/flush**, **branch prediction**, **delayed branch** (fill the delay slot with a useful instruction), computing the branch earlier in the pipeline.

### Worked numerical 3 — pipeline with stalls (CPI)
Ideal CPI = 1. Suppose 20% of instructions are branches, each causing a 2-cycle penalty, and 30% are loads with a 10% chance of a 1-cycle load-use stall.
```text
Branch penalty  = 0.20 × 2       = 0.40
Load-use penalty= 0.30 × 0.10 ×1 = 0.03
Effective CPI   = 1 + 0.40 + 0.03 = 1.43 cycles/instruction
```

### Worked numerical 4 — speedup with hazards
Ideal 5-stage speedup is 5×. If stalls raise CPI to 1.25:
```text
Real speedup = ideal / CPI = 5 / 1.25 = 4×
```

!!! important "IMPORTANT TO REMEMBER"
    - Pipelined time = **(k + n − 1)·tₚ**. Ideal speedup → **k**.
    - Throughput of a full pipeline = **1 instruction per clock**.
    - Forwarding removes most RAW stalls but a **load-use** hazard still costs 1 stall.
    - Branches cause control hazards; deeper pipelines suffer bigger branch penalties.

!!! trap "COMMON EXAM TRAP"
    Pipelining does **not** reduce the latency of a single instruction (it may even increase it slightly due to latches). It increases **throughput**. Also: speedup can never exceed the number of stages `k`, no matter how large `n` is.

---

## 6.9 Cache Memory

### What is it?
A **cache** is a small, very fast memory sitting between the CPU and slow main memory (DRAM). It keeps copies of the data the CPU is most likely to use next, so most accesses are served at cache speed.

### Why does it work? — Locality of reference
- **Temporal locality:** a location just used will likely be used again soon (loop counters).
- **Spatial locality:** locations near a used one will likely be used soon (array traversal). This is why cache moves data in **blocks/lines**, not single bytes.

### Key metrics
```text
Hit  = requested data is in cache
Miss = not in cache → fetch from main memory
Hit ratio  h = hits / total accesses
Miss ratio = 1 − h

Average Memory Access Time (AMAT):
   AMAT = h · Tcache + (1 − h) · Tmiss
where Tmiss (miss penalty) often = Tcache + Tmemory  (look-through)
or simply Tmemory in the simple model.
```

Two conventions appear in exams — read the question:
- **Simultaneous / look-aside:** `AMAT = h·Tc + (1−h)·Tm` (Tm is full main-memory time).
- **Hierarchical / look-through:** `AMAT = Tc + (1−h)·Tm` (always check cache first, then memory on miss).

### Worked numerical 1 — AMAT
Cache access 2 ns, memory access 20 ns, hit ratio 90%.
```text
Simultaneous model:  AMAT = 0.9(2) + 0.1(20) = 1.8 + 2.0 = 3.8 ns
Hierarchical model:  AMAT = 2 + 0.1(20)      = 2 + 2.0    = 4.0 ns
```

### Cache mapping — where can a memory block live?

The memory address is split into fields. Let cache hold `L` lines, each block `B` bytes, main memory `2ᵐ` bytes.

**1. Direct mapping** — each memory block maps to exactly **one** cache line: `line = (block no.) mod L`.
```text
Address split:  | TAG | LINE (index) | BLOCK OFFSET |
  offset bits = log2(B)
  index bits  = log2(L)
  tag bits    = m − index − offset
```
Simple & cheap, but two blocks that map to the same line evict each other (conflict misses).

**2. Fully associative** — a block can go in **any** line. No index field.
```text
Address split:  | TAG | BLOCK OFFSET |
  tag bits = m − offset
```
Best hit rate, but every line's tag must be compared (expensive hardware, needs CAM).

**3. Set-associative (k-way)** — cache split into **sets**, each set holds `k` lines; a block maps to one **set** but any line within it. `set = (block no.) mod (number of sets)`, number of sets = L / k.
```text
Address split:  | TAG | SET (index) | BLOCK OFFSET |
  offset bits = log2(B)
  set bits    = log2(L / k)
  tag bits    = m − set − offset
```
The practical compromise (typical real caches are 4- or 8-way).

### Worked numerical 2 — full tag/index/offset split (direct mapped)
Main memory = 4 GB (32-bit address), cache = 256 KB, block size = 64 bytes, **direct-mapped**.
```text
Given:  m = 32,  B = 64 = 2⁶,  cache size = 256 KB = 2¹⁸ bytes
Number of lines L = cache/block = 2¹⁸ / 2⁶ = 2¹² = 4096 lines

Offset bits = log2(64) = 6
Index bits  = log2(4096) = 12
Tag bits    = 32 − 12 − 6 = 14

Address:  | TAG 14 | INDEX 12 | OFFSET 6 |
```

### Worked numerical 3 — same cache, 4-way set-associative
```text
Lines L = 4096, associativity k = 4
Number of sets = L / k = 4096 / 4 = 1024 = 2¹⁰
Offset = 6,  Set index = log2(1024) = 10
Tag    = 32 − 10 − 6 = 16

Address:  | TAG 16 | SET 10 | OFFSET 6 |
Notice: fewer index bits than direct-mapped ⇒ MORE tag bits.
```

### Worked numerical 4 — fully associative, same cache
```text
No index. Offset = 6, Tag = 32 − 6 = 26
Address:  | TAG 26 | OFFSET 6 |   (must compare 4096 tags in parallel)
```

### Replacement policies (used in associative caches)
| Policy | Idea |
|--------|------|
| **LRU** | evict Least Recently Used (best locality match, needs age tracking) |
| **FIFO** | evict oldest loaded |
| **Random** | pick any (cheap hardware) |
| **LFU** | evict Least Frequently Used |
Direct-mapped needs **no** policy — there is only one possible line.

### Write policies
| Policy | On a write hit | Trade-off |
|--------|----------------|-----------|
| **Write-through** | write cache **and** memory | simple, consistent, more bus traffic |
| **Write-back** | write cache only; mark **dirty**; flush on eviction | fast, less traffic, needs dirty bit |
On a write **miss**: **write-allocate** (load block then write) usually pairs with write-back; **no-write-allocate** pairs with write-through.

### Types of cache miss (the 3 C's)
- **Compulsory (cold):** first-ever reference to a block. Unavoidable except by prefetch.
- **Capacity:** cache too small to hold the working set.
- **Conflict:** block evicted because too many map to the same set (direct/low-associativity only).

!!! important "IMPORTANT TO REMEMBER"
    - Offset bits = log2(block size). Index/set bits = log2(number of lines or sets). Tag = remaining high bits.
    - Direct-mapped: index = log2(lines). Fully associative: **no index**. k-way: index = log2(lines / k).
    - Fewer index bits ⇒ more tag bits (associativity trades index for tag).
    - AMAT = h·Tc + (1−h)·Tm (simultaneous) or Tc + (1−h)·Tm (hierarchical) — check the model.

!!! trap "COMMON EXAM TRAP"
    "Cache size" = data capacity, but the *physical* cache also stores tags + valid/dirty bits — a question may ask for the **total cache bits** = lines × (block bits + tag bits + valid bit + dirty bit). Also, block **offset** bits come from *block size*, not from cache size; students often use the wrong quantity.

### Worked numerical 5 — total physical bits
For the direct-mapped cache above (4096 lines, 64-byte blocks, 14-bit tag, 1 valid bit):
```text
Per line = data + tag + valid = (64×8) + 14 + 1 = 512 + 15 = 527 bits
Total    = 4096 × 527 = 2,158,592 bits ≈ 2.06 Mbit (overhead beyond the 256 KB data)
```

---

## 6.10 Memory Hierarchy & Interleaving

### The hierarchy
```text
        fastest, smallest, costliest per bit
   ┌──────────────┐
   │  Registers   │   < 1 ns
   ├──────────────┤
   │  L1 Cache    │   ~1 ns
   ├──────────────┤
   │  L2 / L3     │   ~3–15 ns
   ├──────────────┤
   │ Main memory  │   ~50–100 ns  (DRAM)
   ├──────────────┤
   │  SSD / Disk  │   µs – ms
   ├──────────────┤
   │  Tape/Cloud  │   slowest, largest, cheapest
   └──────────────┘
```
Each level acts as a cache for the one below. As you go down: **capacity ↑, speed ↓, cost/bit ↓**.

### Memory interleaving
Main memory is split into `M` independent **modules/banks** that can be accessed in parallel, hiding slow DRAM latency for sequential access.

- **Low-order interleaving:** the **low** address bits select the *module*. Consecutive addresses land in **different** banks → great for sequential/burst access and pipelined cache-line fills.
- **High-order interleaving:** the **high** bits select the module. Consecutive addresses stay in the **same** bank (contiguous blocks per module) → good for fault isolation, poor for parallel sequential access.

```text
Low-order (4 modules): addr 0→M0, 1→M1, 2→M2, 3→M3, 4→M0 …
   (address % 4 = module)   ← consecutive words spread across banks
```

!!! trap "COMMON EXAM TRAP"
    For overlapping **sequential** access you want **low-order** interleaving (consecutive addresses go to different modules so they can be fetched in parallel). High-order interleaving keeps a contiguous chunk in one module — the opposite behaviour.

---

## 6.11 I/O Techniques & Interrupts

### The three ways a CPU moves data to/from a device

**1. Programmed I/O (polling).** The CPU repeatedly checks ("polls") the device status flag in a busy-wait loop and transfers each word itself.
- Simple hardware; **wastes CPU** entirely on waiting. Fine for tiny/slow devices.

**2. Interrupt-driven I/O.** The device raises an **interrupt** when ready; the CPU does other work meanwhile and only services the device on the interrupt.
- Far better CPU utilisation than polling, but the CPU still transfers **each word** (one interrupt per word/byte → high overhead for fast devices).

**3. Direct Memory Access (DMA).** A dedicated **DMA controller** transfers a whole block **directly** between device and memory without CPU involvement per word; it interrupts the CPU only **once** when the whole block is done.
- Best for high-speed bulk transfer (disk, network). CPU sets up (start address, count, direction) then is free.

| Method | Who transfers each word | CPU overhead | Interrupts per block of N words | Best for |
|--------|-------------------------|--------------|-------------------------------|----------|
| Programmed I/O | CPU (busy-wait) | Highest (100% busy) | 0 (no interrupts) | very slow/simple devices |
| Interrupt-driven | CPU (on interrupt) | Medium (N interrupts) | N | moderate-speed devices |
| DMA | DMA controller | Lowest | 1 | disks, high-speed bulk |

### DMA transfer modes
- **Burst (block) mode:** DMA seizes the bus and transfers the whole block at once (CPU stalled).
- **Cycle stealing:** DMA takes **one bus cycle** per word between CPU cycles — CPU slows slightly but keeps running.
- **Transparent/hidden:** DMA uses only cycles when the CPU isn't using the bus (no slowdown).

### Interrupts — concept & handling
An **interrupt** is a signal that diverts the CPU from its current program to a **Interrupt Service Routine (ISR)**. Steps:
```text
1. Device raises interrupt request.
2. CPU finishes the current instruction.
3. Save PC + status (PSW) on the stack.
4. Load PC with the ISR address (via interrupt vector).
5. Execute ISR (service the device).
6. Restore PC + PSW → return to interrupted program (RTI).
```

### Types of interrupt
| Classification | Examples |
|----------------|----------|
| **Hardware** | device signals (keyboard, timer, disk) |
| **Software (trap)** | system calls, `INT n` |
| **Maskable** | can be disabled by clearing the interrupt-enable flag |
| **Non-maskable (NMI)** | cannot be disabled (power fail, hardware fault) |
| **Internal (exception)** | divide-by-zero, page fault, illegal opcode |
| **External** | from I/O devices/timer |

### Vectored vs polled interrupts
- **Vectored:** the interrupting device supplies its ISR address (interrupt vector) directly → fast.
- **Polled/non-vectored:** a single common ISR polls each device to find who interrupted → slower.

### Priority & daisy chaining
When several devices interrupt at once, a **priority** scheme decides order. **Daisy chaining** wires devices in series; the one closest to the CPU has highest priority and passes the acknowledge signal down the chain only if it didn't request.

!!! important "IMPORTANT TO REMEMBER"
    - Polling → CPU busy-waits (0 interrupts). Interrupt-driven → 1 interrupt **per word**. DMA → 1 interrupt **per block**.
    - DMA lets the device talk to memory directly; CPU only sets up and gets a final interrupt.
    - NMI cannot be masked; maskable interrupts obey the interrupt-enable flag.
    - On an interrupt the CPU finishes the **current instruction** first, then saves PC + PSW.

!!! trap "COMMON EXAM TRAP"
    Interrupt-driven I/O still makes the **CPU copy every word** — it only removes the busy-waiting, not the per-word work. DMA is what removes the per-word CPU work. Don't say "interrupt-driven I/O transfers blocks without the CPU"; that's DMA.

---

## Quick Revision

!!! revision "QUICK REVISION"
    **Number systems**
    - `n` bits → 2ⁿ patterns; unsigned range 0…2ⁿ−1. 1 hex digit = 4 bits, 1 octal = 3 bits.
    - Decimal→base: divide, remainders bottom-up. Fraction: multiply, integer parts top-down.
    **Complements**
    - 2's comp = invert + 1. Range −2ⁿ⁻¹ … +(2ⁿ⁻¹−1) (asymmetric, one zero).
    - Signed value = −MSB·2ⁿ⁻¹ + rest. Overflow ⇔ carry-in≠carry-out at MSB.
    - BCD: each decimal digit in its own nibble; 1010–1111 illegal.
    **IEEE-754**
    - Single: 1+8+23, bias 127, 24-bit precision. Double: 1+11+52, bias 1023, 53-bit.
    - value = (−1)ᔆ·1.M·2^(E−bias). E=all1s,M=0 → ∞; E=all1s,M≠0 → NaN; E=0 → zero/denormal.
    **CPU**
    - Hardwired CU = fast/rigid (RISC); microprogrammed = flexible/slow (CISC). Horizontal=fast+big, vertical=slow+small.
    - PC = next instr; IR = current; MAR = address; MBR/MDR = data.
    **Instruction formats:** 0-addr(stack) → most instrs/shortest; 3-addr → fewest/longest.
    **Addressing:** immediate & register = no memory access; indirect = most accesses; indexed=arrays, relative=branches, base=records.
    **RISC vs CISC:** RISC fixed-length, load/store, hardwired, many regs, pipelines easily, larger code.
    **Pipeline**
    - Time = (k+n−1)·tₚ. Speedup = nk/(k+n−1) → k. Throughput → 1/tₚ.
    - Hazards: structural (resource), data (RAW, fix by forwarding; load-use still 1 stall), control (branch).
    **Cache**
    - AMAT = h·Tc + (1−h)·Tm. Offset=log2(block); index=log2(lines) direct, log2(lines/k) k-way; fully assoc has no index.
    - 3 C's: compulsory, capacity, conflict. Write-through vs write-back(dirty bit). LRU/FIFO/Random.
    **Memory hierarchy:** capacity↑ speed↓ cost↓ going down. Low-order interleaving = parallel sequential access.
    **I/O:** Programmed(poll, CPU busy) < Interrupt-driven(1 int/word) < DMA(1 int/block). NMI unmaskable.

---

## 10 Quick Revision Questions

1. **Q:** How many bits are needed to address 64 KB of byte-addressable memory?
   **A:** 64 KB = 2¹⁶ bytes → **16 bits**.

2. **Q:** What is the 2's complement of `0000` in 4 bits?
   **A:** invert → 1111, +1 → 1 0000, drop carry → **0000** (2's comp of 0 is 0).

3. **Q:** Single-precision IEEE-754 exponent bias?
   **A:** **127** (double = 1023).

4. **Q:** Which addressing mode makes no memory access for the operand?
   **A:** **Immediate** and **Register** modes.

5. **Q:** Ideal speedup of a k-stage pipeline as n → ∞?
   **A:** **k**.

6. **Q:** After forwarding, which hazard still needs a stall?
   **A:** **Load-use** data hazard (1 stall).

7. **Q:** In a 4-way set-associative cache with 1024 lines, how many sets?
   **A:** 1024 / 4 = **256 sets** (8 index bits).

8. **Q:** Which write policy needs a dirty bit?
   **A:** **Write-back**.

9. **Q:** How many interrupts does DMA generate to transfer a block of 512 words?
   **A:** **1** (one, at the end of the block).

10. **Q:** Low-order interleaving is best for what access pattern?
    **A:** **Sequential** access (consecutive addresses hit different banks → parallel).

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    Convert the hexadecimal number `2AF` to decimal.
    A. 683    B. 687    C. 703    D. 655

!!! solution "Solution"
    **Answer: B. 687.**
    2AF = 2·16² + A·16¹ + F·16⁰ = 2·256 + 10·16 + 15 = 512 + 160 + 15 = **687**.
    A (683) forgets 4, C and D use wrong digit values.
    *Exam takeaway:* Convert hex→decimal by positional weights 16², 16¹, 16⁰; A=10, F=15.

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    The 8-bit 2's complement representation of −1 is:
    A. 1000 0001    B. 1111 1110    C. 1111 1111    D. 0000 0001

!!! solution "Solution"
    **Answer: C. 1111 1111.**
    +1 = 0000 0001; invert = 1111 1110; +1 = **1111 1111**.
    A is signed-magnitude −1; B is 1's-complement −1; D is +1.
    *Exam takeaway:* In 2's complement −1 is all 1s, regardless of width.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    A number is stored in single-precision IEEE-754 as `0 10000001 01000000000000000000000`. Its decimal value is:
    A. 2.5    B. 5.0    C. 10.0    D. 1.25

!!! solution "Solution"
    **Answer: B. 5.0.**
    S=0 (+). E = 1000 0001 = 129, e = 129 − 127 = 2. Mantissa 1.01₂ = 1.25.
    value = 1.25 × 2² = 1.25 × 4 = **5.0**.
    A used exponent 1, C used exponent 3, D forgot the exponent entirely.
    *Exam takeaway:* value = 1.M × 2^(E−127); read the hidden 1 in front of the mantissa.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    Adding the 4-bit 2's-complement numbers 0110 (+6) and 0101 (+5) produces which condition?
    A. Correct result 1011    B. Overflow    C. Carry-out only, result valid    D. Result 0001

!!! solution "Solution"
    **Answer: B. Overflow.**
    0110 + 0101 = 1011 = −5 in 2's complement. Two **positive** operands gave a **negative** result → signed **overflow** (true 11 > max +7). No carry-out of MSB here, but carry-in to MSB (1) ≠ carry-out (0) → overflow confirmed.
    *Exam takeaway:* Same-sign operands with an opposite-sign result = overflow; carry-out alone is not the signed-error signal.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    A memory location 2000 contains the value 3000; location 3000 contains 4000; register R1 contains 3000. For `LOAD (2000)` using **indirect** addressing, the value loaded is:
    A. 2000    B. 3000    C. 4000    D. 5000

!!! solution "Solution"
    **Answer: C. 4000.**
    Indirect: EA = [2000] = 3000; operand = [3000] = **4000**. (Direct would give 3000; immediate would give 2000.)
    *Exam takeaway:* Single indirect = two memory reads: first for the address, second for the data.

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    A 5-stage pipeline with a 2 ns clock executes 1000 instructions with no stalls. Total time is:
    A. 2008 ns    B. 2010 ns    C. 10000 ns    D. 2018 ns

!!! solution "Solution"
    **Answer: A. 2008 ns.**
    Time = (k + n − 1)·tₚ = (5 + 1000 − 1) × 2 = 1004 × 2 = **2008 ns**.
    C (10000) is the non-pipelined time n·k·tₚ = 1000·5·2.
    *Exam takeaway:* Pipeline fill costs (k−1) extra cycles; use (k + n − 1)·tₚ.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    A direct-mapped cache has 512 lines of 32 bytes each; main memory is 32-bit addressable. The number of TAG bits is:
    A. 14    B. 18    C. 9    D. 5

!!! solution "Solution"
    **Answer: B. 18.**
    Offset = log2(32) = 5. Index = log2(512) = 9. Tag = 32 − 9 − 5 = **18**.
    A forgets the offset in the tag; C is the index; D is the offset.
    *Exam takeaway:* Tag = address bits − index bits − offset bits. Offset from block size, index from line count.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    Cache access time = 5 ns, main-memory access = 50 ns, hit ratio = 0.9. Using the simultaneous model, the average memory access time is:
    A. 9.5 ns    B. 5.0 ns    C. 45 ns    D. 50 ns

!!! solution "Solution"
    **Answer: A. 9.5 ns.**
    AMAT = h·Tc + (1−h)·Tm = 0.9(5) + 0.1(50) = 4.5 + 5.0 = **9.5 ns**.
    *Exam takeaway:* AMAT weights cache time by hit ratio and memory time by miss ratio; watch which model (simultaneous vs hierarchical) the question implies.

!!! question "Q9 [L3] [PYQ-INSPIRED]"
    A cache is 4-way set-associative, total 4096 lines, block size 16 bytes, 32-bit addresses. How many bits are used for the SET index?
    A. 12    B. 10    C. 8    D. 14

!!! solution "Solution"
    **Answer: B. 10.**
    Sets = lines / associativity = 4096 / 4 = 1024 = 2¹⁰ → **10** set-index bits. (Offset = log2 16 = 4; Tag = 32 − 10 − 4 = 18.)
    A treats it as direct-mapped (log2 4096 = 12).
    *Exam takeaway:* For k-way, index = log2(lines / k), **not** log2(lines).

!!! question "Q10 [L2] [PYQ-INSPIRED]"
    Which of the following statements about hardwired vs microprogrammed control is TRUE?
    A. Microprogrammed control is faster than hardwired.
    B. Hardwired control is easier to modify.
    C. Microprogrammed control uses a control memory of microinstructions.
    D. Hardwired control is typically used in CISC machines.

!!! solution "Solution"
    **Answer: C.** Microprogrammed control stores control signals as microinstructions in control memory (ROM).
    A is false (hardwired is faster). B is false (microprogrammed is easier to modify). D is false (hardwired → RISC).
    *Exam takeaway:* Hardwired = fast + rigid + RISC; microprogrammed = flexible + slow + CISC + control memory.

!!! question "Q11 [L3] [GATE PYQ — SUPPLEMENTARY]"
    In a pipelined processor, 25% of instructions are branches. Each branch causes a 3-cycle penalty. If the base CPI (no branch penalty) is 1, the effective CPI is:
    A. 1.25    B. 1.75    C. 3.00    D. 1.50

!!! solution "Solution"
    **Answer: B. 1.75.**
    Extra cycles per instruction = fraction × penalty = 0.25 × 3 = 0.75. Effective CPI = 1 + 0.75 = **1.75**.
    A used penalty 1; C ignored the fraction.
    *Exam takeaway:* Effective CPI = base CPI + Σ(event frequency × event penalty).

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    Which cache mapping scheme requires NO replacement algorithm?
    A. Fully associative    B. 2-way set-associative    C. Direct-mapped    D. 8-way set-associative

!!! solution "Solution"
    **Answer: C. Direct-mapped.**
    In direct mapping each block has exactly one possible line, so there is no choice to make on a miss — no replacement policy needed. All associative schemes need one (LRU/FIFO/…).
    *Exam takeaway:* Replacement policy is only meaningful when a block could go in more than one place.

!!! question "Q13 [L4] [PYQ-INSPIRED]"
    Consider the C fragment on a 32-bit little-endian machine:
    ```c
    unsigned char c = 250;
    c = c + 10;
    printf("%d", c);
    ```
    What is printed?
    A. 260    B. 4    C. 0    D. −4

!!! solution "Solution"
    **Answer: B. 4.**
    `unsigned char` holds 0–255 (8 bits). 250 + 10 = 260, which wraps mod 256: 260 − 256 = **4**. When passed to `printf("%d")` it is promoted to int 4.
    A ignores wraparound; C and D assume signed behaviour (unsigned never goes negative).
    *Exam takeaway:* Unsigned arithmetic wraps modulo 2ⁿ; an 8-bit unsigned overflow of 260 becomes 4, not UB.

!!! question "Q14 [L3] [PYQ-INSPIRED]"
    A DMA controller transfers 1 KB blocks. The device produces data at 4 MB/s. Compared to interrupt-driven I/O (1 interrupt per byte), DMA reduces the number of interrupts per second by a factor of approximately:
    A. 1    B. 8    C. 1024    D. 4,000,000

!!! solution "Solution"
    **Answer: C. 1024.**
    Interrupt-driven: 1 interrupt per byte. DMA: 1 interrupt per 1 KB (1024-byte) block. So interrupts drop by a factor of **1024** (per byte → per 1024 bytes).
    D is the raw data rate, not the ratio.
    *Exam takeaway:* DMA's win is one interrupt per *block*; the reduction factor equals the block size in words/bytes handled per interrupt.

!!! question "Q15 [L2] [PYQ-INSPIRED]"
    The binary number 11011.101 in decimal is:
    A. 27.625    B. 27.5    C. 26.625    D. 27.375

!!! solution "Solution"
    **Answer: A. 27.625.**
    Integer 11011 = 16+8+0+2+1 = 27. Fraction .101 = 1/2 + 0/4 + 1/8 = 0.5 + 0.125 = 0.625. Total = **27.625**.
    *Exam takeaway:* Fractional binary weights are 2⁻¹=0.5, 2⁻²=0.25, 2⁻³=0.125.

!!! question "Q16 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A processor has a 5-stage pipeline. Without pipelining, one instruction takes 5 cycles. Due to hazards, the pipeline achieves a CPI of 1.5. The speedup over the non-pipelined design is:
    A. 5.0    B. 3.33    C. 1.5    D. 2.5

!!! solution "Solution"
    **Answer: B. 3.33.**
    Non-pipelined CPI = 5, pipelined effective CPI = 1.5. Speedup = 5 / 1.5 = **3.33**.
    A is the ideal (hazard-free) speedup.
    *Exam takeaway:* Real speedup = (non-pipelined CPI) / (pipelined effective CPI); hazards raise the denominator above 1.

!!! question "Q17 [L4] [PYQ-INSPIRED]"
    Two instructions:
    ```text
    I1: LOAD R1, 0(R2)   ; R1 ← Mem[R2]
    I2: ADD  R3, R1, R4  ; R3 ← R1 + R4
    ```
    In a standard 5-stage pipeline WITH full forwarding, how many stall cycles are required between I1 and I2?
    A. 0    B. 1    C. 2    D. 3

!!! solution "Solution"
    **Answer: B. 1.**
    This is a **load-use** hazard. The loaded value R1 is available only at the **end of MEM** (cycle 4 for I1), but I2 needs it at the start of its EX. Even with forwarding, exactly **one** stall (bubble) is required.
    A ignores that loads produce their value one stage later than ALU ops; C/D over-count.
    *Exam takeaway:* Forwarding removes ALU-to-ALU RAW stalls entirely, but a load followed immediately by a dependent instruction still costs **one** stall.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    A byte-addressable computer has a 1 MB main memory and 4-word blocks, each word 4 bytes. How many blocks does main memory contain?
    A. 65536    B. 262144    C. 256    D. 16384

!!! solution "Solution"
    **Answer: A. 65536.**
    Block size = 4 words × 4 bytes = 16 bytes. Main memory = 1 MB = 2²⁰ bytes. Blocks = 2²⁰ / 16 = 2²⁰ / 2⁴ = 2¹⁶ = **65536**.
    B is the number of words; D and C use wrong block sizes.
    *Exam takeaway:* Number of blocks = memory size / block size (in the same units — convert words to bytes first).

!!! question "Q19 [L1] [PYQ-INSPIRED]"
    Which register always holds the address of the NEXT instruction to be executed?
    A. IR    B. MAR    C. PC    D. MBR

!!! solution "Solution"
    **Answer: C. PC (Program Counter).**
    IR holds the current instruction; MAR holds the address of the memory word being accessed; MBR holds data in transit.
    *Exam takeaway:* PC = pointer to next instruction; IR = current instruction being decoded/executed.

!!! question "Q20 [L4] [PYQ-INSPIRED]"
    Statement I: In write-through caching, main memory always has the up-to-date value.
    Statement II: Write-back caching requires a dirty bit per line.
    A. Both true, II explains a design that keeps I false for write-back
    B. Both statements are false
    C. Statement I true, Statement II false
    D. Both statements are true

!!! solution "Solution"
    **Answer: D. Both statements are true.**
    Write-through updates memory on every write, so memory is always current (I true). Write-back defers memory updates and uses a **dirty bit** to know which evicted lines must be flushed (II true). The statements describe two different, both-correct policies.
    *Exam takeaway:* Write-through = memory always consistent, more traffic; write-back = faster, needs a dirty bit and delayed flush.

!!! question "Q21 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A machine has 16-bit instructions and needs to support 32 two-address instructions of the form `OP R1, R2`, where each register field is 4 bits. How many bits remain for the opcode, and is 32 achievable?
    A. 8 bits, yes    B. 8 bits, no    C. 4 bits, no    D. 6 bits, yes

!!! solution "Solution"
    **Answer: A. 8 bits, yes.**
    Two register fields use 4 + 4 = 8 bits. Remaining = 16 − 8 = **8 bits** for opcode → 2⁸ = 256 possible opcodes, far more than the 32 required. So yes, 32 is achievable.
    *Exam takeaway:* Instruction length = opcode bits + all operand-field bits; solve for the leftover and compare 2^(opcode bits) to the count needed.

!!! question "Q22 [L2] [PYQ-INSPIRED]"
    Which of these is a valid BCD representation of the decimal number 47?
    A. 0010 1111    B. 0100 0111    C. 0101 1100    D. 0010 1001

!!! solution "Solution"
    **Answer: B. 0100 0111.**
    BCD encodes each decimal digit separately: 4 → 0100, 7 → 0111 → **0100 0111**. A is pure binary of 47 padded (0010 1111), which is *not* BCD. C and D encode wrong digits.
    *Exam takeaway:* BCD ≠ binary. Encode digit-by-digit; each nibble is 0000–1001 only.

!!! question "Q23 [L4] [PYQ-INSPIRED]"
    A cache has 64 lines, is 4-way set-associative, and uses LRU. A program accesses blocks that all map to set 0 in the sequence: 1, 2, 3, 4, 1, 5, 2. Assuming the set starts empty, how many of these 7 accesses are HITS?
    A. 1    B. 2    C. 3    D. 0

!!! solution "Solution"
    **Answer: A. 1.**
    Set 0 holds 4 lines. Trace (LRU order shown left = most recent):
    ```text
    access 1: miss  → [1]
    access 2: miss  → [2,1]
    access 3: miss  → [3,2,1]
    access 4: miss  → [4,3,2,1]   (set full)
    access 1: HIT   → [1,4,3,2]   (1 was present)
    access 5: miss  → evict LRU=2 → [5,1,4,3]
    access 2: miss  → 2 was evicted → [2,5,1,4]
    ```
    Only the second access to block 1 hits → **1 hit**.
    *Exam takeaway:* With LRU, hand-trace the recency order; a block re-referenced before it becomes the least-recently-used survives.

!!! question "Q24 [L2] [PYQ-INSPIRED]"
    In interrupt-driven I/O, when an interrupt occurs the CPU first:
    A. Immediately jumps to the ISR mid-instruction
    B. Completes the current instruction, then saves PC and status
    C. Disables the clock
    D. Transfers the whole data block via DMA

!!! solution "Solution"
    **Answer: B.** The CPU finishes the **currently executing instruction** (instructions are atomic w.r.t. interrupts), then pushes PC and PSW before vectoring to the ISR.
    A is wrong (interrupts are checked at instruction boundaries); D describes DMA, a different mechanism.
    *Exam takeaway:* Interrupts are honoured at instruction boundaries; context (PC + flags) is saved before the ISR runs.

!!! question "Q25 [L5] [PYQ-INSPIRED]"
    A machine has a 2-level cache. L1: hit time 1 ns, hit ratio 0.95. L2: hit time 10 ns, **local** hit ratio 0.80. Main memory: 100 ns. Using the hierarchical model, the average memory access time is:
    A. 4.0 ns    B. 2.5 ns    C. 1.95 ns    D. 5.0 ns

!!! solution "Solution"
    **Answer: B. 2.5 ns.**
    Expand the hierarchy outward — each level's miss probability multiplies the next level's cost:
    ```text
    AMAT = TL1 + (1 − hL1)·[ TL2 + (1 − hL2)·Tmem ]
         = 1 + 0.05·[ 10 + 0.20·100 ]
         = 1 + 0.05·[ 10 + 20 ]
         = 1 + 0.05·30
         = 1 + 1.5
         = 2.5 ns
    ```
    C ignores the L2/memory penalty; A and D over-weight the misses.
    *Exam takeaway:* For multi-level caches expand outward — the L1 miss ratio (0.05) gates the entire L2+memory cost, which is why AMAT stays close to the L1 hit time.

!!! question "Q26 [L3] [PYQ-INSPIRED]"
    Convert decimal 0.6875 to binary.
    A. 0.1011    B. 0.1101    C. 0.1010    D. 0.1111

!!! solution "Solution"
    **Answer: A. 0.1011.**
    ```text
    0.6875 × 2 = 1.375 → 1
    0.375  × 2 = 0.75  → 0
    0.75   × 2 = 1.5   → 1
    0.5    × 2 = 1.0   → 1  (stop)
    → 0.1011
    Check: 0.5 + 0.125 + 0.0625 = 0.6875 ✓
    ```
    *Exam takeaway:* Fraction→binary: multiply by 2, read the integer parts **top to bottom**.

!!! question "Q27 [L4] [PYQ-INSPIRED]"
    A pipeline has stage delays 2, 3, 4, 3, 2 ns and each latch adds 1 ns. The maximum clock frequency is:
    A. 200 MHz    B. 250 MHz    C. 333 MHz    D. 100 MHz

!!! solution "Solution"
    **Answer: A. 200 MHz.**
    Clock period is set by the slowest stage + latch = 4 + 1 = 5 ns. Frequency = 1 / 5 ns = 1 / (5×10⁻⁹) = **200 MHz**.
    B ignores the latch (1/4 ns = 250 MHz); the bottleneck is the longest stage.
    *Exam takeaway:* Pipeline clock = (slowest stage delay + latch delay); frequency = 1 / that period. Unbalanced stages waste throughput.

!!! question "Q28 [L2] [PYQ-INSPIRED]"
    Which is NOT a characteristic of RISC architecture?
    A. Fixed-length instructions
    B. Large number of addressing modes
    C. Load/store architecture
    D. Hardwired control unit

!!! solution "Solution"
    **Answer: B.** RISC uses a **few, simple** addressing modes — "large number of addressing modes" is a CISC trait. A, C, D are all RISC characteristics.
    *Exam takeaway:* RISC = fixed length, few addressing modes, load/store, hardwired control, many registers.

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Main memory is 4-way low-order interleaved. A cache line fill reads 8 consecutive words. If one memory module access takes 8 ns and modules can overlap, roughly how long to fetch all 8 words (ignoring bus transfer)?
    A. 64 ns    B. 16 ns    C. 24 ns    D. 8 ns

!!! solution "Solution"
    **Answer: B. 16 ns.**
    With 4 modules and low-order interleaving, 4 consecutive words are fetched in parallel per 8 ns "wave." 8 words = 2 waves × 8 ns = **16 ns**. Without interleaving it would be 8 × 8 = 64 ns.
    *Exam takeaway:* m-way low-order interleaving fetches m consecutive words per memory-cycle; time ≈ ⌈words/m⌉ × cycle.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    Assertion (A): In 2's complement, subtraction can be performed using only an adder.
    Reason (R): The 2's complement of the subtrahend, when added, gives the correct difference with the final carry discarded.
    A. Both A and R true, R is the correct explanation of A
    B. Both true, R is NOT the correct explanation
    C. A true, R false
    D. A false, R true

!!! solution "Solution"
    **Answer: A.** A is true — 2's complement lets one adder do both add and subtract. R is true and precisely explains *why*: X − Y = X + (2's complement of Y), and the carry out of the MSB is discarded, leaving the correct result (barring overflow).
    *Exam takeaway:* The single greatest advantage of 2's complement is unified add/subtract hardware — subtract = add the complement, drop the carry.

!!! question "Q31 [L4] [PYQ-INSPIRED]"
    A machine has 12-bit instructions with an **expanding opcode**. Each of the two register operands is 3 bits wide. The machine supports exactly 4 two-operand instructions of the form `OP R1, R2`. Every remaining bit pattern is used for **zero-operand** instructions (which use all 12 bits as opcode). How many zero-operand instructions can be encoded?
    A. 60    B. 256    C. 3840    D. 4032

!!! solution "Solution"
    **Answer: C. 3840.**
    Count total bit patterns and subtract those consumed by the two-operand format:
    ```text
    Total 12-bit patterns          = 2¹² = 4096
    Each two-operand instruction fixes its opcode and varies two 3-bit
    register fields → 2³ × 2³ = 64 patterns each.
    4 two-operand instructions consume = 4 × 64 = 256 patterns.
    Remaining patterns for zero-operand = 4096 − 256 = 3840.
    (Each zero-operand instruction is one distinct 12-bit code.)
    ```
    Cross-check by the prefix method: the two-operand opcode field is 12 − 6 = 6 bits (64 prefixes); reserve 4, leaving 60 free prefixes; each free prefix has 6 spare bits → 60 × 2⁶ = 60 × 64 = **3840**. Both methods agree.
    A is just the free prefix count; B is the patterns consumed, not remaining.
    *Exam takeaway:* Expanding-opcode = total patterns − patterns eaten by wider-operand formats. A two-operand instruction consumes (register-field combinations) patterns; a zero-operand instruction consumes exactly one.

!!! question "Q32 [L2] [PYQ-INSPIRED]"
    The main advantage of set-associative mapping over direct mapping is:
    A. It needs no tag bits
    B. It reduces conflict misses
    C. It removes compulsory misses
    D. It requires less hardware

!!! solution "Solution"
    **Answer: B.** Allowing a block to sit in any of k lines within a set reduces **conflict misses** compared to a single fixed line. It cannot remove compulsory (cold) misses (C false), still needs tags (A false), and needs *more* comparators than direct mapping (D false).
    *Exam takeaway:* Associativity attacks **conflict** misses; capacity misses shrink only with a bigger cache; compulsory misses need prefetching.

!!! question "Q33 [L3] [PYQ-INSPIRED]"
    A CPU without cache accesses memory in 100 ns. With a cache (10 ns) added, the hit ratio is 0.90. What speedup does the cache give (simultaneous model)?
    A. ~2.6×    B. ~5.3×    C. ~10×    D. ~1.9×

!!! solution "Solution"
    **Answer: B. ~5.3×.**
    ```text
    AMAT = h·Tc + (1−h)·Tm = 0.90(10) + 0.10(100) = 9 + 10 = 19 ns
    Speedup = old time / AMAT = 100 / 19 = 5.26× ≈ 5.3×
    ```
    C (10×) would need a 100% hit ratio; the misses drag the speedup down.
    *Exam takeaway:* Cache speedup = (memory-only access time) / (AMAT with cache). Compute AMAT first, then divide.

!!! question "Q34 [L1] [PYQ-INSPIRED]"
    How many 1's are there in the binary representation of the decimal number 255?
    A. 7    B. 8    C. 9    D. 4

!!! solution "Solution"
    **Answer: B. 8.**
    255 = 2⁸ − 1 = 1111 1111 → eight 1's.
    *Exam takeaway:* 2ⁿ − 1 is always n consecutive 1's in binary (all-ones pattern).

!!! question "Q35 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A program has 1,000,000 instructions. On a pipeline, 15% are loads (each with 0.5 average stall cycles), 20% are branches (each with 1 average stall cycle), and base CPI is 1. Clock = 1 GHz. Total execution time is:
    A. 1.35 ms    B. 1.275 ms    C. 1.0 ms    D. 1.5 ms

!!! solution "Solution"
    **Answer: B. 1.275 ms.**
    ```text
    Load stalls   = 0.15 × 0.5 = 0.075 cycles/instr
    Branch stalls = 0.20 × 1.0 = 0.200 cycles/instr
    Effective CPI = 1 + 0.075 + 0.200 = 1.275
    Total cycles  = 1,000,000 × 1.275 = 1,275,000
    Time = cycles / freq = 1,275,000 / 1×10⁹ = 1.275 × 10⁻³ s = 1.275 ms
    ```
    *Exam takeaway:* Effective CPI = 1 + Σ(freqᵢ × penaltyᵢ); time = instructions × CPI / clock frequency.
