import { execFile } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { lessons, projects } from "../docs/curriculum/index.js";

const execute = promisify(execFile);
const directory = await mkdtemp(join(tmpdir(), "swift-fieldnotes-"));
const cache = join(directory, "module-cache");
await mkdir(cache);

const items = [...lessons, ...projects];
const ids = new Set(items.map(item => item.id));
if (ids.size !== items.length) throw new Error("Each lesson and project needs a unique ID.");
const checks = items.flatMap(item => [
  ...(item.example ? [{ name: item.id + "-example", code: item.example }] : []),
  { name: item.id + "-solution", code: item.solution, expected: item.expected }
]);
const failures = [];

async function worker() {
  while (checks.length) {
    const { name, code, expected } = checks.shift();
    try {
      const file = join(directory, name + ".swift");
      await writeFile(file, code + "\n");
      const { stdout } = await execute("swift", ["-swift-version", "6", "-module-cache-path", cache, file], { timeout: 90000 });
      if (expected !== undefined && expected !== stdout.trimEnd()) {
        throw new Error("Expected " + JSON.stringify(expected) + ", received " + JSON.stringify(stdout.trimEnd()));
      }
    } catch (error) {
      failures.push(name + "\n" + (error.stderr || error.message));
    }
  }
}

const count = checks.length;
try {
  await Promise.all(Array.from({ length: Math.min(5, checks.length) }, worker));
  if (failures.length) {
    console.error(failures.join("\n\n"));
    process.exitCode = 1;
  } else {
    console.log("Verified " + count + " Swift scripts in Swift 6 language mode.");
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}
