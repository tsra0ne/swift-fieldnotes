export default {
  id: "foundations", title: "Foundations", level: "Beginner", icon: "terminal", color: "peach",
  description: "Write your first Swift program and get comfortable with values, text, and optionals.",
  lessons: [
["hello-swift","Your first Swift program",12,"guided-tour","Create a Swift file, run it from Terminal, and read its output.",
["Run a script|Install Swift and run `swift --version` in Terminal. Save the example as `hello.swift` and run `swift hello.swift` from the folder containing it. Swift compiles and runs the file, and `print` writes a line to standard output.",
"Read a diagnostic|Delete a closing quote and run the file again. Start with the first compiler diagnostic and use its file name, line, and column to locate the problem. A later error can be a consequence of an earlier one.",
"Trace the order|Top-level statements in this script run in source order. A comment beginning with `//` is ignored by the compiler. Use a comment to explain a choice when the code alone cannot explain it."],
String.raw`print("Hello, trail!")
print("Ready to explore.")`,
"Print your trip briefing","Keep the first line and replace the second message with Pack water. Add a third line that prints Check the map.",
"Call `print` once per line. Use double quotes for text.",
String.raw`print("Hello, trail!")
// TODO: Add the two briefing lines.`,
String.raw`print("Hello, trail!")
print("Pack water.")
print("Check the map.")`,"Hello, trail!\nPack water.\nCheck the map."],
["values","Constants, variables, and types",15,"thebasics","Store values, trace changes, and make type conversions explicit.",
["Give each value a job|Use `let` for a value assigned once and `var` for a value that changes. Swift infers `Int` for `12` and `Double` for `12.0` when no contextual type changes the inference.",
"Convert at the boundary|Swift will not implicitly add an `Int` to a `Double`. Use `Double(count)` when the calculation needs fractions. `Int(8.9)` truncates toward zero and requires a finite value within range.",
"Model the unit|Keep a count as `Int` and a fractional measurement as `Double`. A name such as `distanceKM` tracks the unit even though the type system only sees a number."],
String.raw`let distanceKM = 8.0
var hours = 2
hours += 2
print(distanceKM / Double(hours))`,
"Calculate a walking pace","Track a distance of 15 km and an initial time of 4 hours. Add one hour, then print the speed in km/h.",
"Store the elapsed hours as an `Int` and convert to `Double` before division.",
String.raw`let distanceKM = 15.0
var hours = 4
// TODO: Update hours and print the speed.`,
String.raw`let distanceKM = 15.0
var hours = 4
hours += 1
print(distanceKM / Double(hours))`,"3.0"],
["operators","Operators and ranges",18,"basicoperators","Use arithmetic, comparisons, short-circuit logic, and ranges.",
["Watch the operand types|Integer division truncates toward zero. `7 / 2` is `3` while `7.0 / 2` is `3.5`. Remainder `%` follows the sign of its left operand. Group expressions with parentheses when precedence is easy to misread.",
"Evaluate only what matters|`&&` skips its right side when the left side is false. `||` skips it when the left side is true. A safe array check can verify `indices.contains(index)` before subscripting.",
"Include the right endpoint|`1...3` contains 3. `1..<3` ends before 3. Prefer `array.indices` when iterating over every valid index because slices can start at a nonzero index."],
String.raw`let distance = 5
let hasWater = true
let ready = (1...8).contains(distance) && hasWater
print(ready)`,
"Check a trail policy","Allow distances from 2 through 12 inclusive. Print whether a 12-km trail is allowed when the hiker carries water.",
"Use a closed range to include 12 and `&&` to require both conditions.",
String.raw`let distance = 12
let hasWater = true
// TODO: Print the result of both policy checks.`,
String.raw`let distance = 12
let hasWater = true
print((2...12).contains(distance) && hasWater)`,"true"],
["strings","Strings and Unicode",18,"stringsandcharacters","Work with interpolation and extended grapheme clusters.",
["Choose the right view|A Swift `Character` is an extended grapheme cluster. A flag emoji can count as one character while using multiple Unicode scalars and bytes. Pick `count` for user-visible characters or `utf8.count` for a byte budget.",
"Use valid boundaries|Use `prefix` and `dropFirst` for simple slices. For indexed access, derive positions from `startIndex` and `index(_:offsetBy:limitedBy:)`. Convert a `Substring` to `String` if you plan to store it independently.",
"Build display text|Interpolation evaluates an expression inside `\\(...)`. Raw strings with `#\"...\"#` are useful for text containing backslashes. Raw strings use `\\#(...)` to interpolate."],
String.raw`let label = "Café 🏕️"
print("\(label.prefix(4)) has \(label.count) characters")`,
"Shorten a trail label","Print the first three user-visible characters of 👩🏽‍💻 Swift and its full character count, separated by a vertical bar with one space on each side.",
"`prefix(3)` includes the emoji, a space, and S. Count the original string.",
String.raw`let label = "👩🏽‍💻 Swift"
// TODO: Print the prefix and the count.`,
String.raw`let label = "👩🏽‍💻 Swift"
print("\(label.prefix(3)) | \(label.count)")`,"👩🏽‍💻 S | 7"],
["optionals","Optionals and missing data",22,"thebasics","Represent missing values with Optional and unwrap them safely.",
["Read the type|`Int?` is shorthand for `Optional<Int>`. A value is either `.some(number)` or `.none`. `Int(text)` returns an optional because parsing can fail.",
"Pick an unwrapping pattern|Use `if let` to create a scoped binding, `guard let` to exit a function early, and `??` when a default value is meaningful. Optional chaining with `?.` stops if a receiver is absent and produces an optional result.",
"Keep absence explicit|Zero can be a meaningful measurement. Turning an invalid number into zero too soon prevents callers from telling bad input from a legitimate result. Force unwrapping with `!` traps on `nil`."],
String.raw`func elevation(_ input: String) -> String {
    guard let meters = Int(input) else { return "Unknown" }
    return "\(meters) m"
}
print(elevation("125"))
print(elevation("n/a"))`,
"Format optional mile markers","Return the parsed marker followed by km. Return Missing for nil input and for invalid text, including the two cases in the starter.",
"After `guard let input`, parse with `Int(input)` using a second binding in the same guard.",
String.raw`func marker(_ input: String?) -> String {
    // TODO: Unwrap and parse input.
    return "Missing"
}
print(marker("0"))
print(marker(nil))
print(marker("north"))`,
String.raw`func marker(_ input: String?) -> String {
    guard let input, let value = Int(input) else { return "Missing" }
    return "\(value) km"
}
print(marker("0"))
print(marker(nil))
print(marker("north"))`,"0 km\nMissing\nMissing"],
["tuples","Tuples and lightweight results",15,"types","Bundle a few local values and destructure a result.",
["Name the positions|A tuple such as `(lowest: Int, highest: Int)` stores both values together. Read them as `range.lowest` and `range.highest`. The types and positions make up the tuple type.",
"Destructure at the call site|`let (low, high) = range` binds the two positions, and `_` skips an unused one. Tuple labels are helpful at API boundaries. A named struct works well once the data needs behavior, invariants, or protocol conformance.",
"Consider empty input|A collection’s `min()` and `max()` return optional values. Returning an optional tuple can communicate that there is no complete result."],
String.raw`let coordinates = (north: 48, east: 11)
let (latitude, _) = coordinates
print(latitude)`,
"Return a labeled range","Implement bounds so it returns the smallest and largest distance, or nil for an empty list. Print the high value for the supplied list and -1 for an empty list.",
"Bind `values.min()` and `values.max()` in a guard and return a two-element tuple.",
String.raw`func bounds(_ values: [Int]) -> (low: Int, high: Int)? {
    // TODO: Find and return both bounds.
    return nil
}
print(bounds([9, 3, 6])?.high ?? -1)
print(bounds([])?.high ?? -1)`,
String.raw`func bounds(_ values: [Int]) -> (low: Int, high: Int)? {
    guard let low = values.min(), let high = values.max() else { return nil }
    return (low, high)
}
print(bounds([9, 3, 6])?.high ?? -1)
print(bounds([])?.high ?? -1)`,"9\n-1"]
  ]
};
