import { spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { book, lessons, projects, units } from "../docs/curriculum/index.js";

const siteURL = process.env.SWIFT_FIELDNOTES_URL ?? "https://tsra0ne.github.io/swift-fieldnotes/";
const basePath = new URL("docc/", siteURL).pathname.replace(/^\/|\/$/g, "");
const output = resolve("docs/docc");
const temporary = await mkdtemp(join(tmpdir(), "swift-fieldnotes-docc-"));
const catalog = join(temporary, "SwiftFieldnotes.docc");
const resources = join(catalog, "Resources");
const quoted = value => JSON.stringify(value);

function chapter(title, entries) {
  return [
    "    @Chapter(name: " + quoted(title) + ") {",
    '        @Image(source: "chapter-mark.png", alt: "Paper swift")',
    ...entries.map(item => '        @TutorialReference(tutorial: "doc:' + item.id + '")'),
    "    }"
  ].join("\n");
}

function tutorial(item, kind) {
  const target = new URL("#/" + kind + "/" + item.id + "/practice", siteURL);
  const steps = item.sections.flatMap(({ title, body }) => [
    "            @Step {",
    "                **" + title + "**",
    "",
    "                " + body,
    "            }"
  ]);
  if (item.example) {
    steps.push(
      "            @Step {",
      "                Trace the worked example before moving to the exercise.",
      '                @Code(name: "example.swift", file: "' + item.id + '-example.swift")',
      "            }"
    );
  }
  const reference = item.reference ? "\n\n            [Read the official Swift chapter](" + item.reference + ")." : "";
  return [
    "@Tutorial(time: " + item.minutes + ") {",
    "    @Intro(title: " + quoted(item.title) + ") {",
    "        " + item.summary,
    "    }",
    "",
    '    @Section(title: "Follow the lesson") {',
    "        @Steps {",
    ...steps,
    "        }",
    "    }",
    "",
    '    @Section(title: "Practice with Swift") {',
    "        @ContentAndMedia {",
    "            **" + item.task + "**",
    "",
    "            " + item.prompt,
    "",
    "            [Open the editable exercise](" + target.href + ") to run your answer and check its output." + reference,
    "        }",
    "        @Steps {",
    "            @Step {",
    "                Begin with the starter code. " + item.hint,
    '                @Code(name: "starter.swift", file: "' + item.id + '-starter.swift")',
    "            }",
    "            @Step {",
    "                Compare your finished exercise with the worked solution.",
    '                @Code(name: "solution.swift", file: "' + item.id + '-solution.swift")',
    "            }",
    "        }",
    "    }",
    "}",
    ""
  ].join("\n");
}

async function writeTutorial(item, kind) {
  await writeFile(join(catalog, item.id + ".tutorial"), tutorial(item, kind));
  for (const key of ["example", "starter", "solution"]) {
    if (item[key]) await writeFile(join(resources, item.id + "-" + key + ".swift"), item[key] + "\n");
  }
}

async function applySiteStyle(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await applySiteStyle(path);
    } else if (entry.name === "index.html") {
      const html = await readFile(path, "utf8");
      const styled = html
        .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="/' + basePath + '/../assets/favicon.png">')
        .replace('<link rel="mask-icon" href="/' + basePath + '/favicon.svg" color="#333333">', "")
        .replace("</head>", '<link rel="stylesheet" href="/' + basePath + '/fieldnotes.css"></head>');
      await writeFile(path, styled);
    }
  }
}

try {
  await mkdir(resources, { recursive: true });
  await copyFile("docs/assets/favicon.png", join(resources, "chapter-mark.png"));
  await copyFile("docs/assets/paper-swift.jpg", join(resources, "paper-swift.jpg"));
  await copyFile("docc-theme/theme-settings.json", join(catalog, "theme-settings.json"));

  const overview = [
    '@Tutorials(name: "Swift Fieldnotes") {',
    '    @Intro(title: "Learn Swift by doing") {',
    "        Follow six units and three projects, from your first print statement to concurrent programs.",
    "",
    "        [Open the Swift playground](" + new URL("#/playground", siteURL).href + ") or return to the [course home](" + siteURL + ").",
    "        Keep [The Swift Programming Language](" + book + ") handy as a reference.",
    '        @Image(source: "paper-swift.jpg", alt: "A red-orange paper swift in flight")',
    "    }",
    ...units.map(unit => chapter(unit.title, unit.lessons)),
    chapter("Hands-on projects", projects),
    "}",
    ""
  ].join("\n");
  await writeFile(join(catalog, "swift-fieldnotes.tutorial"), overview);
  for (const lesson of lessons) await writeTutorial(lesson, "lesson");
  for (const project of projects) await writeTutorial(project, "project");

  const result = spawnSync("xcrun", [
    "docc", "convert", catalog,
    "--output-path", output,
    "--transform-for-static-hosting", "--hosting-base-path", basePath,
    "--warnings-as-errors"
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("Swift-DocC could not build the tutorial catalog.");

  await copyFile("docc-theme/fieldnotes.css", join(output, "fieldnotes.css"));
  await copyFile("docs/assets/paper-swift.jpg", join(output, "developer-og.jpg"));
  await copyFile("docs/assets/paper-swift.jpg", join(output, "developer-og-twitter.jpg"));
  await copyFile("docc-theme/Swift-DocC-Render-LICENSE.txt", join(output, "LICENSE.txt"));
  await copyFile("docc-theme/Swift-DocC-Render-NOTICE.txt", join(output, "NOTICE.txt"));
  await applySiteStyle(output);

  for (const item of [...lessons, ...projects]) {
    await readFile(join(output, "tutorials", "swiftfieldnotes", item.id, "index.html"));
  }
  await readFile(join(output, "tutorials", "swift-fieldnotes", "index.html"));
  console.log("Built " + (lessons.length + projects.length) + " Swift-DocC tutorials and the course overview.");
} finally {
  await rm(temporary, { recursive: true, force: true });
}
