# Lumina · AI Engineering

[Open the learning roadmap](https://kalyanvmr.github.io/AI_Engineer_learn/) · [Try the first lesson](https://kalyanvmr.github.io/AI_Engineer_learn/#/lesson/1-1)

A browser-based course for learning to build, evaluate and operate AI applications. Begin with the letter sorter. By the last chapter you will have designed a retrieval assistant, evaluated its behavior and simulated a controlled deployment.

## How to study

Open a chapter and select any topic. Read the example, predict the result, press **Run** and change one input. Write down what surprised you. Pass the knowledge check for 20 XP. Each chapter also has a visual experiment. Complete its three project milestones for 100 XP after testing your own work. The solution lives in a separate editable workspace. Export projects as Markdown with your Python code and notes.

A suggested pace is two to four lessons per week and an extra project week after each chapter. Repeat difficult experiments without the starter code. Progress is self-paced. A correct answer records completion, and project milestones are self-assessed.

| Chapters | Focus | What to practice |
| --- | --- | --- |
| 1–3 | AI foundations, Python and mathematics | Frame a decision, check data types and optimize a small model |
| 4–6 | Data engineering, machine learning and neural networks | Prepare time-aware features, compare baselines, diagnose gradients |
| 7–9 | Vision, audio, language and generation | Trace attention, work with signals and test generated outputs |
| 10–12 | Retrieval, agents, operations and responsible AI | Enforce access boundaries, simulate a rollback and document a capstone |

**Library → Resources** links to the current upstream repositories and dated snapshots for supplementary reading. The explanations, exercises and worked programs are included locally. **Library → Field lab** includes a separate desktop exercise with SQLite, pandas, scikit-learn and FastAPI. It needs Python 3.12 and internet for the initial packages. Its teaching server binds only to localhost.

## Offline use and privacy

On Android, use Chrome’s **Add to Home screen → Install**. In a normal browser tab, tap the fox profile and wait for **Ready for offline study, including Python** before disconnecting. The browser caches about 16 MB of app files. External resources require a network connection. If a new version is available, close all tabs for this site and reopen to use it.

Progress, code drafts, bookmarks and notes live in the current browser. Export your backup from the fox profile before moving devices or clearing site data. Import replaces the current records. There is no account or automatic device sync. Run only code and backups you trust. The Python worker supports interruption, but it is not a security sandbox for hostile code. Keep tokens and personal data out of the workspaces.

## Development

Use Node.js 24 and npm. The full checks also use Python 3 and Chromium. Open the repository folder in VS Code.

```sh
npm ci
npm run dev
```

Vite prints a local address. Open that URL in a browser. The app uses relative paths and hash navigation so deep links work under the GitHub Pages project prefix.

```sh
npm run build
npm test
npm run test:browser
npm run preview
```

Set `CHROMIUM` to your Chromium executable if it is not installed at `/usr/bin/chromium`. Set `CHECK_BUILD=1` when running `npm test` to include the cache manifest check after a build. The browser test starts a local server under the project path, loads the app, switches offline, verifies learning and progress flows, and runs all 108 example and project programs. Publish only the contents of `dist/` to the root of the `gh-pages` branch.

## Course maintenance

- Each numbered file under `src/course` contains eight lessons. A blank line separates lessons. Each first line holds the title, explanation, experiment, question, right answer, two distractors and feedback separated by pipes. A tilde separates paragraphs. The remaining lines form an executable Python example.
- `projects.js` and `solutions.js` contain chapter briefs, milestone checks and reference programs. `src/Experiment.jsx` contains the twelve interactive visualizations.
- Run `python3 scripts/sources.py` with the GitHub CLI configured to refresh upstream revisions. Review the changes before committing. Snapshot dates are upstream commit dates. Course material is authored for this app and the reading list is curated.
- The local Python runtime comes from the Pyodide npm package. The build copies runtime assets, creates the offline cache list and bundles [notices](https://kalyanvmr.github.io/AI_Engineer_learn/Notices.txt). Original fantasy illustrations were generated for Lumina. The UI uses Lucide, DM Sans, Fraunces and Lora.
