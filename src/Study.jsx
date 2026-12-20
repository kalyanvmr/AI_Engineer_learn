import Field from "./Field";
import { solutions } from "./course/solutions";
import { Experiment } from "./Experiment";
import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronRight,
  BookOpen,
  FolderKanban,
  Download,
  ExternalLink,
  PenLine,
  Sparkles,
} from "lucide-react";
import { Lab } from "./Lab";
import { useStudy, projectKey, built, download } from "./state";
import { Mark, Celebration, Art } from "./art";
import { chapters, lessons, pad, sources } from "./course";

function Notes({ id }) {
  const { s, write } = useStudy();
  return (
    <label className="notes">
      <strong>
        <PenLine size={16} /> My notes
      </strong>
      <textarea
        value={s.notes[id] || ""}
        onChange={(e) => write("notes", id, e.target.value)}
        placeholder="Explain it in your own words. What changed in your experiment?"
      />
      <small>Saved on this device</small>
    </label>
  );
}

function Quiz({ l }) {
  const { s, write } = useStudy();
  const [choice, pick] = useState("");
  const [award, setAward] = useState(false);
  const right = choice === l.correct;
  function answer(value) {
    pick(value);
    if (value === l.correct && !s.done[l.id]) {
      write("done", l.id, true);
      setAward(true);
    }
  }
  return (
    <section className="quiz lesson-box">
      <div className="row eyebrow">
        Knowledge check <span>{s.done[l.id] ? "✓ Completed" : "+20 XP"}</span>
      </div>
      <h3>{l.question}</h3>
      {l.choices.map((v, i) => (
        <button
          key={v}
          className={"answer " + (v === choice ? (right ? "good" : "bad") : "")}
          aria-pressed={choice === v}
          onClick={() => answer(v)}
        >
          <span>{"ABC"[i]}</span>
          {v}
        </button>
      ))}
      <div role="status">
        {choice && (
          <div className={"feedback " + (right ? "good" : "bad")}>
            <strong>
              {right ? (award ? "Correct! +20 XP" : "Correct!") : "Try again"}
            </strong>{" "}
            {l.reason}
            {right && award && <Celebration />}
          </div>
        )}
      </div>
    </section>
  );
}
export function Source({ r }) {
  return (
    <div className="source">
      <a href={"https://github.com/" + r.repo} rel="noreferrer" target="_blank">
        {r.title}
        <ExternalLink size={15} />
      </a>
      <p>{r.why}</p>
      <a
        className="revision"
        href={"https://github.com/" + r.repo + "/tree/" + r.revision}
        rel="noreferrer"
        target="_blank"
      >
        {r.repo.split("/")[0]} · Snapshot {r.updated}
      </a>
    </div>
  );
}
export function Lesson({ l }) {
  const { s, change } = useStudy();
  const c = chapters[l.chapter - 1],
    prev = lessons[lessons.indexOf(l) - 1];
  useEffect(() => {
    change({ last: l.id });
  }, [l.id]);
  return (
    <div className="wrap interior">
      <a className="back" href={"#/chapter/" + c.id}>
        <ArrowLeft />
        {c.title}
      </a>
      <div className="split reading">
        <aside className="panel outline">
          <div className="picture">
            <Art id={c.id} />
          </div>
          <div className="pad">
            <div className="eyebrow">Chapter {pad(c.id)}</div>
            <h3>{c.title}</h3>
            {c.lessons.map((v) => (
              <a
                key={v.id}
                aria-current={l === v ? "step" : undefined}
                href={"#/lesson/" + v.id}
              >
                <span>{s.done[v.id] ? <Check size={14} /> : pad(v.index)}</span>
                {v.title}
              </a>
            ))}
            <a href={"#/project/" + c.id}>
              <FolderKanban size={16} /> Chapter project
            </a>
          </div>
        </aside>
        <article className="paper">
          <div className="row line">
            <div className="eyebrow">
              Lesson {l.index} of 8 · {c.level}
            </div>
            <Mark id={l.id} label={l.title} />
          </div>
          <h1>{l.title}</h1>
          {l.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <Experiment lesson={l} />
          <div className="try">
            <strong>
              <Sparkles size={17} /> Try it yourself
            </strong>
            <p>{l.experiment}</p>
          </div>
          <Lab id={l.id} starter={l.code} />
          <Quiz l={l} />
          <Notes id={l.id} />
          <details className="details">
            <summary>Further reading · {c.sources.length} sources</summary>
            {c.sources.map((r) => (
              <Source r={r} key={r.repo} />
            ))}
          </details>
          <div className="row spread">
            {prev ? (
              <a href={"#/lesson/" + prev.id} className="back">
                <ArrowLeft /> Previous
              </a>
            ) : (
              <span />
            )}
            <a
              className="primary"
              href={
                l.index === 8
                  ? "#/project/" + c.id
                  : "#/lesson/" + c.lessons[l.index].id
              }
            >
              {l.index === 8 ? "Start project" : "Next lesson"}
              <ArrowRight />
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}
export function Project({ c }) {
  const { s, write, toast } = useStudy();
  const p = c.project,
    id = projectKey(c);
  const url =
    c.id === chapters.length ? "#/projects" : "#/chapter/" + (c.id + 1);
  function report() {
    const text = [
      "# " + p.name,
      p.brief,
      ...p.tasks.map((t, i) => (s.checks[id + "-" + i] ? "[x] " : "[ ] ") + t),
      "## Acceptance check",
      p.criteria,
      "## Notes",
      s.notes[id] || "",
      "## Python",
      "```python",
      s.drafts[id] ?? p.seed.code,
      "```",
    ].join("\n\n");
    download("project-" + c.id + ".md", text);
  }
  return (
    <div className="wrap interior narrow">
      <a href={"#/chapter/" + c.id} className="back">
        <ArrowLeft />
        {c.title}
      </a>
      <div className="row line">
        <div className="eyebrow">
          Portfolio project {pad(c.id)} ·{" "}
          {built(c, s) ? "✓ Completed" : "+100 XP"}
        </div>
        <Mark id={id} label={p.name} />
      </div>
      <h1>{p.name}</h1>
      <p>{p.brief}</p>
      <div className="panel pad milestones">
        <h3>Project milestones</h3>
        <p className="hint">Tick each step after you verify it yourself.</p>
        {p.tasks.map((t, i) => (
          <label key={t}>
            <input
              type="checkbox"
              checked={!!s.checks[id + "-" + i]}
              onChange={(e) => {
                const key = id + "-" + i;
                write("checks", key, e.target.checked);
                if (
                  e.target.checked &&
                  p.tasks.every((_, j) => j === i || s.checks[id + "-" + j])
                )
                  toast("Project complete! +100 XP");
              }}
            />
            <span>{t}</span>
          </label>
        ))}
        <div className="try">
          <strong>Acceptance check</strong>
          <p>{p.criteria}</p>
        </div>
      </div>
      <h2>Project workspace</h2>
      <p>
        Build on the starter from{" "}
        <a href={"#/lesson/" + p.seed.id}>{p.seed.title}</a>. Your project
        changes stay separate.
      </p>
      <Lab id={id} starter={p.seed.code} />
      <details className="details">
        <summary>Compare with a worked solution</summary>
        <p>{solutions[c.id - 1][1]}</p>
        <p className="hint">
          Run this version or experiment with it. Your own project above stays
          intact.
        </p>
        <Lab id={"example-" + c.id} starter={solutions[c.id - 1][2]} />
      </details>
      <Notes id={id} />
      <div className="row spread">
        <button onClick={report} className="secondary">
          <Download />
          Export project
        </button>
        <a className="primary" href={url}>
          {c.id === 12 ? "All projects" : "Next chapter"} <ArrowRight />
        </a>
      </div>
    </div>
  );
}

export function Library() {
  const { s } = useStudy();
  const [tab, setTab] = useState("Bookmarks"),
    [ch, filter] = useState("0");
  const saved = chapters
    .flatMap((c) => [
      { id: "chapter-" + c.id, title: c.title, url: "#/chapter/" + c.id },
      ...c.lessons.map((l) => ({ ...l, url: "#/lesson/" + l.id })),
      { id: projectKey(c), title: c.project.name, url: "#/project/" + c.id },
    ])
    .filter((item) =>
      tab === "Notes" ? s.notes[item.id]?.trim() : s.marks[item.id],
    );
  return (
    <div className="wrap interior narrow">
      <div className="eyebrow">✦ Personal collection</div>
      <h1>Library</h1>
      <div className="row tabs">
        {["Bookmarks", "Notes", "Resources", "Field lab"].map((v) => (
          <button aria-pressed={tab === v} key={v} onClick={() => setTab(v)}>
            {v}
          </button>
        ))}
      </div>
      {tab === "Field lab" ? (
        <Field />
      ) : tab === "Resources" ? (
        <>
          <p>
            Optional reading from {sources.length} project teams and educators.
            Open a title for the current repository or the dated link for the
            version used in this course.
          </p>
          <label className="pick">
            Chapter
            <select value={ch} onChange={(e) => filter(e.target.value)}>
              <option value="0">All chapters</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          {chapters
            .filter((c) => !Number(ch) || Number(ch) === c.id)
            .map((c) => (
              <section className="sources" key={c.id}>
                <h2>
                  {pad(c.id)} · {c.title}
                </h2>
                {c.sources.map((r) => (
                  <Source r={r} key={r.title} />
                ))}
              </section>
            ))}
        </>
      ) : saved.length ? (
        saved.map((v) => (
          <div className="saved" key={v.id}>
            <div className="row line">
              <a href={v.url}>{v.title} →</a>
              <Mark label={v.title} id={v.id} />
            </div>
            {tab === "Notes" && <p>{s.notes[v.id]}</p>}
          </div>
        ))
      ) : (
        <div className="panel empty">
          <BookOpen />
          <h2>
            {tab === "Notes"
              ? "Your notebook is ready"
              : "Your reading list starts here"}
          </h2>
          <p>
            {tab === "Notes"
              ? "Write a note inside any lesson or project to find it here."
              : "Bookmark a chapter, lesson or project to return to it here."}
          </p>
          <a href="#/" className="secondary">
            Explore chapters
            <ArrowRight />
          </a>
        </div>
      )}
    </div>
  );
}
