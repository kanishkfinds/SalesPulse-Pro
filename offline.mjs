import { build } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (file) => readFileSync("public/" + file, "utf8");
const bundle = await build({
  logLevel: "error",
  base: "./",
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const chunks = bundle.output.filter((o) => o.type === "chunk");
if (chunks.length !== 1) throw Error("Expected a single script");
const css = bundle.output
  .filter((o) => o.fileName.endsWith(".css"))
  .map((o) => o.source)
  .join("");
const datasets = ["data", "models", "india"].map((k) => read(k + ".json"));
const script = (
  "window.salesPulseData=[" +
  datasets.join(",") +
  "];\n" +
  chunks[0].code
).replace(/<\/script/gi, "<\\/script");
mkdirSync("output", { recursive: true });
writeFileSync(
  "output/SalesPulse-Pro.html",
  '<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>SalesPulse Pro</title><style>' +
    css +
    '</style><body style="margin:0"><div id="root">Loading retail data…</div><script type="module">' +
    script +
    "</script></body></html>",
);
