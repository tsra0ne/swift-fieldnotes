# Swift Fieldnotes

[Open the course](https://tsra0ne.github.io/swift-fieldnotes/)

Swift Fieldnotes is an independent, hands-on course covering the Swift language. It offers 40 lessons and three projects, with original worked examples, editable starter code, hints, and complete solutions. Learners run downloaded code in a real Swift toolchain and can compare its output on the site.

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

With Node.js installed, `npm start` runs the same command. The site has no package dependencies or build step. GitHub Pages serves `main:/docs`.

## Run Swift exercises

Install a [Swift 6 toolchain](https://www.swift.org/install/), download the exercise, open a terminal in the file’s directory, and run it.

```sh
swift -swift-version 6 hello-swift.swift
```

To validate every worked example and solution, run `npm run verify` from the repository root with Node.js and Swift on the path. The verifier checks solution output as well as compiler and runtime success.

## Contributing

Each unit lives in its own module under `docs/curriculum/`. A lesson should include a learning objective, explanations, a runnable worked example, a starter challenge, a hint, a runnable solution, and the exact expected output. Run the verifier before proposing a change. Use `docs/curriculum/projects.js` for larger multi-step practicals.

For language details, consult [The Swift Programming Language](https://docs.swift.org/latest/documentation/the-swift-programming-language/). The guided format was inspired by [Apple’s App Dev Tutorials](https://developer.apple.com/tutorials/app-dev-training).

The project is licensed under [MIT](LICENSE). The paper-swift artwork in `docs/assets/paper-swift.jpg` was generated for this course with OpenAI image generation. Apple did not produce or endorse this course.
