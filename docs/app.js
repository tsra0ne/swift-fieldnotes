import { book, setup, units, lessons, projects } from "./curriculum/index.js";
import { runSwift } from "./swift-runner.js";

const paths = {
  bird: '<path fill="currentColor" stroke="none" d="M2 8.5 10.1 12 20 3.2l-3.8 10.1 5.5 2.8-7.5.7-5.8 4.1 1.4-5.7z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  external: '<path d="M7 17 17 7M8 7h9v9"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  chart: '<path d="M4 19h16M7 16v-4m5 4V8m5 8V5"/>',
  terminal: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  branch: '<circle cx="7" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="7" r="2"/><path d="M7 8v8m0-3c0-2 2-2 4-2s6 0 6-2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-8.5 9L12 17l8.5-5m-17 4L12 21l8.5-5"/>',
  braces: '<path d="M9 4H8a2 2 0 0 0-2 2v3a3 3 0 0 1-2 3 3 3 0 0 1 2 3v3a2 2 0 0 0 2 2h1m6-16h1a2 2 0 0 1 2 2v3a3 3 0 0 0 2 3 3 3 0 0 0-2 3v3a2 2 0 0 1-2 2h-1"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2z"/>',
  book: '<path d="M12 6.5C9 4 5.5 4 3 5v13c2.5-1 6-1 9 1.5 3-2.5 6.5-2.5 9-1.5V5c-2.5-1-6-1-9 1.5zm0 0v13"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 1.5"/>',
  receipt: '<path d="M6 3v18l3-2 3 2 3-2 3 2V3l-3 2-3-2-3 2-3-2Zm3 6h6m-6 4h6"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4V4Z"/>',
  cloud: '<path d="M7 16a4 4 0 1 1 .5-7.97 5.5 5.5 0 0 1 10 2A3 3 0 1 1 18 16H7zM8 19l-1 2m5-2-1 2m5-2-1 2"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  flag: '<path d="M5 21V4m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}

const main = document.querySelector("#main");
const searchDialog = document.querySelector("#search-dialog");
const searchQuery = document.querySelector("#search-query");
const searchResults = document.querySelector("#search-results");
const announcement = document.querySelector("#announcement");
const projectIDs = new Set(projects.map(project => project.id));
const items = [...lessons, ...projects];
const total = lessons.length;
const storageKey = "swift-fieldnotes-v1";
const doccOverview = "./docc/tutorials/swift-fieldnotes/";
const scratch = {
  id: "playground",
  starter: [
    'let trails = ["Cedar Loop", "Ridge Trail", "Fern Creek"]',
    "",
    "for (index, trail) in trails.enumerated() {",
    '    print("\\(index + 1). \\(trail)")',
    "}"
  ].join("\n")
};
let stopPlayground;

function loadProgress() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    return {
      done: new Set(Array.isArray(state?.done) ? state.done : []),
      last: typeof state?.last === "string" ? state.last : null
    };
  } catch {
    return { done: new Set(), last: null };
  }
}

const progress = loadProgress();
const temporaryDrafts = new Map();
function remember() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ done: [...progress.done], last: progress.last }));
  } catch {
    // In-memory progress still works when browser storage is unavailable.
  }
}
function loadDraft(item) {
  try {
    return temporaryDrafts.get(item.id) ?? localStorage.getItem(storageKey + ":" + item.id) ?? item.starter;
  } catch {
    return temporaryDrafts.get(item.id) ?? item.starter;
  }
}
function saveDraft(id, value) {
  temporaryDrafts.set(id, value);
  try { localStorage.setItem(storageKey + ":" + id, value); }
  catch { /* Keep the draft for this session. */ }
}
function completedLessons() {
  return lessons.filter(lesson => progress.done.has(lesson.id)).length;
}

const entity = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escape(text) {
  return String(text).replace(/[&<>"']/g, character => entity[character]);
}
function prose(text) {
  return escape(text).replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>");
}
function linkTo(item) {
  return "#/" + (projectIDs.has(item.id) ? "project/" : "lesson/") + item.id;
}
function unitLink(unit) {
  return "#/unit/" + unit.id;
}
function unitOf(item) {
  return units.find(unit => unit.id === item.unitId);
}
function formattedUnit(unit) {
  return "Unit " + String(unit.number).padStart(2, "0");
}
function button(label, href, variant = "secondary", suffix = "") {
  return `<a class="button ${variant}" href="${href}">${label}${suffix ? icon(suffix) : ""}</a>`;
}
function cardBadge(item) {
  return `<span class="card-icon">${icon(item.icon)}</span>`;
}
function lessonCount(unit) {
  return unit.lessons.length + " lessons";
}

function progressSummary() {
  const count = completedLessons();
  return `<a class="progress-mini" href="#/progress"><span><span>Your progress</span><strong>${count} / ${total}</strong></span><progress max="${total}" value="${count}" aria-label="Lessons completed"></progress></a>`;
}

function unitCard(unit) {
  return `<a href="${unitLink(unit)}" class="card ${unit.color}">
    <div class="card-top">${cardBadge(unit)}<span class="card-step">${formattedUnit(unit)}</span></div>
    <h3>${escape(unit.title)}</h3>
    <p>${escape(unit.description)}</p>
    <div class="card-bottom"><span>${lessonCount(unit)} · ${unit.level}</span>${icon("arrow")}</div>
  </a>`;
}
function projectCard(project) {
  return `<a href="${linkTo(project)}" class="card project-card ${project.color}">
    <div class="card-top">${cardBadge(project)}<span class="card-step">${project.level}</span></div>
    <h3>${escape(project.title)}</h3>
    <p>${escape(project.summary)}</p>
    <div class="card-bottom"><span>${progress.done.has(project.id) ? "Completed · " : ""}${project.minutes} min</span>${icon("arrow")}</div>
  </a>`;
}
function startItem() {
  return items.find(item => item.id === progress.last && !progress.done.has(item.id))
    ?? lessons.find(item => !progress.done.has(item.id))
    ?? lessons[0];
}

function home() {
  const count = completedLessons();
  const startLabel = count === total ? "Review the course" : (progress.last || count > 0) ? "Continue learning" : "Start learning";
  return `<section class="hero">
    <div class="wrap">
      <div class="hero-grid">
        <div>
          <span class="kicker">A hands-on Swift course</span>
          <h1>Learn Swift.<br><em>Build for real.</em></h1>
          <p>From your first line of code to Swift’s most powerful features. Learn through guided tutorials, interactive exercises, and projects you can run in your browser.</p>
          <div class="actions">${button(startLabel, linkTo(startItem()), "primary", "arrow")}${button("Explore curriculum", "#/curriculum")}</div>
        </div>
        <figure class="hero-visual">
          <img src="./assets/paper-swift.jpg" width="1400" height="933" alt="A folded red-orange paper swift in flight">
          <a class="code-preview" href="#/playground" aria-label="Open the Swift playground">
            <span class="preview-top"><span>hello.swift</span>${icon("arrow")}</span>
            <code><span class="preview-call">print</span>(<span class="preview-string">"Hello, Swift!"</span>)</code>
          </a>
        </figure>
      </div>
      <div class="hero-stats" aria-label="Course overview">
        <span>${icon("book")} <strong>${total}</strong> guided lessons</span>
        <span>${icon("terminal")} Exercises in every lesson</span>
        <span>${icon("flag")} <strong>${projects.length}</strong> hands-on projects</span>
      </div>
    </div>
  </section>
  <section class="section curriculum" id="curriculum">
    <div class="wrap">
      <div class="section-heading">
        <div><span class="overline">Curriculum</span><h2>The learning path</h2><p>Follow the units in order or jump to the Swift topic you need.</p></div>
        ${progressSummary()}
      </div>
      <div class="card-grid">${units.map(unitCard).join("")}</div>
      <div class="actions">${button("Browse Swift-DocC tutorials", doccOverview, "secondary", "arrow")}</div>
    </div>
  </section>
  <section class="section projects" id="projects">
    <div class="wrap">
      <div class="section-heading">
        <div><span class="overline">Projects</span><h2>Put Swift to work.</h2><p>Combine what you’ve learned in three command-line projects with starter code, checkpoints, and solutions.</p></div>
      </div>
      <div class="card-grid">${projects.map(projectCard).join("")}</div>
    </div>
  </section>`;
}

function unitPage(unit) {
  const done = unit.lessons.filter(lesson => progress.done.has(lesson.id)).length;
  const next = unit.lessons.find(lesson => !progress.done.has(lesson.id)) ?? unit.lessons[0];
  const project = projects.find(candidate => candidate.unitId === unit.id);
  return `<div class="wrap plain-page">
    <div class="breadcrumb"><a href="#/curriculum">Curriculum</a>${icon("chevron")}<span>${formattedUnit(unit)}</span></div>
    <header class="plain-title">
      <div class="unit-top ${unit.color}">${cardBadge(unit)}<span class="overline">${unit.level} · ${lessonCount(unit)}</span></div>
      <h1>${escape(unit.title)}</h1><p>${escape(unit.description)}</p>
      <div class="actions">${button(done === 0 ? "Start unit" : done === unit.lessons.length ? "Review unit" : "Continue unit", linkTo(next), "primary", "arrow")}</div>
    </header>
    <div class="unit-list" aria-label="Lessons">
      ${unit.lessons.map(lesson => `<a href="${linkTo(lesson)}"><span>${icon(progress.done.has(lesson.id) ? "check" : "book")} <strong>${escape(lesson.title)}</strong></span><small>${lesson.minutes} min</small></a>`).join("")}
    </div>
    ${project ? `<p class="callout">After this unit, try ${button(project.title, linkTo(project), "inline", "arrow")}.</p>` : ""}
  </div>`;
}

function sidebar(item) {
  const active = unitOf(item);
  return `<nav class="sidebar" aria-label="Lesson outline">
    <a href="#/curriculum">${icon("left")} Learning path</a>
    ${units.map(unit => `<details ${unit === active ? "open" : ""}>
      <summary>${escape(unit.title)} ${icon("chevron")}</summary>
      <ol>${unit.lessons.map(lesson => `<li><a data-progress-id="${lesson.id}" href="${linkTo(lesson)}" ${lesson === item ? 'aria-current="page"' : ""}>${escape(lesson.title)} <span class="outline-status">${progress.done.has(lesson.id) ? icon("check") : ""}</span></a></li>`).join("")}</ol>
    </details>`).join("")}
  </nav>`;
}

function highlight(code) {
  const pattern = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:actor|any|as|assert|async|await|borrowing|break|case|catch|class|consuming|continue|defer|do|else|enum|extension|false|final|for|func|guard|if|import|in|init|let|mutating|nil|override|private|protocol|public|return|self|some|static|struct|subscript|switch|throw|throws|true|try|var|where|while)\b|\b\d[\d_]*(?:\.\d+)?\b)/g;
  return code.split(pattern).map((token, index) => {
    if (index % 2 === 0) return escape(token);
    const kind = token.startsWith("//") ? "comment" : token.startsWith('"') ? "literal" : /^\d/.test(token) ? "number" : "keyword";
    return `<span class="token-${kind}">${escape(token)}</span>`;
  }).join("");
}

function codePanel(code, label, id) {
  return `<div class="code-panel">
    <div class="code-toolbar"><span>${label}</span><button class="copy-button" type="button" data-copy="${id}">Copy</button></div>
    <pre tabindex="0"><code id="${id}">${highlight(code)}</code></pre>
  </div>`;
}

function practice(item) {
  return `<section class="practice" id="practice" aria-labelledby="practice-title">
      <div class="overline">${icon("terminal")} Hands-on practice</div>
      <h2 id="practice-title">${escape(item.task)}</h2>
      <p>${prose(item.prompt)}</p>
      ${playgroundEditor(item.id + ".swift", true)}
      <details class="exercise-detail"><summary>Show a hint</summary><p>${prose(item.hint)}</p></details>
      <details class="exercise-detail"><summary>View the solution</summary>${codePanel(item.solution, "solution.swift", "solution-code")}</details>
      <details class="exercise-detail"><summary>View expected output</summary>${codePanel(item.expected, "Expected output", "expected-output")}</details>
    </section>`;
}

function playgroundEditor(filename, isExercise = false) {
  return `<div class="playground-workspace">
    <div class="code-panel editor-panel">
      <div class="code-toolbar"><label for="editor">${filename}</label><button class="copy-button" type="button" data-copy="editor">Copy</button></div>
      <textarea class="editor" id="editor" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    </div>
    <section class="console-panel" aria-labelledby="console-title">
      <div class="console-toolbar"><h3 id="console-title">Output</h3><span id="runner-version"></span></div>
      <pre id="run-output" tabindex="0" class="console-placeholder">Run code to see its output.</pre>
      <pre id="run-diagnostics" tabindex="0" aria-label="Swift diagnostics" hidden></pre>
    </section>
  </div>
  <div class="actions editor-actions">
    <button class="button primary small" type="button" data-action="run" aria-keyshortcuts="Control+Enter Meta+Enter">${icon("play")} Run code</button>
    ${isExercise ? '<button class="button secondary small" type="button" data-action="check">Check exercise</button>' : ""}
    <button class="button secondary small" type="button" data-action="stop" hidden>Stop</button>
    <button class="button secondary small" type="button" data-action="reset">Reset starter</button>
    <kbd class="run-shortcut" aria-hidden="true">⌘ / Ctrl + Enter</kbd>
  </div>
  <p class="runner-service">Running code sends the current editor contents to <a href="https://swiftfiddle.com/">SwiftFiddle</a>.</p>
  <div id="feedback" class="feedback" role="status"></div>`;
}

function playgroundPage() {
  return `<div class="wrap plain-page standalone">
    <header class="plain-title">
      <h1>Swift playground</h1>
      <p>Try a Swift idea, inspect its output, or use the playground alongside a lesson.</p>
    </header>
    <section class="practice" aria-label="Swift playground editor">
      ${playgroundEditor("playground.swift")}
    </section>
    <p class="lesson-note">Want a guided challenge? <a href="${linkTo(lessons[0])}">Try your first Swift program</a>.</p>
  </div>`;
}

function completionButton(item) {
  const done = progress.done.has(item.id);
  return `<button class="button secondary complete" type="button" data-action="complete" aria-pressed="${done}">${icon(done ? "check" : "flag")}${done ? "Completed" : "Mark complete"}</button>`;
}

function paging(item) {
  const index = lessons.indexOf(item);
  if (index < 0) return "";
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  return `<nav class="lesson-nav" aria-label="Lesson navigation">
    ${previous ? `<a href="${linkTo(previous)}"><small>← Previous</small>${escape(previous.title)}</a>` : "<span></span>"}
    ${next ? `<a href="${linkTo(next)}"><small>Next →</small>${escape(next.title)}</a>` : `<a href="#/projects"><small>Next →</small>Build a project</a>`}
  </nav>`;
}

function lessonPage(item) {
  const unit = unitOf(item);
  const isProject = projectIDs.has(item.id);
  const summary = isProject ? item.level + " project" : "Lesson " + item.number + " of " + unit.lessons.length;
  return `<div class="wrap lesson-layout">
    ${sidebar(item)}
    <details class="mobile-outline"><summary>Browse lessons</summary>${sidebar(item)}</details>
    <article>
      <header class="lesson-header">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          ${isProject ? '<a href="#/projects">Projects</a>' : `<a href="#/curriculum">Curriculum</a>${icon("chevron")}<a href="${unitLink(unit)}">${escape(unit.title)}</a>`}
        </nav>
        <div class="overline">${summary} · ${item.minutes} min</div>
        <h1>${escape(item.title)}</h1>
        <p>${escape(item.summary)}</p>
        <div class="actions">
          <button class="button secondary small" type="button" data-action="jump">Jump to practice ↓</button>
          ${button("Read in Swift-DocC", "./docc/tutorials/swiftfieldnotes/" + item.id + "/", "secondary small", "arrow")}
        </div>
      </header>
      ${item.sections.map(section => `<section class="reading-section"><h2>${escape(section.title)}</h2><p>${prose(section.body)}</p></section>`).join("")}
      ${item.example ? `<h2 class="article-heading">Worked example</h2>${codePanel(item.example, "example.swift", "worked-example")}` : ""}
      ${practice(item)}
      ${isProject ? `<p class="lesson-note"><strong>Extend the project.</strong> ${prose(item.stretch)} Review <a href="${unitLink(unit)}">${escape(unit.title)}</a> if you need a refresher.</p>` : `<p class="lesson-note">Go deeper in the <a href="${item.reference}">official Swift documentation ${icon("external")}</a>.</p>`}
      <div class="actions lesson-actions">${completionButton(item)}</div>
      ${paging(item)}
    </article>
  </div>`;
}

function referencePage() {
  const chapters = [
    ["Swift Fieldnotes tutorials", doccOverview, "The course’s guided lessons and projects, rendered with Swift-DocC."],
    ["Introduction and language guide", book, "The official Swift language guide and language reference."],
    ["Install Swift", setup, "Choose a Swift toolchain for macOS, Linux, or Windows and check it with swift --version."],
    ["Swift Package Manager", "https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/", "Create packages and organize sources, dependencies, and tests."],
    ["Swift Testing", "https://developer.apple.com/documentation/testing/", "Write Swift tests, use expectations, and organize suites."]
  ];
  return `<div class="wrap plain-page">
    <header class="plain-title"><span class="overline">Resources</span><h1>Swift reference</h1><p>Keep these official resources handy while working through the course.</p></header>
    ${chapters.map(([label, url, description]) => `<section class="resource"><h2><a href="${url}">${label} ${icon("external")}</a></h2><p>${description}</p></section>`).join("")}
    <div class="callout">This independent course follows the structure of <a href="${book}"><em>The Swift Programming Language</em></a> and uses original examples and exercises. The course structure takes inspiration from <a href="https://developer.apple.com/tutorials/app-dev-training">Apple’s App Dev Tutorials</a>.</div>
  </div>`;
}

function progressPage() {
  const count = completedLessons();
  const completedProjects = projects.filter(project => progress.done.has(project.id)).length;
  return `<div class="wrap plain-page">
    <header class="plain-title"><span class="overline">Your progress</span><h1>Keep learning.</h1><p>You’ve completed ${count} of ${total} lessons and ${completedProjects} of ${projects.length} projects. Your progress and drafts are saved in this browser.</p>
      <div class="actions">${button(count === total ? "Review the course" : "Continue learning", linkTo(startItem()), "primary", "arrow")}</div>
    </header>
    <div class="unit-list">${units.map(unit => {
      const done = unit.lessons.filter(lesson => progress.done.has(lesson.id)).length;
      return `<a href="${unitLink(unit)}"><span>${icon(done === unit.lessons.length ? "check" : "book")} <strong>${escape(unit.title)}</strong></span><small>${done} / ${unit.lessons.length} lessons</small></a>`;
    }).join("")}</div>
  </div>`;
}

function notFound() {
  return `<div class="wrap plain-page"><header class="plain-title"><h1>Page unavailable</h1><p>Find the current lessons and projects in the curriculum.</p><div class="actions">${button("See curriculum", "#/curriculum", "primary", "arrow")}</div></header></div>`;
}

function render({ focus = false } = {}) {
  stopPlayground?.();
  stopPlayground = undefined;
  const [page = "", id, section] = location.hash.replace(/^#\/?/, "").split("/");
  const unit = page === "unit" && units.find(candidate => candidate.id === id);
  const item = page === "lesson" ? lessons.find(lesson => lesson.id === id)
    : page === "project" ? projects.find(project => project.id === id) : null;
  let title = "";
  let active = page;
  if (item) {
    progress.last = item.id;
    remember();
    title = item.title;
    active = projectIDs.has(item.id) ? "projects" : "curriculum";
    main.innerHTML = lessonPage(item);
    bindLesson(item);
  } else if (unit) {
    title = unit.title;
    active = "curriculum";
    main.innerHTML = unitPage(unit);
  } else if (page === "progress") {
    title = "Your progress";
    main.innerHTML = progressPage();
  } else if (page === "reference") {
    title = "Swift reference";
    main.innerHTML = referencePage();
  } else if (page === "playground") {
    title = "Swift playground";
    main.innerHTML = playgroundPage();
    bindPlayground(scratch);
  } else if (["", "curriculum", "projects"].includes(page)) {
    main.innerHTML = home();
  } else {
    title = "Page unavailable";
    main.innerHTML = notFound();
  }
  document.title = title ? title + " · Swift Fieldnotes" : "Swift Fieldnotes · Learn Swift by doing";
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (focus) main.focus({ preventScroll: true });
  const target = item && section === "practice" ? document.getElementById("practice")
    : ["curriculum", "projects"].includes(page) ? document.getElementById(page) : null;
  if (target) target.scrollIntoView({ behavior: section === "practice" ? "instant" : "smooth" });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

function setCompletion(item, done) {
  if (done) progress.done.add(item.id);
  else progress.done.delete(item.id);
  remember();
  main.querySelector(".lesson-actions").innerHTML = completionButton(item);
  for (const mark of main.querySelectorAll('[data-progress-id="' + item.id + '"] .outline-status')) {
    mark.innerHTML = done ? icon("check") : "";
  }
  announcement.textContent = done ? "Completed " + item.title : item.title + " marked incomplete.";
}

function bindLesson(item) {
  const editor = bindPlayground(item, () => setCompletion(item, true));
  main.querySelector('[data-action="jump"]').addEventListener("click", () => {
    editor.focus({ preventScroll: true });
    main.querySelector("#practice").scrollIntoView();
  });
  main.querySelector(".lesson-actions").addEventListener("click", event => {
    if (!event.target.closest('[data-action="complete"]')) return;
    setCompletion(item, !progress.done.has(item.id));
    main.querySelector('[data-action="complete"]').focus({ preventScroll: true });
  });
}

function bindPlayground(item, onPass) {
  const editor = main.querySelector("#editor");
  const output = main.querySelector("#run-output");
  const diagnostics = main.querySelector("#run-diagnostics");
  const version = main.querySelector("#runner-version");
  const feedback = main.querySelector("#feedback");
  const run = main.querySelector('[data-action="run"]');
  const check = main.querySelector('[data-action="check"]');
  const stop = main.querySelector('[data-action="stop"]');
  let activeRun = null;
  let lastSource = null;

  function showStatus(message, state = "") {
    feedback.textContent = message;
    feedback.dataset.state = state;
  }

  function setBusy(busy) {
    run.disabled = busy;
    if (check) check.disabled = busy;
    stop.hidden = !busy;
  }

  function showOutput(newOutput = "", newDiagnostics = "", emptyMessage = "No output.") {
    output.textContent = newOutput || emptyMessage;
    output.classList.toggle("console-placeholder", !newOutput);
    diagnostics.textContent = newDiagnostics;
    diagnostics.hidden = !newDiagnostics;
  }

  async function execute(checkExercise) {
    if (activeRun) return;
    const source = editor.value;
    if (!source.trim()) {
      showStatus("Enter some Swift code to run.", "error");
      editor.focus();
      return;
    }

    const request = new AbortController();
    activeRun = request;
    const timeout = setTimeout(() => request.abort("timeout"), 42000);
    lastSource = null;
    setBusy(true);
    showOutput("", "", "Waiting for Swift…");
    version.textContent = "";
    showStatus(checkExercise ? "Running your exercise…" : "Running Swift…");

    try {
      const result = await runSwift(source, { signal: request.signal, check: checkExercise });
      if (request.signal.aborted) return;
      lastSource = source;
      showOutput(result.output, result.diagnostics);
      version.textContent = result.version;
      const failure = /(?:^|:\s+)(?:fatal )?error:|stack dump:|execution timed out/im.test(result.diagnostics);
      if (editor.value !== source) {
        showStatus("The output is from your previous draft. Run your updated code.");
      } else if (failure) {
        showStatus("Swift reported an error. Review the diagnostics above.", "error");
      } else if (!checkExercise) {
        showStatus("Run finished.", "success");
      } else if (!result.completed) {
        showStatus("The program ended before the exercise check could finish.", "error");
      } else if (result.output.replace(/\r\n/g, "\n").trimEnd() === item.expected.trimEnd()) {
        showStatus("Output matches. Exercise complete.", "success");
        onPass();
      } else {
        showStatus("The output differs. Compare it with the expected output below.", "error");
      }
    } catch (error) {
      if (!request.signal.aborted) {
        showOutput("", "", "Output unavailable.");
        showStatus(error.message || "SwiftFiddle couldn’t finish this run.", "error");
      }
    } finally {
      clearTimeout(timeout);
      if (activeRun === request) {
        activeRun = null;
        setBusy(false);
        if (request.signal.reason === "timeout") {
          showOutput("", "", "Output unavailable.");
          showStatus("This run timed out. Try a shorter program.", "error");
        } else if (request.signal.reason === "stop") {
          showOutput("", "", "Run stopped.");
          showStatus("Run stopped.");
        }
        if (document.activeElement === stop || document.activeElement === document.body) editor.focus({ preventScroll: true });
      }
    }
  }

  stopPlayground = () => {
    const request = activeRun;
    activeRun = null;
    request?.abort();
  };
  editor.value = loadDraft(item);
  editor.addEventListener("input", () => {
    saveDraft(item.id, editor.value);
    if (lastSource !== null && lastSource !== editor.value) {
      showStatus("Code changed. Run it again to refresh the output.");
    }
  });
  editor.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      execute(false);
    }
  });
  run.addEventListener("click", () => execute(false));
  check?.addEventListener("click", () => execute(true));
  stop.addEventListener("click", () => activeRun?.abort("stop"));
  main.querySelector('[data-action="reset"]').addEventListener("click", () => {
    if (editor.value !== item.starter && !window.confirm("Reset this editor to its starter code?")) return;
    stopPlayground();
    setBusy(false);
    editor.value = item.starter;
    saveDraft(item.id, editor.value);
    lastSource = null;
    showOutput("", "", "Run code to see its output.");
    version.textContent = "";
    showStatus("Starter code restored.");
  });
  return editor;
}

main.addEventListener("click", async event => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const target = document.getElementById(button.dataset.copy);
  try {
    await navigator.clipboard.writeText(target.value ?? target.textContent);
    button.textContent = "Copied";
    setTimeout(() => { button.textContent = "Copy"; }, 1500);
  } catch {
    if (target instanceof HTMLTextAreaElement) target.select();
    else {
      const range = document.createRange();
      range.selectNodeContents(target);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
    announcement.textContent = "Text selected. Use your system copy shortcut.";
  }
});

function updateSearch() {
  const query = searchQuery.value.trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = terms.length ? items
    .filter(item => {
      const searchable = [item.title, unitOf(item).title, item.summary, ...item.sections.map(section => section.body)].join(" ").toLowerCase();
      return terms.every(term => searchable.includes(term));
    })
    .sort((a, b) => Number(b.title.toLowerCase().includes(query)) - Number(a.title.toLowerCase().includes(query)))
    .slice(0, 14) : [lessons[0], ...projects];
  searchResults.innerHTML = matches.length
    ? matches.map(item => `<a class="search-result" href="${linkTo(item)}"><span><strong>${escape(item.title)}</strong><small>${projectIDs.has(item.id) ? "Project" : escape(unitOf(item).title)}</small></span>${icon("arrow")}</a>`).join("")
    : '<p>No matching lessons. Try a topic like “optional” or “actor”.</p>';
}

function openSearch() {
  searchQuery.value = "";
  updateSearch();
  if (!searchDialog.open) searchDialog.showModal();
  searchQuery.focus();
}
document.querySelector("#open-search").addEventListener("click", openSearch);
document.querySelector("#close-search").addEventListener("click", () => searchDialog.close());
searchQuery.addEventListener("input", updateSearch);
searchDialog.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  const result = searchResults.querySelector("a");
  result?.click();
});
searchResults.addEventListener("click", event => {
  if (event.target.closest("a")) searchDialog.close();
});
searchDialog.addEventListener("click", event => {
  if (event.target === searchDialog) searchDialog.close();
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openSearch();
  }
});
document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
document.addEventListener("click", event => {
  const href = event.target.closest("a")?.getAttribute("href");
  if (href !== location.hash || !["#/curriculum", "#/projects"].includes(href)) return;
  document.getElementById(href.slice(2))?.scrollIntoView();
});
for (const node of document.querySelectorAll("[data-icon]")) node.innerHTML = icon(node.dataset.icon);
window.addEventListener("hashchange", () => render({ focus: true }));
render();
