export default {
  id: "abstraction", title: "Protocols & Generics", level: "Intermediate", icon: "braces", color: "yellow",
  description: "Define contracts, build reusable algorithms, and choose what to expose in an API.",
  lessons: [
["protocols","Protocols and default behavior",25,"protocols","Express what an algorithm needs and provide shared behavior.",
["Declare real requirements|A protocol can require methods, properties, initializers, and subscripts. A property declared `{ get }` can be satisfied by a writable stored property or a getter. `{ get set }` requires writable access.",
"Default by requirement|A protocol extension can supply a default implementation of a requirement. A conforming type can provide its own implementation. A method defined only in an extension is selected from the static type when you call it through a protocol-typed value.",
"Keep interfaces narrow|A reporting function can accept any value with a label. A separate protocol can describe values that can be persisted. Small interfaces make test doubles easier to build."],
String.raw`protocol Labeled {
    var label: String { get }
    func display() -> String
}
extension Labeled {
    func display() -> String { "[\(label)]" }
}
struct Marker: Labeled { let label: String }
print(Marker(label: "Water").display())`,
"Format a warning label","Declare display as a requirement with a default. Let Marker use it, and make Warning render an exclamation mark on each side. Print both through protocol-typed values.",
"Test dispatch through an array of `any Labeled`.",
String.raw`protocol Labeled {
    var label: String { get }
    // TODO: Declare display.
}
struct Marker: Labeled { let label: String }
// TODO: Provide default behavior and define Warning.
let labels: [any Labeled] = [Marker(label: "Water"), Warning(label: "Ice")]
for item in labels { print(item.display()) }`,
String.raw`protocol Labeled {
    var label: String { get }
    func display() -> String
}
extension Labeled {
    func display() -> String { "[\(label)]" }
}
struct Marker: Labeled { let label: String }
struct Warning: Labeled {
    let label: String
    func display() -> String { "!\(label)!" }
}
let labels: [any Labeled] = [Marker(label: "Water"), Warning(label: "Ice")]
for item in labels { print(item.display()) }`,"[Water]\n!Ice!"],
["generics","Generic algorithms and constraints",26,"generics","Make reusable functions that retain concrete type information.",
["Name the unknown type|A generic parameter such as `T` represents a concrete type chosen at each call site. Repeat that parameter to express that values share a type relationship, and use it in the return type to preserve it.",
"Require only necessary operations|`T: Comparable` allows ordering. `T: Equatable` supports equality. Use `where` when a constraint relates associated types or makes a complex signature easier to read.",
"Design for empty collections|A generic operation returning the first or best element should account for empty input. Swift’s `Collection` protocol might use a non-Int index, so use `first`, `indices`, and iterator methods."],
String.raw`func smallest<T: Comparable>(_ first: T, _ second: T) -> T {
    first < second ? first : second
}
print(smallest(8, 3))
print(smallest("Ridge", "Creek"))`,
"Find the first match generically","Implement firstMatch for any Sequence whose elements are Equatable. Return the first matching element, or nil.",
"In a `where` clause, require `S.Element: Equatable` and call `sequence.first { $0 == target }`.",
String.raw`func firstMatch<S: Sequence>(_ sequence: S, target: S.Element) -> S.Element?
where S.Element: Equatable {
    // TODO: Return the first match.
    return nil
}
print(firstMatch([3, 1, 3], target: 1) ?? -1)
print(firstMatch(["ridge", "river"], target: "lake") ?? "Missing")`,
String.raw`func firstMatch<S: Sequence>(_ sequence: S, target: S.Element) -> S.Element?
where S.Element: Equatable {
    sequence.first { $0 == target }
}
print(firstMatch([3, 1, 3], target: 1) ?? -1)
print(firstMatch(["ridge", "river"], target: "lake") ?? "Missing")`,"1\nMissing"],
["associated-types","Associated types and where clauses",25,"generics","Connect a protocol’s inputs and outputs without committing to one type.",
["Let the conformer choose|An `associatedtype` names a type used by protocol requirements. A conformer can infer it from the signature it implements. A primary associated type can be written in angle brackets on the protocol declaration for use in constraints.",
"Keep relationships visible|A generic function constrained to a protocol can refer to `T.Output`. A same-type constraint such as `A.Output == B.Output` ensures that two independently chosen conformers produce compatible results.",
"Distinguish protocol generics|A type parameter on a generic struct is chosen when constructing the generic type. Each protocol conformance fixes its associated types."],
String.raw`protocol Metric {
    associatedtype Reading
    func read() -> Reading
}
struct TrailDistance: Metric {
    func read() -> Int { 8 }
}
func sample<M: Metric>(_ metric: M) -> M.Reading { metric.read() }
print(sample(TrailDistance()))`,
"Combine compatible metrics","Implement pair using two generic conformers. Require that both readings share the same type and return the two values.",
"Use `where A.Reading == B.Reading` and make the result `(A.Reading, A.Reading)`.",
String.raw`protocol Metric {
    associatedtype Reading
    func read() -> Reading
}
struct Distance: Metric {
    let kilometers: Int
    func read() -> Int { kilometers }
}
// TODO: Implement pair.
let (first, second) = pair(Distance(kilometers: 5), Distance(kilometers: 9))
print(first, second)`,
String.raw`protocol Metric {
    associatedtype Reading
    func read() -> Reading
}
struct Distance: Metric {
    let kilometers: Int
    func read() -> Int { kilometers }
}
func pair<A: Metric, B: Metric>(_ a: A, _ b: B) -> (A.Reading, A.Reading)
where A.Reading == B.Reading {
    (a.read(), b.read())
}
let (first, second) = pair(Distance(kilometers: 5), Distance(kilometers: 9))
print(first, second)`,"5 9"],
["opaque-types","Opaque types and existentials",26,"opaqueandboxedprotocoltypes","Choose between a hidden concrete type and heterogeneous runtime values.",
["Read some as an implementation choice|A return type such as `some Sequence<Int>` hides the underlying result type from callers while preserving its identity. Each return path must produce the same underlying type for a given generic substitution.",
"Read any as a runtime choice|`any Label` can hold different conforming values over time. It is useful for a heterogeneous array or a value chosen dynamically. Operations that need concrete associated type relationships may require a constrained existential or generic signature.",
"Pick the direction of abstraction|A caller chooses a generic argument. An implementation chooses the concrete type of an opaque result. An existential can hold whichever conforming value the program chooses at runtime."],
String.raw`protocol Label { var text: String { get } }
struct Plain: Label { let text: String }
struct Alert: Label { let message: String; var text: String { "!" + message } }
func standard() -> some Label { Plain(text: "Trail") }
let mixed: [any Label] = [standard(), Alert(message: "Ice")]
for item in mixed { print(item.text) }`,
"Support two runtime display choices","Implement label so it can return either a Plain or an Alert. Keep the existential return type and print both variants.",
"Because `any Label` supports different conforming types, put a branch in the implementation.",
String.raw`protocol Label { var text: String { get } }
struct Plain: Label { let text: String }
struct Alert: Label { let text: String }
func label(closed: Bool) -> any Label {
    // TODO: Return an Alert for a closed trail.
    return Plain(text: "Open")
}
print(label(closed: false).text)
print(label(closed: true).text)`,
String.raw`protocol Label { var text: String { get } }
struct Plain: Label { let text: String }
struct Alert: Label { let text: String }
func label(closed: Bool) -> any Label {
    if closed { return Alert(text: "Closed") }
    return Plain(text: "Open")
}
print(label(closed: false).text)
print(label(closed: true).text)`,"Open\nClosed"],
["casting","Type casting and dynamic inputs",20,"typecasting","Recover specific types at the boundary of dynamic data.",
["Inspect or bind|`is` checks whether a value satisfies a type. `as?` attempts conversion or a downcast and returns an optional. `as!` traps on failure, so prefer a conditional cast when inputs can vary.",
"Use dynamic types at the boundary|An `Any` value may hold a value of any type. Convert it to a well-typed model as soon as the structure can be validated. Preserve the reason for rejection if the caller can act on it.",
"Use mapped type patterns|A `switch` can bind with a case such as `case let label as String`. Put the most specific patterns first and provide a fallback for inputs you do not recognize."],
String.raw`let items: [Any] = ["Ridge", 4, true]
for item in items {
    switch item {
    case let label as String: print(label)
    case let count as Int: print("\(count) markers")
    default: print("Unknown")
    }
}`,
"Extract only integer readings","Cast each input to Int. Print the successful conversions in order and preserve zero as a valid reading.",
"Use `compactMap { $0 as? Int }` to collect only successful casts.",
String.raw`let raw: [Any] = [3, "4", false, 0, 7.0]
// TODO: Extract and print the actual Int values.`,
String.raw`let raw: [Any] = [3, "4", false, 0, 7.0]
for number in raw.compactMap({ $0 as? Int }) { print(number) }`,"3\n0"],
["access-control","Access control and API boundaries",23,"accesscontrol","Expose intentional operations and protect the state behind them.",
["Choose the scope|Swift offers `private`, `fileprivate`, `internal`, `package`, `public`, and `open`. The default is normally `internal`. `open` allows subclassing or overriding from another module where the declaration permits it.",
"Split read and write access|`private(set)` allows callers that can read a property to use its getter while reserving mutation for a narrower scope. An update method can enforce an invariant.",
"Audit the public signature|A public API can’t expose a less visible type in its signature. A public struct generally needs an explicit public initializer for clients in other modules to create it."],
String.raw`public struct Counter {
    public private(set) var value = 0
    public init() {}
    public mutating func increase() { value += 1 }
}
var counter = Counter()
counter.increase()
print(counter.value)`,
"Keep a water budget valid","Start with 3 liters. Allow valid positive withdrawals up to the balance. Reject all other requests without modifying the balance. Print the two results and final balance.",
"Give balance a `private(set)` setter and put both checks before the mutation.",
String.raw`struct WaterBudget {
    private(set) var liters = 3
    mutating func withdraw(_ amount: Int) -> Bool {
        // TODO: Protect the balance.
        return false
    }
}
var budget = WaterBudget()
print(budget.withdraw(2))
print(budget.withdraw(2))
print(budget.liters)`,
String.raw`struct WaterBudget {
    private(set) var liters = 3
    mutating func withdraw(_ amount: Int) -> Bool {
        guard amount > 0, amount <= liters else { return false }
        liters -= amount
        return true
    }
}
var budget = WaterBudget()
print(budget.withdraw(2))
print(budget.withdraw(2))
print(budget.liters)`,"true\nfalse\n1"]
  ]
};
