export default {
  id: "advanced", title: "Advanced Swift", level: "Advanced", icon: "compass", color: "pink",
  description: "Explore Swift’s expressive tools, then package and test code you can share.",
  lessons: [
["advanced-operators","Custom operators and bit flags",24,"advancedoperators","Use bit operations and design a small, predictable operator.",
["Think in bits|On unsigned integers, `|` combines flags, `&` tests a mask, and `<<` shifts bits to a new position. Use `OptionSet` when named flags form part of an API.",
"Respect overflow rules|Ordinary fixed-width integer arithmetic traps on overflow. Operators such as `&+` explicitly use wrapping behavior. Use reporting overflow operations when you need to respond to overflow rather than wrap.",
"Design for the call site|A new operator needs a declaration, implementation, and sometimes a precedence group. Prefer a known precedence group when its behavior fits. A descriptive method name often makes domain behavior easier to discover."],
String.raw`struct Gear: OptionSet {
    let rawValue: UInt8
    static let compass = Gear(rawValue: 1 << 0)
    static let light = Gear(rawValue: 1 << 1)
}
let packed: Gear = [.compass, .light]
print(packed.rawValue, packed.contains(.light))`,
"Model a trail permit mask","Implement three nonoverlapping flags using shifts: day at bit 0, camp at bit 1, and guide at bit 2. Pack day and guide, then print the raw value and whether camp is included.",
"Select distinct bit positions. Use `contains` with the named flag.",
String.raw`struct Permit: OptionSet {
    let rawValue: UInt8
    // TODO: Declare day, camp, and guide flags.
}
let permits: Permit = [.day, .guide]
print(permits.rawValue, permits.contains(.camp))`,
String.raw`struct Permit: OptionSet {
    let rawValue: UInt8
    static let day = Permit(rawValue: 1 << 0)
    static let camp = Permit(rawValue: 1 << 1)
    static let guide = Permit(rawValue: 1 << 2)
}
let permits: Permit = [.day, .guide]
print(permits.rawValue, permits.contains(.camp))`,"5 false"],
["result-builders","Result builders",25,"advancedoperators","Use a builder to turn a block of components into one result.",
["Read the transformation|A result builder rewrites expressions inside an annotated closure into static builder calls. `buildBlock` collects components. `buildExpression` adapts an individual expression to the builder’s component type.",
"Add syntax deliberately|Builders can support `if` with `buildOptional` or `buildEither`, and `for-in` with `buildArray`. A builder’s available methods define the control-flow syntax supported by its blocks.",
"Maintain clarity|A small DSL can make a predictable hierarchy easy to read. Keep transformations inspectable in tests and use a regular function when explicit data flow is clearer."],
String.raw`@resultBuilder
enum Lines {
    static func buildBlock(_ lines: String...) -> [String] { lines }
}
func report(@Lines _ body: () -> [String]) -> String {
    body().joined(separator: "\n")
}
print(report {
    "Trail ready"
    "Pack water"
})`,
"Build a total from a list of literals","Write an Int builder whose buildBlock sums its input. Fill in the annotated helper so the existing block prints 12.",
"The builder receives variadic `Int` arguments. Reduce them from zero.",
String.raw`@resultBuilder
enum Sum {
    // TODO: Define buildBlock.
}
// TODO: Add the result builder annotation to the closure parameter.
func total(_ body: () -> Int) -> Int { body() }
print(total {
    3
    4
    5
})`,
String.raw`@resultBuilder
enum Sum {
    static func buildBlock(_ values: Int...) -> Int { values.reduce(0, +) }
}
func total(@Sum _ body: () -> Int) -> Int { body() }
print(total {
    3
    4
    5
})`,"12"],
["macros","Macros and source context",24,"macros","Understand compile-time expansion and capture caller source context.",
["Observe the call site|With a source-location literal such as `#line` as a parameter default, the compiler supplies the location of the caller. A direct use inside the function reads the location of that expression instead.",
"Distinguish macro roles|Freestanding macros appear as `#name` in expressions or as standalone declarations. Attached macros appear as `@Name` on declarations and can generate members, peers, or conformances according to their declared roles.",
"Explore an implementation|A custom Swift macro has a declaration and a compiler plug-in implementation, usually built with SwiftSyntax. Start with a macro package, expand the use site to inspect the generated syntax, and test the expansion and diagnostics. Follow the linked chapter for the matching SwiftSyntax version and package layout."],
String.raw`func checkpoint(_ message: String, line: Int = #line) {
    print("\(line): \(message)")
}
checkpoint("Trail open")`,
"Capture the calling function","Add a call-site default to report so it prints the name of the calling function before the message.",
"Use `function: String = #function` in the parameter list. Swift displays the parentheses of `checkTrail()`.",
String.raw`func report(_ message: String) {
    // TODO: Capture and print the caller name.
    print(message)
}
func checkTrail() { report("Clear") }
checkTrail()`,
String.raw`func report(_ message: String, function: String = #function) {
    print("\(function): \(message)")
}
func checkTrail() { report("Clear") }
checkTrail()`,"checkTrail(): Clear"],
["ownership","Ownership and noncopyable values",28,"declarations","Use borrow and consume conventions when copies would break a model.",
["Make uniqueness explicit|Most Swift values are copyable. A `~Copyable` type suppresses that default so the compiler can track transfer of a value representing one resource or capability.",
"Read the convention|A `borrowing` parameter allows a temporary read. A `consuming` parameter takes ownership and the caller gives up use of the transferred noncopyable value. An `inout` parameter allows temporary mutation while the caller retains ownership.",
"Read the diagnostic|Try using a local noncopyable value after consuming it. The compiler reports the invalid use. Swift’s ownership checker tracks control flow, so every branch needs to use or transfer the value consistently."],
String.raw`struct Entry: ~Copyable { let number: Int }
func inspect(_ entry: borrowing Entry) { print(entry.number) }
func admit(_ entry: consuming Entry) { print("Admitted \(entry.number)") }
func visit() {
    let token = Entry(number: 7)
    inspect(token)
    admit(token)
}
visit()`,
"Borrow then hand over a trail key","Implement two functions. inspect borrows a Key and prints its name. handOver consumes it and prints Used followed by its name.",
"Use `borrowing Key` and `consuming Key` in the parameter declarations. Inspect first.",
String.raw`struct Key: ~Copyable { let name: String }
// TODO: Define inspect and handOver.
func visit() {
    let key = Key(name: "gate")
    inspect(key)
    handOver(key)
}
visit()`,
String.raw`struct Key: ~Copyable { let name: String }
func inspect(_ key: borrowing Key) { print(key.name) }
func handOver(_ key: consuming Key) { print("Used \(key.name)") }
func visit() {
    let key = Key(name: "gate")
    inspect(key)
    handOver(key)
}
visit()`,"gate\nUsed gate"],
["key-paths","Key paths and dynamic member lookup",23,"expressions","Pass typed property access as a reusable value.",
["Read the generic types|`KeyPath<Root, Value>` expresses a route to a property of `Root` and its resulting `Value` type. Read it with `root[keyPath: path]`. In some function contexts, Swift accepts a key-path expression as a property-reading function.",
"Mutate through a writable path|`WritableKeyPath` supports mutating a value root. `ReferenceWritableKeyPath` supports writing through reference semantics. Prefer a direct property access if the property is already known at the call site.",
"Keep dynamic APIs inspectable|`@dynamicMemberLookup` can resolve member access through a subscript. A key-path-based subscript maintains more static type information than a free-form string-based lookup."],
String.raw`struct Trail { let name: String; let kilometers: Int }
let trails = [Trail(name: "Ridge", kilometers: 8)]
let names = trails.map(\.name)
print(names.joined(separator: ", "))`,
"Select a column by key path","Implement column to project a generic property from an array using a KeyPath. Print the distances with the supplied data.",
"Use `rows.map { $0[keyPath: path] }` and return `[Value]`.",
String.raw`struct Trail { let name: String; let kilometers: Int }
// TODO: Define column.
let sample = [Trail(name: "Ridge", kilometers: 8), Trail(name: "Creek", kilometers: 3)]
print(column(sample, \.kilometers))`,
String.raw`struct Trail { let name: String; let kilometers: Int }
func column<Root, Value>(_ rows: [Root], _ path: KeyPath<Root, Value>) -> [Value] {
    rows.map { $0[keyPath: path] }
}
let sample = [Trail(name: "Ridge", kilometers: 8), Trail(name: "Creek", kilometers: 3)]
print(column(sample, \.kilometers))`,"[8, 3]"],
["swift-testing","Swift packages and tests",29,"https://www.swift.org/documentation/","Turn a reliable function into a package and protect its behavior with tests.",
["Separate build units|Create a folder and run `swift package init --type library` inside it. `Package.swift` describes products, targets, dependencies, and the tools version. Put reusable code under `Sources` and test code under `Tests`.",
"Assert observable behavior|In a test target, `import Testing` and `@testable import YourModule` make tests and internal declarations available. Use `@Test` on a test function and `#expect(...)` for a check that can report actual values. Run `swift test`.",
"Choose useful cases|Test normal output, boundaries, and invalid input. The example uses `assert` in a standalone script for portability. As a follow-up, move the function into the package and convert each assertion into a `#expect` in a test function."],
String.raw`func minutes(for km: Int) -> Int { max(0, km) * 15 }
assert(minutes(for: 4) == 60)
assert(minutes(for: -1) == 0)
print("Checks passed")`,
"Protect the boundary of a progress function","Implement boundedProgress to clamp input from 0 to 100. The starter has three assertions. Add a fourth that verifies the upper boundary itself is accepted.",
"Combine min and max. Distinguish an out-of-range input from the boundary 100.",
String.raw`func boundedProgress(_ value: Int) -> Int {
    // TODO: Clamp value to 0...100.
    return value
}
assert(boundedProgress(-1) == 0)
assert(boundedProgress(45) == 45)
assert(boundedProgress(101) == 100)
// TODO: Check 100.
print("Checks passed")`,
String.raw`func boundedProgress(_ value: Int) -> Int {
    min(100, max(0, value))
}
assert(boundedProgress(-1) == 0)
assert(boundedProgress(45) == 45)
assert(boundedProgress(101) == 100)
assert(boundedProgress(100) == 100)
print("Checks passed")`,"Checks passed"],
["swift-reference","Reading Swift’s language reference",22,"aboutthelanguagereference","Use lexical structure, grammar, declarations, and patterns to answer syntax questions.",
["Start with the category|The language guide teaches a feature. The language reference groups formal rules under lexical structure, types, expressions, statements, declarations, attributes, patterns, and generic arguments. Use the category that matches the point of confusion.",
"Read a declaration in parts|In `let (name, km): (String, Int) = (\"Ridge\", 8)` the left tuple is a pattern with a type annotation. The right-hand side is an expression. Tokens such as keywords and identifiers have lexical rules of their own.",
"Verify a tiny case|Experiment with a minimal .swift file. Contextual keywords have special meaning in certain positions. Backticks can escape a reserved word when it must be used as an identifier. Use `#if swift(>=6.0)` to test language-mode-dependent syntax."],
String.raw`let (trail, distance): (String, Int) = ("Ridge", 8)
if case let (name, kilometers) = (trail, distance), kilometers > 5 {
    print(name)
}`,
"Dissect a declaration and unwrap a pattern","Bind the result tuple’s name and optional distance using an explicit tuple type. Print the name and unwrapped distance with an if-let condition. In a comment, identify the pattern, type annotation, and expression in the declaration.",
"Use `(String, Int?)` for the type annotation and destructure the tuple when declaring it.",
String.raw`// TODO: Declare a labeled result with payload ("Ridge", 8).
// TODO: Unwrap and print the distance.`,
String.raw`// Pattern: (name, distance). Type: (String, Int?). Expression: ("Ridge", 8).
let (name, distance): (String, Int?) = ("Ridge", 8)
if let distance { print(name, distance) }`,"Ridge 8"]
  ]
};
