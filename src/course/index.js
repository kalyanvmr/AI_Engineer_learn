import { projects } from "./projects";
import sources from "./sources.json";
import { parse } from "./parse.js";
const files = import.meta.glob("./[0-9][0-9].txt", {
  eager: true,
  query: "?raw",
  import: "default",
});
export const pad = (n) => String(n).padStart(2, "0");
export const levels = ["Beginner", "Intermediate", "Advanced"];
export const chapters = projects.map(
  ([title, desc, name, seed, brief, tasks, criteria], i) => {
    const id = i + 1,
      lessons = parse(files[`./${pad(id)}.txt`], id);
    return {
      id,
      title,
      desc,
      level: levels[Math.floor(i / 4)],
      lessons,
      project: {
        name,
        brief,
        tasks: tasks.split("|"),
        criteria,
        seed: lessons[seed],
      },
      sources: sources.filter((s) => s.chapter === id),
    };
  },
);
export const lessons = chapters.flatMap((c) => c.lessons);
export { sources };
