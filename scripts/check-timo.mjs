import fs from "fs";
import vm from "vm";

const context = { console, Math, Number, String, Array, Object, JSON, Date, isFinite };
context.globalThis = context;
vm.createContext(context);
for (const f of ["util.js", "catalog.js", "timo.js"]) {
  vm.runInContext(fs.readFileSync(new URL("../js/" + f, import.meta.url), "utf8"), context, { filename: f });
}
const HV = context.HV;
const lessons = HV.catalog.filter((ex) => ex.track === "timo");
const phrases = [];
const errors = [];
const figs = new Set(["balance", "bees", "queue", "week", "sum", "seq", "symbols", "digits", "parity", "triangles", "grid", "overlap", "cubes", "mirror", "shapepat", "outfits", "paths", "balls", "items", "poly"]);

if (lessons.length !== 12) errors.push("expected 12 TIMO lessons, got " + lessons.length);
const ids = new Set();
lessons.forEach((ex) => {
  if (ids.has(ex.id)) errors.push("duplicate id " + ex.id);
  ids.add(ex.id);
  if (ex.child !== "mon") errors.push(ex.id + " is not mon");
  if (ex.pay !== 2 && ex.pay !== 3) errors.push(ex.id + " pay " + ex.pay);
  if (ex.round === "national" && ex.pay !== 3) errors.push(ex.id + " national should be ×3");
  if (!Array.isArray(ex.questions) || ex.questions.length !== 10) errors.push(ex.id + " has " + (ex.questions || []).length + " questions");
  (ex.questions || []).forEach((q, i) => {
    const where = ex.id + " Q" + (i + 1);
    if (!q.prompt || q.prompt.length > 350) errors.push(where + " prompt length " + (q.prompt || "").length);
    if (!q.explain || q.explain.length > 450) errors.push(where + " explain length " + (q.explain || "").length);
    if ((q.speak || "").length > 410) errors.push(where + " speak length");
    const right = (q.choices || []).filter((c) => c.correct);
    if (right.length !== 1) errors.push(where + " correct count " + right.length);
    if (q.scene && q.scene.layout === "diagram" && !figs.has(q.scene.fig)) errors.push(where + " bad fig " + q.scene.fig);
    phrases.push(q.prompt, q.speak, q.explain);
  });
});
const ginTimo = HV.catalog.filter((ex) => ex.child === "gin" && (ex.track === "timo" || ex.category === "timo"));
if (ginTimo.length) errors.push("gin has TIMO");

if (process.argv.includes("--phrases")) {
  process.stdout.write(JSON.stringify([...new Set(phrases.filter(Boolean))], null, 2));
} else if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
} else {
  console.log("ok", lessons.length, "lessons", phrases.length / 3, "questions");
}
