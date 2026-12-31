import foundations from "./foundations.js";
import logic from "./logic.js";
import modeling from "./modeling.js";
import abstraction from "./abstraction.js";
import safety from "./safety.js";
import advanced from "./advanced.js";

export const book = "https://docs.swift.org/latest/documentation/the-swift-programming-language/";
const chapter = id => id.startsWith("http") ? id : book + id + "/";

export const units = [foundations, logic, modeling, abstraction, safety, advanced].map((unit, index) => ({
  ...unit,
  number: index + 1,
  lessons: unit.lessons.map(([id, title, minutes, ref, summary, sections, example, task, prompt, hint, starter, solution, expected], index) => ({
    id, title, minutes, reference: chapter(ref === "guided-tour" ? "guidedtour" : ref), summary,
    sections: sections.map(section => {
      const split = section.indexOf("|");
      return { title: section.slice(0, split), body: section.slice(split + 1) };
    }),
    example, task, prompt, hint, starter, solution, expected,
    unitId: unit.id, number: index + 1
  }))
}));

export const lessons = units.flatMap(unit => unit.lessons);
export const setup = "https://www.swift.org/install/";

export { projects } from "./projects.js";
