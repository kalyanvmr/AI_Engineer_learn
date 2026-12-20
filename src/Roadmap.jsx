import { Experiment } from "./Experiment";
import React, { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Layers,
  LayoutGrid,
  List,
  FolderKanban,
  Check,
  ChevronRight,
  BookOpenText,
} from "lucide-react";
import { useStudy, progress, projectKey, built } from "./state";
import { Art, Mark, Sky, Ambience } from "./art";
import { chapters, lessons, pad, levels } from "./course";
export function Bar({ n, max = 8 }) {
  return (
    <span
      className="bar"
      role="progressbar"
      aria-label="Completion"
      aria-valuenow={n}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <i style={{ width: (100 * n) / max + "%" }} />
    </span>
  );
}
export function ChapterCard({ c, project = false }) {
  const { s } = useStudy();
  const n = progress(c, s);
  const name = project ? c.project.name : c.title;
  const complete = project ? built(c, s) : n === 8;
  return (
    <article className="chapter-card">
      <a href={"#/" + (project ? "project" : "chapter") + "/" + c.id}>
        <div className="picture">
          <Art id={c.id} />
          <div className="ribbon">{complete ? <Check /> : pad(c.id)}</div>
        </div>
        <div className="card-copy">
          <div className={"level " + c.level}>
            {complete ? "Completed" : c.level}
          </div>
          <h3>{name}</h3>
          <div className="row card-foot">
            {project ? (
              <>
                <FolderKanban />
                {c.title}
              </>
            ) : (
              <>
                <BookOpenText />
                {n ? n + " / " : ""}8 lessons <b>·</b> <FolderKanban />1 project
              </>
            )}
            <ArrowRight />
          </div>
          {n > 0 && !project && <Bar n={n} />}
        </div>
      </a>
      <Mark id={project ? projectKey(c) : "chapter-" + c.id} label={name} />
    </article>
  );
}
export function Cards({ project = false }) {
  const { s, change } = useStudy();
  const [level, select] = useState("All levels");
  return (
    <section className="wrap shelf">
      <div className="row toolbar">
        <h2>{project ? "Portfolio projects" : "Explore chapters"}</h2>
        <div className="filters" role="group" aria-label="Filter by difficulty">
          {["All levels", ...levels].map((l) => (
            <button
              key={l}
              aria-pressed={level === l}
              onClick={() => select(l)}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="layouts row">
          {[LayoutGrid, List].map((Icon, i) => {
            const layout = i ? "list" : "grid";
            return (
              <button
                key={layout}
                className="icon"
                title={i ? "List view" : "Grid view"}
                aria-pressed={layout === s.layout}
                onClick={() => change({ layout })}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>
      </div>
      <div className={"chapter-grid " + s.layout} key={level}>
        {chapters
          .filter((c) => level === "All levels" || level === c.level)
          .map((c) => (
            <ChapterCard key={c.id} c={c} project={project} />
          ))}
      </div>
    </section>
  );
}
export function Roadmap({ show }) {
  const { resume, count, s } = useStudy();
  const started = count || s.last !== "1-1";
  return (
    <>
      <section className="hero">
        <Sky />
        <div className="wrap hero-content">
          <div className="eyebrow">
            <span>✦</span> Beginner to advanced <i />
          </div>
          <h1>
            AI Engineering
            <br />
            <em>Roadmap</em>
            <sup>✦</sup>
          </h1>
          <div className="row facts">
            <span>
              <Layers />
              12 chapters
            </span>
            <b>·</b>
            <span>
              <BookOpen />
              96 lessons
            </span>
            <b>·</b>
            <span>
              <FolderKanban />
              12 projects
            </span>
          </div>
          <div className="row actions">
            <a
              className="primary"
              href={resume ? "#/lesson/" + resume.id : "#/projects"}
            >
              {!resume
                ? "Explore projects"
                : started
                  ? "Continue learning"
                  : "Start learning"}
              <ArrowRight size={18} />
            </a>
            <button className="my-progress" onClick={() => show("progress")}>
              <span
                className="ring"
                style={{ "--arc": (count / lessons.length) * 360 + "deg" }}
              />
              {Math.round((count / lessons.length) * 100)}% complete
            </button>
          </div>
          <Ambience />
        </div>
      </section>
      <Cards />
    </>
  );
}
export function LessonRow({ l }) {
  const { s } = useStudy();
  return (
    <div className="lesson-row row">
      <a className="row" href={"#/lesson/" + l.id}>
        <span className={"number " + (s.done[l.id] ? "done" : "")}>
          {s.done[l.id] ? <Check size={17} /> : pad(l.index)}
        </span>
        <span>
          {l.title}
          <small>
            {s.done[l.id]
              ? "Completed"
              : s.last === l.id && (s.drafts[l.id] || s.notes[l.id])
                ? "In progress"
                : "Lesson & Python practice"}
          </small>
        </span>
        <ChevronRight size={18} />
      </a>
      <Mark id={l.id} label={l.title} />
    </div>
  );
}
export function Chapter({ c }) {
  const { s } = useStudy();
  const n = progress(c, s);
  const next = c.lessons.find((l) => !s.done[l.id]);
  return (
    <div className="wrap interior">
      <a href="#/" className="back">
        <ArrowLeft /> Roadmap
      </a>
      <div className="split">
        <aside style={{ position: "static" }}>
          <div className="panel chapter-panel">
            <div className="picture">
              <Art id={c.id} />
            </div>
            <div className="pad">
              <div className="eyebrow">
                Chapter {pad(c.id)} · {c.level}
              </div>
              <h1>{c.title}</h1>
              <p>{c.desc}</p>
              <Bar n={n} />
              <p>{n} of 8 lessons complete</p>
              <a
                className="primary"
                href={next ? "#/lesson/" + next.id : "#/project/" + c.id}
              >
                {!next
                  ? "Open project"
                  : n
                    ? "Resume chapter"
                    : "Begin chapter"}
                <ArrowRight />
              </a>
            </div>
          </div>
          <Experiment preview lesson={c.lessons[0]} />
        </aside>
        <section>
          <h2>Lessons</h2>
          {c.lessons.map((l) => (
            <LessonRow l={l} key={l.id} />
          ))}
          <a href={"#/project/" + c.id} className="panel row quest">
            <FolderKanban />
            <span>
              <small>Chapter project</small>
              {c.project.name}
            </span>
            <ChevronRight />
          </a>
        </section>
      </div>
    </div>
  );
}
