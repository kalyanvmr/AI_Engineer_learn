import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Map,
  CodeXml,
  FolderKanban,
  Library as Books,
  Search,
  Star,
  X,
  ArrowRight,
  Download,
  Upload,
  ChevronRight,
} from "lucide-react";
import { Provider, useStudy, readBackup, download, progress } from "./state";
import { chapters, lessons, pad } from "./course";
import { Brand } from "./art";
import { Cards, Roadmap, Chapter, Bar } from "./Roadmap";
import { Playground } from "./Lab";
import { Lesson, Project, Library } from "./Study";
import "./style.css";

const nav = [
  ["", "Roadmap", Map],
  ["playground", "Playground", CodeXml],
  ["projects", "Projects", FolderKanban],
  ["library", "Library", Books],
];
const route = () => location.hash.replace(/^#\/?/, "");
function Header({ page, show }) {
  const { xp } = useStudy();
  const active =
    page === "project"
      ? "projects"
      : ["chapter", "lesson"].includes(page)
        ? ""
        : page;
  return (
    <header className="header">
      <div className="wrap row">
        <Brand />
        <nav className="row" aria-label="Main">
          {nav.map(([id, text, Icon]) => (
            <a
              key={id}
              aria-current={id === active ? "page" : undefined}
              href={"#/" + id}
            >
              <Icon />
              {text}
            </a>
          ))}
        </nav>
        <div className="row tools">
          <button
            className="icon"
            title="Search lessons (Ctrl / ⌘ K)"
            onClick={() => show("search")}
          >
            <Search />
          </button>
          <button
            className="xp row"
            title="View progress"
            onClick={() => show("progress")}
          >
            <Star size={19} fill="currentColor" /> {xp} XP
          </button>
          <button
            className="avatar"
            onClick={() => show("progress")}
            aria-label="Study progress and settings"
          >
            <img width="41" height="41" src="./icon-192.png" alt="" />
          </button>
        </div>
      </div>
    </header>
  );
}
function Find({ close }) {
  const [q, query] = useState("");
  const key = q.trim().toLowerCase();
  const matches = [
    ...chapters.map((c) => ({
      url: "chapter/" + c.id,
      title: c.title,
      type: "Chapter " + pad(c.id),
    })),
    ...lessons.map((l) => ({
      url: "lesson/" + l.id,
      title: l.title,
      type: "Lesson " + l.id,
      info: l.body.join(" "),
    })),
    ...chapters.map((c) => ({
      url: "project/" + c.id,
      title: c.project.name,
      type: "Project " + pad(c.id),
      info: c.project.brief,
    })),
  ];
  const hits = matches.filter((x) => x.title.toLowerCase().includes(key));
  const results = [
    ...hits,
    ...matches.filter(
      (x) => !hits.includes(x) && x.info?.toLowerCase().includes(key),
    ),
  ];
  return (
    <>
      <h2>Search Lumina</h2>
      <input
        type="search"
        placeholder="Try Python, attention, RAG…"
        aria-label="Search lessons and projects"
        value={q}
        onChange={(e) => query(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && results.length) {
            location.hash = "/" + results[0].url;
            close();
          }
        }}
      />
      <div className="results">
        {results.map((x) => (
          <a key={x.url} className="row" href={"#/" + x.url} onClick={close}>
            <small>{x.type}</small>
            {x.title}
            <ChevronRight size={17} />
          </a>
        ))}
        {!results.length && <p>No matches. Try a shorter phrase.</p>}
      </div>
    </>
  );
}

function Progress({ close, offline }) {
  const { s, set, toast, change, count, completed, xp } = useStudy();
  const input = useRef();
  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const next = readBackup(await file.text());
      if (
        !confirm(
          "Replace this device’s progress, drafts and notes with this backup? Only import your own file.",
        )
      )
        return;
      set(next);
      close();
      location.hash = "/";
      toast("Progress restored");
    } catch {
      toast("Choose a valid Lumina backup file");
    }
  }
  return (
    <>
      <div className="eyebrow">✦ Your journey</div>
      <h2>Study progress</h2>
      <p>
        {count} / 96 lessons · {completed} / 12 projects · {xp} XP
      </p>
      <Bar n={count} max={96} />
      <p className="hint">
        Earn 20 XP for each knowledge check you pass and 100 XP for each
        completed project.
      </p>
      <details className="details">
        <summary>Progress by chapter</summary>
        {chapters.map((c) => (
          <a
            key={c.id}
            onClick={close}
            className="spread row"
            href={"#/chapter/" + c.id}
          >
            {c.title}
            <span>{progress(c, s)}/8</span>
          </a>
        ))}
      </details>
      <label className="row setting">
        <input
          type="checkbox"
          checked={s.quiet}
          onChange={() => change({ quiet: !s.quiet })}
        />
        Reduce animation
      </label>
      <p className="hint">{offline}</p>
      <h3>Save your work</h3>
      <p className="hint">
        Notes, drafts and progress stay in this browser. Export a backup before
        changing devices.
      </p>
      <div className="row spread">
        <button
          className="secondary"
          onClick={() =>
            download("lumina-progress.json", JSON.stringify(s, null, 2))
          }
        >
          <Download />
          Export backup
        </button>
        <button className="secondary" onClick={() => input.current.click()}>
          <Upload />
          Import backup
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={restore}
        />
      </div>
    </>
  );
}
function Modal({ name, close, offline }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    el.querySelector('input[type="search"]')?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={name === "search" ? "Search" : "Study progress"}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {name === "search" ? (
          <Find close={close} />
        ) : (
          <Progress close={close} offline={offline} />
        )}
      </div>
    </dialog>
  );
}

function App() {
  const [path, setPath] = useState(route);
  const [page, id] = path.split("/");
  const c = chapters.find((c) => String(c.id) === id),
    l = lessons.find((l) => l.id === id);
  const [modal, show] = useState("");
  const [offline, status] = useState(
    import.meta.env.DEV
      ? "Local development mode."
      : "Preparing offline access…",
  );
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const failed = () =>
      status(
        "Offline access unavailable. Check available storage and reconnect.",
      );
    if (!navigator.serviceWorker) {
      failed();
      return;
    }
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((r) => {
        const w = r.installing;
        w?.addEventListener("statechange", () => {
          if (w.state === "redundant" && !r.active) failed();
        });
        return navigator.serviceWorker.ready;
      })
      .then(() => status("Ready for offline study, including Python."))
      .catch(failed);
  }, []);
  useEffect(() => {
    function navigate() {
      show("");
      setPath(route());
      window.scrollTo(0, 0);
    }
    function keys(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("search");
      }
    }
    window.addEventListener("hashchange", navigate);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    document.title =
      "Lumina · " +
      (l?.title ||
        c?.title ||
        nav.find(([p]) => p === page && page)?.[1] ||
        "AI Engineering");
  }, [path]);
  let screen = <Roadmap show={show} />;
  if (page === "playground") screen = <Playground />;
  if (page === "library") screen = <Library />;
  if (page === "projects")
    screen = (
      <div className="project-page">
        <Cards project />
      </div>
    );
  if (page === "lesson" && l) screen = <Lesson l={l} />;
  if (page === "chapter" && c) screen = <Chapter c={c} />;
  if (page === "project" && c) screen = <Project c={c} />;
  return (
    <>
      <Header page={page} show={show} />
      <main key={path}>{screen}</main>
      {modal && (
        <Modal
          key={modal}
          name={modal}
          offline={offline}
          close={() => show("")}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <Provider>
    <App />
  </Provider>,
);
import "./study.css";
import "./mobile.css";
