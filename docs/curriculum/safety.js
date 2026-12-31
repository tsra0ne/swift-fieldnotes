export default {
  id: "safety", title: "Safe & Concurrent Swift", level: "Advanced", icon: "bolt", color: "blue",
  description: "Understand lifetimes, then coordinate asynchronous work with tasks, actors, and isolation.",
  lessons: [
["arc","ARC and object lifetimes",27,"automaticreferencecounting","Trace strong ownership, weak delegates, and closure cycles.",
["Follow the strong edges|ARC holds class instances alive as long as strong references remain. A pair of objects that retain each other can outlive all outside owners. Use `deinit` to observe when an instance is released.",
"Choose a relationship|A `weak` reference is optional and becomes nil when the instance is deallocated. An `unowned` reference assumes the instance stays alive while it can be accessed. Accessing a dangling unowned reference traps.",
"Review stored closures|A closure stored by an instance can strongly capture that instance. A capture list like `[weak self]` can break the cycle. Bind a strong local reference when a single operation needs the instance to remain available."],
String.raw`final class Team {
    var member: Member?
    deinit { print("Team released") }
}
final class Member {
    weak var team: Team?
    deinit { print("Member released") }
}
var team: Team? = Team()
team?.member = Member()
team?.member?.team = team
team = nil`,
"Release a recorder with a callback","Make configure install a stored callback that calls log without keeping its recorder alive. Expect a recording line followed by the release line.",
"Use `[weak self]` and optional chaining inside the callback.",
String.raw`final class Recorder {
    var callback: (() -> Void)?
    func log() { print("Recorded") }
    func configure() {
        // TODO: Set the callback without introducing a cycle.
    }
    deinit { print("Released") }
}
var recorder: Recorder? = Recorder()
recorder?.configure()
recorder?.callback?()
recorder = nil`,
String.raw`final class Recorder {
    var callback: (() -> Void)?
    func log() { print("Recorded") }
    func configure() {
        callback = { [weak self] in self?.log() }
    }
    deinit { print("Released") }
}
var recorder: Recorder? = Recorder()
recorder?.configure()
recorder?.callback?()
recorder = nil`,"Recorded\nReleased"],
["exclusivity","Memory safety and exclusive access",24,"memorysafety","Identify overlapping access and restructure mutations.",
["Trace the duration|A write through an `inout` parameter can last for the whole function call. Reading or mutating overlapping storage while the access is active can violate exclusivity even within one thread.",
"Separate the operations|Read an independent snapshot before starting an in-out operation, or calculate the result and assign it afterward. Avoid passing the same variable to two `inout` parameters in one call.",
"Distinguish safety checks|Exclusivity limits conflicting accesses. Initialization rules and bounds checks cover different hazards. Actor isolation addresses access across concurrent tasks."],
String.raw`func add(_ amount: Int, to total: inout Int) { total += amount }
var distance = 3
let extra = distance
add(extra, to: &distance)
print(distance)`,
"Update without overlapping access","Build a snapshot of the count before the modify call. Use the snapshot inside the closure to increase the count by twice its original value.",
"Reading `count` inside the callback would overlap the `inout` access. Capture the original value before the call.",
String.raw`func modify(_ value: inout Int, by makeDelta: () -> Int) {
    value += makeDelta()
}
var count = 4
// TODO: Use modify to triple count without overlapping accesses.
print(count)`,
String.raw`func modify(_ value: inout Int, by makeDelta: () -> Int) {
    value += makeDelta()
}
var count = 4
let original = count
modify(&count) { original * 2 }
print(count)`,"12"],
["async-await","Async functions and async let",26,"concurrency","Recognize suspension points and express independent work.",
["Understand suspension|An `async` function can suspend and resume. `await` identifies a potential suspension point. It does not itself start concurrent work, and the task might resume on a different thread.",
"Express dependencies|Sequential `await` is useful when the next step needs a previous result. `async let` creates a child task tied to its enclosing scope. Await both values when independent results must be combined.",
"Handle cancellation|Cancellation is cooperative. An async operation should check for cancellation in long-running work or at resource boundaries. `Task.checkCancellation()` throws when cancelled."],
String.raw`func read(_ value: Int) async -> Int { value }
async let distance = read(8)
async let gain = read(500)
let snapshot = await (distance, gain)
print(snapshot.0, snapshot.1)`,
"Combine independent estimates","Start two estimates concurrently using async let. After awaiting both, print their sum in minutes.",
"Bind each child to its own `async let` declaration. You can `await` the sum as an expression.",
String.raw`func estimate(_ minutes: Int) async -> Int { minutes }
// TODO: Start two estimates for 40 and 25 minutes; print their sum.`,
String.raw`func estimate(_ minutes: Int) async -> Int { minutes }
async let climb = estimate(40)
async let descent = estimate(25)
print(await climb + descent)`,"65"],
["task-groups","Structured concurrency and task groups",29,"concurrency","Run a dynamic number of related operations and collect their results.",
["Use structure for lifetimes|A task group adds child tasks dynamically. Before the group returns, its children have ended. Use `withThrowingTaskGroup` for operations that can propagate an error.",
"Collect completion order deliberately|Iterating a group yields results as children complete. Return an input index or sortable key if the display must follow input order. Aggregate from the parent task rather than having children mutate one shared collection.",
"Bound the workload when needed|Adding every input at once may allocate excessive tasks or overload a resource. Seed a bounded number of children and add another as a result arrives when inputs are large."],
String.raw`let elevations = await withTaskGroup(of: Int.self) { group in
    for distance in [4, 1, 3] {
        group.addTask { distance * 100 }
    }
    var result: [Int] = []
    for await gain in group { result.append(gain) }
    return result.sorted()
}
print(elevations)`,
"Summarize concurrent segment checks","Create one child per distance, marking segments safe if their distance is at most 5. Count the safe results in the parent and print the total.",
"Use a group of `Bool` and iterate with `for await`. The total is independent of completion order.",
String.raw`let segments = [2, 8, 5, 12]
// TODO: Calculate and print the count of safe segments with a task group.`,
String.raw`let segments = [2, 8, 5, 12]
let count = await withTaskGroup(of: Bool.self) { group in
    for distance in segments { group.addTask { distance <= 5 } }
    var count = 0
    for await safe in group where safe { count += 1 }
    return count
}
print(count)`,"2"],
["actors","Actors and reentrancy",28,"concurrency","Protect mutable state and keep state transitions together.",
["Isolate mutable state|An actor protects its isolated state. Calling an actor-isolated method from outside its isolation normally requires `await`. An actor reference can be shared safely while the actor controls access to its fields.",
"Treat await as a reentrancy point|Other operations may run on the same actor while a method is suspended. Recheck assumptions after `await` or keep a read-and-update transaction in one actor-isolated synchronous method.",
"Use a global actor for shared domains|`@MainActor` is a global actor often used for UI state. Actor isolation establishes where access is permitted. It need not make all unrelated asynchronous work share one state owner."],
String.raw`actor VisitLog {
    private var count = 0
    func record() -> Int {
        count += 1
        return count
    }
}
let log = VisitLog()
print(await log.record())
print(await log.record())`,
"Reserve seats atomically","Implement a reserve method that checks the number of remaining seats and subtracts the requested seats in the same actor method. Reject nonpositive requests.",
"Keep the check and mutation synchronous on the actor. Await calls from the script.",
String.raw`actor Seats {
    private var remaining = 3
    func reserve(_ count: Int) -> Bool {
        // TODO: Check and update availability.
        return false
    }
}
let seats = Seats()
print(await seats.reserve(2))
print(await seats.reserve(2))
print(await seats.reserve(1))`,
String.raw`actor Seats {
    private var remaining = 3
    func reserve(_ count: Int) -> Bool {
        guard count > 0, count <= remaining else { return false }
        remaining -= count
        return true
    }
}
let seats = Seats()
print(await seats.reserve(2))
print(await seats.reserve(2))
print(await seats.reserve(1))`,"true\nfalse\ntrue"],
["async-sequences","Async sequences and streams",26,"concurrency","Consume values over time and close a sequence cleanly.",
["Model repeated asynchronous values|An `AsyncSequence` iterator can suspend while producing its next value. Consume it using `for await` or `for try await` when iteration can fail.",
"Finish the producer|`AsyncStream` adapts callbacks or other event sources. Its continuation yields values and calls `finish()` when done. Bridge producer cleanup through `onTermination` when a subscription or resource needs to be released.",
"Think about buffering|A producer can outpace its consumer. Choose a buffering policy if your producer is unbounded. A stream of latest location updates can discard stale updates, while a stream of audit records needs a delivery policy."],
String.raw`let stream = AsyncStream<String> { continuation in
    continuation.yield("Creek")
    continuation.yield("Ridge")
    continuation.finish()
}
for await waypoint in stream { print(waypoint) }`,
"Sum streamed elevations","Yield 30, 20, and 50 from the continuation and finish. Read the stream with a loop and print the total.",
"Call `finish()` after yielding. Print outside your iteration loop.",
String.raw`let gains = AsyncStream<Int> { continuation in
    // TODO: Yield the gains.
    continuation.finish()
}
// TODO: Collect and print the total gain.`,
String.raw`let gains = AsyncStream<Int> { continuation in
    for gain in [30, 20, 50] { continuation.yield(gain) }
    continuation.finish()
}
var total = 0
for await gain in gains { total += gain }
print(total)`,"100"],
["sendable","Sendable values and isolation boundaries",27,"concurrency","Design values you can move between concurrency domains.",
["Reason about transfers|A `Sendable` value can cross concurrency domains safely. A struct whose stored properties are sendable can declare that conformance. Mutable class instances need a strategy such as actor isolation or properly synchronized state.",
"Audit closures|`@Sendable` constrains closure captures so the same callback can safely cross domains. An explicit capture list can snapshot a value before creating the closure. A mutable local variable captured by reference may fail sendability checking.",
"Read the language mode|The playground uses Swift 6 language mode, which enforces strict concurrency checking. With a local toolchain, use `swift -swift-version 6` for the same checks. `@unchecked Sendable` transfers responsibility for thread safety to the programmer."],
String.raw`struct Snapshot: Sendable { let distance: Int }
func run(_ work: @Sendable () -> Int) -> Int { work() }
let snapshot = Snapshot(distance: 7)
print(run { snapshot.distance })`,
"Capture a stable trail reading","Create a @Sendable closure that returns the initial value of distance even after it changes. Run the exercise to validate the capture in Swift 6 language mode.",
"Use `[distance]` in the closure’s capture list.",
String.raw`var distance = 7
let reading: @Sendable () -> Int = { 0 } // TODO: Capture distance by value.
distance = 9
print(reading(), distance)`,
String.raw`var distance = 7
let reading: @Sendable () -> Int = { [distance] in distance }
distance = 9
print(reading(), distance)`,"7 9"]
  ]
};
