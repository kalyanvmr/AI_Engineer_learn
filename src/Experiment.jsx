import React, { useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";

// Every example uses the inputs from the corresponding lesson, or a labeled toy dataset.
const simulations = [
  [
    8,
    "Find the closest width",
    "Width",
    5,
    27,
    1,
    13,
    "cm",
    (x) => {
      const values = [10, 12, 20],
        d = values.map((v) => Math.abs(x - v)),
        best = d.indexOf(Math.min(...d));
      return [
        values.map((v, i) => [v + " cm", d[i], 17, d[i], i === best]),
        "The shortest bar wins. " +
          (best === 2 ? "Desk" : "Pocket") +
          " is closest at " +
          values[best] +
          " cm. " +
          (d[best] > 4
            ? "This is far enough to flag for review."
            : "Ties go to the first sample."),
      ];
    },
  ],
  [
    3,
    "Route a review queue",
    "Threshold",
    0,
    1,
    0.05,
    0.5,
    "",
    (t) => {
      const scores = [0.2, 0.5, 0.8];
      return [
        scores.map((v, i) => [
          "Case " + (i + 1),
          v,
          1,
          v >= t ? "Review" : "Skip",
          v >= t,
        ]),
        scores.filter((v) => v >= t).length +
          " of 3 cases meet the threshold. Watch what happens at exactly 0.5.",
      ];
    },
  ],
  [
    8,
    "Walk down a loss curve",
    "Learning rate",
    0,
    1.2,
    0.05,
    0.2,
    "",
    (rate) => {
      const ws = [0];
      for (let i = 1; i <= 5; i++)
        ws.push(ws[i - 1] - rate * 2 * (ws[i - 1] - 3));
      return [
        ws.map((w, i) => [
          "Step " + i,
          (w - 3) ** 2,
          9,
          ((w - 3) ** 2).toFixed(2),
          Math.abs(w - 3) < 0.5,
        ]),
        "Loss after five steps. " +
          (rate === 0
            ? "No movement."
            : rate === 1
              ? "The weight bounces between 0 and 6."
              : rate > 1
                ? "Loss grows. Bars stop at 9."
                : rate === 0.5
                  ? "One step reaches the minimum."
                  : "The weight approaches 3. Try a rate above 1."),
      ];
    },
  ],
  [
    6,
    "Change the histogram",
    "Bin width",
    5,
    30,
    5,
    10,
    "min",
    (size) => {
      const times = [1, 3, 5, 7, 22, 24, 27, 29];
      const bins = Array.from(
        { length: Math.ceil(30 / size) },
        (_, i) => times.filter((t) => Math.floor(t / size) === i).length,
      );
      return [
        bins.map((n, i) => [i * size + "–" + ((i + 1) * size - 1), n, 8, n]),
        "Number of waits in each interval. Wide bins hide gaps between groups.",
      ];
    },
  ],
  [
    3,
    "Catch more positives",
    "Decision cutoff",
    0.1,
    0.9,
    0.1,
    0.5,
    "",
    (t) => {
      const trueScores = [0.2, 0.45, 0.72, 0.92],
        other = [0.15, 0.3, 0.65, 0.8];
      const tp = trueScores.filter((v) => v >= t).length,
        fp = other.filter((v) => v >= t).length;
      const p = tp / (tp + fp),
        r = tp / 4;
      return [
        [
          ["Precision", p, 1, pct(p)],
          ["Recall", r, 1, pct(r)],
          ["F1", (2 * p * r) / (p + r), 1, pct((2 * p * r) / (p + r)), true],
        ],
        "In eight cases with four actual positives, this cutoff finds " +
          tp +
          " and raises " +
          fp +
          " false alarms.",
      ];
    },
  ],
  [
    3,
    "Turn scores into probabilities",
    "First logit",
    -4,
    6,
    0.5,
    2,
    "",
    (x) => {
      const p = softmax([x, 1, 0]);
      return [
        p.map((v, i) => ["Class " + i, v, 1, pct(v), !i]),
        "If class 0 is correct, the loss is " +
          (-Math.log(p[0])).toFixed(3) +
          ". Increasing its score lowers the loss.",
      ];
    },
  ],
  [
    5,
    "Slide two masks",
    "Pixel offset",
    0,
    4,
    1,
    1,
    "px",
    (x) => {
      const count = 4 - x,
        union = 4 + x;
      return [
        [
          ["Overlap", count, 8, count],
          ["Union", union, 8, union],
          ["IoU", count / union, 1, pct(count / union), true],
        ],
        "Two four-pixel masks start aligned. Sliding one reduces the overlap and increases the union.",
      ];
    },
  ],
  [
    5,
    "Follow attention weights",
    "Query x",
    -4,
    4,
    0.25,
    2,
    "",
    (x) => {
      const p = softmax([x / Math.sqrt(2), 0]);
      return [
        [
          ["Key A", p[0], 1, pct(p[0]), true],
          ["Key B", p[1], 1, pct(p[1])],
        ],
        "The query [" +
          x +
          ", 0] mixes values 10 and 30 into " +
          (p[0] * 10 + p[1] * 30).toFixed(2) +
          ". Try zero for equal attention.",
      ];
    },
  ],
  [
    8,
    "Estimate a daily bill",
    "Output tokens",
    0,
    1000,
    25,
    250,
    "",
    (n) => {
      const output = n * 0.08;
      return [
        [
          ["Input", 24, 104, "$24"],
          ["Output", output, 104, "$" + output],
          ["Total", 24 + output, 104, "$" + (24 + output), true],
        ],
        "10,000 requests with 1,200 input tokens each. Hypothetical rates of $2 per million input and $8 per million output tokens.",
      ];
    },
  ],
  [
    3,
    "Choose retrieval depth",
    "Results kept",
    1,
    8,
    1,
    3,
    "",
    (k) => {
      const hits = [1, 3, 7].filter((n) => n <= k).length;
      return [
        [
          ["Recall", hits / 3, 1, pct(hits / 3), true],
          ["Precision", hits / k, 1, pct(hits / k)],
        ],
        "Relevant documents are ranked 1, 3 and 7. Sending " +
          k +
          " chunks of 200 tokens costs " +
          k * 200 +
          " tokens before the question.",
      ];
    },
  ],
  [
    5,
    "Fit model weights in memory",
    "Parameters",
    1,
    32,
    1,
    7,
    "B",
    (n) => {
      return [
        [16, 8, 4].map((bits) => [
          bits + " bit",
          (n * bits) / 8,
          64,
          (n * bits) / 8 + " GB",
          (n * bits) / 8 <= 16,
        ]),
        "Gold bars fit 16 GB for weights alone. Allow more space for the cache, buffers and other overhead.",
      ];
    },
  ],
  [
    7,
    "See uncertainty shrink",
    "Users per group",
    100,
    5000,
    100,
    1000,
    "",
    (n) => {
      const err = 1.96 * Math.sqrt((0.1 * 0.9 + 0.12 * 0.88) / n);
      return [
        [
          ["Lift", 0.02, 0.1, "2 pp", true],
          ["Margin", err, 0.1, (err * 100).toFixed(2) + " pp"],
        ],
        "Approximate 95% interval from " +
          (2 - err * 100).toFixed(2) +
          " to " +
          (2 + err * 100).toFixed(2) +
          " percentage points. " +
          (err >= 0.02
            ? "Zero is still plausible."
            : "The interval now excludes zero."),
      ];
    },
  ],
];
function softmax(values) {
  const exp = values.map((v) => Math.exp(v));
  return exp.map((v) => v / exp.reduce((a, b) => a + b));
}
function pct(v) {
  return Math.round(v * 100) + "%";
}
export function Experiment({ lesson, preview = false }) {
  const [index, title, label, min, max, step, start, unit, calc] =
    simulations[lesson.chapter - 1];
  const [x, set] = useState(start);
  if (index !== lesson.index && !preview) return null;
  const [bars, explain] = calc(x);
  return (
    <section className="panel simulation">
      <div className="row line">
        <div className="eyebrow">
          <FlaskConical size={16} />
          Interactive lab
        </div>
        <button
          className="icon"
          title="Reset experiment"
          onClick={() => set(start)}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <h3>{title}</h3>
      <label>
        <span className="row line">
          {label}
          <strong>
            {x} {unit}
          </strong>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={x}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <div className="chart">
        {bars.map(([name, v, limit, result, highlight]) => (
          <div key={name}>
            <span>{name}</span>
            <span className="bar">
              <i
                style={{
                  width: Math.min(100, (v * 100) / limit) + "%",
                  background: highlight ? "var(--gold)" : "#819dec",
                }}
              />
            </span>
            <span>{result}</span>
          </div>
        ))}
      </div>
      <p aria-live="polite">{explain}</p>
    </section>
  );
}
