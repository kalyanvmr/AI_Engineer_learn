import React, {
  useState,
  useContext,
  createContext,
  useEffect,
  useRef,
} from "react";
import { lessons, chapters } from "./course";
const Study = createContext(null);
export const useStudy = () => useContext(Study);
const key = "lumina-study-v1";
const defaults = {
  version: 1,
  done: {},
  marks: {},
  notes: {},
  drafts: {},
  checks: {},
  last: "1-1",
  quiet: false,
  layout: "grid",
};
export function readBackup(raw) {
  const value = JSON.parse(raw);
  if (value?.version !== 1) throw Error("Unknown backup");
  const clean = { ...defaults };
  for (const group of ["done", "marks", "notes", "drafts", "checks"]) {
    if (
      !value[group] ||
      typeof value[group] !== "object" ||
      Array.isArray(value[group])
    )
      throw Error("Malformed group");
    clean[group] = {};
    for (const [id, item] of Object.entries(value[group])) {
      if (
        !/^[a-z0-9-]+$/.test(id) ||
        typeof item !==
          (["notes", "drafts"].includes(group) ? "string" : "boolean")
      )
        throw Error("Invalid entry");
      clean[group][id] = item;
    }
  }
  if (lessons.some((l) => l.id === value.last)) clean.last = value.last;
  clean.quiet = Boolean(value.quiet);
  clean.layout = value.layout === "list" ? "list" : "grid";
  return clean;
}
export function download(name, content) {
  const a = document.createElement("a"),
    href = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 2000);
}
export const projectKey = (c) => "project-" + c.id;
export const progress = (c, s) => c.lessons.filter((l) => s.done[l.id]).length;
export const built = (c, s) =>
  c.project.tasks.every((_, i) => s.checks[projectKey(c) + "-" + i]);
export function Provider({ children }) {
  const [s, set] = useState(() => {
    try {
      return readBackup(localStorage.getItem(key));
    } catch {
      return defaults;
    }
  });
  const [failed, fail] = useState(false);
  const [notice, notify] = useState("");
  const timer = useRef();
  const toast = (text) => {
    notify(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 2600);
  };
  const change = (patch) => set((old) => ({ ...old, ...patch }));
  const write = (group, id, value) =>
    set((old) => ({ ...old, [group]: { ...old[group], [id]: value } }));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
      fail(false);
    } catch {
      fail(true);
    }
    document.documentElement.classList.toggle("quiet", s.quiet);
  }, [s]);
  const count = lessons.filter((l) => s.done[l.id]).length;
  const completed = chapters.filter((c) => built(c, s)).length;
  const xp = count * 20 + completed * 100;
  const resume =
    lessons.find((l) => l.id === s.last && !s.done[l.id]) ||
    lessons.find((l) => !s.done[l.id]);
  return (
    <Study.Provider
      value={{ s, set, change, write, toast, count, completed, xp, resume }}
    >
      {children}
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
      {failed && (
        <div role="alert" className="failure">
          Storage unavailable. Export your progress before closing.
        </div>
      )}
    </Study.Provider>
  );
}
