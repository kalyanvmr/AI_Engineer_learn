import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true })
  .filter((f) => statSync("dist/" + f).isFile())
  .sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync("dist/" + f));
const worker = readFileSync("scripts/worker.js", "utf8");
const version = hash.update(worker).digest("hex").slice(0, 16);
writeFileSync(
  "dist/sw.js",
  "const files=" +
    JSON.stringify(files.map((f) => f.replaceAll("\\", "/"))) +
    ',version="' +
    version +
    '";\n' +
    worker,
);
writeFileSync("dist/.nojekyll", "");
console.log(files.length, "resources in offline edition", version);
