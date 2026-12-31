export const projects = [
{
  id: "trail-budget", title: "Trail Budget", level: "Beginner", minutes: 50, icon: "receipt", color: "peach",
  summary: "Turn messy expense entries into a clean spending report, with totals by category and a record of rejected rows.",
  unitId: "logic",
  sections: [
    { title: "1. Parse a row", body: "Split each row on the comma while preserving empty fields. Expect exactly two fields. Trim whitespace, reject missing categories, and accept only nonnegative integer amounts in cents." },
    { title: "2. Aggregate valid expenses", body: "Keep rejected input visible in the summary. Use a dictionary with a default value of zero to add each expense to its category. Sorting the keys makes your report deterministic." },
    { title: "3. Render and verify", body: "Format the subtotal for each category, then print the total in cents and the number of rejected rows. The starter’s assertions cover empty data and invalid amounts." }
  ],
  task: "Build the expense report",
  prompt: "Finish parseExpense and report. Run the script with the sample data, then try adding a zero-cent expense and a row without a category.",
  hint: "Use `split(separator:omittingEmptySubsequences:)` with false. Build your lines in an array and use `joined(separator:)` for the final report.",
  starter: String.raw`import Foundation

func parseExpense(_ row: String) -> (category: String, cents: Int)? {
    // TODO: Split, trim and validate the row.
    nil
}

func report(_ rows: [String]) -> String {
    // TODO: Aggregate valid rows by category and report rejected inputs.
    ""
}

assert(parseExpense("food,-50") == nil)
assert(parseExpense(",12") == nil)
assert(parseExpense(" permit , 0 ")?.cents == 0)
assert(report([]) == "Total: 0 cents\nRejected: 0")
print(report(["food,450", "permit,1200", "food,550", "travel,?", ",250"]))`,
  solution: String.raw`import Foundation

func parseExpense(_ row: String) -> (category: String, cents: Int)? {
    let fields = row.split(separator: ",", omittingEmptySubsequences: false)
    guard fields.count == 2 else { return nil }
    let category = fields[0].trimmingCharacters(in: .whitespaces)
    let amount = fields[1].trimmingCharacters(in: .whitespaces)
    guard !category.isEmpty, let cents = Int(amount), cents >= 0 else { return nil }
    return (category, cents)
}

func report(_ rows: [String]) -> String {
    var totals: [String: Int] = [:]
    var total = 0
    var rejected = 0
    for row in rows {
        guard let expense = parseExpense(row) else {
            rejected += 1
            continue
        }
        let (nextTotal, overflow) = total.addingReportingOverflow(expense.cents)
        guard !overflow else {
            rejected += 1
            continue
        }
        totals[expense.category, default: 0] += expense.cents
        total = nextTotal
    }
    let categories = totals.sorted { $0.key < $1.key }
    var lines = categories.map { "\($0.key): \($0.value) cents" }
    lines.append("Total: \(total) cents")
    lines.append("Rejected: \(rejected)")
    return lines.joined(separator: "\n")
}

assert(parseExpense("food,-50") == nil)
assert(parseExpense(",12") == nil)
assert(parseExpense(" permit , 0 ")?.cents == 0)
assert(report([]) == "Total: 0 cents\nRejected: 0")
print(report(["food,450", "permit,1200", "food,550", "travel,?", ",250"]))`,
  expected: "food: 1000 cents\npermit: 1200 cents\nTotal: 2200 cents\nRejected: 2",
  stretch: "Add a per-category spending limit and write a test that crosses it. Notice how the solution rejects an expense that would overflow the total."
},
{
  id: "reading-list", title: "Reading List", level: "Intermediate", minutes: 65, icon: "bookmark", color: "green",
  summary: "Build a small reading-list model, enforce valid updates, and save a snapshot as JSON.",
  unitId: "abstraction",
  sections: [
    { title: "1. Model each book", body: "Use a value type with an integer ID, title, and status. The enum’s raw string values make JSON snapshots readable. Add `Codable` to both types." },
    { title: "2. Guard updates", body: "Reserve writes for `add` and `finish`. Reject duplicate IDs on insert and report whether a requested ID was found. Store the updated book by assigning its status through the array index." },
    { title: "3. Round-trip your data", body: "Encode the store with `JSONEncoder` and restore it with `JSONDecoder`. Verify that the restored store still honors the rules. The solution supplies explicit decoding so data with duplicate IDs is rejected before it becomes a store." }
  ],
  task: "Create a persistent model",
  prompt: "Complete the Store methods and preserve the ID rules. Run the script, which encodes and decodes an in-memory JSON snapshot before printing the restored state.",
  hint: "Use `contains(where:)` to detect duplicates and `firstIndex(where:)` to locate the value to mutate.",
  starter: String.raw`import Foundation

enum Status: String, Codable { case queued, finished }
struct Book: Codable {
    let id: Int
    let title: String
    var status: Status = .queued
}
struct Store: Codable {
    private(set) var books: [Book] = []

    mutating func add(_ book: Book) -> Bool {
        // TODO: Reject duplicate IDs and append the book.
        false
    }

    mutating func finish(id: Int) -> Bool {
        // TODO: Find the ID and mark its status finished.
        false
    }
}

var store = Store()
assert(store.add(Book(id: 1, title: "Field Notes")))
assert(store.add(Book(id: 2, title: "Night Hikes")))
assert(!store.add(Book(id: 1, title: "Duplicate")))
assert(store.finish(id: 2))
assert(!store.finish(id: 99))
let snapshot = try JSONEncoder().encode(store)
let restored = try JSONDecoder().decode(Store.self, from: snapshot)
for book in restored.books { print("\(book.title): \(book.status.rawValue)") }`,
  solution: String.raw`import Foundation

enum Status: String, Codable { case queued, finished }
struct Book: Codable {
    let id: Int
    let title: String
    var status: Status = .queued
}
struct Store: Codable {
    private(set) var books: [Book] = []
    private enum CodingKeys: String, CodingKey { case books }

    init() {}

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        let decoded = try container.decode([Book].self, forKey: .books)
        guard Set(decoded.map(\.id)).count == decoded.count else {
            throw DecodingError.dataCorruptedError(
                forKey: .books, in: container, debugDescription: "Duplicate book IDs"
            )
        }
        books = decoded
    }

    mutating func add(_ book: Book) -> Bool {
        guard !books.contains(where: { $0.id == book.id }) else { return false }
        books.append(book)
        return true
    }

    mutating func finish(id: Int) -> Bool {
        guard let index = books.firstIndex(where: { $0.id == id }) else { return false }
        books[index].status = .finished
        return true
    }
}

var store = Store()
assert(store.add(Book(id: 1, title: "Field Notes")))
assert(store.add(Book(id: 2, title: "Night Hikes")))
assert(!store.add(Book(id: 1, title: "Duplicate")))
assert(store.finish(id: 2))
assert(!store.finish(id: 99))
let snapshot = try JSONEncoder().encode(store)
let restored = try JSONDecoder().decode(Store.self, from: snapshot)
for book in restored.books { print("\(book.title): \(book.status.rawValue)") }`,
  expected: "Field Notes: queued\nNight Hikes: finished",
  stretch: "Add a remove operation and a filter for queued books. Persist a test snapshot to disk with Data.write(to:options:) using the atomic option."
},
{
  id: "trail-conditions", title: "Trail Conditions", level: "Advanced", minutes: 80, icon: "cloud", color: "blue",
  summary: "Fetch independent trail observations concurrently and turn a mix of results into a stable report.",
  unitId: "safety",
  sections: [
    { title: "1. Separate inputs and fetching", body: "A `Trail` is a sendable value. The supplied `fetch` function simulates an asynchronous source with fixed results and one unavailable trail so the exercise runs offline." },
    { title: "2. Add structured children", body: "Use a task group to make one child per trail. Each child produces a report line with its original index. Convert the simulated fetch failure into a line so a partial outage preserves other reports." },
    { title: "3. Assemble the report", body: "Collect children in the parent, sort by index, and project the text. The assertions check empty input and ordered output. Try changing the delays to prove the output order is independent of completion order." }
  ],
  task: "Build a concurrent report",
  prompt: "Implement report for any array of trails. Keep input order and show Unavailable for a trail whose fetch fails.",
  hint: "A group element can be `(Int, String)`. Add a child for each `trails.enumerated()` pair, then sort completed tuples by `.0`.",
  starter: String.raw`struct Trail: Sendable { let name: String; let delay: UInt64 }
enum FetchError: Error { case unavailable }

func fetch(_ trail: Trail) async throws -> String {
    try await Task.sleep(nanoseconds: trail.delay)
    guard trail.name != "Ridge" else { throw FetchError.unavailable }
    return "Clear"
}

func report(_ trails: [Trail]) async -> [String] {
    // TODO: Fetch concurrently, handle the failure, and restore input order.
    []
}

let trails = [
    Trail(name: "Forest", delay: 9_000_000),
    Trail(name: "Ridge", delay: 1_000_000),
    Trail(name: "Creek", delay: 2_000_000)
]
let empty = await report([])
let lines = await report(trails)
assert(empty.isEmpty)
assert(lines == ["Forest: Clear", "Ridge: Unavailable", "Creek: Clear"])
for line in lines { print(line) }`,
  solution: String.raw`struct Trail: Sendable { let name: String; let delay: UInt64 }
enum FetchError: Error { case unavailable }

func fetch(_ trail: Trail) async throws -> String {
    try await Task.sleep(nanoseconds: trail.delay)
    guard trail.name != "Ridge" else { throw FetchError.unavailable }
    return "Clear"
}

func report(_ trails: [Trail]) async -> [String] {
    await withTaskGroup(of: (Int, String).self) { group in
        for (index, trail) in trails.enumerated() {
            group.addTask {
                do {
                    return (index, "\(trail.name): \(try await fetch(trail))")
                } catch is CancellationError {
                    return (index, "\(trail.name): Cancelled")
                } catch {
                    return (index, "\(trail.name): Unavailable")
                }
            }
        }
        var results: [(Int, String)] = []
        for await result in group { results.append(result) }
        return results.sorted { $0.0 < $1.0 }.map { $0.1 }
    }
}

let trails = [
    Trail(name: "Forest", delay: 9_000_000),
    Trail(name: "Ridge", delay: 1_000_000),
    Trail(name: "Creek", delay: 2_000_000)
]
let empty = await report([])
let lines = await report(trails)
assert(empty.isEmpty)
assert(lines == ["Forest: Clear", "Ridge: Unavailable", "Creek: Clear"])
for line in lines { print(line) }`,
  expected: "Forest: Clear\nRidge: Unavailable\nCreek: Clear",
  stretch: "Replace string statuses with an enum and surface a total for clear, unavailable, and cancelled results. Use a separate formatter so async tests can compare typed values."
}
];
