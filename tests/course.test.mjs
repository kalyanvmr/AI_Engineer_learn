import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { projects } from "../src/course/projects.js";
import { solutions } from "../src/course/solutions.js";
import { parse } from "../src/course/parse.js";
const sources = JSON.parse(readFileSync("src/course/sources.json", "utf8"));
const lessons = projects.map((_, i) =>
  parse(
    readFileSync(
      "src/course/" + String(i + 1).padStart(2, "0") + ".txt",
      "utf8",
    ),
    i + 1,
  ),
);
test("12 chapters, 96 individually addressable lessons and practice tasks", () => {
  assert.equal(lessons.length, 12);
  const all = lessons.flat();
  for (const field of ["id", "title", "experiment", "question", "code"])
    assert.equal(new Set(all.map((l) => l[field])).size, 96);
  lessons.forEach((set) => {
    assert.equal(set.length, 8);
    set.forEach((l) => {
      assert.equal(l.body.length, 2, l.title);
      assert.ok(l.body.every((t) => t.length > 60));
      assert.equal(new Set(l.choices).size, 3);
      assert.ok(l.choices.includes(l.correct) && l.reason.length > 30);
    });
  });
});
test("All projects have a starter, 3 milestones and a matching reference implementation", () => {
  assert.equal(solutions.length, 12);
  projects.forEach((p, i) => {
    assert.ok(lessons[i][p[3]].code);
    assert.equal(p[5].split("|").length, 3);
    assert.equal(p[2], solutions[i][0]);
  });
});
test("Every chapter has multiple versioned sources", () => {
  assert.equal(new Set(sources.map((s) => s.repo)).size, 28);
  for (let n = 1; n <= 12; n++)
    assert.ok(sources.filter((s) => s.chapter === n).length >= 2);
  for (const r of sources) assert.match(r.revision, /^[0-9a-f]{40}$/);
});
test("The reference programs run and pass their internal assertions", () => {
  for (const [title, , code] of solutions) {
    const result = execFileSync(
      process.env.PYTHON || "python3",
      ["-I", "-c", code],
      { encoding: "utf8", timeout: 5000 },
    );
    assert.ok(result.trim(), title);
  }
});
test(
  "Service worker precache covers both Python and the app shell after a build",
  { skip: !process.env.CHECK_BUILD },
  () => {
    const files = JSON.parse(
      readFileSync("dist/sw.js", "utf8").match(
        /^const files=(\[.*?\]),version=/,
      )[1],
    );
    for (const item of [
      "index.html",
      "runtime/pyodide.asm.wasm",
      "runtime/python_stdlib.zip",
      "runner.js",
      "starlight.webp",
      "manifest.webmanifest",
    ])
      assert.ok(files.includes(item));
    for (const f of files) assert.ok(readFileSync("dist/" + f).length);
  },
);
