import {
  copyFileSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  existsSync,
} from "node:fs";

function runtime() {
  mkdirSync("public/runtime", { recursive: true });
  for (const file of [
    "pyodide.js",
    "pyodide.asm.wasm",
    "pyodide.asm.js",
    "python_stdlib.zip",
    "pyodide-lock.json",
  ]) {
    copyFileSync("node_modules/pyodide/" + file, "public/runtime/" + file);
  }
  const licenses = [
    "Lumina • AI Engineering\n\nIncludes the unmodified Pyodide distribution. Source: https://github.com/pyodide/pyodide/tree/0.29.3\nPython and its standard library: https://docs.python.org/3/license.html\n" +
      readFileSync("licenses/pyodide.txt", "utf8"),
  ];
  for (const name of [
    "react",
    "react-dom",
    "scheduler",
    "lucide-react",
    "codemirror",
    "crelt",
    "w3c-keyname",
    "style-mod",
    "@marijn/find-cluster-break",
    "@codemirror",
    "@lezer",
    "@fontsource-variable",
  ]) {
    for (const pkg of name.startsWith("@") && !name.includes("/")
      ? readdirSync("node_modules/" + name).map((n) => name + "/" + n)
      : [name]) {
      const path = "node_modules/" + pkg + "/LICENSE";
      if (existsSync(path))
        licenses.push(pkg + "\n" + readFileSync(path, "utf8"));
    }
  }
  writeFileSync("public/Notices.txt", licenses.join("\n\n"));
}
export default {
  base: "./",
  plugins: [{ name: "python-runtime", configResolved: runtime }],
};
