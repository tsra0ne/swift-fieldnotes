const toolchain = "6.3.1";
const endpoint = "https://runner.swift-playground.com/runner/" + toolchain + "/run";
const maxResponseBytes = 256 * 1024;

async function readEvents(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxResponseBytes) {
        throw new Error("The output is too large to display. Try printing fewer values.");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }

  return text.split("\n").filter(line => line.trim()).map(line => {
    try { return JSON.parse(line); }
    catch { throw new Error("SwiftFiddle returned an unreadable response. Try again."); }
  });
}

export async function runSwift(code, { signal, check = false } = {}) {
  // The runner streams stdout and stderr without reporting a process exit code.
  // Require the exercise to reach its final statement before accepting the output.
  const completion = check ? "__fieldnotes_end_" + crypto.randomUUID() + "__\n" : "";
  const source = check ? code + "\nSwift.print(" + JSON.stringify(completion.trimEnd()) + ")\n" : code;
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        code: source,
        toolchain_version: toolchain,
        options: "-swift-version 6",
        timeout: 30,
        _color: false,
        _streaming: true
      }),
      signal
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Couldn’t reach SwiftFiddle. Check your connection and try again.");
  }

  if (response.status === 429) throw new Error("SwiftFiddle is receiving too many requests. Try again in a moment.");
  if (!response.ok || !response.body) throw new Error("SwiftFiddle couldn’t start this run. Try again in a moment.");

  let output = "";
  let diagnostics = "";
  let version = "";
  const events = await readEvents(response);
  for (const event of events) {
    if (typeof event?.text !== "string") continue;
    if (event.kind === "stdout") output += event.text;
    if (event.kind === "stderr") diagnostics += event.text;
    if (event.kind === "version") version = event.text.match(/^Swift version \S+/)?.[0] ?? "";
  }
  if (!version && !output && !diagnostics) {
    throw new Error("SwiftFiddle returned no run information. Try again.");
  }
  const completed = check && output.endsWith(completion);
  if (completed) output = output.slice(0, -completion.length);
  return { output, diagnostics, version, completed };
}
