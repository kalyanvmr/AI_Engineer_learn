// Each run gets fresh globals. The UI can terminate this worker even during an infinite loop.
let engine;
self.onmessage = async ({ data }) => {
  try {
    if (!engine) {
      importScripts("./runtime/pyodide.js");
      engine = await loadPyodide({
        indexURL: new URL("./runtime/", self.location.href).href,
        fullStdLib: false,
      });
    }
    self.postMessage({ status: "Running" });
    let output = "";
    const log = (s) => {
      if (output.length < 15000)
        output += (s + "\n").slice(0, 15000 - output.length);
    };
    engine.setStdout({ batched: log });
    engine.setStderr({ batched: log });
    const globals = engine.toPy({});
    try {
      const value = await engine.runPythonAsync(data, { globals });
      if (value !== undefined) log(String(value));
      value?.destroy?.();
      self.postMessage({
        out: output + (output.length >= 15000 ? "\nOutput truncated." : ""),
      });
    } finally {
      globals.destroy();
    }
  } catch (error) {
    self.postMessage({
      error: String(error.message || error)
        .split("\n")
        .filter((line) => !line.includes("/lib/python"))
        .slice(-9)
        .join("\n")
        .trim()
        .slice(-1600),
    });
  }
};
