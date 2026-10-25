# CHAPTER 12 — C++ PROGRAMMING

C++ is the language that ISRO (and most CS exams) uses to test whether you *really* understand how objects, memory, and dispatch work — not just syntax. This chapter builds C++ from first principles: we start with what C++ adds on top of C, then construct the object model (classes, constructors, `this`, static members), then the three pillars — encapsulation, inheritance, and polymorphism — with full attention to the vtable and binding, and finish with references, templates, the STL, exceptions, and namespaces. Every major idea is taught with intuition, terminology, comparison tables, worked traces, exam traps, and fully-solved MCQs. If you master construction/destruction order and virtual dispatch from this chapter alone, you will comfortably clear the C++ portion of Part A.

---

## 12.1 From C to C++

### What is it?

C++ began (1979, Bjarne Stroustrup) as "C with Classes." It is a **superset of C** (very nearly — almost every valid C program is a valid C++ program) that adds **object-oriented programming**, **generic programming (templates)**, **stronger type checking**, and a large **standard library (STL)**.

### Why do we need it?

C is a *procedural* language: data (structs) and the functions that act on that data are separate and unprotected. In large programs this becomes unmanageable — any function can corrupt any data, and there is no built-in way to model "a Stack" as a self-contained thing with its own rules. C++ lets you **bundle data with the functions that operate on it** (encapsulation) and **build new types that behave like built-in types**.

### Intuition / analogy

Think of C as giving you a pile of bricks and tools scattered on the floor. C++ gives you the same bricks but lets you build **labelled toolboxes** (objects) where the right tools live inside the box with the right materials, and the box decides who is allowed to open which drawer.

### Core differences — C vs C++

| Feature | C | C++ |
|---|---|---|
| Paradigm | Procedural | Multi-paradigm (procedural + OOP + generic) |
| Data + functions | Separate | Bundled in classes |
| Data hiding | None (all struct members public) | `private`/`protected`/`public` |
| Function overloading | No | Yes |
| Default arguments | No | Yes |
| References | No (only pointers) | Yes (`int&`) |
| Dynamic memory | `malloc`/`free` | `new`/`delete` (also `malloc`/`free`) |
| I/O | `printf`/`scanf` | `cin`/`cout` (type-safe streams) |
| `struct` default access | public | public (but *can* have methods) |
| Namespaces | No | Yes |
| Templates / generics | No | Yes |
| Exception handling | No (only `errno`, `setjmp`) | `try`/`catch`/`throw` |
| `const` in global scope | External linkage | Internal linkage by default |
| Empty struct size | 0 (implementation) | 1 byte (guaranteed distinct addresses) |
| `void*` implicit conversion | Allowed (`int* p = malloc(...)`) | **Not** allowed (needs cast) |

### Important terminology

- **Encapsulation** — bundling data and methods together, hiding internal state.
- **Abstraction** — exposing *what* an object does while hiding *how*.
- **Inheritance** — deriving a new class from an existing one, reusing its members.
- **Polymorphism** — "one interface, many forms"; the same call behaves differently by object type.
- **Class** — a user-defined type (blueprint). **Object** — an instance of a class.

!!! important "IMPORTANT TO REMEMBER"
    - `new`/`delete` call **constructors/destructors**; `malloc`/`free` do **not**.
    - In C, `sizeof('A')` is `sizeof(int)` (4); in C++, `sizeof('A')` is `sizeof(char)` (**1**) — character literals are `int` in C but `char` in C++.
    - In C++ a `struct` and a `class` are identical except default access: `struct` members are **public** by default, `class` members are **private** by default.

!!! trap "COMMON EXAM TRAP"
    "C++ is a pure OOP language." **False.** C++ is *multi-paradigm* — you can write plain C-style procedural code with no classes at all. Pure OOP languages (like Smalltalk) force everything to be an object; C++ does not. Also, `main()`'s return type must be `int` in C++ (implicit `int` is not allowed, unlike old C).

---

## 12.2 Classes and Objects, Access Specifiers

### What is it?

A **class** groups **data members** (attributes) and **member functions** (methods). An **object** is a concrete variable of that class type. Access specifiers control who can touch each member.

### Access specifiers

| Specifier | Accessible from | Typical use |
|---|---|---|
| `private` | Only the class's own members and its `friend`s | Implementation details / raw data |
| `protected` | The class itself, its `friend`s, and **derived classes** | Data shared with subclasses |
| `public` | Everyone | The interface (API) |

Default access: `class` → `private`, `struct` → `public`.

### Worked example

```cpp
#include <iostream>
using namespace std;

class Rectangle {
private:
    int length, breadth;              // data hidden
public:
    void set(int l, int b) {          // setter (interface)
        length = l; breadth = b;
    }
    int area() const {                // const method: promises not to modify
        return length * breadth;
    }
};

int main() {
    Rectangle r;                      // object
    r.set(4, 5);
    cout << r.area();                 // 20
    // r.length = 9;                  // ERROR: length is private
}
```

Output: `20`.

### Terminology

- **Member function** — a function declared inside a class.
- **`const` member function** — declared `int area() const;`, may not modify the object; can be called on `const` objects.
- **Inline function** — a member defined *inside* the class body is implicitly `inline` (compiler may substitute the body at the call site).
- **Scope resolution operator `::`** — defines a member outside the class: `int Rectangle::area() const { ... }`.

!!! important "IMPORTANT TO REMEMBER"
    - Member *functions* are stored **once** for the class, not per object. Only **non-static data members** occupy space in each object.
    - `sizeof(object)` counts only non-static data members (plus padding, plus a vptr if the class is polymorphic). Member functions and static members add **nothing** to object size.

!!! trap "COMMON EXAM TRAP"
    An **empty class** has size **1** (not 0) in C++, so that two distinct objects get distinct addresses. Add one `int` and it becomes 4. Add a virtual function and a hidden **vptr** (typically 8 bytes on 64-bit) appears.

---

## 12.3 Constructors and Destructors

### What is it?

A **constructor** is a special member function, **same name as the class, no return type** (not even `void`), that runs automatically when an object is created to initialise it. A **destructor** (`~ClassName()`, no arguments, no return type) runs automatically when the object is destroyed, to release resources.

### Why do we need them?

Uninitialised objects are a bug source. Constructors guarantee an object starts in a valid state; destructors guarantee cleanup (freeing memory, closing files) happens deterministically.

### Types of constructors

| Type | Signature | When called |
|---|---|---|
| **Default** | `Point()` | `Point p;` — no arguments |
| **Parameterised** | `Point(int x, int y)` | `Point p(2,3);` |
| **Copy** | `Point(const Point& other)` | `Point q = p;` / pass-by-value / return-by-value |
| **(C++11) Move** | `Point(Point&& other)` | initialised from a temporary (rvalue) |

If you write **no** constructor, the compiler supplies a default constructor. If you write **any** constructor, the compiler no longer supplies the default one (a common bug).

### Copy constructor — the deep vs shallow trap

The compiler-generated copy constructor does a **member-wise (shallow) copy**. If a member is a raw pointer, both objects end up pointing to the **same** memory → double-free / dangling on destruction. You must write a copy constructor (and copy assignment, and destructor) — the **Rule of Three**.

```cpp
class Str {
    char* p;
public:
    Str(const char* s) { p = new char[strlen(s)+1]; strcpy(p, s); }
    Str(const Str& o) {                 // DEEP copy constructor
        p = new char[strlen(o.p)+1];
        strcpy(p, o.p);
    }
    ~Str() { delete[] p; }
};
```

### Order of construction and destruction

**Rules (memorise):**
1. Within one object, **base class** constructors run **before** derived; members are constructed in **declaration order** (not the order listed in the initializer list).
2. Destructors run in the **exact reverse** order of constructors.
3. For several objects, they are destroyed in **reverse order of creation** (LIFO) when the scope ends.

```text
Construction:  Base  ->  Members (in declaration order)  ->  Derived body
Destruction:   Derived body  ->  Members (reverse)  ->  Base
```

### Worked example — trace the order

```cpp
#include <iostream>
using namespace std;
struct A { A(){cout<<"A ";} ~A(){cout<<"~A ";} };
struct B { B(){cout<<"B ";} ~B(){cout<<"~B ";} };
struct C : A {                 // C inherits A
    B b;                       // member
    C(){cout<<"C ";}
    ~C(){cout<<"~C ";}
};
int main(){ C c; }
```

Trace: build `c` → base `A` first (`A`), then member `b` (`B`), then `C`'s body (`C`). Destruction reverses: `~C`, then member `~B`, then base `~A`.

**Output:** `A B C ~C ~B ~A`

### Member initializer list

```cpp
class Point {
    const int x;          // const & references MUST be initialised in the list
    int& r;
public:
    Point(int a, int& b) : x(a), r(b) { }   // initializer list
};
```

`const` members, reference members, and base/member objects without a default constructor **must** be initialised in the initializer list — you cannot assign to them in the body.

!!! important "IMPORTANT TO REMEMBER"
    - Constructor: no return type; can be overloaded. Destructor: no return type, **no parameters**, cannot be overloaded (exactly one per class).
    - Members are initialised in **declaration order**, regardless of the order you write them in the initializer list. Reordering the list does **not** change the actual order (compilers warn).
    - **Rule of Three**: if you need a custom destructor, copy constructor, *or* copy assignment, you almost certainly need all three. (Rule of Five adds move ctor + move assignment.)

!!! trap "COMMON EXAM TRAP"
    A copy constructor **must** take its parameter by **reference** (`const T&`). If it took the parameter *by value*, calling it would require copying the argument, which would call the copy constructor... infinite recursion. The compiler forbids `T(T other)`.

!!! trap "COMMON EXAM TRAP"
    **Return Value Optimization (RVO)** may *elide* copy constructor calls. Modern compilers (and C++17 mandatory copy elision for prvalues) can skip the copy when returning a temporary, so a printed count of "copies" can be lower than naive counting suggests. Exam questions usually assume **no elision** unless they say "with copy elision" — read carefully; if they print inside the copy constructor and expect it, they assume no elision.

---

## 12.4 The `this` Pointer

### What is it?

Inside a non-static member function, `this` is an implicit pointer to the object the function was called on. Its type in a method of class `T` is `T* const` (a const pointer), and `const T* const` in a `const` method.

### Why do we need it?

1. To disambiguate a member from a parameter of the same name (`this->x = x;`).
2. To return the object itself for **method chaining** (`return *this;`).
3. To pass the current object to another function.

```cpp
class Counter {
    int n = 0;
public:
    Counter& inc() { ++n; return *this; }   // chaining
    int get() const { return n; }
};
// c.inc().inc().inc();  -> n == 3
```

!!! important "IMPORTANT TO REMEMBER"
    - `this` exists only in **non-static** member functions. Static members have no `this` (they belong to the class, not an object).
    - `this` is an **rvalue** (you cannot assign to `this` itself), and it is never null in well-defined programs — calling a method through a null pointer is undefined behaviour even if the method doesn't dereference `this`.

---

## 12.5 Static Members

### What is it?

A **static data member** is shared by *all* objects of the class — there is exactly **one** copy for the entire class, not one per object. A **static member function** can be called without any object and can access only static members (it has no `this`).

### Why do we need it?

To model class-wide state — e.g. "how many objects currently exist," a shared configuration, or a factory counter.

```cpp
#include <iostream>
using namespace std;
class Widget {
    static int count;                 // declaration
public:
    Widget()  { ++count; }
    ~Widget() { --count; }
    static int howMany() { return count; }  // no 'this'
};
int Widget::count = 0;                 // DEFINITION (once, outside class)

int main(){
    Widget a, b;
    { Widget c; cout << Widget::howMany() << " "; }  // 3
    cout << Widget::howMany();                        // 2 (c destroyed)
}
```

**Output:** `3 2`

### Terminology / rules

- A non-`const`, non-`inline` static data member must be **defined once** outside the class (`int Widget::count = 0;`), else linker error.
- (C++17) `inline static int count = 0;` can be defined in-class.
- A `static const` **integral** member may be initialised in-class (`static const int MAX = 100;`).
- Static member functions are called as `ClassName::func()` or `object.func()`; they cannot be `const`, `virtual`, or `volatile`.

!!! trap "COMMON EXAM TRAP"
    A static data member is **not** part of `sizeof(object)`. Ten objects still share one `count`. Also, forgetting the out-of-class definition gives an **undefined reference / linker error**, not a compile error — the exam sometimes asks "why won't this link?"

---

## 12.6 `friend` Functions and Classes

### What is it?

A `friend` declaration grants a **non-member function** or **another class** access to the `private` and `protected` members of the class that declares the friendship.

### Why do we need it?

Sometimes an operation naturally sits *outside* a class but still needs its internals — classically **operator overloading** where the left operand is not your object (e.g. `cout << obj`), or a function that needs the internals of **two** classes.

```cpp
class Complex {
    double re, im;
public:
    Complex(double r, double i): re(r), im(i) {}
    friend Complex operator+(const Complex&, const Complex&);  // friend
    friend ostream& operator<<(ostream&, const Complex&);
};
Complex operator+(const Complex& a, const Complex& b){
    return Complex(a.re+b.re, a.im+b.im);      // touches private re/im
}
```

### Key properties (very examinable)

| Property | Fact |
|---|---|
| Symmetry | Friendship is **not** symmetric: A friend of B ≠ B friend of A. |
| Transitivity | **Not** transitive: friend of a friend is not a friend. |
| Inheritance | **Not** inherited: a base's friends are not the derived class's friends. |
| Is it a member? | A friend function is **not** a member; it has **no `this`**; called like a normal function. |
| Placement | Can be declared in `private` or `public` section — access section is irrelevant to friends. |

!!! important "IMPORTANT TO REMEMBER"
    - Friendship is *granted* by the class, not *taken* — it does not violate encapsulation because the class chooses its friends.
    - A friend function is called **without** the `object.` prefix and has no `this`.

!!! trap "COMMON EXAM TRAP"
    Because friendship is **not inherited and not transitive**, a common MCQ shows class C friend of B, B friend of A, and asks whether C can access A's privates. Answer: **No**.

---

## 12.7 Operator Overloading

### What is it?

Giving an operator (`+`, `<<`, `==`, `[]`, `()`, `++`, etc.) a custom meaning for your class, so objects can be used with familiar syntax.

### Rules and constraints

| Rule | Detail |
|---|---|
| Cannot create new operators | Only overload existing ones (no `**`). |
| Cannot overload these | `::` (scope), `.` (member access), `.*`, `?:` (ternary), `sizeof`, `typeid` |
| At least one operand | must be a user-defined type (can't redefine `int + int`). |
| Arity/precedence | cannot be changed — `*` stays binary/precedence-fixed. |
| Must be member | `=`, `[]`, `()`, `->` **must** be member functions. |
| Usually non-member | `<<`, `>>` (stream operators) — left operand is `ostream`, not your class. |

### Member vs non-member form

For a binary operator `a @ b`:
- **Member**: `a.operator@(b)` — the left operand is `*this`. Takes **one** parameter.
- **Non-member (often friend)**: `operator@(a, b)` — takes **two** parameters.

### Pre-increment vs post-increment

```cpp
class C {
    int v;
public:
    C(int x=0): v(x) {}
    C& operator++()    { ++v; return *this; }        // ++c  (prefix)
    C  operator++(int) { C tmp=*this; ++v; return tmp; } // c++ (postfix): dummy int
    int get() const { return v; }
};
```

The **`int` dummy parameter** distinguishes postfix from prefix. Prefix returns a reference (`C&`); postfix returns a **copy** of the old value (`C`, by value).

!!! important "IMPORTANT TO REMEMBER"
    - Prefix `++` returns by reference and is more efficient; postfix `++` must save and return an old copy.
    - Overload `<<` as a **non-member/friend** returning `ostream&` so you can chain `cout << a << b`.
    - Assignment `operator=` is auto-generated (shallow); overload it for pointer members (Rule of Three) and **return `*this` by reference**; guard against self-assignment (`if (this==&rhs) return *this;`).

!!! trap "COMMON EXAM TRAP"
    You **cannot** overload `&&`, `||`, or `,` and keep their short-circuit / sequencing behaviour — overloaded versions evaluate **both** operands (they become ordinary function calls). And `=`, `()`, `[]`, `->` **must** be members. A question showing `friend T& operator=(...)` is wrong: `=` cannot be a friend/non-member.

---

## 12.8 Inheritance

### What is it?

Inheritance builds a **derived (child) class** from a **base (parent) class**, reusing and extending it. Models an **"is-a"** relationship (a `Car` **is a** `Vehicle`).

### Types of inheritance

```text
Single:        A            Multilevel:   A            Multiple:  A   B
               |                          |                        \ /
               B                          B                         C
                                          |
Hierarchical:  A                          C
              / \
             B   C          Hybrid = combination of the above (can cause diamond)
```

| Type | Structure |
|---|---|
| **Single** | one base, one derived |
| **Multiple** | one derived, **two or more** bases |
| **Multilevel** | A → B → C (chain) |
| **Hierarchical** | one base, several derived |
| **Hybrid** | mix of the above |

### Access-specifier of inheritance

`class D : public B` controls how B's members appear inside D:

| Base member access | `public` inheritance | `protected` inheritance | `private` inheritance |
|---|---|---|---|
| public | public | protected | private |
| protected | protected | protected | private |
| private | **inaccessible** | **inaccessible** | **inaccessible** |

`private` members of the base are **never** directly accessible in the derived class (only via base's public/protected methods). Default inheritance access: `class` → `private`, `struct` → `public`.

### The diamond problem & virtual base classes

```text
        A            With plain multiple inheritance, D gets TWO copies of A
       / \           (one via B, one via C)  -> ambiguity, duplicated data.
      B   C
       \ /           Fix: make A a VIRTUAL base of B and C.
        D            Then D has exactly ONE shared A.
```

```cpp
class A { public: int x; };
class B : virtual public A {};     // virtual base
class C : virtual public A {};
class D : public B, public C {};   // ONE shared A
// D d; d.x = 5;   // OK, unambiguous
```

Without `virtual`, `d.x` is **ambiguous** and you must write `d.B::x` or `d.C::x`.

### Construction order with virtual bases (examinable subtlety)

The **most-derived** class is responsible for constructing the **virtual base**, and the virtual base is constructed **first of all**, before any non-virtual bases.

!!! important "IMPORTANT TO REMEMBER"
    - `private` inheritance models "implemented-in-terms-of," not "is-a." Rare in exams; `public` is the norm.
    - A base class pointer/reference can point to a derived object (upcasting) — always safe, implicit. Downcasting (base → derived) needs an explicit cast (`dynamic_cast` for safety with polymorphic types).
    - Virtual base classes solve the **diamond**: exactly one shared subobject.

!!! trap "COMMON EXAM TRAP"
    Constructors and destructors are **not inherited** (though C++11 lets you *inherit constructors* explicitly with `using Base::Base;`). Also, a derived object **can** be assigned to a base object but this causes **object slicing** — the derived-specific part is chopped off.

---

## 12.9 Polymorphism

Polymorphism = "many forms." Two kinds:

| Kind | Also called | Mechanism | Resolved at |
|---|---|---|---|
| **Compile-time** | Static / early binding | Function overloading, operator overloading, templates | Compile time |
| **Run-time** | Dynamic / late binding | Virtual functions (overriding) | Run time (via vtable) |

### 12.9.1 Function overloading (compile-time)

Same function name, **different parameter lists** (number/types/order). Return type alone does **not** overload.

```cpp
int  f(int);
double f(double);
int  f(int, int);
// int f(int);  double f(int);  <-- ERROR: differ only by return type
```

**Overload resolution** picks the best match: exact match > promotion (`char`→`int`, `float`→`double`) > standard conversion > user-defined conversion > ellipsis. Ambiguity → compile error.

### 12.9.2 Function overriding (run-time)

A derived class **redefines** a base class's **virtual** function with the **same signature**. Which version runs is decided by the **actual object type**, via a base pointer/reference.

### 12.9.3 Virtual functions and the vtable

```cpp
#include <iostream>
using namespace std;
struct Base {
    virtual void speak() { cout << "Base\n"; }   // virtual
    void greet()          { cout << "hi Base\n"; } // non-virtual
};
struct Derived : Base {
    void speak() override { cout << "Derived\n"; } // overrides
    void greet()          { cout << "hi Derived\n"; }
};
int main(){
    Base* p = new Derived;
    p->speak();   // Derived   <- virtual: dynamic dispatch on actual type
    p->greet();   // hi Base   <- non-virtual: static dispatch on pointer type
    delete p;
}
```

**How it works — the vtable:** A class with any virtual function gets a hidden **virtual table (vtable)** — an array of function pointers, one per virtual function. Each object gets a hidden **vptr** pointing to its class's vtable. A virtual call `p->speak()` is compiled as "look up slot for `speak` in the vtable that `p`'s vptr points to, then call it" — so the *object's* class decides, not the pointer's type.

```text
Derived object                vtable of Derived
+----------------+           +--------------------------+
| vptr           |---------> | &Derived::speak          |
| (base members) |           +--------------------------+
| (derived data) |
+----------------+
```

### 12.9.4 Pure virtual functions & abstract classes

A **pure virtual function** has `= 0` and no (required) definition:

```cpp
struct Shape {
    virtual double area() const = 0;   // pure virtual
    virtual ~Shape() {}                 // virtual destructor!
};
```

A class with at least one pure virtual function is **abstract** — you **cannot instantiate** it (`Shape s;` is an error). It defines an **interface**; derived classes must override all pure virtuals to become **concrete** (instantiable). If a derived class fails to override even one, it too remains abstract.

### 12.9.5 Early vs late binding

| | Early (static) binding | Late (dynamic) binding |
|---|---|---|
| Decided at | Compile time | Run time |
| Applies to | Normal/overloaded/non-virtual calls, templates | `virtual` function calls via pointer/reference |
| Cost | Zero (direct call) | One indirection (vtable lookup) |
| Flexibility | Fixed | Runtime-selectable behaviour |

### Virtual destructor — critical

```cpp
struct Base { virtual ~Base(){ cout<<"~Base "; } };
struct Der : Base { ~Der(){ cout<<"~Der "; } };
Base* p = new Der;
delete p;     // with virtual ~Base: prints "~Der ~Base"; WITHOUT virtual: only "~Base" (UB, leak)
```

**Always make the base class destructor `virtual` when deleting derived objects through base pointers**, else only the base destructor runs → resource leak / undefined behaviour.

!!! important "IMPORTANT TO REMEMBER"
    - Only functions declared `virtual` in the base are dynamically dispatched. `virtual`-ness is **inherited**: once virtual in the base, it is virtual in all derived classes even without the keyword (but write `override` for safety).
    - Constructors can **never** be virtual. Destructors **should** be virtual in polymorphic base classes.
    - Static, non-member, and `inline`-only-in-effect functions are not (dynamically) virtual. A `virtual` function **can** be inlined only when the call is resolved statically (e.g. called on an object, not a pointer).
    - Calling a virtual function from inside a **constructor or destructor** uses the **current** class's version (the vptr is set stepwise), NOT the derived override.

!!! trap "COMMON EXAM TRAP"
    **Overloading vs Overriding vs Hiding:**
    - *Overload* — same scope, same name, different parameters.
    - *Override* — derived redefines a **virtual** base function, **same signature**.
    - *Hiding (shadowing)* — a derived function with the **same name** hides ALL base overloads of that name (different signature included), unless you write `using Base::f;`. This surprises people: `d.f(3.14)` may not call the base's `f(double)` if the derived declares any `f`.

!!! trap "COMMON EXAM TRAP"
    **Default arguments are bound statically** even for virtual functions. If base declares `virtual void f(int x=10)` and derived overrides `void f(int x=20)`, then `basePtr->f()` calls **Derived::f** (dynamic) but with `x = 10` (default taken from the **static** type `Base`). Output uses Derived's body but Base's default. Extremely common trick question.

---

## 12.10 References vs Pointers

### What is a reference?

A **reference** is an **alias** for an existing variable. `int& r = x;` makes `r` another name for `x` — modifying `r` modifies `x`.

### References vs Pointers

| Aspect | Reference `int& r` | Pointer `int* p` |
|---|---|---|
| Can be null? | No (must bind to an object) | Yes (`nullptr`) |
| Reseat/reassign to another object? | No — bound for life | Yes |
| Must be initialised? | **Yes** at declaration | No |
| Syntax to use | `r` (like the variable) | `*p` to deref, `p` for address |
| Own memory / address? | Conceptually an alias (usually no separate storage) | Yes, a variable holding an address |
| Arithmetic? | No | Yes (`p+1`) |
| Levels of indirection | One | Many (`int** pp`) |

### Why references?

- **Pass-by-reference** without pointer syntax; **avoid copying** large objects with `const T&`.
- Enable operator overloading return semantics and range-based for.

```cpp
void inc(int& n){ ++n; }        // caller's variable changes
void inc(int* p){ ++(*p); }     // same, pointer version
```

!!! important "IMPORTANT TO REMEMBER"
    - A reference must be initialised and can never be rebound. A `const` reference can bind to a **temporary** and extend its lifetime: `const int& r = 5;` is legal; `int& r = 5;` is **not**.
    - Prefer `const T&` parameters for read-only large objects (no copy, no accidental modification).

!!! trap "COMMON EXAM TRAP"
    There is **no** "null reference" and no "reference to a reference" (`int& &` is illegal; references don't nest — but reference collapsing in templates yields a single reference). Returning a reference to a **local** variable is a dangling-reference bug (UB).

---

## 12.11 Templates

### What is it?

Templates enable **generic programming** — writing a function or class once that works for **any** type, with the type filled in at compile time. This is **compile-time polymorphism**.

### Function template

```cpp
template <typename T>
T maxOf(T a, T b){ return (a > b) ? a : b; }

maxOf(3, 7);        // T = int  -> 7
maxOf(2.5, 1.1);    // T = double -> 2.5
maxOf<char>('a','z'); // explicit T = char -> 'z'
```

The compiler **instantiates** a separate concrete function for each type used (code is generated at compile time — this is why template code lives in headers).

### Class template

```cpp
template <typename T>
class Stack {
    T data[100];
    int top = -1;
public:
    void push(T x){ data[++top] = x; }
    T    pop()    { return data[top--]; }
    bool empty() const { return top < 0; }
};
Stack<int> si;  Stack<string> ss;    // two distinct instantiations
```

### Terminology

- **Template parameter** — `typename T` (or `class T`, identical meaning here). Can also be a **non-type** parameter: `template<int N> class Array { int a[N]; };`.
- **Instantiation** — generating concrete code for specific arguments.
- **Specialization** — a custom version for a particular type: `template<> class Stack<bool> { ... };`.

!!! important "IMPORTANT TO REMEMBER"
    - `template <class T>` and `template <typename T>` are equivalent.
    - Templates are resolved at **compile time** (static polymorphism) — zero runtime cost, but code bloat (one copy per type). Virtual functions are **runtime** polymorphism (one copy, vtable indirection).
    - Non-type template parameters must be compile-time constants (integers, pointers, enums), not, e.g., a `double` (pre-C++20) or a runtime value.

!!! trap "COMMON EXAM TRAP"
    Template definitions generally must be in **headers**, not `.cpp` files, because the compiler needs the full definition to instantiate at each use site — otherwise you get **linker errors**. This is a favourite "why does this not link?" question.

---

## 12.12 STL Basics

The **Standard Template Library** = **containers** + **iterators** + **algorithms** + **function objects**, all templated.

### Container quick table

| Container | Underlying structure | Access | Ordered? | Duplicates? | Typical complexity |
|---|---|---|---|---|---|
| `vector<T>` | dynamic array | random `[]` O(1) | insertion order | yes | push_back amortised O(1); insert middle O(n) |
| `list<T>` | doubly linked list | sequential | insertion order | yes | insert/erase O(1) with iterator |
| `deque<T>` | segmented array | random O(1) | insertion order | yes | push front/back O(1) |
| `set<T>` | balanced BST (RB-tree) | no `[]` | **sorted** | **no** | insert/find/erase O(log n) |
| `multiset<T>` | RB-tree | — | sorted | yes | O(log n) |
| `map<K,V>` | RB-tree | `[]` by key | **sorted by key** | keys unique | O(log n) |
| `unordered_map<K,V>` | hash table | `[]` by key | **unordered** | keys unique | avg O(1), worst O(n) |
| `stack<T>` / `queue<T>` | adaptor (deque) | top/front only | — | yes | O(1) |
| `priority_queue<T>` | binary heap | top = max | — | yes | push/pop O(log n), top O(1) |
| `pair<A,B>` | two-field struct | `.first`/`.second` | — | — | O(1) |

### Small examples

```cpp
#include <vector>
#include <map>
#include <set>
#include <iostream>
using namespace std;

int main(){
    vector<int> v = {3,1,2};
    v.push_back(4);            // v = 3 1 2 4
    for(int x : v) cout << x << " ";      // 3 1 2 4
    cout << "| size=" << v.size() << "\n"; // 4

    map<string,int> age;
    age["amit"] = 30;
    age["ravi"] = 25;
    cout << age["amit"] << "\n";           // 30
    // map iterates in SORTED key order: amit, ravi
    for(auto& p : age) cout << p.first << ":" << p.second << " ";
    cout << "\n";                          // amit:30 ravi:25

    set<int> s = {5,1,5,3,1};              // duplicates dropped, sorted
    for(int x : s) cout << x << " ";       // 1 3 5
}
```

Output:
```text
3 1 2 4 | size=4
30
amit:30 ravi:25 
1 3 5 
```

### Iterators

An **iterator** is a generalised pointer into a container. `begin()` points to the first element, `end()` points **one past** the last (a sentinel, never dereferenced).

```cpp
vector<int> v = {10,20,30};
for(auto it = v.begin(); it != v.end(); ++it)
    cout << *it << " ";        // 10 20 30
```

Iterator categories: **input, output, forward, bidirectional, random-access**. `vector`/`deque` give random-access iterators (support `it+5`); `list`/`set`/`map` give bidirectional (only `++`/`--`).

!!! important "IMPORTANT TO REMEMBER"
    - `map`/`set` are **sorted** (RB-tree, O(log n)); `unordered_map`/`unordered_set` are **hashed** (avg O(1)).
    - `map::operator[]` **inserts** a default-constructed value if the key is absent — a subtle bug when you only meant to *read*. Use `.at(key)` (throws if absent) or `.find()` for read-only checks.
    - `end()` is **one past the last** element; dereferencing it is UB.
    - `vector` reallocation (on growth beyond capacity) **invalidates** all existing iterators/pointers/references into it.

!!! trap "COMMON EXAM TRAP"
    `v.size()` returns an **unsigned** type (`size_t`). `for(int i = v.size()-1; i >= 0; ...)` is fine, but `v.size() - 1` when the vector is **empty** wraps around to a huge number — a classic off-by-one/underflow trap.

---

## 12.13 Exception Handling

### What is it?

A structured mechanism to detect (`throw`), transfer control (stack unwinding), and handle (`catch`) runtime errors, separating error-handling code from normal logic.

```cpp
#include <iostream>
#include <stdexcept>
using namespace std;
double divide(int a, int b){
    if(b == 0) throw runtime_error("divide by zero");
    return double(a)/b;
}
int main(){
    try {
        cout << divide(10,2) << "\n";   // 5
        cout << divide(10,0) << "\n";   // throws
        cout << "unreached\n";
    }
    catch(const runtime_error& e){ cout << "Caught: " << e.what() << "\n"; }
    catch(...){ cout << "Caught: unknown\n"; }  // catch-all
}
```

Output:
```text
5
Caught: divide by zero
```

### Mechanism

- `throw expr;` creates an **exception object** and begins **stack unwinding** — every automatic (local) object between the throw and the matching catch has its **destructor called** in reverse order (this is why RAII works).
- Catch handlers are tried **top to bottom**; the **first matching type** wins (no "best match" — order matters). Put derived-class handlers **before** base-class handlers.
- `catch(...)` matches anything.
- An uncaught exception calls `std::terminate()` → `abort()`.

### Standard exception hierarchy (partial)

```text
std::exception
 ├── std::logic_error
 │     ├── invalid_argument
 │     ├── out_of_range      (e.g. vector::at, string::at)
 │     └── length_error
 └── std::runtime_error
       ├── overflow_error
       └── underflow_error
std::bad_alloc  (new failure)
std::bad_cast   (dynamic_cast on reference)
```

!!! important "IMPORTANT TO REMEMBER"
    - Catch by **`const` reference** (`catch(const std::exception& e)`) to avoid slicing and copying.
    - A destructor should **not** throw (throwing during stack unwinding → `std::terminate`). In C++11 destructors are implicitly `noexcept`.
    - Handlers are matched by **order**, not by best fit — a base-class handler placed first will swallow derived exceptions.

!!! trap "COMMON EXAM TRAP"
    Order of catch blocks matters. If `catch(const exception&)` appears **before** `catch(const out_of_range&)`, the base handler catches everything and the derived one is **unreachable** (compilers warn). Also, a `throw;` with no operand **re-throws** the currently handled exception (only valid inside a catch).

---

## 12.14 Namespaces

### What is it?

A **namespace** groups names (classes, functions, variables) to prevent **name collisions** between libraries.

```cpp
namespace math {
    int gcd(int a, int b){ return b ? gcd(b, a%b) : a; }
    const double PI = 3.14159;
}
int x = math::gcd(12, 8);      // qualified
using namespace math;           // bring all names in
using math::PI;                 // bring one name in
```

- `::name` refers to the **global** namespace.
- `std` is the standard library's namespace. `using namespace std;` is convenient but pollutes the global scope — avoid it in headers.
- Namespaces can be **nested** and are **open** (you can add to them across files). An **unnamed namespace** gives internal linkage (like `static` at file scope).

!!! important "IMPORTANT TO REMEMBER"
    - `using namespace X;` imports everything; `using X::name;` imports one name. Prefer the latter, and never `using namespace std;` in a header.
    - **Argument-Dependent Lookup (ADL)**: for `swap(a,b)` where `a,b` are in namespace `N`, the compiler also searches `N` for `swap` even without qualification.

!!! trap "COMMON EXAM TRAP"
    Two `using namespace` directives that both provide a name (e.g. both define `count`) cause **ambiguity only when that name is used**, not at the directive. The error appears at the call site, which confuses students.

---

## Quick Revision

!!! revision "QUICK REVISION"
    - **C vs C++**: C++ adds classes, overloading, references, templates, exceptions, namespaces, `new`/`delete`. `new` calls constructors; `malloc` does not. `sizeof('A')` = 4 in C, **1** in C++.
    - **class vs struct**: only default access differs (`class`→private, `struct`→public).
    - **Empty class size = 1**; static members and member functions add 0 to object size; a polymorphic class adds a hidden **vptr**.
    - **Constructor**: same name, no return type, overloadable. **Destructor**: `~Name()`, no params, no return, **not** overloadable, one per class.
    - **Copy ctor** takes `const T&` (by value → infinite recursion). Default copy is **shallow** → Rule of Three (dtor, copy ctor, copy assign) for pointer members.
    - **Construction order**: virtual base → non-virtual bases → members (declaration order) → derived body. **Destruction is exact reverse**. Multiple objects destroyed LIFO.
    - **`this`**: implicit pointer in non-static methods; used for chaining (`return *this`). No `this` in static methods.
    - **static member**: one shared copy; needs out-of-class definition; static function has no `this`.
    - **friend**: not inherited, not transitive, not symmetric; no `this`; access section irrelevant.
    - **Operator overloading**: can't overload `:: . .* ?: sizeof typeid`; `= [] () ->` must be members; `<<`/`>>` are non-member friends; postfix `++` uses a dummy `int`.
    - **Inheritance access table**: public inheritance keeps public/protected; base's private is never directly accessible. Default: `class`→private, `struct`→public inheritance.
    - **Diamond**: use `virtual` base → one shared subobject. Most-derived class constructs the virtual base first.
    - **Polymorphism**: compile-time (overloading, templates) vs run-time (virtual/override via vtable+vptr). Return type alone can't overload.
    - **Virtual**: base destructor should be virtual; constructors never virtual; virtual-ness is inherited; **default args bound statically**; virtual call in ctor/dtor uses current class version.
    - **Abstract class**: has a pure virtual (`=0`); cannot be instantiated.
    - **Reference**: alias, no null, no reseat, must init; `const T&` binds temporaries. Pointer: nullable, reseatable, arithmetic.
    - **Templates**: compile-time; `class`≡`typename`; definitions in headers; non-type params must be compile-time constants.
    - **STL complexities**: vector `[]` O(1); map/set O(log n) sorted (RB-tree); unordered_map avg O(1) hashed; priority_queue push/pop O(log n). `end()` is one-past-last. `map[]` inserts on read-miss; `size()` is unsigned.
    - **Exceptions**: throw → stack unwinding (dtors run) → first matching catch (order matters, derived before base); catch by `const&`; uncaught → `terminate()`.
    - **Namespaces**: avoid `using namespace std;` in headers; unnamed namespace = internal linkage; ADL.

---

## 10 Quick Revision Questions

1. **Q:** What is the size of an empty class in C++?
   **A:** 1 byte — so distinct objects get distinct addresses.

2. **Q:** In what order are class members initialised?
   **A:** In **declaration order**, regardless of the order in the member initializer list.

3. **Q:** Why must a copy constructor take its parameter by reference?
   **A:** By value would require a copy to call it → infinite recursion; the compiler forbids it.

4. **Q:** What is stored in an object to support virtual dispatch?
   **A:** A hidden **vptr** pointing to the class's **vtable** of virtual function pointers.

5. **Q:** Can a constructor be virtual? Should a destructor be?
   **A:** Constructor: never. Destructor: yes, in any polymorphic base class deleted via base pointer.

6. **Q:** What does `map::operator[]` do if the key is absent?
   **A:** It **inserts** a default-constructed value for that key (a read-side effect).

7. **Q:** Which operators cannot be overloaded?
   **A:** `::`, `.`, `.*`, `?:`, `sizeof`, `typeid`.

8. **Q:** For a virtual function with different default arguments in base and derived, whose default is used through a base pointer?
   **A:** The **base's** default (defaults are static); the body executed is the derived override.

9. **Q:** How is the diamond problem solved?
   **A:** Declare the common base `virtual` so exactly one shared subobject exists.

10. **Q:** What happens to local objects during stack unwinding on a thrown exception?
    **A:** Their destructors are called in reverse order of construction (basis of RAII).

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    Which of the following is TRUE about a `struct` in C++?
    A. Its members are private by default.
    B. It cannot contain member functions.
    C. Its members are public by default.
    D. It cannot be inherited.

!!! solution "Solution"
    **Answer: C.** In C++ a `struct` is exactly a `class` except that its members (and its base classes) are **public** by default. B is wrong — C++ structs can have methods, constructors, etc. A describes a `class`. D is false — structs support inheritance.
    *Exam takeaway:* class vs struct = default access only (private vs public).

!!! question "Q2 [L1] [PYQ-INSPIRED]"
    Which statement about `new`/`delete` vs `malloc`/`free` is correct?
    A. `malloc` calls the constructor.
    B. `new` calls the constructor; `malloc` does not.
    C. `free` calls the destructor.
    D. `delete` and `free` are interchangeable.

!!! solution "Solution"
    **Answer: B.** `new` allocates **and** runs the constructor; `delete` runs the destructor **and** frees. `malloc`/`free` only manage raw memory — no constructor/destructor. Mixing them (e.g. `free` on `new`ed memory) is undefined behaviour, so D is wrong.
    *Exam takeaway:* `new`/`delete` = memory + object lifecycle; `malloc`/`free` = memory only.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct A { A(){cout<<"A";} ~A(){cout<<"a";} };
    struct B { B(){cout<<"B";} ~B(){cout<<"b";} };
    struct C : A { B ob; C(){cout<<"C";} ~C(){cout<<"c";} };
    int main(){ C x; }
    ```
    A. `ABCcba`  B. `ABCabc`  C. `ABCcab`  D. `BACcba`

!!! solution "Solution"
    **Answer: A.** Construction: base `A` first (`A`), then member `ob` of type B (`B`), then C's body (`C`) → `ABC`. Destruction is the exact reverse: C's body (`c`), member (`b`), base (`a`) → `cba`. Total `ABCcba`.
    *Exam takeaway:* base → members(declaration order) → derived; destruction reverses it exactly.

!!! question "Q4 [L2] [PYQ-INSPIRED]"
    Members in a member initializer list are initialised in the order of:
    A. Their appearance in the initializer list.
    B. Their declaration in the class.
    C. Alphabetical order.
    D. Reverse declaration order.

!!! solution "Solution"
    **Answer: B.** Initialisation order is fixed by **declaration order** in the class body. The order you write them in the initializer list is irrelevant (compilers warn if the two disagree, to catch dependency bugs).
    *Exam takeaway:* declaration order rules — a classic trick when one member depends on another.

!!! question "Q5 [L2] [PYQ-INSPIRED]"
    Which cannot be true of a destructor?
    A. It has no return type.
    B. It can be overloaded.
    C. It can be virtual.
    D. It takes no parameters.

!!! solution "Solution"
    **Answer: B.** A class has exactly **one** destructor — it takes no parameters, so there is nothing to overload. It has no return type (A true), takes no arguments (D true), and can (should) be virtual in polymorphic bases (C true).
    *Exam takeaway:* destructor is unique per class; constructors can be overloaded, destructors cannot.

!!! question "Q6 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct Base { virtual void f(){cout<<"B ";} void g(){cout<<"b ";} };
    struct Der : Base { void f(){cout<<"D ";} void g(){cout<<"d ";} };
    int main(){
        Base* p = new Der();
        p->f(); p->g();
        Base b = Der(); b.f(); b.g();
    }
    ```
    A. `D b B b`  B. `D b D d`  C. `B b B b`  D. `D d B b`

!!! solution "Solution"
    **Answer: A.** `p` is `Base*` to a `Der`. `p->f()` is virtual → dynamic dispatch → `Der::f` → `D`. `p->g()` is non-virtual → static dispatch on pointer type `Base` → `Base::g` → `b`. Then `Base b = Der();` **slices** the object into a `Base`, so `b.f()` → `Base::f` → `B`, `b.g()` → `Base::g` → `b`. Output: `D b B b`.
    *Exam takeaway:* virtual → object type; non-virtual → static type. Assigning a derived to a base **object** slices away the derived part (and its dynamic type).

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    What is printed?
    ```cpp
    struct Base { virtual void f(int x = 10){ cout << "Base " << x; } };
    struct Der : Base { void f(int x = 20){ cout << "Der " << x; } };
    int main(){ Base* p = new Der(); p->f(); }
    ```
    A. `Base 10`  B. `Der 20`  C. `Der 10`  D. `Base 20`

!!! solution "Solution"
    **Answer: C.** The **body** executed is chosen dynamically → `Der::f` prints "Der". But **default arguments are bound at compile time by the static type** of `p`, which is `Base*`, so `x` defaults to Base's value **10**. Result: `Der 10`.
    *Exam takeaway:* virtual dispatch picks the function; static type picks the default argument. Never rely on defaults on virtual functions.

!!! question "Q8 [L3] [PYQ-INSPIRED]"
    In the diamond hierarchy A ← B, A ← C, and D inherits both B and C (non-virtually), the statement `D d; d.x = 5;` (where `x` is public in A) is:
    A. Valid, sets one copy.
    B. A compile error due to ambiguity (two copies of A).
    C. Valid, sets both copies.
    D. A runtime error.

!!! solution "Solution"
    **Answer: B.** Without virtual inheritance, D contains **two** A subobjects (one via B, one via C). `d.x` is ambiguous — you must qualify: `d.B::x` or `d.C::x`. Making A a `virtual` base of B and C would leave one shared A and make `d.x` valid.
    *Exam takeaway:* non-virtual diamond → duplicate base → ambiguity; `virtual` base fixes it.

!!! question "Q9 [L2] [PYQ-INSPIRED]"
    Which is a valid reason a class becomes **abstract**?
    A. It has a private constructor.
    B. It declares at least one pure virtual function (`=0`).
    C. It has a virtual destructor.
    D. It uses only static members.

!!! solution "Solution"
    **Answer: B.** A class is abstract iff it has (or inherits without overriding) at least one **pure virtual** function. Abstract classes cannot be instantiated but can be used as base-class pointers/references. A private constructor prevents external instantiation but that is not "abstract." A virtual destructor alone does not make a class abstract.
    *Exam takeaway:* `= 0` on any virtual → abstract → no direct objects.

!!! question "Q10 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    class C {
        int v;
    public:
        C(int x=0): v(x) {}
        C operator++(int){ C t=*this; v++; return t; }
        C& operator++(){ v++; return *this; }
        int get() const { return v; }
    };
    int main(){
        C c(5);
        cout << (c++).get() << " ";
        cout << (++c).get();
    }
    ```
    A. `5 7`  B. `6 7`  C. `5 6`  D. `6 6`

!!! solution "Solution"
    **Answer: A.** `c` starts at 5. `c++` (postfix) returns a **copy of the old value** (5) then increments `c` to 6 → prints **5**. Then `++c` (prefix) increments `c` to 7 and returns the object → prints **7**. Output `5 7`.
    *Exam takeaway:* postfix returns the old value (uses the dummy `int`); prefix returns the updated object by reference.

!!! question "Q11 [L2] [PYQ-INSPIRED]"
    Which of these operators **must** be overloaded as a member function?
    A. `+`  B. `<<`  C. `[]`  D. `==`

!!! solution "Solution"
    **Answer: C.** `[]` (subscript), along with `=`, `()`, and `->`, must be a non-static member. `+`, `==` can be members or non-members; `<<` is typically a non-member (friend) because its left operand is a stream.
    *Exam takeaway:* memorise the "must be member" set: `= [] () ->`.

!!! question "Q12 [L2] [PYQ-INSPIRED]"
    Friendship in C++ is:
    A. Inherited and transitive.
    B. Neither inherited nor transitive.
    C. Inherited but not transitive.
    D. Symmetric by default.

!!! solution "Solution"
    **Answer: B.** Friendship is neither inherited (a base's friends are not the derived class's friends) nor transitive (a friend of a friend is not a friend) nor symmetric (A friending B does not make B friend A). The class explicitly grants each friendship.
    *Exam takeaway:* friend = one-way, non-inherited, non-transitive privilege.

!!! question "Q13 [L1] [PYQ-INSPIRED]"
    Which is TRUE of a reference in C++?
    A. It can be null.
    B. It can be reseated to refer to a different object later.
    C. It must be initialised when declared.
    D. It supports pointer arithmetic.

!!! solution "Solution"
    **Answer: C.** A reference must be bound at declaration and stays bound to that object for life (no reseating). It cannot be null and does not support arithmetic. Those distinguish it from a pointer.
    *Exam takeaway:* reference = must-init, no-null, no-reseat alias.

!!! question "Q14 [L2] [GATE PYQ — SUPPLEMENTARY]"
    Consider `unordered_map<int,int>` vs `map<int,int>`. Which is correct?
    A. Both iterate keys in sorted order.
    B. `map` gives O(1) average lookup; `unordered_map` gives O(log n).
    C. `map` keeps keys sorted with O(log n) operations; `unordered_map` is hashed with average O(1).
    D. Both are implemented as hash tables.

!!! solution "Solution"
    **Answer: C.** `map` is a balanced BST (red-black tree): keys sorted, operations O(log n). `unordered_map` is a hash table: unordered keys, average O(1) (worst-case O(n) on collisions). A and D are false; B swaps the two.
    *Exam takeaway:* map = tree/sorted/log n; unordered_map = hash/unordered/avg constant.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    map<string,int> m;
    m["a"] = 1;
    cout << m["b"] << " ";     // key "b" not previously present
    cout << m.size();
    ```
    A. `0 1`  B. `0 2`  C. `garbage 1`  D. compile error

!!! solution "Solution"
    **Answer: B.** Reading `m["b"]` when "b" is absent **inserts** it with a value-initialised `int` (0) and prints 0. The map now has two keys ("a","b"), so `size()` is 2. Output `0 2`.
    *Exam takeaway:* `map[]` is not read-only — it creates missing keys. Use `.find()` or `.at()` to avoid this.

!!! question "Q16 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    #include <iostream>
    #include <stdexcept>
    using namespace std;
    struct R { R(){cout<<"R ";} ~R(){cout<<"~R ";} };
    void f(){ R r; throw runtime_error("x"); }
    int main(){
        try { f(); }
        catch(const exception& e){ cout << "C " << e.what(); }
    }
    ```
    A. `R ~R C x`  B. `R C x ~R`  C. `R C x`  D. `R ~R C`

!!! solution "Solution"
    **Answer: A.** In `f()`, `R r;` prints `R `. The `throw` starts **stack unwinding**: the local `r` is destroyed → `~R ` — this happens **before** control reaches the catch. Then the handler prints `C x`. Order: `R ~R C x`.
    *Exam takeaway:* stack unwinding destroys locals (in reverse) as the exception propagates, before the handler runs — the foundation of RAII.

!!! question "Q17 [L4] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct Base {
        Base(){ cout << "B "; init(); }
        virtual void init(){ cout << "Binit "; }
    };
    struct Der : Base {
        Der(){ cout << "D "; }
        void init() override { cout << "Dinit "; }
    };
    int main(){ Der d; }
    ```
    A. `B Dinit D`  B. `B Binit D`  C. `B D Dinit`  D. `B Binit Dinit D`

!!! solution "Solution"
    **Answer: B.** During `Der d;`, the **Base constructor runs first**. At that moment the object is only a `Base` (the vptr points to Base's vtable), so the virtual call `init()` resolves to **Base::init**, printing `Binit`, NOT the derived override. Sequence: `B ` (Base ctor), `Binit ` (virtual call resolves to Base), then `D ` (Der ctor body). Output `B Binit D`.
    *Exam takeaway:* virtual calls inside a constructor/destructor use the **current** class's version — the derived override is not yet active.

!!! question "Q18 [L3] [PYQ-INSPIRED]"
    Which is an example of **compile-time** (static) polymorphism?
    A. Virtual function overriding.
    B. Function overloading and templates.
    C. Deleting a derived object via a base pointer.
    D. Dynamic cast.

!!! solution "Solution"
    **Answer: B.** Function/operator overloading and templates are resolved at compile time (static/early binding). Virtual overriding and dynamic_cast are runtime mechanisms.
    *Exam takeaway:* overloading + templates = compile-time; virtual = run-time.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct Base { void show(){ cout << "B"; } };
    struct Der : Base {
        void show(int x){ cout << "D" << x; }   // hides Base::show()
    };
    int main(){
        Der d;
        d.show(5);
        // d.show();   // <-- what about this line?
    }
    ```
    If the commented line is **uncommented**, what happens, and what does the program (as written, commented) print?
    A. Prints `D5`; uncommenting is fine.
    B. Prints `D5`; uncommenting causes a compile error (name hiding).
    C. Prints `B`; uncommenting is fine.
    D. Prints `D5`; uncommenting calls `Base::show()`.

!!! solution "Solution"
    **Answer: B.** As written, `d.show(5)` prints `D5`. Declaring `show(int)` in `Der` **hides all** base `show` overloads. So `d.show()` (no args) would **not** find `Base::show()` — it is hidden — giving a compile error ("no matching function"). To expose it you would add `using Base::show;` in `Der`.
    *Exam takeaway:* a derived name hides ALL base overloads of that name; `using Base::name;` un-hides them.

!!! question "Q20 [L2] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    class Cnt {
        static int c;
    public:
        Cnt(){ c++; }
        ~Cnt(){ c--; }
        static int get(){ return c; }
    };
    int Cnt::c = 0;
    int main(){
        Cnt a, b;
        Cnt* p = new Cnt();
        cout << Cnt::get() << " ";
        delete p;
        cout << Cnt::get();
    }
    ```
    A. `3 2`  B. `2 1`  C. `3 3`  D. `2 2`

!!! solution "Solution"
    **Answer: A.** `a` and `b` → c=2. `new Cnt()` → c=3, so first print is **3**. `delete p` calls the destructor → c=2, second print is **2**. Static `c` is shared across all objects.
    *Exam takeaway:* one static member shared by all objects; each construct/destruct changes the single shared copy.

!!! question "Q21 [L2] [PYQ-INSPIRED]"
    Which statement about templates is FALSE?
    A. `template <class T>` and `template <typename T>` are equivalent.
    B. Templates are instantiated at compile time.
    C. A single template instantiation is shared by all types (like a virtual function).
    D. Non-type template parameters must be compile-time constants.

!!! solution "Solution"
    **Answer: C.** Each set of template arguments produces a **separate** instantiation (potential code bloat), unlike a virtual function which has one implementation. A, B, D are all true.
    *Exam takeaway:* templates = compile-time code generation, one copy per type; virtual = one function, runtime dispatch.

!!! question "Q22 [L4] [PYQ-INSPIRED] — Assertion & Reason"
    **Assertion (A):** A base class destructor should be declared `virtual` when objects are deleted through base-class pointers.
    **Reason (R):** Without a virtual destructor, `delete basePtr;` runs only the base destructor, skipping the derived destructor.
    A. Both A and R true, R is the correct explanation of A.
    B. Both A and R true, R is NOT the correct explanation of A.
    C. A true, R false.
    D. A false, R true.

!!! solution "Solution"
    **Answer: A.** Both statements are true, and R is precisely why A holds. If `~Base` is non-virtual, `delete p;` (with `p` a `Base*` to a `Der`) invokes only `~Base` — the derived part is not cleaned up (undefined behaviour / resource leak). Making `~Base` virtual triggers dynamic dispatch so `~Der` then `~Base` both run.
    *Exam takeaway:* polymorphic base ⇒ virtual destructor, or leak.

!!! question "Q23 [L3] [PYQ-INSPIRED]"
    Given `class D : protected B { };`, a `public` member of `B` becomes what in `D`?
    A. public  B. protected  C. private  D. inaccessible

!!! solution "Solution"
    **Answer: B.** With `protected` inheritance, both public and protected members of the base become **protected** in the derived class. (With `private` inheritance they would become private; with `public` inheritance, public stays public and protected stays protected.) Base's private members are always inaccessible directly.
    *Exam takeaway:* the inheritance specifier caps the maximum access of inherited members.

!!! question "Q24 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    #include <vector>
    #include <iostream>
    using namespace std;
    int main(){
        vector<int> v = {1,2,3,4,5};
        auto it = v.begin() + 2;   // points to 3
        v.erase(v.begin());        // removes 1  -> {2,3,4,5}
        cout << *it;               // ???
    }
    ```
    A. `3`  B. `4`  C. Undefined behaviour (invalidated iterator)  D. `2`

!!! solution "Solution"
    **Answer: C.** `vector::erase` invalidates all iterators **at or after** the erased position. Since `it` was at index 2 (after `begin()`), dereferencing `it` after `erase(begin())` is **undefined behaviour**. In practice it may print `4` (elements shifted left) but the standard makes no guarantee.
    *Exam takeaway:* modifying a vector can invalidate iterators — never dereference a stale iterator. This is UB, flagged as such.

!!! question "Q25 [L2] [PYQ-INSPIRED]"
    Which operators CANNOT be overloaded in C++? (Choose the set.)
    A. `+`, `-`, `*`, `/`
    B. `::`, `.`, `?:`, `sizeof`
    C. `[]`, `()`, `->`, `=`
    D. `<<`, `>>`, `==`, `!=`

!!! solution "Solution"
    **Answer: B.** The non-overloadable operators are `::` (scope resolution), `.` (member access), `.*` (member pointer access), `?:` (ternary), `sizeof`, and `typeid`. All the others listed are overloadable.
    *Exam takeaway:* memorise the "cannot overload" list — it appears almost every year.

!!! question "Q26 [L4] [PYQ-INSPIRED]"
    What is the output? (Assume no copy elision — copies are printed.)
    ```cpp
    struct P {
        P(){ cout<<"ctor "; }
        P(const P&){ cout<<"copy "; }
        ~P(){ cout<<"dtor "; }
    };
    void take(P p){ }          // by value
    int main(){
        P a;                   // ctor
        take(a);               // copy (into param), dtor (param)
        cout << "| ";
    }                          // dtor (a)
    ```
    A. `ctor copy dtor | dtor `
    B. `ctor copy | dtor dtor `
    C. `ctor dtor | dtor `
    D. `ctor copy dtor dtor | `

!!! solution "Solution"
    **Answer: A.** `P a;` → `ctor `. `take(a)` passes by value → **copy** constructs the parameter → `copy `; when `take` returns, the parameter is destroyed → `dtor `. Then `| ` prints. Finally at end of `main`, `a` is destroyed → `dtor `. Sequence: `ctor copy dtor | dtor `.
    *Exam takeaway:* pass-by-value copies the argument (copy ctor) and destroys the parameter when the function returns. Pass by `const&` to avoid it.

!!! question "Q27 [L3] [PYQ-INSPIRED]"
    In exception handling, if handlers are ordered
    ```cpp
    catch(const std::exception& e){ ... }
    catch(const std::out_of_range& e){ ... }
    ```
    what happens?
    A. `out_of_range` exceptions go to the second handler.
    B. The second handler is unreachable; compiler warns.
    C. Both handlers run for an `out_of_range`.
    D. Compile error: duplicate handler.

!!! solution "Solution"
    **Answer: B.** Handlers are tried **in order**; `out_of_range` derives from `logic_error` derives from `exception`, so the **first** handler (`exception&`) catches it. The second handler can never be reached — most compilers issue a warning. Always place **derived** handlers before **base** handlers.
    *Exam takeaway:* catch order matters — most-derived first, base (or `...`) last.

!!! question "Q28 [L2] [PYQ-INSPIRED]"
    Which is TRUE about a static member function?
    A. It has access to `this`.
    B. It can be virtual.
    C. It can be called using the class name without any object.
    D. It can access non-static data members directly.

!!! solution "Solution"
    **Answer: C.** A static member function belongs to the class, has **no `this`**, cannot be `virtual` or `const`, and cannot directly access non-static members (there is no object). It is invoked as `ClassName::func()`.
    *Exam takeaway:* static function = no `this`, class-level, only static members reachable.

!!! question "Q29 [L4] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct A { virtual void who(){ cout<<"A "; } };
    struct B : A { void who() override { cout<<"B "; } };
    struct C : B { void who() override { cout<<"C "; } };
    int main(){
        A* arr[3];
        arr[0] = new A(); arr[1] = new B(); arr[2] = new C();
        for(int i=0;i<3;i++) arr[i]->who();
    }
    ```
    A. `A A A `  B. `A B C `  C. `C C C `  D. `A B B `

!!! solution "Solution"
    **Answer: B.** Each pointer is `A*` but points to a different actual object. `who()` is virtual, so dispatch uses the **object's** dynamic type: `A`→`A`, `B`→`B`, `C`→`C`. Output `A B C`.
    *Exam takeaway:* an array of base pointers with virtual functions gives per-object behaviour — the essence of runtime polymorphism.

!!! question "Q30 [L3] [PYQ-INSPIRED]"
    What does the following print?
    ```cpp
    #include <set>
    #include <iostream>
    using namespace std;
    int main(){
        set<int> s;
        s.insert(40); s.insert(10); s.insert(30);
        s.insert(10);                 // duplicate
        cout << s.size() << " ";
        for(int x : s) cout << x << " ";
    }
    ```
    A. `4 40 10 30 10`  B. `3 10 30 40`  C. `3 40 10 30`  D. `4 10 30 40 40`

!!! solution "Solution"
    **Answer: B.** `set` stores **unique** elements in **sorted** order. The duplicate 10 is ignored → size 3. Iteration yields ascending order: 10, 30, 40. Output `3 10 30 40`.
    *Exam takeaway:* `set` = unique + sorted (RB-tree); insertion order is not preserved.

!!! question "Q31 [L1] [PYQ-INSPIRED]"
    The `this` pointer is available in:
    A. Static member functions.
    B. Non-static member functions only.
    C. Friend functions.
    D. Global functions.

!!! solution "Solution"
    **Answer: B.** `this` exists only inside non-static member functions and points to the invoking object. Static members, friends, and global functions have no `this` (they are not tied to a specific object).
    *Exam takeaway:* `this` ⇔ non-static member function.

!!! question "Q32 [L4] [PYQ-INSPIRED] — Statement based"
    Consider:
    (i) A pure virtual function may have a definition (body) provided separately.
    (ii) An abstract class can have data members and constructors.
    (iii) You can create a pointer/reference of an abstract class type.
    (iv) You can create an object of an abstract class.
    How many statements are TRUE?
    A. 1  B. 2  C. 3  D. 4

!!! solution "Solution"
    **Answer: C.** (i) True — a pure virtual can have a body, called explicitly via `Base::f()`. (ii) True — abstract classes routinely have data members and constructors (invoked by derived classes). (iii) True — pointers/references to abstract types are the whole point (polymorphism). (iv) **False** — you cannot instantiate an abstract class. So 3 are true.
    *Exam takeaway:* abstract = no objects, but pointers/references, data, constructors, and even pure-virtual bodies are all allowed.

!!! question "Q33 [L3] [GATE PYQ — SUPPLEMENTARY]"
    A class with one `int`, one `double`, and one virtual function has, on a typical 64-bit system, `sizeof` closest to:
    A. 12  B. 16  C. 24  D. 20

!!! solution "Solution"
    **Answer: C.** Members: a hidden **vptr** (8 bytes, because the class is polymorphic), an `int` (4), a `double` (8). With 8-byte alignment for the `double`, the layout typically is vptr(8) + int(4) + 4 padding + double(8) = **24 bytes**. Exact value is implementation-defined, but 24 is the standard expected answer.
    *Exam takeaway:* a virtual function adds a vptr (8 bytes on 64-bit); remember alignment/padding when sizing objects.

!!! question "Q34 [L2] [PYQ-INSPIRED]"
    Which of the following will NOT compile?
    A. `int& r = x;` (x is an int variable)
    B. `const int& r = 5;`
    C. `int& r = 5;`
    D. `int* p = &x;`

!!! solution "Solution"
    **Answer: C.** A **non-const** reference cannot bind to a temporary/literal (`5` is an rvalue). A `const` reference can (B), extending the temporary's lifetime. A and D are ordinary valid bindings.
    *Exam takeaway:* only `const T&` (or an rvalue reference `T&&`) can bind to a temporary.

!!! question "Q35 [L5] [PYQ-INSPIRED] — Challenge"
    What is the output?
    ```cpp
    #include <iostream>
    using namespace std;
    struct A {
        A(){ cout<<"A "; }
        virtual ~A(){ cout<<"~A "; }
    };
    struct B : virtual A { B(){ cout<<"B "; } ~B(){ cout<<"~B "; } };
    struct C : virtual A { C(){ cout<<"C "; } ~C(){ cout<<"~C "; } };
    struct D : B, C   { D(){ cout<<"D "; } ~D(){ cout<<"~D "; } };
    int main(){ D d; }
    ```
    A. `A B C D ~D ~C ~B ~A`
    B. `A B C D ~D ~B ~C ~A`
    C. `B C A D ~D ~C ~B ~A`
    D. `A C B D ~D ~B ~C ~A`

!!! solution "Solution"
    **Answer: A.** With `virtual` inheritance, the **most-derived** class D constructs the **virtual base A first** → `A `. Then non-virtual bases in declaration order: B then C → `B C `. Then D's body → `D `. Construction: `A B C D`. Destruction is the exact reverse: `~D ` then `~C ~B ` (reverse of B,C) then virtual base `~A ` last → `~D ~C ~B ~A`. Full output: `A B C D ~D ~C ~B ~A`.
    *Exam takeaway:* virtual base constructed first (by the most-derived class) and destroyed last; siblings follow declaration order forward, reverse order back.

!!! question "Q36 [L3] [PYQ-INSPIRED]"
    Which best describes **object slicing**?
    A. Copying a base object into a derived object.
    B. Assigning a derived object to a base object (by value), losing derived-specific data.
    C. Casting a base pointer to a derived pointer.
    D. Splitting a vector into halves.

!!! solution "Solution"
    **Answer: B.** When a derived object is copied into a base **object** (by value or by-value parameter), only the base part is copied — derived members and dynamic type are "sliced off." Using base **pointers/references** avoids slicing and preserves polymorphism.
    *Exam takeaway:* pass polymorphic objects by reference/pointer, never by value, to avoid slicing.

!!! question "Q37 [L2] [PYQ-INSPIRED]"
    `using namespace std;` placed in a widely-included **header** file is discouraged because:
    A. It slows compilation drastically.
    B. It pollutes the global namespace of every file that includes the header, risking name clashes.
    C. It disables the `std` library.
    D. It is a syntax error in headers.

!!! solution "Solution"
    **Answer: B.** A `using namespace` directive in a header forces the entire `std` namespace into every translation unit that includes it, which can cause unexpected ambiguities and clashes far from the header. It is legal (not a syntax error) but bad practice; prefer qualified names or `using std::name;` in `.cpp` files only.
    *Exam takeaway:* never `using namespace std;` in headers.

!!! question "Q38 [L4] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    #include <iostream>
    using namespace std;
    int main(){
        try {
            try {
                throw 42;                 // int
            }
            catch(double d){ cout << "double "; }   // no match
            // no int handler here -> propagate
        }
        catch(int x){ cout << "int " << x; }
    }
    ```
    A. `double 42`  B. `int 42`  C. program aborts  D. `double int 42`

!!! solution "Solution"
    **Answer: B.** The inner `throw 42;` is an `int`. The inner `catch(double)` does **not** match (no implicit int→double conversion is applied in exception matching — matching requires an (almost) exact type). The exception propagates to the outer `catch(int x)`, printing `int 42`.
    *Exam takeaway:* exception matching does **not** perform standard arithmetic conversions — the type must match (allowing derived→base and some qualification/pointer conversions only).

!!! question "Q39 [L3] [PYQ-INSPIRED]"
    Given `template<typename T> T add(T a, T b){ return a+b; }`, which call fails to compile?
    A. `add(3, 4)`  B. `add(2.5, 1.5)`  C. `add(3, 4.5)`  D. `add<double>(3, 4.5)`

!!! solution "Solution"
    **Answer: C.** In `add(3, 4.5)` the compiler tries to deduce **one** `T` from an `int` and a `double` — they conflict, so deduction **fails** (ambiguous). Explicitly stating `add<double>(3, 4.5)` (D) tells the compiler `T=double` and both args convert — that compiles. A and B have matching types.
    *Exam takeaway:* template argument deduction needs consistent types across parameters bound to the same `T`; give an explicit `<T>` to resolve conflicts.

!!! question "Q40 [L5] [PYQ-INSPIRED] — Challenge, overload resolution"
    Which function is called?
    ```cpp
    void f(int)        { cout<<"int"; }
    void f(double)     { cout<<"double"; }
    void f(const char*){ cout<<"cstr"; }
    int main(){ f('A'); }
    ```
    A. `int`  B. `double`  C. `cstr`  D. ambiguous

!!! solution "Solution"
    **Answer: A.** `'A'` is a `char`. Overload resolution ranks conversions: `char → int` is an **integral promotion** (rank: promotion), while `char → double` is a **floating-integral conversion** (rank: conversion, worse). Promotion beats conversion, so `f(int)` wins → prints `int`. `const char*` is not viable (a `char` is not a pointer).
    *Exam takeaway:* promotions (`char/short → int`, `float → double`) outrank standard conversions in overload resolution.

!!! question "Q41 [L2] [PYQ-INSPIRED]"
    Which is TRUE about `vector` in the STL?
    A. Elements are stored in a linked list.
    B. Random access `v[i]` is O(1); `push_back` is amortised O(1).
    C. Inserting at the front is O(1).
    D. Iterators are never invalidated.

!!! solution "Solution"
    **Answer: B.** `vector` is a contiguous dynamic array: indexed access is O(1); `push_back` is amortised O(1) (occasional reallocation doubles capacity). Front insertion is O(n) (shift all elements). Reallocation invalidates iterators, so D is false.
    *Exam takeaway:* vector = contiguous array; fast random access & back insertion, slow front/middle insertion, growth invalidates iterators.

!!! question "Q42 [L3] [PYQ-INSPIRED]"
    What is the output?
    ```cpp
    struct Base {
        Base(){ cout<<"B("; } 
        Base(int x){ cout<<"B"<<x<<"("; }
        ~Base(){ cout<<")"; }
    };
    struct Der : Base {
        Der(): Base(7) { cout<<"D("; }
        ~Der(){ cout<<"~D"; }
    };
    int main(){ Der d; }
    ```
    A. `B7(D(~D)`  B. `B(D(~D)`  C. `B7(D(~D`  D. `D(B7(~D)`

!!! solution "Solution"
    **Answer: A.** `Der`'s initializer list calls `Base(7)` → prints `B7(`. Then `Der`'s body → `D(`. At end of scope, `~Der` runs first → `~D`, then `~Base` → `)`. Sequence: `B7(` + `D(` + `~D` + `)` = `B7(D(~D)`.
    *Exam takeaway:* the initializer list chooses which base constructor runs; destruction runs derived then base.

!!! question "Q43 [L4] [PYQ-INSPIRED] — tricky"
    Consider:
    ```cpp
    class X {
    public:
        X(){ cout<<"ctor "; }
        X(const X&){ cout<<"copy "; }
        X& operator=(const X&){ cout<<"assign "; return *this; }
    };
    int main(){
        X a;          // (1)
        X b = a;      // (2)
        X c;          // (3)
        c = a;        // (4)
    }
    ```
    What does it print?
    A. `ctor copy ctor assign `
    B. `ctor ctor ctor assign `
    C. `ctor copy assign ctor `
    D. `ctor assign ctor copy `

!!! solution "Solution"
    **Answer: A.** (1) default ctor → `ctor `. (2) `X b = a;` is **copy-initialisation** → copy constructor → `copy ` (NOT assignment, despite the `=`). (3) default ctor → `ctor `. (4) `c = a;` on an already-constructed object → copy **assignment** operator → `assign `. Output `ctor copy ctor assign `.
    *Exam takeaway:* `=` at the point of **declaration** calls the **copy constructor** (initialisation); `=` on an existing object calls the **assignment operator**.

!!! question "Q44 [L3] [PYQ-INSPIRED]"
    Early binding differs from late binding in that early binding:
    A. Uses the vtable at runtime.
    B. Resolves the function call at compile time, incurring no indirection.
    C. Only works for virtual functions.
    D. Requires `dynamic_cast`.

!!! solution "Solution"
    **Answer: B.** Early (static) binding fixes the call target at compile time — a direct call, no vtable, no runtime overhead. Late binding (virtual functions) uses the vtable/vptr at runtime. A, C, D describe late binding.
    *Exam takeaway:* early = compile-time direct call; late = runtime vtable dispatch.

!!! question "Q45 [L5] [PYQ-INSPIRED] — Challenge"
    A `priority_queue<int>` (default) has these pushes: 5, 1, 8, 3. What is the sequence of values from repeated `top(); pop();` until empty?
    A. 5 1 8 3  B. 1 3 5 8  C. 8 5 3 1  D. 3 8 1 5

!!! solution "Solution"
    **Answer: C.** `std::priority_queue<int>` is a **max-heap** by default: `top()` always returns the largest current element. Popping repeatedly yields descending order: 8, 5, 3, 1.
    *Exam takeaway:* default `priority_queue` = max-heap; `top()` gives the maximum; push/pop are O(log n).

---

*End of Chapter 12 — C++ Programming.*
