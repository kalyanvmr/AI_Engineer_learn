import React, { useState, useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import {
  Play,
  Download,
  RotateCcw,
  Square,
  Terminal,
  Copy,
} from "lucide-react";
import { useStudy, download } from "./state";
import { lessons, chapters, pad } from "./course";

export function Lab({ id, starter }) {
  const { s, write, toast } = useStudy();
  const parent = useRef(),
    view = useRef(),
    worker = useRef(),
    timer = useRef(),
    runRef = useRef();
  const [busy, status] = useState(""),
    [output, display] = useState(null);
  const setText = (text) =>
    view.current.dispatch({
      changes: { from: 0, to: view.current.state.doc.length, insert: text },
    });
  function stop() {
    worker.current?.terminate();
    worker.current = null;
    clearTimeout(timer.current);
  }
  function abort(message) {
    stop();
    status("");
    display({ error: message });
  }
  function run() {
    if (busy) {
      abort("Stopped. Your code is still here.");
      return;
    }
    const code = view.current.state.doc.toString();
    if (!code.trim()) {
      display({ error: "Write some Python first." });
      return;
    }
    status(worker.current ? "Running" : "Starting Python");
    display(null);
    if (!worker.current) {
      const w = (worker.current = new Worker("./runner.js"));
      w.onmessage = ({ data }) => {
        clearTimeout(timer.current);
        if (data.status) {
          status(data.status);
          timer.current = setTimeout(
            () =>
              abort(
                "Stopped after 12 seconds. Check for a long or unbounded loop.",
              ),
            12000,
          );
          return;
        }
        status("");
        display(data);
      };
      w.onerror = () =>
        abort(
          "Python could not start. Connect once to download the runtime, then try again.",
        );
    }
    timer.current = setTimeout(
      () =>
        abort(
          "The runtime took too long to load. Check your connection and try again.",
        ),
      45000,
    );
    worker.current.postMessage(code);
  }
  runRef.current = run;
  useEffect(() => {
    const v = (view.current = new EditorView({
      parent: parent.current,
      doc: s.drafts[id] ?? starter,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "Python code",
          autocapitalize: "off",
          autocorrect: "off",
          spellcheck: "false",
        }),
        keymap.of([
          indentWithTab,
          {
            key: "Mod-Enter",
            run: () => {
              runRef.current();
              return true;
            },
          },
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged)
            write("drafts", id, update.state.doc.toString());
        }),
      ],
    }));
    return () => {
      stop();
      v.destroy();
    };
  }, [id]);
  return (
    <div className="lab">
      <div className="row labhead">
        <Terminal size={17} />
        <strong>Python</strong>
        <button
          className="icon"
          title="Restore starter code"
          onClick={() => {
            if (
              view.current.state.doc.toString() !== starter &&
              !confirm("Restore the starter and replace your edits?")
            )
              return;
            stop();
            status("");
            setText(starter);
            display(null);
          }}
        >
          <RotateCcw />
        </button>
        <button
          className="icon"
          title="Copy code"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                view.current.state.doc.toString(),
              );
              toast("Code copied");
            } catch {
              toast("Select the code and copy it manually");
            }
          }}
        >
          <Copy />
        </button>
        <button
          className="icon"
          title="Download Python file"
          onClick={() =>
            download("lumina-" + id + ".py", view.current.state.doc.toString())
          }
        >
          <Download />
        </button>
        <button
          className="primary small"
          onClick={run}
          title="Ctrl or ⌘ + Enter"
        >
          {busy ? (
            <>
              <Square /> Stop
            </>
          ) : (
            <>
              <Play fill="currentColor" />
              Run
            </>
          )}
        </button>
      </div>
      <div ref={parent} className="code"></div>
      <div className="output" aria-live="polite">
        <small>Output</small>
        {busy ? (
          <p className="pulse">{busy}…</p>
        ) : output ? (
          <pre className={output.error ? "error" : ""}>
            {output.error ||
              output.out ||
              "Finished. Use print() to display a result."}
          </pre>
        ) : (
          <p>Press Run to execute locally.</p>
        )}
      </div>
    </div>
  );
}

export function Playground() {
  const [id, select] = useState("scratch");
  const lesson = lessons.find((l) => l.id === id);
  return (
    <div className="wrap interior narrow">
      <div className="eyebrow">✦ Practice</div>
      <h1>Python playground</h1>
      <p>
        Experiment in your browser with Python’s core library. Each example has
        its own saved draft. Run only code you trust and keep secrets out of the
        editor.
      </p>
      <label className="pick">
        Example
        <select value={id} onChange={(e) => select(e.target.value)}>
          <option value="scratch">My scratchpad</option>
          {chapters.map((c) => (
            <optgroup key={c.id} label={pad(c.id) + " · " + c.title}>
              {c.lessons.map((l) => (
                <option value={l.id} key={l.id}>
                  {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {lesson && (
        <p>
          {lesson.experiment} <a href={"#/lesson/" + id}>Open lesson →</a>
        </p>
      )}
      <Lab
        key={id}
        id={id}
        starter={
          lesson?.code ||
          'scores = [0.75, 0.91, 0.86]\naverage = sum(scores) / len(scores)\nprint("Mean score", round(average, 3))'
        }
      />
      <p className="hint">
        Ctrl / ⌘ + Enter to run. Press Escape then Tab to leave the editor. Each
        run starts with fresh variables. Packages such as PyTorch require a
        separate full Python environment.
      </p>
    </div>
  );
}
