export default {
  id: "modeling", title: "Modeling with Types", level: "Intermediate", icon: "layers", color: "lilac",
  description: "Represent real problems with structs, classes, enums, and clearly defined state.",
  lessons: [
["value-reference","Structs, classes, and identity",25,"classesandstructures","Predict which mutations affect a copy or shared instance.",
["Choose what a copy means|A struct assignment copies its value. Each variable can be reassigned or mutated independently. A class assignment copies a reference to the same instance. Use `===` to compare class identity.",
"Find the reference edges|A struct that stores a class reference copies the reference field. Both values can then reach the same instance. Make ownership explicit when a value model contains mutable reference properties.",
"Use let deliberately|A `let` struct cannot mutate its stored properties. A `let` class reference cannot point to a different instance, but writable properties on that instance can change."],
String.raw`struct Point { var km: Int }
final class Counter { var value = 0 }
let original = Point(km: 1)
var copy = original
copy.km = 3
let a = Counter()
let b = a
b.value = 9
print(original.km, copy.km)
print(a.value, a === b)`,
"Keep an independent record","Copy a trek value, update the copy’s distance from 5 to 8, and print both distances.",
"Declare the model as a struct and the copy with `var`.",
String.raw`struct Trek { var distance: Int }
let original = Trek(distance: 5)
// TODO: Copy, change the copy, and print both distances.`,
String.raw`struct Trek { var distance: Int }
let original = Trek(distance: 5)
var updated = original
updated.distance = 8
print(original.distance, updated.distance)`,"5 8"],
["enums","Enumerations and associated data",23,"enumerations","Model a finite set of states with case-specific values.",
["Put data where it belongs|A case can carry associated values with labels and types. An enum can ensure that a closed trail has a reason and an open one has no reason field to accidentally populate.",
"Distinguish raw values|A raw value belongs to an enum case and is fixed. `init?(rawValue:)` maps an external raw value to its matching case or nil. Associated values are supplied when constructing each instance.",
"Add behavior alongside state|A computed property can switch over `self` and return a display value. For recursive cases, use `indirect` to allow Swift to store nested values through indirection."],
String.raw`enum TrailStatus {
    case open
    case closed(reason: String)
    var summary: String {
        switch self {
        case .open: "Open"
        case .closed(let reason): "Closed: \(reason)"
        }
    }
}
print(TrailStatus.closed(reason: "Snow").summary)`,
"Model a reservation state","Return Pending when a reservation is pending. For confirmed reservations, include the number of guests as Confirmed: N.",
"Put `guests: Int` on the confirmed case and bind it in the switch.",
String.raw`enum Reservation {
    case pending
    case confirmed(guests: Int)
    // TODO: Add a computed summary property.
}
print(Reservation.pending.summary)
print(Reservation.confirmed(guests: 3).summary)`,
String.raw`enum Reservation {
    case pending
    case confirmed(guests: Int)
    var summary: String {
        switch self {
        case .pending: "Pending"
        case .confirmed(let guests): "Confirmed: \(guests)"
        }
    }
}
print(Reservation.pending.summary)
print(Reservation.confirmed(guests: 3).summary)`,"Pending\nConfirmed: 3"],
["properties","Properties and wrappers",26,"properties","Separate stored state, derived values, observation, and reusable policy.",
["Choose the storage|A stored property holds a value. A computed property evaluates its getter on each access and may define a setter. Use a getter to derive data from its authoritative inputs.",
"Observe changes|`willSet` sees the proposed value and `didSet` sees the old one. Property observers can run on assignments even if the value is equal. A `lazy` stored property initializes on first access and is declared with `var`.",
"Wrap a repeated rule|A `@propertyWrapper` type implements `wrappedValue`. A wrapper can apply a common update policy across properties. `projectedValue` is optional and exposes extra information as `$property`."],
String.raw`struct Hike {
    var distance: Double
    var hours: Double
    var speed: Double { distance / hours }
}
let hike = Hike(distance: 9, hours: 3)
print(hike.speed)`,
"Clamp a progress counter","Make Nonnegative clamp its wrapped value to at least 0 during initialization and assignment. The starter prints the initial clamped value and a later valid value.",
"Back the wrapper with a private stored property. Pass both the initializer and setter input through `max(0, …)`.",
String.raw`@propertyWrapper
struct Nonnegative {
    // TODO: Implement init(wrappedValue:) and wrappedValue.
}
struct Progress {
    @Nonnegative var steps = -5
}
var progress = Progress()
print(progress.steps)
progress.steps = 7
print(progress.steps)`,
String.raw`@propertyWrapper
struct Nonnegative {
    private var value: Int
    init(wrappedValue: Int) { value = max(0, wrappedValue) }
    var wrappedValue: Int {
        get { value }
        set { value = max(0, newValue) }
    }
}
struct Progress {
    @Nonnegative var steps = -5
}
var progress = Progress()
print(progress.steps)
progress.steps = 7
print(progress.steps)`,"0\n7"],
["methods","Methods and subscripts",22,"methods","Put behavior on a value and define an indexed view of data.",
["Choose instance or type|An instance method reads or acts on `self`. A `static` method belongs to the type. Mark a struct or enum method `mutating` when it changes stored properties or replaces `self`.",
"Design the index contract|A `subscript` can take custom arguments and return a value through its getter. When absence is a normal outcome, an optional return can make missing indices easy to handle. Document whether an index is zero- or one-based.",
"Protect invariants|Store data privately and expose methods for meaningful state changes. A method can keep multiple properties consistent across one operation."],
String.raw`struct TrailLog {
    private var entries: [String] = []
    mutating func record(_ entry: String) { entries.append(entry) }
    subscript(safe index: Int) -> String? {
        entries.indices.contains(index) ? entries[index] : nil
    }
}
var log = TrailLog()
log.record("Ridge")
print(log[safe: 0] ?? "Missing")`,
"Register trail stops","Implement a mutating add method and a one-based `stop:` subscript that returns nil for numbers outside the log.",
"Check `number > 0` before subtracting one. Use the array’s indices for the upper bound.",
String.raw`struct Stops {
    private var items: [String] = []
    // TODO: Add the method and subscript.
}
var stops = Stops()
stops.add("Lookout")
print(stops[stop: 1] ?? "Missing")
print(stops[stop: 0] ?? "Missing")`,
String.raw`struct Stops {
    private var items: [String] = []
    mutating func add(_ stop: String) { items.append(stop) }
    subscript(stop number: Int) -> String? {
        guard number > 0, items.indices.contains(number - 1) else { return nil }
        return items[number - 1]
    }
}
var stops = Stops()
stops.add("Lookout")
print(stops[stop: 1] ?? "Missing")
print(stops[stop: 0] ?? "Missing")`,"Lookout\nMissing"],
["initialization","Initialization and validation",24,"initialization","Create values whose required fields and invariants are established up front.",
["Finish initialization first|Every stored property needs an initial value before the new value can be used. Structs can gain a memberwise initializer when they have no custom initializer in their primary declaration.",
"Choose failure semantics|`init?` returns nil when input is invalid. Use a throwing initializer when callers need an explanation. Once initialized, keep unchecked state changes behind a narrow API.",
"Delegate initialization|A struct initializer can call another using `self.init`. A class’s designated initializer delegates up to a superclass after setting its own stored properties. A convenience initializer delegates across to another initializer on the same class."],
String.raw`struct Miles {
    let value: Int
    init?(_ value: Int) {
        guard value >= 0 else { return nil }
        self.value = value
    }
}
print(Miles(8)?.value ?? -1)
print(Miles(-2)?.value ?? -1)`,
"Create a valid compass bearing","Fill in a failable initializer that accepts 0 through 359, inclusive. Print -1 for invalid input using the calls provided.",
"Check the closed range with `contains` before assigning the stored property.",
String.raw`struct Bearing {
    let degrees: Int
    init?(_ degrees: Int) {
        // TODO: Reject out-of-range values.
        self.degrees = degrees
    }
}
print(Bearing(359)?.degrees ?? -1)
print(Bearing(360)?.degrees ?? -1)`,
String.raw`struct Bearing {
    let degrees: Int
    init?(_ degrees: Int) {
        guard (0...359).contains(degrees) else { return nil }
        self.degrees = degrees
    }
}
print(Bearing(359)?.degrees ?? -1)
print(Bearing(360)?.degrees ?? -1)`,"359\n-1"],
["inheritance","Inheritance and composition",23,"inheritance","Customize superclass behavior and identify when a smaller dependency fits.",
["Override intentionally|A class can inherit from one superclass. An overriding declaration uses `override`, and `super` accesses the inherited implementation. `final` prevents further overrides or subclassing.",
"Preserve the contract|A value of the subclass can be used wherever the superclass is expected. An override should honor the base method’s assumptions and result contract.",
"Consider a composed dependency|When two types only need a common service, a protocol or stored dependency avoids an inheritance hierarchy. A struct can have its own identity in the domain through an identifier without being a class."],
String.raw`class Report {
    func headline() -> String { "Field report" }
}
final class WeatherReport: Report {
    override func headline() -> String { super.headline() + " · Weather" }
}
let report: Report = WeatherReport()
print(report.headline())`,
"Specialize a report","Create a final TrailReport subclass. Keep the base headline and append a colon and the word Trails.",
"Override the method and start the result with `super.headline()`.",
String.raw`class Report {
    func headline() -> String { "Field report" }
}
// TODO: Define TrailReport.
let report: Report = TrailReport()
print(report.headline())`,
String.raw`class Report {
    func headline() -> String { "Field report" }
}
final class TrailReport: Report {
    override func headline() -> String { super.headline() + ": Trails" }
}
let report: Report = TrailReport()
print(report.headline())`,"Field report: Trails"],
["extensions","Extensions and nested types",22,"extensions","Group related definitions and add functionality to existing types.",
["Extend a type|Extensions can add computed properties, methods, subscripts, nested types, and conformances. Stored instance properties belong in the primary type declaration or in a composed value.",
"Scope vocabulary|Use a nested type when its meaning is specific to its enclosing type. `Trail.Grade` and `Road.Grade` can represent different classification systems without a naming conflict.",
"Know the conformance boundary|A conformance belongs to the type overall. Adding a conformance when neither the type nor the protocol is yours risks a conflict if its owner adds one later."],
String.raw`struct Trail {
    enum Grade: String { case easy, moderate }
    let grade: Grade
}
extension Trail {
    var code: String { grade.rawValue.uppercased() }
}
print(Trail(grade: .easy).code)`,
"Add a display badge","Extend the Checkpoint type with a computed badge that combines the uppercased raw kind and the number, separated by one space.",
"Read `kind.rawValue` inside an extension on `Checkpoint`.",
String.raw`struct Checkpoint {
    enum Kind: String { case water, rest }
    let kind: Kind
    let number: Int
}
// TODO: Add the badge in an extension.
print(Checkpoint(kind: .water, number: 2).badge)`,
String.raw`struct Checkpoint {
    enum Kind: String { case water, rest }
    let kind: Kind
    let number: Int
}
extension Checkpoint {
    var badge: String { "\(kind.rawValue.uppercased()) \(number)" }
}
print(Checkpoint(kind: .water, number: 2).badge)`,"WATER 2"]
  ]
};
