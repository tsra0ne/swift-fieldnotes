# Swift Fieldnotes

[Open the course](https://tsra0ne.github.io/swift-fieldnotes/)

Swift Fieldnotes is an independent, hands-on course covering the Swift language. It offers 40 lessons and three projects with original examples, editable exercises, hints, and solutions. Learners can run and check exercises from the course or experiment in a standalone Swift playground.

## Learning path

| Unit | Topics |
| --- | --- |
| Foundations | Setup, values, operators, Unicode, optionals, tuples |
| Logic & Collections | Collections, control flow, functions, closures, transformations, errors, patterns |
| Modeling with Types | Structs, classes, enums, properties, methods, subscripts, initialization, inheritance, extensions |
| Protocols & Generics | Protocols, generic constraints, associated types, opaque and existential types, casting, access control |
| Safe & Concurrent Swift | ARC, exclusivity, async/await, task groups, actors, streams, Sendable |
| Advanced Swift | Bit flags, result builders, macros, ownership, key paths, packages, testing, the language reference |

The projects build a trail expense report, a JSON-backed reading list, and a concurrent trail-condition report. Progress and editor drafts are stored in the learner’s browser.

## Run locally

Serve the static files with Python 3 and open [localhost:4173](http://127.0.0.1:4173/).

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory docs
```

With Node.js installed, `npm start` runs the same command. GitHub Pages serves the static site from `main:/docs`.

## Swift-DocC tutorials

[Browse the Swift-DocC course](https://tsra0ne.github.io/swift-fieldnotes/docc/tutorials/swift-fieldnotes/). It uses Swift-DocC’s tutorial overview, chapters, steps, and code listings. Each tutorial links directly to its interactive exercise.

Run `npm run build:docc` with Xcode and Node.js installed. The builder assembles a `.docc` catalog from the same curriculum modules, compiles it with `xcrun docc`, and publishes the static result to `docs/docc`. Regenerate that directory when changing lesson content. For a local DocC preview under the server root, set `SWIFT_FIELDNOTES_URL=http://127.0.0.1:4173/` for the build.

## Run and check Swift

Use **Run code** to see output and compiler diagnostics. **Check exercise** runs the current draft and compares its output with the expected result. Use **Cmd/Ctrl + Enter** from the editor to run the code. Running code sends the current source to the [SwiftFiddle](https://swiftfiddle.com/) Linux runner in Swift 6 language mode. The playground needs a network connection to that service.

For development, install a [Swift 6 toolchain](https://www.swift.org/install/) and run `npm run verify` from the repository root with Node.js and Swift on the path. The verifier checks solution output as well as compiler and runtime success.

Instrument Serif and DM Sans are served locally under the [SIL Open Font License](docs/assets/fonts/).

## Contributing

Each unit lives in its own module under `docs/curriculum/`. A lesson should include a learning objective, explanations, a runnable worked example, a starter challenge, a hint, a runnable solution, and the exact expected output. Run the verifier before proposing a change. Use `docs/curriculum/projects.js` for larger multi-step practicals.

For language details, consult [The Swift Programming Language](https://docs.swift.org/latest/documentation/the-swift-programming-language/). The guided format was inspired by [Apple’s App Dev Tutorials](https://developer.apple.com/tutorials/app-dev-training).

The project is licensed under [MIT](LICENSE).

## Artwork

OpenAI’s built-in ImageGen tool created `docs/assets/paper-swift.jpg`. The favicon in `docs/assets/favicon.png` is a crop of the same artwork.

<details>
<summary>Image generation prompt</summary>

> Use case: stylized-concept. Asset type: right-side hero artwork for a premium independent Swift programming tutorial website. Generate landscape 3:2 image. Background is a nearly uniform warm ivory #faf7ef matte studio backdrop, gently sunlit. Subject: a single sculptural red-orange paper swift bird in flight, wings swept up and back, recognizable as a swift bird yet an original abstract origami sculpture, dynamic diagonal direction up and right, made of broad crisply folded triangular satin paper planes. Gallery-grade product photography with delightfully tactile paper finish, rich vivid persimmon coral and deep brick red on underside, hard and soft shadow falling right on warm paper under afternoon sun. Slight three-quarter overhead viewpoint, enough breathing room around the whole silhouette, all model tips entirely in frame. Bird centered around x=52% y=50%, occupies 77% canvas width. Background color close to ivory on all corners to blend into light website. Keep contrast and vivid coral, refined editorial still life. No text, no marks, no lettering, no extra objects, no border, no human, no generic colorful gradient. This is just standalone ungarnished hero photography, no UI rendered.

</details>
