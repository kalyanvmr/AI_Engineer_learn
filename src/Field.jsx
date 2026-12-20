import React from "react";
import code from "./course/field_lab.py?raw";
import deps from "./course/requirements.txt?raw";
import { download } from "./state";
import { Download } from "lucide-react";

export default function Field() {
  return (
    <article className="field">
      <div className="eyebrow">
        Optional workstation lab · Chapters 4, 5 and 11
      </div>
      <h2>From a table to a prediction API</h2>
      <p>
        Use four flower measurements to predict a species. This longer lab takes
        you from SQL and pandas to scikit-learn and a real local FastAPI
        service. The dataset comes with scikit-learn. You only need internet for
        setup.
      </p>
      <h3>1. Set up a clean environment</h3>
      <p>
        Install Python 3.12 on a computer. Save both files to one new folder,
        then open a terminal in that folder. You can inspect the complete
        program below.
      </p>
      <div className="row spread">
        {[
          ["field_lab.py", code],
          ["requirements.txt", deps],
        ].map(([name, data]) => (
          <button
            className="secondary"
            key={name}
            onClick={() => download(name, data)}
          >
            <Download />
            {name}
          </button>
        ))}
      </div>
      <p>On Windows, use these commands in PowerShell.</p>
      <pre>{String.raw`py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe field_lab.py`}</pre>
      <p>On macOS or Linux, use these commands.</p>
      <pre>{`python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python field_lab.py`}</pre>
      <h3>2. Interpret the experiment</h3>
      <p>
        The training split contains 120 rows. The SQL query should find 40 per
        species. Five-fold validation chooses C, which controls how strongly the
        logistic model is regularized. A higher C weakens that penalty. The
        scaler learns separate means and spreads inside each training fold.
      </p>
      <p>
        Compare held-out accuracy with the majority baseline, then check whether
        any species has lower recall. Each class has ten test examples.
        Misclassifying one drops that class’s recall by ten percentage points.
        Record the uncertainty before making any claims.
      </p>
      <h3>3. Send a real request</h3>
      <p>
        Keep the terminal running and open{" "}
        <a href="http://127.0.0.1:8765/docs" target="_blank" rel="noreferrer">
          the local API console
        </a>{" "}
        on that computer. Expand POST /predict, select Try it out, paste the
        object below and choose Execute.
      </p>
      <pre>
        {
          '{"sepal_length":5.1, "sepal_width":3.5, "petal_length":1.4, "petal_width":0.2}'
        }
      </pre>
      <p>
        Expect HTTP 200 and setosa. Change petal_width to -1 and look for HTTP
        422. The request model rejects an invalid value before prediction. The
        score describes the model’s preference among three known species. It
        cannot identify arbitrary plants.
      </p>
      <h3>4. Make the handoff</h3>
      <p>
        Stop the server with Ctrl+C. Write a short model card in your Chapter 11
        notes. Include units, intended use, data source, held-out results, and
        what you would monitor. For a real release, decouple training from
        startup, version a trusted artifact, add authentication, and monitor
        drift.
      </p>
      <details className="details">
        <summary>View the complete Python program</summary>
        <pre>{code}</pre>
      </details>
      <a className="primary" href="#/project/11">
        Open the deployment project →
      </a>
    </article>
  );
}
