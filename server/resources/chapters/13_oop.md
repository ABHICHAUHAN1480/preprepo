# CHAPTER 13 — OBJECT-ORIENTED PROGRAMMING CONCEPTS

Object-Oriented Programming (OOP) is a way of organising a program not as a long list of instructions, but as a collection of interacting **objects** — self-contained units that bundle *data* together with the *operations* that act on that data. This chapter teaches OOP from first principles: what an object really is, the four pillars (encapsulation, abstraction, inheritance, polymorphism), the exact differences that MCQs love to test (overloading vs overriding, class vs interface, aggregation vs composition, static vs dynamic binding), the design vocabulary of coupling, cohesion and SOLID, and finally constructors, destructors and message passing. Because the ISRO CS paper is entirely MCQ/numerical-MCQ with negative marking, the emphasis throughout is on precise definitions, crisp comparison tables, the traps examiners plant, and a large bank of fully-solved conceptual questions. Read it once slowly, then use the Quick Revision and Question Bank as your drilling ground.

---

## 13.1 Why Object-Oriented Programming? (The Problem It Solves)

### What is it?

**Object-Oriented Programming** is a programming *paradigm* — a style of structuring code — in which a program is modelled as a set of **objects**. Each object combines:

- **State** (data / attributes / fields), and
- **Behaviour** (functions / methods that operate on that state).

Objects send **messages** to each other (i.e. call each other's methods) to get work done.

### Why do we need it? (The problem)

Before OOP, the dominant style was **procedural programming** (C, Pascal): data lived in global structures and functions operated on that data from the outside. This causes real problems as programs grow:

| Problem in procedural code | How OOP addresses it |
|---|---|
| Global data is touched by many functions → hard to know who broke it | **Encapsulation**: data is hidden inside the object, changed only through its own methods |
| Copy-paste of similar code for similar entities | **Inheritance**: share common code in a base class |
| Adding a new "kind" of thing means editing many `switch` statements | **Polymorphism**: new subclasses plug in without changing existing code |
| Details of *how* something works leak everywhere | **Abstraction**: expose *what* an object does, hide *how* |

### Intuition / analogy

Think of it like this: a procedural program is a *workshop* where all the tools and raw materials lie on one big shared table and any worker can grab anything. An object-oriented program is a *factory of specialised machines*: each machine (object) keeps its own parts inside its casing and exposes only a few buttons (public methods). You press a button; you neither see nor care about the gears inside. If a machine's internals are redesigned, as long as the buttons behave the same, nothing else in the factory breaks.

### Core vocabulary you must know before anything else

| Term | Meaning |
|---|---|
| **Class** | A blueprint / template that defines the structure (fields) and behaviour (methods) common to a category of objects. |
| **Object (instance)** | A concrete thing created from a class, occupying memory, with its own values for the fields. |
| **Attribute / field / member variable / data member** | A variable that holds part of an object's state. |
| **Method / member function** | A function defined inside a class that operates on the object's state. |
| **Instantiation** | The act of creating an object from a class (`new` in Java/C++). |
| **`this` / `self`** | A reference to the current object inside a method. |
| **Message passing** | One object invoking a method on another object. |

!!! important "IMPORTANT TO REMEMBER"
    - OOP = data + behaviour bundled into objects; procedural = data and behaviour separate.
    - The four pillars are **Encapsulation, Abstraction, Inheritance, Polymorphism** (mnemonic: **A PIE** — Abstraction, Polymorphism, Inheritance, Encapsulation).
    - A **class is a blueprint; an object is the actual house built from it.** A class uses no runtime memory for its objects; each object does.

---

## 13.2 Class vs Object

### What is a class?

A **class** is a user-defined data type that specifies:
1. what data each object will hold (fields), and
2. what operations can be performed (methods).

A class is a *logical* construct. Writing a class does **not** create any object; it merely tells the compiler the shape of future objects.

### What is an object?

An **object** is an **instance** of a class — a real region of memory holding actual values, created at runtime. You can create many objects from one class, each with independent state.

```text
        CLASS  Car   (blueprint — 1 copy, describes shape)
        ┌───────────────────────────┐
        │ fields:  colour, speed     │
        │ methods: accelerate(), brake() │
        └───────────────────────────┘
                 │  instantiate (new)
   ┌─────────────┼─────────────┐
   ▼             ▼             ▼
 car1          car2          car3     (OBJECTS — real memory)
 colour=red   colour=blue   colour=red
 speed=40     speed=0       speed=90
```

### Worked example (C++)

```cpp
class Car {                 // class = blueprint
    string colour;          // field
    int speed;              // field
public:
    void accelerate(int d){ speed += d; }   // method
    int  getSpeed(){ return speed; }        // method
    Car(string c){ colour = c; speed = 0; } // constructor
};

int main(){
    Car car1("red");        // object 1 created in memory
    Car car2("blue");       // object 2 — independent state
    car1.accelerate(40);    // message to car1
    // car1.speed == 40, car2.speed == 0  (independent)
}
```

| Aspect | Class | Object |
|---|---|---|
| Nature | Blueprint / template / logical | Instance / real entity / physical (in memory) |
| Memory | No memory for instance data when declared | Allocated when created (`new`) |
| Count | Declared once | Many objects per class |
| Created by | Programmer writing the definition | `new` / instantiation at runtime |
| Analogy | Architectural plan | The actual building |

!!! trap "COMMON EXAM TRAP"
    "Defining a class allocates memory." **False.** Defining a class allocates **no memory for objects** — memory is allocated only when an object is instantiated. (A subtle exception: `static` members belong to the class and *do* get one shared storage location, but that is class-level, not per-object storage.)

---

## 13.3 Pillar 1 — Encapsulation

### What is it?

**Encapsulation** is the bundling of data and the methods that operate on that data into a single unit (the class), *and* restricting direct access to the data from outside. Outsiders interact only through a controlled public interface (typically getters/setters).

### Why do we need it?

To protect an object's internal state from being put into an invalid or inconsistent condition by outside code, and to allow the internal representation to change without breaking users. This is called **data hiding**.

### Intuition / analogy

Think of a capsule (medicine): the powder is sealed inside; you swallow the capsule without touching or contaminating the contents. Or a bank account: you cannot reach in and set `balance = 1000000`; you must call `deposit()` / `withdraw()`, which enforce rules (no negative balance).

### Access modifiers (the enforcement mechanism)

| Modifier | Accessible from | Typical use |
|---|---|---|
| **private** | Only within the same class | Fields (hide them) |
| **protected** | Same class + subclasses (+ same package in Java) | Members subclasses need |
| **public** | Everywhere | The interface (methods) |
| **default (package-private, Java)** | Same package only | Package-internal helpers |

### Worked example

```java
class BankAccount {
    private double balance;              // hidden data
    public void deposit(double amt){
        if (amt > 0) balance += amt;     // rule enforced
    }
    public boolean withdraw(double amt){
        if (amt > 0 && amt <= balance){ balance -= amt; return true; }
        return false;                     // invalid state prevented
    }
    public double getBalance(){ return balance; }  // read-only view
}
```

Here `balance` is `private`; there is a getter but the only ways to change it enforce validity. External code can never write `account.balance = -50;`.

!!! important "IMPORTANT TO REMEMBER"
    - Encapsulation = **data + methods bundled** *plus* **access restriction (data hiding)**.
    - Data hiding is achieved with **access modifiers** (`private`, `protected`, `public`).
    - Getters/setters are the controlled gateway; setters can validate before changing state.

!!! trap "COMMON EXAM TRAP"
    **Encapsulation ≠ Abstraction.** They are related but distinct (see the comparison in §13.5). Encapsulation is about *hiding data / bundling* (implementation-level, "how"); abstraction is about *hiding complexity and exposing essential features* (design-level, "what"). A frequent MCQ: "Which pillar is primarily achieved by access specifiers?" → **Encapsulation.**

---

## 13.4 Pillar 2 — Abstraction

### What is it?

**Abstraction** is the principle of exposing only the **essential features** of an entity while hiding the **irrelevant implementation details**. You model *what* an object does, not *how* it does it.

### Why do we need it?

To manage complexity. A user of a `List` needs `add()`, `remove()`, `get()` — not the internal array-resizing logic. Abstraction lets you reason about a component through a small, stable interface.

### Intuition / analogy

Think of driving a car: the **steering wheel, accelerator, brake** are the abstraction. You steer without knowing about the rack-and-pinion, fuel injection, or ABS logic. The dashboard is the *interface*; the engine is the hidden *implementation*.

### How it is achieved

- **Abstract classes** (partially implemented base classes with `abstract` methods).
- **Interfaces** (pure specifications of behaviour).
- Simply exposing public methods while keeping fields private.

### Worked example

```java
abstract class Shape {
    abstract double area();          // WHAT every shape must provide
}
class Circle extends Shape {
    double r;
    Circle(double r){ this.r = r; }
    double area(){ return 3.14159 * r * r; }   // HOW a circle does it
}
class Rectangle extends Shape {
    double w, h;
    double area(){ return w * h; }             // HOW a rectangle does it
}
// A user writes:  double a = someShape.area();
// without knowing which concrete shape it is, or the formula inside.
```

!!! important "IMPORTANT TO REMEMBER"
    - Abstraction = **hiding complexity, showing only essentials** — focuses on the *interface* / *what*.
    - Achieved via **abstract classes and interfaces** (and generally through public method signatures).
    - Abstraction is a **design/modelling** concern; encapsulation is the **implementation/packaging** that often supports it.

---

## 13.5 Encapsulation vs Abstraction (a favourite MCQ)

| Aspect | Encapsulation | Abstraction |
|---|---|---|
| Concern | Hiding **data** (internal state) | Hiding **complexity / implementation** |
| Question answered | *How* is it packaged & protected? | *What* does it do? |
| Level | Implementation level | Design / modelling level |
| Achieved by | Access modifiers (`private`, getters/setters) | Abstract classes, interfaces |
| Focus | Bundling + restricting access | Exposing essential behaviour |
| Analogy | Medicine capsule sealing contents | Car controls (wheel/pedals) |
| Relationship | Encapsulation is *one way to implement* abstraction; it also protects the abstraction's internals | Abstraction defines the boundary that encapsulation then hides behind |

!!! trap "COMMON EXAM TRAP"
    A classic statement-based question: "Abstraction is achieved using access specifiers." → **FALSE.** Access specifiers achieve **encapsulation/data hiding**. Abstraction is achieved via abstract classes and interfaces. Do not swap them.

---

## 13.6 Pillar 3 — Inheritance

### What is it?

**Inheritance** is a mechanism where a new class (the **derived / child / subclass**) acquires the fields and methods of an existing class (the **base / parent / superclass**), and may add its own or modify inherited behaviour. It models an **"is-a"** relationship (a `Dog` **is a** `Animal`).

### Why do we need it?

- **Code reuse**: put common members in the base class once.
- **Extensibility**: specialise behaviour in subclasses.
- Enables **polymorphism** (a base reference can point to a derived object).

### Intuition / analogy

A child inherits traits from parents (eye colour, surname) and adds its own. Or: a `SavingsAccount` and a `CurrentAccount` are both `Account`s — both have `balance`, `deposit()`; each adds its own rules.

### Terminology

| Term | Meaning |
|---|---|
| **Base / Super / Parent class** | The class being inherited from |
| **Derived / Sub / Child class** | The class that inherits |
| **`extends`** (Java) / `: public` (C++) | Syntax to inherit |
| **Override** | Redefine an inherited method in the subclass |
| **`super`** | Reference to the parent (call its constructor/method) |
| **IS-A relationship** | The relationship inheritance models |

### Types of inheritance

```text
 Single:          Multilevel:         Hierarchical:        Multiple:            Hybrid:
   A                  A                    A                A     B            (combination,
   │                  │                  ┌─┴─┐              \   /              e.g. diamond)
   B                  B                  B   C               C
                      │
                      C
```

| Type | Description | Java | C++ |
|---|---|---|---|
| **Single** | One base, one derived | ✔ | ✔ |
| **Multilevel** | A→B→C chain | ✔ | ✔ |
| **Hierarchical** | One base, many derived | ✔ | ✔ |
| **Multiple** | One derived, many bases | ✘ (via classes) — allowed via **interfaces** | ✔ |
| **Hybrid** | Mix of the above | ✘ (via classes) | ✔ (with virtual base) |

### The Diamond Problem (why Java bans multiple class inheritance)

```text
        A (has method foo())
       / \
      B   C   (both may override foo())
       \ /
        D   ← inherits foo() from B and C : AMBIGUOUS!
```

If `D` inherits from both `B` and `C`, and each redefines `foo()`, then `D.foo()` is **ambiguous**. C++ resolves this with **virtual inheritance** (`class B : virtual public A`), which keeps a single shared copy of `A`. **Java forbids multiple inheritance of classes** entirely; it allows a class to implement multiple **interfaces** (which historically carried no state or implementation, so no ambiguity of data). Since Java 8, interfaces can have `default` methods — if two interfaces provide the same default method, the implementing class **must** override it to resolve the conflict.

### Worked example (constructor chaining)

```java
class Animal {
    Animal(){ System.out.println("Animal ctor"); }
    void eat(){ System.out.println("eating"); }
}
class Dog extends Animal {
    Dog(){ super(); System.out.println("Dog ctor"); } // super() calls Animal()
    void bark(){ System.out.println("woof"); }
}
// new Dog() prints:  Animal ctor   then   Dog ctor
// A Dog object has eat() (inherited) AND bark() (its own).
```

!!! important "IMPORTANT TO REMEMBER"
    - Inheritance models **IS-A** and enables **reuse + polymorphism**.
    - **Java does not support multiple inheritance of classes** (only via interfaces) to avoid the **diamond/ambiguity problem**; **C++ does**, using **virtual base classes** to resolve it.
    - Constructors are **not inherited**, but the parent constructor is **called** (implicitly or via `super()`) before the child's body runs. **Base constructor runs first; base destructor runs last.**

!!! trap "COMMON EXAM TRAP"
    "Private members of the base class are inherited." Nuance: private members **are** part of the derived object's memory (they exist), but they are **not directly accessible** in the derived class. So "inherited but not accessible" is the precise wording. Many MCQs mark "private members are not inherited" as the intended answer — read whether the question means *accessible*. Protected members **are** accessible in subclasses.

---

## 13.7 Pillar 4 — Polymorphism

### What is it?

**Polymorphism** (Greek: "many forms") is the ability of a single interface/name to represent **different behaviours** depending on context. The same method call can invoke different implementations.

### Why do we need it?

So that code written against a base type works with any subtype — you can add new subtypes without touching existing code (open/closed principle). E.g. a loop calling `shape.area()` works for circles, rectangles, triangles alike.

### Two kinds of polymorphism

```text
 POLYMORPHISM
 ├── Compile-time (Static / Early binding)
 │     ├── Function / Method OVERLOADING (same name, different signatures)
 │     └── Operator overloading (C++)
 └── Run-time (Dynamic / Late binding)
       └── Method OVERRIDING (virtual functions; base ref → derived object)
```

| Kind | Also called | Resolved at | Mechanism | Example |
|---|---|---|---|---|
| **Compile-time** | Static / early binding / ad-hoc | Compile time | Overloading, operator overloading | `add(int,int)` vs `add(double,double)` |
| **Run-time** | Dynamic / late binding | Run time | Overriding via **virtual** methods (vtable) | Base `ref.area()` → subclass version |

### Intuition / analogy

The word "run" means different things: a person runs, a program runs, a nose runs, an engine runs. Same verb, different behaviour depending on the subject — that's polymorphism. In code: `+` adds integers but concatenates strings.

### Run-time polymorphism — worked example

```java
class Shape { double area(){ return 0; } }
class Circle extends Shape { double r=2;
    double area(){ return 3.14159*r*r; } }      // override
class Square extends Shape { double s=3;
    double area(){ return s*s; } }              // override

Shape[] shapes = { new Circle(), new Square() };
for (Shape sh : shapes)
    System.out.println(sh.area());   // Circle -> 12.566, Square -> 9.0
// The SAME call sh.area() dispatches to the correct override at RUN TIME.
```

The compiler sees `sh` as type `Shape`, but at run time the JVM looks at the *actual* object and calls its override. This dynamic dispatch is implemented via a **virtual table (vtable)**: each polymorphic object carries a hidden pointer to a table of function addresses; the call is resolved by an indirect jump through that table.

!!! important "IMPORTANT TO REMEMBER"
    - **Overloading = compile-time = static/early binding.**
    - **Overriding = run-time = dynamic/late binding (needs virtual/override).**
    - In **C++**, run-time polymorphism requires the base method be declared **`virtual`**; without `virtual`, calls bind statically to the base version. In **Java**, all non-static, non-final, non-private methods are virtual **by default**.
    - Static, final (C++ non-virtual), and private methods are bound at compile time and **cannot** be overridden polymorphically.

---

## 13.8 Overloading vs Overriding (HIGH-YIELD)

### Definitions

- **Overloading**: two or more methods in the **same class** (or via inheritance visibility) share the **same name** but have **different parameter lists** (number, types, or order of parameters). Resolved at **compile time** by the signature.
- **Overriding**: a **subclass** provides a **new implementation** for a method that has the **same signature** (name + parameters + compatible return type) as one in its superclass. Resolved at **run time**.

### Comparison table

| Feature | Overloading | Overriding |
|---|---|---|
| Where | Same class (or inherited, same class scope) | Across superclass ↔ subclass |
| Signature | Must **differ** (params) | Must be the **same** |
| Return type | Can differ (as long as params differ) | Must be same or **covariant** |
| Binding | **Compile-time** (static) | **Run-time** (dynamic) |
| Polymorphism type | Compile-time | Run-time |
| Inheritance needed? | No | **Yes** |
| Access modifier | Any | Cannot be **more restrictive** than parent (Java) |
| `static` methods | Can be overloaded | Cannot be overridden (they are **hidden**, not overridden) |
| Keyword (C++/Java) | — | C++ `virtual`; Java `@Override` (optional annotation) |

### Worked example — overloading

```java
class Calc {
    int add(int a, int b){ return a+b; }                 // 1
    double add(double a, double b){ return a+b; }        // 2
    int add(int a, int b, int c){ return a+b+c; }        // 3
}
// add(2,3) -> 1 ;  add(2.0,3.0) -> 2 ;  add(1,2,3) -> 3
// Chosen by the COMPILER based on argument types/count.
```

### Worked example — overriding

```java
class Animal { String sound(){ return "generic"; } }
class Cat extends Animal { String sound(){ return "meow"; } } // override
Animal a = new Cat();
System.out.println(a.sound());   // "meow"  (run-time dispatch)
```

!!! trap "COMMON EXAM TRAP"
    Changing **only the return type** is **NOT overloading** — it is a compile error (in Java) because the two methods have identical signatures. Overloading requires the **parameter list** to differ. Also: **`static` methods are hidden, not overridden.** If a subclass defines a static method with the same signature, which one runs is decided by the **reference type** at compile time, not the object — this is *method hiding*.

!!! trap "COMMON EXAM TRAP"
    A method that differs **only** by return type or **only** by access modifier is not a valid overload. Overloading is decided by the **signature**, which in Java = method name + parameter types (return type is **not** part of the signature for overload resolution).

---

## 13.9 Static (Early) vs Dynamic (Late) Binding

### What is binding?

**Binding** is the association of a method *call* with the actual method *body* (code) that will execute.

- **Static / Early binding**: the association is fixed at **compile time**. The compiler knows exactly which function to call.
- **Dynamic / Late binding**: the association is deferred to **run time**, decided by the **actual object type**.

### What binds statically vs dynamically?

| Binds **statically** (compile time) | Binds **dynamically** (run time) |
|---|---|
| Overloaded methods | Overridden **virtual** methods |
| `static` methods | Methods called through a base reference/pointer to a derived object |
| `private` methods | (Java) all normal instance methods |
| `final` methods (Java) / non-virtual (C++) | (C++) methods declared `virtual` |
| Field/variable access (always static in Java & C++) | — |

### C++ example (the virtual keyword matters!)

```cpp
class Base { public:
    void  f(){ cout << "Base::f\n"; }          // non-virtual
    virtual void g(){ cout << "Base::g\n"; }   // virtual
};
class Derived : public Base { public:
    void f(){ cout << "Derived::f\n"; }
    void g(){ cout << "Derived::g\n"; }
};
Base* p = new Derived();
p->f();   // STATIC binding  -> "Base::f"    (non-virtual, uses pointer type)
p->g();   // DYNAMIC binding -> "Derived::g" (virtual, uses object type)
```

This is a *very* common ISRO/GATE-style trap. Because `f()` is **not** virtual, `p->f()` is bound at compile time to the **pointer's** static type (`Base`), so it prints `Base::f`. Only `g()`, being virtual, dispatches dynamically to the object's real type.

!!! important "IMPORTANT TO REMEMBER"
    - Static binding ⇒ faster (no indirection), decided by **reference/pointer type**.
    - Dynamic binding ⇒ flexible, decided by **actual object type**, implemented via **vtable** (a small runtime cost of one indirection).
    - **Overloading → static binding; Overriding (virtual) → dynamic binding.**
    - **In C++, forget `virtual` and you lose polymorphism** — the call binds to the base version.

!!! trap "COMMON EXAM TRAP"
    **Field access and static methods are NEVER polymorphic**, even in Java. `Base b = new Derived(); b.x;` uses `Base`'s field `x`, and `b.staticMethod()` uses `Base`'s static method — both decided by the *declared* type. Only instance-method **overrides** are dynamic.

---

## 13.10 Abstract Class vs Interface (HIGH-YIELD)

### Abstract class — what is it?

An **abstract class** is a class that **cannot be instantiated** on its own and is meant to be a **partial base** for subclasses. It may contain:
- **abstract methods** (declared, no body — subclasses must implement), and
- **concrete methods** (with a body), fields, constructors.

Declared with the `abstract` keyword. A class with even one abstract method must itself be abstract.

### Interface — what is it?

An **interface** is a **pure contract**: a set of method signatures (and constants) that an implementing class promises to fulfil. Classically it holds **no implementation and no instance state**. In Java, a class **implements** an interface (and can implement many).

### The evolution note (Java 8+)

Since **Java 8**, interfaces may have **`default`** and **`static`** methods (with bodies); since **Java 9**, **`private`** helper methods. Fields in an interface are implicitly `public static final` (constants). Despite these additions, an interface still cannot hold per-object mutable state, which keeps the main distinction alive.

### Comparison table (learn this cold)

| Feature | Abstract Class | Interface (Java) |
|---|---|---|
| Instantiate? | No | No |
| Methods | Abstract **and** concrete | Abstract; + `default`/`static`/`private` (Java 8/9) |
| Fields / state | Instance fields allowed (any modifier) | Only `public static final` **constants** |
| Constructors | **Yes** (called by subclasses) | **No** |
| Multiple inheritance | A class extends **one** abstract class | A class implements **many** interfaces |
| Access modifiers on methods | Any (`public`/`protected`/…) | Implicitly `public` (in classic form) |
| Keyword to use | `extends` | `implements` |
| Relationship modelled | **IS-A** (close relationship) | **CAN-DO / capability** (contract) |
| When to use | Shared code + shared state among close relatives | Unrelated classes sharing a capability |

### Intuition

- **Abstract class** = an *incomplete* prototype vehicle: it already has an engine and wheels (concrete parts) but leaves the body style to subclasses. Use when subclasses are closely related and share code.
- **Interface** = a *certification / role*: "Serializable", "Comparable", "Runnable" — any class, however unrelated, can be certified to do that thing.

### Worked example

```java
abstract class Vehicle {          // abstract class: has state + partial code
    protected int speed;          // state (interfaces can't do this)
    void stop(){ speed = 0; }     // concrete method (shared code)
    abstract void move();         // abstract — subclass must define
}
interface Chargeable {            // interface: a capability/contract
    void charge();                // implicitly public abstract
}
class ElectricCar extends Vehicle implements Chargeable {
    void move(){ speed = 60; }        // implements abstract method
    public void charge(){ /* ... */ } // implements interface method
}
```

!!! important "IMPORTANT TO REMEMBER"
    - **Abstract class**: partial implementation + can have state + one per class → use for **closely related** types sharing code.
    - **Interface**: pure contract + multiple per class → use to give **capabilities** to possibly unrelated types → Java's route to **multiple inheritance (of type)**.
    - A class can `extend` **one** class but `implement` **many** interfaces.

!!! trap "COMMON EXAM TRAP"
    "Interfaces cannot have any method body." — **Outdated for Java 8+** (default/static methods have bodies). But interfaces still **cannot have instance fields or constructors**. If the question is about *classic* interfaces or C++ pure-virtual style, the "no body" statement holds. Read the version context. Also: an abstract class **can have a constructor** (used to initialise its fields when a subclass is built) — a common false statement is "abstract classes have no constructor."

---

## 13.11 Association vs Aggregation vs Composition (Object Relationships)

These describe how objects relate. All three are ways one object "uses" or "contains" another; they differ in **ownership** and **lifetime**.

### Association — the general "uses-a" / "has-a"

**Association** is any relationship where objects know about / use each other, with **no ownership**. It can be one-to-one, one-to-many, etc. Example: a `Teacher` is associated with `Student`s; each exists independently.

### Aggregation — "has-a" with **shared, weak** ownership

**Aggregation** is a *special* association representing a **whole–part** relationship where the part can **exist independently** of the whole. It is a **weak** "has-a". If the whole is destroyed, the parts survive.

Example: a `Department` **has** `Professor`s. If the department closes, the professors still exist (they can move to another department).

### Composition — "part-of" with **strong, exclusive** ownership

**Composition** is a stronger whole–part relationship where the part **cannot exist without** the whole; the whole **owns** the part's lifetime. Destroy the whole → the parts are destroyed too. It is a **strong** "has-a".

Example: a `House` is composed of `Room`s. Demolish the house → the rooms cease to exist. A `Human` **has a** `Heart` that cannot meaningfully exist independently.

### UML-ish notation

```text
 Association:   ClassA ────────── ClassB        (plain line; "uses / knows")

 Aggregation:   Whole ◇────────── Part          (HOLLOW diamond at the whole;
                                                  part outlives the whole)

 Composition:   Whole ◆────────── Part          (FILLED diamond at the whole;
                                                  part dies with the whole)
```

### Comparison table

| Aspect | Association | Aggregation | Composition |
|---|---|---|---|
| Relationship | "uses-a" / general | "has-a" (whole–part) | "part-of" (whole–part) |
| Ownership | None | Weak / shared | Strong / exclusive |
| Part's lifetime | Independent | Independent of whole | **Tied to** the whole |
| UML diamond | none | **hollow** ◇ | **filled** ◆ |
| Destroy whole → part? | unaffected | part survives | **part destroyed** |
| Example | Teacher–Student | Department–Professor, Car–Driver | House–Room, Human–Heart, Order–OrderLine |
| Coupling | Loosest | Loose | Tightest |

### Intuition / analogy

- **Aggregation**: a *playlist* aggregates *songs*. Delete the playlist — the songs still exist in your library.
- **Composition**: a *book* is composed of *pages*. Shred the book — the pages go with it.

### Worked example (code)

```java
// AGGREGATION: Team has Players, but Players are passed IN and outlive the team
class Team {
    List<Player> players;
    Team(List<Player> p){ this.players = p; }   // players created OUTSIDE
}

// COMPOSITION: House creates and OWNS its Rooms; they die with the house
class House {
    private List<Room> rooms = new ArrayList<>();
    House(){ rooms.add(new Room()); rooms.add(new Room()); } // created INSIDE
    // when House is garbage-collected, its Rooms become unreachable too
}
```

!!! trap "COMMON EXAM TRAP"
    Distinguish by the **"can the part exist independently?"** test:
    - **Yes → Aggregation** (weak, hollow diamond).
    - **No → Composition** (strong, filled diamond).
    Both are special cases of **Association**. A very common MCQ: "Car and Engine" is usually modelled as **composition** (an engine belongs to one car and is typically created/destroyed with it), while "Car and Driver" is **aggregation** (a driver exists independently). Read the scenario's wording about lifetime/ownership.

---

## 13.12 Constructors and Destructors

### Constructor — what is it?

A **constructor** is a special method that is **automatically called when an object is created**, used to **initialise** the object's state. It has:
- the **same name as the class** (C++/Java),
- **no return type** (not even `void`).

### Types of constructors

| Type | Description | Example |
|---|---|---|
| **Default constructor** | No parameters; compiler-supplied if you write none | `Point(){}` |
| **Parameterised constructor** | Takes arguments to initialise fields | `Point(int x,int y)` |
| **Copy constructor** (C++) | Creates a new object as a copy of an existing one | `Point(const Point& p)` |

!!! important "IMPORTANT TO REMEMBER"
    - If you write **any** constructor, the compiler does **not** supply the default no-arg one (C++ and Java). If code then relies on `new Class()`, you get a compile error.
    - Constructors **cannot** be `virtual` (C++) and are **not inherited** — but the base constructor is invoked (via `super()`/initializer list) before the derived body.
    - **Constructor call order in inheritance: base → derived** (parent built first). **Destructor order is the reverse: derived → base.**

### Destructor — what is it?

A **destructor** (C++: `~ClassName()`) is a special method called **automatically when an object is destroyed** (goes out of scope or `delete`d), used to **release resources** (free memory, close files/sockets).

- A class has exactly **one** destructor; it takes **no parameters** and has **no return type**; it **cannot be overloaded**.
- In C++, a base-class destructor should be **`virtual`** if the class is used polymorphically — otherwise `delete basePtr;` on a derived object only runs the base destructor (a resource leak / undefined behaviour).

### Java note (no destructors)

Java has **no destructors**; memory is reclaimed by the **garbage collector**. The old `finalize()` method existed but is **deprecated/unreliable**; modern Java uses `try-with-resources` / `AutoCloseable.close()` for deterministic cleanup.

### Worked example (order of construction/destruction)

```cpp
class Base    { public: Base(){cout<<"B-ctor ";}  ~Base(){cout<<"B-dtor ";}  };
class Derived : public Base { public:
    Derived(){cout<<"D-ctor ";} ~Derived(){cout<<"D-dtor ";} };
int main(){ Derived d; }        // scope ends here
// Output:  B-ctor D-ctor D-dtor B-dtor
//          (construct base→derived, destruct derived→base)
```

!!! trap "COMMON EXAM TRAP"
    In C++, if a base-class destructor is **not virtual** and you `delete` a derived object through a base pointer, the derived destructor **does not run** → resource leak / undefined behaviour. Rule: **polymorphic base classes need a virtual destructor.** Also remember constructors **can** be overloaded (many per class) but destructors **cannot** (exactly one, no params).

---

## 13.13 Message Passing

### What is it?

**Message passing** is the mechanism by which objects communicate: one object sends a **message** (a request to perform an operation) to another object by **invoking one of its methods**, optionally passing arguments. The receiving object decides how to respond (which, with polymorphism, may vary by its actual type).

A "message" conceptually has three parts:
1. the **receiver** object,
2. the **method (selector)** name, and
3. the **arguments**.

### Intuition

Objects are like people who don't share a brain: they cooperate by *sending requests*. `account.withdraw(500)` is you handing the teller (the object) a slip (the message) that says "withdraw, amount 500." The teller alone decides how to carry it out.

### Example

```java
order.calculateTotal();          // message "calculateTotal" to `order`
printer.print(document, 2);      // message "print" with args to `printer`
```

In OOP theory (Smalltalk originated the term), computation *is* message passing between objects. In C++/Java this is realised as method calls, which may be resolved statically or dynamically (dynamic dispatch = polymorphic message passing).

!!! important "IMPORTANT TO REMEMBER"
    - Message passing = objects invoking each other's methods; components: **receiver, method name, arguments**.
    - It is the runtime glue of OOP; combined with dynamic binding it gives run-time polymorphism.

---

## 13.14 Coupling and Cohesion (OO Design Quality)

### Coupling — what is it?

**Coupling** measures the **degree of interdependence between modules/classes** — how much one class relies on the internals of another. **Goal: LOW (loose) coupling.** Loosely coupled modules can change independently.

### Cohesion — what is it?

**Cohesion** measures how **strongly the responsibilities within a single module belong together** — how focused a class is on one job. **Goal: HIGH cohesion.** A highly cohesive class does one thing well.

### The mantra

> **High Cohesion, Low Coupling.**

### Comparison

| Aspect | Coupling | Cohesion |
|---|---|---|
| Between/within | **Between** modules | **Within** a module |
| Measures | Interdependence | Focus / single-purpose-ness |
| Desired | **Low** (loose) | **High** |
| Bad sign | A change here forces changes elsewhere | A class does many unrelated things ("god class") |
| Analogy | Friends who can act independently vs joined at the hip | A specialist worker vs a jack-of-all-trades |

### Types of coupling (worst → best)

```text
 WORST  Content  → module modifies another's internal data directly
        Common   → modules share global data
        External → depend on external format/protocol
        Control  → one passes a flag telling another WHAT to do
        Stamp    → pass a whole record when only a field is needed
 BEST   Data     → pass only the simple data actually needed
```

### Types of cohesion (worst → best)

```text
 WORST  Coincidental → unrelated tasks lumped together
        Logical      → similar-category tasks, chosen by a flag
        Temporal     → things done at the same time (e.g. init routines)
        Procedural   → steps that must run in order
        Communicational → operate on the same data
        Sequential   → output of one step feeds the next
 BEST   Functional   → all parts contribute to ONE well-defined task
```

!!! important "IMPORTANT TO REMEMBER"
    - **Low coupling + high cohesion = good design** (maintainable, reusable, testable).
    - Best coupling = **Data coupling**; worst = **Content coupling**.
    - Best cohesion = **Functional cohesion**; worst = **Coincidental cohesion**.

!!! trap "COMMON EXAM TRAP"
    Do not invert the goals. We want coupling **low** and cohesion **high** — never the reverse. Also do not confuse the two words: **cohesion is WITHIN one module; coupling is BETWEEN modules.**

---

## 13.15 SOLID Principles (OO Design)

**SOLID** is a set of five design principles (Robert C. Martin) for building maintainable, extensible OO systems.

| Letter | Principle | One-line meaning |
|---|---|---|
| **S** | **Single Responsibility** | A class should have **one, and only one, reason to change** (one job). |
| **O** | **Open/Closed** | Software entities should be **open for extension, closed for modification** (extend via new code, don't edit tested code). |
| **L** | **Liskov Substitution** | A subclass object must be **substitutable** for its base class without breaking correctness. |
| **I** | **Interface Segregation** | Prefer **many small, specific interfaces** over one fat interface; clients shouldn't depend on methods they don't use. |
| **D** | **Dependency Inversion** | Depend on **abstractions, not concretions**; high-level modules shouldn't depend on low-level details. |

### Short intuition for each

- **S** — A `Report` class shouldn't also handle *printing* and *emailing*; split those out. One reason to change.
- **O** — To add a new shape, add a `Triangle` class; don't edit the existing area-calculating `switch`.
- **L** — If `Square extends Rectangle` but breaks code that sets width/height independently, it violates LSP. A subtype must honour the base's contract.
- **I** — Don't force a `Printer` interface with `scan()`, `fax()`, `print()` on a simple printer; split into `Printable`, `Scannable`, etc.
- **D** — A `NotificationService` should depend on a `MessageSender` interface, not directly on `EmailSender`; inject the concrete type.

!!! important "IMPORTANT TO REMEMBER"
    - **SOLID = S**ingle responsibility, **O**pen/closed, **L**iskov substitution, **I**nterface segregation, **D**ependency inversion.
    - Open/Closed and Dependency Inversion are the ones most enabled by **polymorphism + interfaces/abstraction**.
    - Liskov Substitution is what makes **safe** run-time polymorphism possible.

!!! trap "COMMON EXAM TRAP"
    The 'O' is **Open/Closed**, not "Object". The 'L' is **Liskov Substitution** (a person's name), not "Loose coupling." MCQs plant these fake expansions.

---

## Quick Revision

!!! revision "QUICK REVISION — memorise every line"
    - **Four pillars (A PIE):** Abstraction, Polymorphism, Inheritance, Encapsulation.
    - **Class** = blueprint (no per-object memory); **Object** = instance (real memory).
    - **Encapsulation** = bundle data+methods **and hide data** via access modifiers (`private/protected/public`). Answers *how it's packaged*.
    - **Abstraction** = show essentials, hide complexity; via **abstract classes/interfaces**. Answers *what it does*. (Encapsulation ≠ Abstraction.)
    - **Inheritance** = IS-A, code reuse; Java has **no multiple class inheritance** (diamond problem) — uses interfaces; C++ uses **virtual base classes**. Constructor order **base→derived**, destructor **derived→base**. Constructors are not inherited.
    - **Polymorphism**: **Overloading = compile-time/static/early binding**; **Overriding = run-time/dynamic/late binding** (needs `virtual` in C++; default in Java).
    - **Overloading**: same class, **different signature**, return type not part of signature. **Overriding**: subclass, **same signature**. `static` methods are **hidden**, not overridden. Fields & statics are **never** polymorphic.
    - **Static binding**: overloaded, static, private, final methods, field access. **Dynamic binding**: virtual/overridden instance methods via **vtable**.
    - **Abstract class**: partial impl + state + constructor, **one** per class, `extends`. **Interface**: pure contract, constants only, **many** per class, `implements`; Java 8+ adds default/static methods. A class extends one class, implements many interfaces.
    - **Association** (uses-a, no ownership) ⊃ **Aggregation** (weak has-a, hollow ◇, part survives whole) and **Composition** (strong part-of, filled ◆, part dies with whole).
    - **Constructor**: same name as class, no return type, auto-called, can be overloaded; **default vanishes** once you define any constructor. **Destructor** (C++ `~Class`): one only, no params, no overload; make it **virtual** for polymorphic base classes. Java has GC, no destructors.
    - **Message passing** = receiver + method + arguments; runtime glue of OOP.
    - **Coupling** between modules → keep **LOW** (best: data; worst: content). **Cohesion** within a module → keep **HIGH** (best: functional; worst: coincidental).
    - **SOLID** = Single-responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.

---

## 10 Quick Revision Questions

1. **Q:** Which pillar is achieved primarily by access specifiers? **A:** Encapsulation (data hiding).
2. **Q:** Overloading uses which binding? **A:** Static / compile-time / early binding.
3. **Q:** Why does Java forbid multiple inheritance of classes? **A:** To avoid the diamond (ambiguity) problem; it allows multiple interfaces instead.
4. **Q:** In C++, what keyword makes a method dispatch dynamically? **A:** `virtual`.
5. **Q:** Can an abstract class have a constructor? **A:** Yes (called by subclasses); an interface cannot.
6. **Q:** Aggregation vs Composition one-word test? **A:** Can the part exist independently? Yes → aggregation; No → composition.
7. **Q:** Construction order in inheritance? **A:** Base class constructor first, then derived; destructors reverse.
8. **Q:** Is return type part of a method's overload signature (Java)? **A:** No — differing only by return type is not overloading (compile error).
9. **Q:** Good design goal for coupling and cohesion? **A:** Low coupling, high cohesion.
10. **Q:** What does the 'L' in SOLID stand for? **A:** Liskov Substitution Principle.

---

## Chapter Question Bank

!!! question "Q1 [L1] [PYQ-INSPIRED]"
    Which of the following is **NOT** one of the four fundamental principles (pillars) of OOP?
    A. Encapsulation   B. Inheritance   C. Compilation   D. Polymorphism

!!! solution "Solution"
    **Answer: C.** The four pillars are Abstraction, Polymorphism, Inheritance, Encapsulation (A PIE). "Compilation" is a build step, not an OOP principle. A, B, D are all genuine pillars.
    *Exam takeaway:* Memorise A PIE; distractors often insert real-sounding CS words like "compilation" or "concurrency."

!!! question "Q2 [L2] [PYQ-INSPIRED]"
    The mechanism of binding a function call to its definition at **compile time** is called:
    A. Late binding   B. Dynamic binding   C. Early binding   D. Virtual dispatch

!!! solution "Solution"
    **Answer: C.** Compile-time binding = early/static binding, used for overloaded, static, private and final methods. A and B are synonyms for run-time binding; D (virtual dispatch) is a run-time mechanism.
    *Exam takeaway:* Early = static = compile-time; Late = dynamic = run-time. Learn the synonym clusters.

!!! question "Q3 [L2] [PYQ-INSPIRED]"
    Which pillar of OOP is best described as "hiding the internal implementation and exposing only the necessary functionality"?
    A. Inheritance   B. Abstraction   C. Encapsulation   D. Polymorphism

!!! solution "Solution"
    **Answer: B.** Abstraction = exposing essential features, hiding *how*. Encapsulation (C) is the related but distinct idea of bundling data with methods and restricting access to data. The keyword "exposing only necessary functionality / hiding implementation" points to abstraction.
    *Exam takeaway:* Abstraction = hide *complexity* (what vs how); Encapsulation = hide *data* (access control). If the stem says "access specifiers," pick encapsulation.

!!! question "Q4 [L3] [PYQ-INSPIRED]"
    Consider the C++ code:
    ```cpp
    class A { public: void show(){ cout<<"A"; } };
    class B: public A { public: void show(){ cout<<"B"; } };
    A* p = new B();  p->show();
    ```
    What is printed?
    A. A   B. B   C. Compile error   D. AB

!!! solution "Solution"
    **Answer: A.** `show()` is **not** declared `virtual`, so `p->show()` uses **static binding** based on the pointer's type `A*`, printing "A". Had `show()` been `virtual`, it would print "B". No error occurs.
    Why B is wrong: dynamic dispatch requires `virtual`. Why C is wrong: the code is legal.
    *Exam takeaway:* In C++, **no `virtual` ⇒ base version via pointer type.** This is the single most-tested C++ polymorphism trap.

!!! question "Q5 [L3] [PYQ-INSPIRED]"
    Two methods `int f(int)` and `double f(int)` are declared in the same class. This is:
    A. Valid overloading   B. Valid overriding   C. A compile-time error   D. Valid, resolved at run time

!!! solution "Solution"
    **Answer: C.** They differ **only in return type**; the parameter lists are identical, so they have the same signature. Overloading requires different parameter lists, so this is a compile error (in both Java and C++). It is not overriding (same class, no inheritance).
    *Exam takeaway:* **Return type is not part of the overload signature.** Differ the parameters, not just the return type.

!!! question "Q6 [L2] [PYQ-INSPIRED]"
    In Java, a class can:
    A. extend multiple classes   B. implement multiple interfaces   C. extend multiple interfaces via a class   D. instantiate an interface

!!! solution "Solution"
    **Answer: B.** A Java class `extends` exactly **one** class but `implements` **many** interfaces (this is Java's controlled form of multiple inheritance of type). A is false (no multiple class inheritance). D is false (interfaces cannot be instantiated). C is worded to mislead — a class uses `implements` for interfaces, not `extends`.
    *Exam takeaway:* extend **one** class, implement **many** interfaces.

!!! question "Q7 [L3] [PYQ-INSPIRED]"
    A relationship in which the *part* object **cannot exist independently** of the *whole* object is called:
    A. Association   B. Aggregation   C. Composition   D. Inheritance

!!! solution "Solution"
    **Answer: C.** Composition = strong ownership; the part's lifetime is tied to the whole (destroy whole → destroy part), drawn with a **filled diamond ◆**. Aggregation (B) is weak — the part survives independently (hollow diamond ◇). Association (A) is the general umbrella with no ownership. Inheritance (D) is IS-A, not whole–part.
    *Exam takeaway:* "Part dies with the whole" = Composition; "part survives" = Aggregation.

!!! question "Q8 [L4] [PYQ-INSPIRED]"
    In C++, what is printed?
    ```cpp
    class Base   { public: Base(){cout<<"1";}  ~Base(){cout<<"4";} };
    class Deriv: public Base { public: Deriv(){cout<<"2";} ~Deriv(){cout<<"3";} };
    int main(){ Deriv d; return 0; }
    ```
    A. 1234   B. 2143   C. 1243   D. 2134

!!! solution "Solution"
    **Answer: A.** Construction runs **base → derived**: Base ctor "1", then Deriv ctor "2". At scope end, destruction is **reverse**: Deriv dtor "3", then Base dtor "4". Output = "1234".
    *Exam takeaway:* Constructors top-down (base first), destructors bottom-up (derived first). Reverse order is guaranteed.

!!! question "Q9 [L4] [PYQ-INSPIRED]"
    Which statement about C++ destructors is **FALSE**?
    A. A class can have only one destructor.   B. Destructors can be overloaded.   C. A polymorphic base class should have a virtual destructor.   D. Destructors take no arguments.

!!! solution "Solution"
    **Answer: B** (this is the false statement, i.e. the correct choice). Destructors **cannot** be overloaded — a class has exactly one, taking no parameters and returning nothing (A, D true). C is true: without a virtual destructor, `delete basePtr` on a derived object skips the derived destructor → leak/UB.
    *Exam takeaway:* Constructors can be overloaded; destructors cannot. Make base destructors `virtual` for polymorphic hierarchies.

!!! question "Q10 [L2] [PYQ-INSPIRED]"
    Good software design aims for:
    A. High coupling, high cohesion   B. Low coupling, low cohesion   C. Low coupling, high cohesion   D. High coupling, low cohesion

!!! solution "Solution"
    **Answer: C.** Low coupling (modules independent, easy to change) and high cohesion (each module focused on one job) yield maintainable, reusable code. All other combinations are worse.
    *Exam takeaway:* Chant "**low coupling, high cohesion**." Coupling is *between* modules; cohesion is *within*.

!!! question "Q11 [L3] [PYQ-INSPIRED]"
    Which type of coupling is considered the **best (loosest)**?
    A. Content coupling   B. Common coupling   C. Control coupling   D. Data coupling

!!! solution "Solution"
    **Answer: D.** Data coupling — modules communicate by passing only the simple data they need — is the loosest and most desirable. Content coupling (A), where one module touches another's internals, is the **worst**. Common (shared global data) and control (passing flags that dictate behaviour) sit in between.
    *Exam takeaway:* Best-to-worst coupling: Data < Stamp < Control < External < Common < Content (data best, content worst).

!!! question "Q12 [L3] [PYQ-INSPIRED]"
    The strongest and most desirable form of **cohesion** is:
    A. Coincidental   B. Temporal   C. Functional   D. Logical

!!! solution "Solution"
    **Answer: C.** Functional cohesion — every element contributes to a single, well-defined task — is best. Coincidental (A) — unrelated elements grouped arbitrarily — is worst. Temporal and logical are weak middle forms.
    *Exam takeaway:* Best cohesion = **Functional**; worst = **Coincidental**.

!!! question "Q13 [L4] [PYQ-INSPIRED]"
    In Java, what does the following print?
    ```java
    class A { static void m(){ System.out.println("A"); } }
    class B extends A { static void m(){ System.out.println("B"); } }
    A ref = new B();
    ref.m();
    ```
    A. A   B. B   C. Compile error   D. Runtime error

!!! solution "Solution"
    **Answer: A.** `static` methods are **not overridden — they are hidden.** The call `ref.m()` is resolved by the **declared reference type** `A` at compile time, so "A" is printed. (Calling a static method via an instance reference is legal but discouraged.) If `m()` were an instance method, dynamic dispatch would print "B".
    *Exam takeaway:* **Static methods are hidden, not overridden; resolved by reference type, not object type.**

!!! question "Q14 [L2] [PYQ-INSPIRED]"
    Which of these correctly matches the OOP concept with its mechanism?
    A. Run-time polymorphism ↔ method overloading   B. Compile-time polymorphism ↔ method overriding   C. Run-time polymorphism ↔ method overriding   D. Encapsulation ↔ inheritance

!!! solution "Solution"
    **Answer: C.** Run-time (dynamic) polymorphism is achieved through method **overriding** (virtual dispatch). Overloading gives **compile-time** polymorphism, so A and B are swapped/incorrect. D pairs unrelated concepts.
    *Exam takeaway:* Overriding → run-time; Overloading → compile-time. Never swap them.

!!! question "Q15 [L3] [PYQ-INSPIRED]"
    Consider a `Shape` base class with a `virtual double area()` and derived `Circle`, `Square`. A loop iterates over `vector<Shape*>` calling `area()`. This design primarily demonstrates:
    A. Encapsulation   B. Static binding   C. Run-time polymorphism via dynamic binding   D. Operator overloading

!!! solution "Solution"
    **Answer: C.** A base pointer calling a `virtual` method dispatches to each object's actual override at run time — textbook run-time polymorphism implemented by dynamic binding (vtable). It is not static binding (B) because the method is virtual; encapsulation (A) and operator overloading (D) are unrelated here.
    *Exam takeaway:* Base pointer/reference + virtual method + different object types = dynamic polymorphism.

!!! question "Q16 [L4] [GATE PYQ — SUPPLEMENTARY]"
    A subclass object must be usable anywhere its superclass object is expected, without altering the correctness of the program. This is the:
    A. Open/Closed Principle   B. Liskov Substitution Principle   C. Interface Segregation Principle   D. Single Responsibility Principle

!!! solution "Solution"
    **Answer: B.** This is the exact statement of the **Liskov Substitution Principle** (the 'L' in SOLID). Open/Closed (A) is about extension without modification; Interface Segregation (C) is about small focused interfaces; Single Responsibility (D) is about one reason to change.
    *Exam takeaway:* "Subtype substitutable for base type" = Liskov. It is what makes safe polymorphism possible.

!!! question "Q17 [L2] [PYQ-INSPIRED]"
    Which of the following can an **interface** (classic Java, pre-Java 8) contain?
    A. Instance variables with values   B. Constructors   C. Only public abstract methods and public static final constants   D. Private concrete methods

!!! solution "Solution"
    **Answer: C.** A classic interface holds only implicitly `public abstract` method signatures and `public static final` constants. It has no constructors (B false), no instance/mutable fields (A false), and pre-Java 9 no private methods (D false). (Java 8+ adds default/static methods; Java 9 adds private methods — but the stem specifies pre-Java 8.)
    *Exam takeaway:* Interface fields are constants (`public static final`); interfaces have no constructor and no per-object state.

!!! question "Q18 [L1] [PYQ-INSPIRED]"
    A blueprint or template from which objects are created is called a:
    A. Method   B. Class   C. Package   D. Namespace

!!! solution "Solution"
    **Answer: B.** A class is the template defining fields and methods; objects are instances created from it. A method is a behaviour; package/namespace are grouping mechanisms.
    *Exam takeaway:* Class = blueprint; Object = instance built from it.

!!! question "Q19 [L4] [PYQ-INSPIRED]"
    Which statement is **TRUE** regarding abstract classes and interfaces?
    A. Both can be instantiated directly.   B. An abstract class can provide method implementations; a classic interface cannot hold instance state.   C. A class can extend multiple abstract classes.   D. Interfaces can have constructors.

!!! solution "Solution"
    **Answer: B.** Abstract classes can contain concrete (implemented) methods and instance fields; classic interfaces cannot hold per-object mutable state. A is false (neither can be instantiated). C is false (single class inheritance in Java). D is false (interfaces have no constructors).
    *Exam takeaway:* Abstract class = partial implementation + state + constructor; interface = contract, many per class, no constructor/state.

!!! question "Q20 [L3] [PYQ-INSPIRED]"
    Object A holds a reference to Object B and simply calls B's methods; B is created and destroyed independently of A. This relationship is best modelled as:
    A. Composition   B. Aggregation/Association   C. Inheritance   D. Friendship

!!! solution "Solution"
    **Answer: B.** Because B exists independently of A (no lifetime ownership), this is aggregation/association, **not** composition. Composition (A) would require B's lifetime to be tied to A. Inheritance (C) is IS-A, not a usage/ownership link. "Friendship" (D) in C++ is an access grant, not a modelling relationship of this kind.
    *Exam takeaway:* Independent lifetime → aggregation/association; tied lifetime → composition.

!!! question "Q21 [L5] [PYQ-INSPIRED]"
    In C++, given a base class with a **non-virtual** destructor, `Base* p = new Derived(); delete p;` results in:
    A. Both destructors run correctly   B. Only the Base destructor runs → possible resource leak / undefined behaviour   C. Only the Derived destructor runs   D. Compile error

!!! solution "Solution"
    **Answer: B.** With a non-virtual base destructor, `delete p` (where `p` is a base pointer to a derived object) invokes only the **base** destructor; the derived destructor is skipped. If the derived class held resources, they leak — the standard calls this undefined behaviour. The fix is to declare the base destructor `virtual`. No compile error occurs (D wrong).
    *Exam takeaway:* Polymorphic base classes **must** have a `virtual` destructor, or `delete` through a base pointer skips derived cleanup.

!!! question "Q22 [L3] [PYQ-INSPIRED]"
    Which pair correctly lists a compile-time and a run-time polymorphism mechanism respectively?
    A. Overriding, Overloading   B. Overloading, Overriding   C. Inheritance, Encapsulation   D. Templates, Overloading

!!! solution "Solution"
    **Answer: B.** Overloading is resolved at compile time; overriding (virtual dispatch) is resolved at run time. A reverses them. C lists non-polymorphism concepts. D is wrong because both templates and overloading are compile-time.
    *Exam takeaway:* Compile-time = overloading (and templates/operator overloading); run-time = overriding.

!!! question "Q23 [L4] [PYQ-INSPIRED] — Assertion–Reason"
    **Assertion (A):** In Java, all non-static, non-final, non-private instance methods support run-time polymorphism by default.
    **Reason (R):** Java resolves such method calls using the actual object's type at run time (dynamic dispatch).
    A. Both A and R true, R correctly explains A   B. Both true, R does not explain A   C. A true, R false   D. A false, R true

!!! solution "Solution"
    **Answer: A.** In Java, ordinary instance methods are virtual by default, so they are dispatched on the runtime object type — exactly what R states, and R is the correct reason for A. (Contrast with C++, where you must write `virtual`.)
    *Exam takeaway:* Java methods are virtual by default; C++ methods are not. The reason (dynamic dispatch on object type) explains the behaviour.

!!! question "Q24 [L2] [PYQ-INSPIRED]"
    "A class should have only one reason to change." This is the:
    A. Single Responsibility Principle   B. Open/Closed Principle   C. Dependency Inversion Principle   D. Liskov Substitution Principle

!!! solution "Solution"
    **Answer: A.** One reason to change = one responsibility = Single Responsibility Principle (the 'S' in SOLID). Open/Closed is about extension vs modification; Dependency Inversion is about depending on abstractions; Liskov is about substitutability.
    *Exam takeaway:* SRP = one job, one reason to change.

!!! question "Q25 [L5] [PYQ-INSPIRED]"
    A design where high-level modules depend on **abstractions** (interfaces) rather than concrete low-level classes follows which principle, and which pillar most enables it?
    A. Interface Segregation; Encapsulation   B. Dependency Inversion; Abstraction/Polymorphism   C. Open/Closed; Inheritance only   D. Single Responsibility; Composition

!!! solution "Solution"
    **Answer: B.** Depending on abstractions rather than concretions is the **Dependency Inversion Principle**, and it is enabled by **abstraction** (defining interfaces) plus **polymorphism** (swapping concrete implementations behind the interface at run time). A names the wrong principle; C is too narrow (inheritance alone); D mismatches.
    *Exam takeaway:* Dependency Inversion + Open/Closed lean on abstraction and polymorphism — program to an interface, not an implementation.

!!! question "Q26 [L3] [PYQ-INSPIRED]"
    Which of the following is achieved when a base class reference points to a derived class object and calls an overridden method?
    A. Method hiding   B. Dynamic method dispatch   C. Static binding   D. Operator overloading

!!! solution "Solution"
    **Answer: B.** This is dynamic method dispatch (run-time polymorphism): the overridden method chosen depends on the actual object type. Method hiding (A) applies to static methods/fields. Static binding (C) would ignore the object's real type. Operator overloading (D) is unrelated.
    *Exam takeaway:* Base ref + overridden instance method = dynamic dispatch.

!!! question "Q27 [L4] [PYQ-INSPIRED]"
    Consider Java code:
    ```java
    class A { int x = 10; }
    class B extends A { int x = 20; }
    A obj = new B();
    System.out.println(obj.x);
    ```
    Output?
    A. 10   B. 20   C. Compile error   D. 30

!!! solution "Solution"
    **Answer: A.** **Field access is NOT polymorphic in Java** — it is resolved by the **declared (reference) type** `A` at compile time, so `obj.x` accesses `A`'s `x` = 10. Only overridden *instance methods* are dynamic. This "field shadowing" trap catches many students who expect 20.
    *Exam takeaway:* Fields and static members are bound by reference type; only instance-method overrides are dynamic.

!!! question "Q28 [L2] [PYQ-INSPIRED]"
    The process by which one object sends a request to another object to perform an action (invoke a method) is called:
    A. Inheritance   B. Message passing   C. Encapsulation   D. Instantiation

!!! solution "Solution"
    **Answer: B.** Message passing = an object invoking another object's method (receiver + method + arguments). Inheritance is class reuse; encapsulation is data hiding; instantiation is creating an object.
    *Exam takeaway:* Objects communicate via message passing (method calls).

!!! question "Q29 [L3] [PYQ-INSPIRED]"
    Which is a correct example of **aggregation** rather than composition?
    A. A House and its Rooms   B. A Human and its Heart   C. A University and its Students   D. An Order and its OrderLines

!!! solution "Solution"
    **Answer: C.** A University *has* Students, but students exist independently and can move to another university — weak ownership = aggregation. House–Rooms (A), Human–Heart (B) and Order–OrderLines (D) are typically composition, where the part's lifetime is bound to the whole.
    *Exam takeaway:* If the part can survive the whole and belong elsewhere, it's aggregation; if it lives and dies with the whole, it's composition.

!!! question "Q30 [L5] [PYQ-INSPIRED]"
    Which set of statements is entirely **correct**?
    (i) An abstract class can have a constructor.
    (ii) An interface can be instantiated.
    (iii) A constructor can be virtual in C++.
    (iv) Destructors can be overloaded.
    A. Only (i)   B. (i) and (iii)   C. (i), (ii), (iv)   D. All four

!!! solution "Solution"
    **Answer: A.** Only (i) is true — abstract classes have constructors (invoked when a subclass is instantiated). (ii) is false (interfaces cannot be instantiated). (iii) is false (constructors cannot be `virtual`; only destructors can). (iv) is false (a class has exactly one, non-overloadable destructor).
    *Exam takeaway:* Abstract classes have constructors; interfaces don't. Constructors can't be virtual; destructors can be virtual but not overloaded.

!!! question "Q31 [L4] [PYQ-INSPIRED]"
    In C++, `class D : virtual public A` is used to:
    A. Make all of A's methods virtual   B. Solve the diamond problem by keeping a single shared copy of A   C. Prevent D from being inherited   D. Make A abstract

!!! solution "Solution"
    **Answer: B.** **Virtual inheritance** ensures that when multiple paths lead to base `A` (the diamond), only **one shared subobject** of `A` exists, resolving ambiguity. It does not make methods virtual (A), seal the class (C), or make A abstract (D).
    *Exam takeaway:* `virtual` on a base-class inheritance = single shared base subobject = diamond-problem fix (C++ only).

!!! question "Q32 [L2] [PYQ-INSPIRED]"
    Which statement about coupling and cohesion is correct?
    A. Cohesion measures interdependence between modules.   B. Coupling measures how focused a module is.   C. Cohesion is within a module; coupling is between modules.   D. Both should be high for good design.

!!! solution "Solution"
    **Answer: C.** Cohesion is an *intra*-module property (how focused one module is); coupling is an *inter*-module property (how dependent modules are on each other). A and B swap the definitions. D is wrong — we want cohesion **high** but coupling **low**.
    *Exam takeaway:* Cohesion = within (want high); Coupling = between (want low). Do not swap the words or the goals.
