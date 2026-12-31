export default {
  id: "logic", title: "Logic & Collections", level: "Beginner", icon: "branch", color: "green",
  description: "Organize data, make decisions, and write reusable functions that handle real inputs.",
  lessons: [
["collections","Arrays, sets, and dictionaries",23,"collectiontypes","Choose a collection based on access and ordering requirements.",
["Decide what matters|An `Array` preserves order and duplicates. A `Set` stores unique `Hashable` elements. A `Dictionary` associates unique `Hashable` keys with values. Sort sets and dictionary keys before displaying a stable report.",
"Read and update safely|Array subscripting traps outside valid indices. Use `first` where you only need the first element. A dictionary lookup returns an optional. `counts[key, default: 0] += 1` creates or updates a count.",
"Consider cost and semantics|Array membership scans elements. Sets and dictionaries use hashing for efficient membership and lookup, with performance dependent on hash distribution. Swift’s standard collections are value types and can share backing storage until mutation."],
String.raw`let tags = ["river", "ridge", "river"]
let unique = Set(tags)
var counts: [String: Int] = [:]
for tag in tags { counts[tag, default: 0] += 1 }
print(unique.sorted())
print(counts["river", default: 0])`,
"Inventory trail markers","Count markers by color and print a stable report sorted by color, one line per color in the form color: count.",
"Increment a dictionary entry with the default-value subscript. Loop over `counts.keys.sorted()`.",
String.raw`let markers = ["blue", "red", "blue"]
// TODO: Count markers and print a sorted report.`,
String.raw`let markers = ["blue", "red", "blue"]
var counts: [String: Int] = [:]
for marker in markers { counts[marker, default: 0] += 1 }
for color in counts.keys.sorted() { print("\(color): \(counts[color, default: 0])") }`,"blue: 2\nred: 1"],
["control-flow","Decisions and loops",20,"controlflow","Branch, loop over values, and exit a path early.",
["Make cases exhaustive|A `switch` must handle every possible value. Ranges and `where` clauses can express a policy directly. Cases do not fall through unless you request `fallthrough`.",
"Separate skip from stop|`continue` skips the current loop iteration. `break` leaves the loop. `return` leaves the function. Use `guard` to surface prerequisites before the main flow and exit its enclosing scope when they fail.",
"Choose a loop by condition|Use `for … in` for known values. Use `while` when a condition controls repetition. `repeat … while` evaluates the condition after the first iteration."],
String.raw`let elevations = [80, 125, 300, 150]
for value in elevations {
    if value > 250 { break }
    if value < 100 { continue }
    print(value)
}`,
"Report safe checkpoints","Skip checkpoints below 2 km. Stop at the first checkpoint at or beyond 8 km. Print the remaining checkpoints in their original order.",
"Use `continue` for the lower bound and `break` for the upper bound.",
String.raw`let checkpoints = [1, 3, 6, 8, 4]
// TODO: Loop over checkpoints and apply both rules.`,
String.raw`let checkpoints = [1, 3, 6, 8, 4]
for km in checkpoints {
    if km < 2 { continue }
    if km >= 8 { break }
    print(km)
}`,"3\n6"],
["functions","Functions and API design",23,"functions","Use labels, defaults, return types, and in-out parameters.",
["Write a readable call|In `func distance(from start: Int, to finish: Int)`, `from` and `to` are call-site labels. The body uses `start` and `finish`. Use `_` for an unlabeled argument when its purpose is clear from the call.",
"Return data when possible|A function that returns a value is easy to test without capturing console output. A single-expression function can return that expression implicitly. Defaults provide a common choice while preserving an explicit override.",
"Control mutation|An `inout` parameter grants writable access for the duration of a call and uses `&` at the call site. Prefer a return value when the caller need not mutate existing storage."],
String.raw`func duration(for distanceKM: Double, at speed: Double = 4) -> Double {
    distanceKM / speed
}
print(duration(for: 12))
print(duration(for: 12, at: 3))`,
"Estimate water usage","Write a function that returns liters needed for a number of hours. Default to 0.5 liters per hour and support an explicit rate.",
"Give the call-site labels `for` and `at`. Both parameters can use `Double`.",
String.raw`// TODO: Define water(for:at:).
print(water(for: 4))
print(water(for: 4, at: 0.75))`,
String.raw`func water(for hours: Double, at hourlyRate: Double = 0.5) -> Double {
    hours * hourlyRate
}
print(water(for: 4))
print(water(for: 4, at: 0.75))`,"2.0\n3.0"],
["closures","Closures and capture",24,"closures","Pass behavior as a value and understand captured state.",
["Read a closure signature|`{ (a: Int, b: Int) -> Bool in a < b }` takes two integers and returns a Boolean. A known context can infer those types. Shorthand arguments `$0` and `$1` are most readable in short expressions.",
"Capture intentionally|A closure can read and mutate variables from the enclosing scope. An explicit capture like `[limit]` evaluates and stores its current value as the closure is created. For a class, a value capture preserves the reference.",
"Distinguish escaping closures|A function parameter declared `@escaping` can outlive the call. Storing a closure on an object that it strongly captures can produce a reference cycle."],
String.raw`var limit = 4
let canWalk: (Int) -> Bool = { [limit] distance in distance <= limit }
limit = 8
print(canWalk(6))`,
"Make an independent ticket dispenser","Return a closure that increments and returns its own ticket number. Create two dispensers and show that advancing one does not advance the other.",
"Declare a mutable counter in `makeDispenser`. The returned closure captures that particular counter.",
String.raw`func makeDispenser() -> () -> Int {
    // TODO: Capture and advance a counter.
    return { 0 }
}
let first = makeDispenser()
let second = makeDispenser()
print(first(), first(), second())`,
String.raw`func makeDispenser() -> () -> Int {
    var next = 0
    return {
        next += 1
        return next
    }
}
let first = makeDispenser()
let second = makeDispenser()
print(first(), first(), second())`,"1 2 1"],
["transforms","Transforming collections",22,"collectiontypes","Use map, compactMap, filter, and reduce to express a data pipeline.",
["Name the operation|`map` transforms each item, `filter` keeps matching items, `compactMap` transforms and discards nil results, and `reduce` combines items into an accumulator.",
"Read the intermediate types|A pipeline from `[String]` to `[Int]` to `Int` separates parsing, validation, and aggregation. Name intermediate results when their values explain a bug or a decision.",
"Consider passes and copies|Chaining eager operations can allocate intermediate collections. Measure before optimizing. Use `lazy` if deferred traversal fits, or a loop to collect several statistics in a single pass."],
String.raw`let readings = ["8", "closed", "3", "12"]
let valid = readings.compactMap { Int($0) }.filter { $0 >= 5 }
print(valid.reduce(0, +))`,
"Summarize distance readings","Parse the input as integers. Discard failed conversions and negatives. Print the number of accepted readings and their sum.",
"Use `compactMap` first. Then filter and reduce the resulting integers.",
String.raw`let readings = ["5", "?", "-2", "9", "0"]
// TODO: Print count and sum of nonnegative integers.`,
String.raw`let readings = ["5", "?", "-2", "9", "0"]
let valid = readings.compactMap { Int($0) }.filter { $0 >= 0 }
print(valid.count, valid.reduce(0, +))`,"3 14"],
["errors","Error handling and recovery",26,"errorhandling","Model failure, throw specific errors, and recover at a useful boundary.",
["Preserve the reason|Use an enum conforming to `Error` to represent meaningful failure cases. A throwing function can return its ordinary value or throw. `try` marks calls whose errors must be handled or propagated.",
"Recover near the decision|Use `do/catch` where you can retry, explain the failure, or choose a fallback. `try?` converts failure to nil and discards its reason. `throws(MyError)` is useful when callers need the exact error type as part of the API.",
"Clean up reliably|`defer` runs when its enclosing scope exits, including by throwing. Multiple deferred blocks run in reverse registration order. Schedule cleanup immediately after acquiring a resource."],
String.raw`enum ReadingError: Error { case negative }
func elevation(_ meters: Int) throws(ReadingError) -> Int {
    guard meters >= 0 else { throw .negative }
    return meters
}
do { print(try elevation(-4)) }
catch { print("Invalid elevation") }`,
"Validate a party size","Throw tooSmall for zero or a negative number and tooLarge above six. Print the thrown case names, then the valid party size, using the inputs in the starter.",
"Use a guard for each bound and keep the error type at the function signature.",
String.raw`enum PartyError: Error { case tooSmall, tooLarge }
func partySize(_ count: Int) throws(PartyError) -> Int {
    // TODO: Validate count.
    return count
}
for count in [0, 7, 4] {
    do { print(try partySize(count)) }
    catch { print(error) }
}`,
String.raw`enum PartyError: Error { case tooSmall, tooLarge }
func partySize(_ count: Int) throws(PartyError) -> Int {
    guard count > 0 else { throw .tooSmall }
    guard count <= 6 else { throw .tooLarge }
    return count
}
for count in [0, 7, 4] {
    do { print(try partySize(count)) }
    catch { print(error) }
}`,"tooSmall\ntooLarge\n4"],
["patterns","Pattern matching",22,"patterns","Destructure values and filter by shape and condition.",
["Match and bind|A `switch` can match tuple components, enum cases, and ranges. Use `let` inside a pattern to extract associated data and `_` to ignore part of the structure.",
"Filter at the boundary|`if case let .success(value) = result` tests and binds one case. `for case let` runs only for matching elements. Add a `where` predicate to constrain the bound data.",
"Order overlapping patterns|Swift chooses the first matching `switch` case. Put specific patterns ahead of general ones. Prefer explicit cases when handling your own enum so the compiler can remind you about new states."],
String.raw`let readings: [Int?] = [nil, 3, 8, nil]
for case let value? in readings where value > 4 {
    print(value)
}`,
"Classify altitude changes","Print descent for negative values, level for zero, and climb for positive values. Use a switch with a range or a where clause.",
"A pattern like `case ..<0:` matches all integers below zero.",
String.raw`let changes = [-2, 0, 5]
for change in changes {
    // TODO: Match and classify change.
}`,
String.raw`let changes = [-2, 0, 5]
for change in changes {
    switch change {
    case ..<0: print("descent")
    case 0: print("level")
    default: print("climb")
    }
}`,"descent\nlevel\nclimb"]
  ]
};
