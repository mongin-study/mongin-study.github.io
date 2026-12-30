import fs from "fs";
import vm from "vm";

function node() {
  const el = {
    kids: [],
    style: {},
    className: "",
    textContent: "",
    setAttribute() {},
    appendChild(child) { this.kids.push(child); return child; },
    classList: { add() {}, remove() {} }
  };
  return el;
}

const context = {
  console,
  Math,
  Number,
  String,
  Array,
  Object,
  JSON,
  Date,
  isFinite,
  document: {
    createElement: node,
    createElementNS: node,
    createTextNode(t) { return { text: t }; }
  },
  localStorage: { getItem() { return null; }, setItem() {} }
};
context.globalThis = context;
vm.createContext(context);
for (const f of ["util.js", "catalog.js", "timo.js", "khampha-art.js", "khampha.js", "storage.js", "engine.js", "speech.js"]) {
  vm.runInContext(fs.readFileSync(new URL("../js/" + f, import.meta.url), "utf8"), context, { filename: f });
}
const HV = context.HV;
const art = HV.khamphaArt;
const fail = [];
function eq(name, got, want) {
  const a = got.slice().sort().join(",");
  const b = want.slice().sort().join(",");
  if (a !== b) fail.push(name + "\n  got  " + a + "\n  want " + b);
}

const rook = ["a4", "b4", "c4", "e4", "f4", "g4", "h4", "d1", "d2", "d3", "d5", "d6", "d7", "d8"];
eq("rook d4", art.moves("rook", "d4", {}), rook);
const bishop = ["e5", "f6", "g7", "h8", "c5", "b6", "a7", "e3", "f2", "g1", "c3", "b2", "a1"];
eq("bishop d4", art.moves("bishop", "d4", {}), bishop);
const dark = art.isDark(3, 3);
bishop.forEach((sq) => {
  const p = art.parse(sq);
  if (art.isDark(p.f, p.r) !== dark) fail.push("bishop left its color " + sq);
});
eq("queen d4", art.moves("queen", "d4", {}), rook.concat(bishop));
eq("knight d4", art.moves("knight", "d4", {}), ["e6", "e2", "c6", "c2", "f5", "f3", "b5", "b3"]);
eq("king e4", art.moves("king", "e4", {}), ["d3", "d4", "d5", "e3", "e5", "f3", "f4", "f5"]);
const pawnOcc = { d5: { color: "b", piece: "pawn" }, f5: { color: "b", piece: "pawn" } };
eq("pawn e4", art.moves("pawn", "e4", pawnOcc, "w"), ["e5", "d5", "f5"]);
eq("pawn no backward", art.moves("pawn", "e4", pawnOcc, "w").filter((s) => s[1] < "4"), []);

const rookCap = {
  d8: { color: "b", piece: "bishop" },
  e5: { color: "b", piece: "pawn" },
  f6: { color: "b", piece: "knight" }
};
eq("rook captures", art.moves("rook", "d4", rookCap, "w").filter((s) => rookCap[s]), ["d8"]);
const knightCap = {
  c6: { color: "b", piece: "pawn" },
  d6: { color: "b", piece: "rook" },
  e5: { color: "b", piece: "bishop" }
};
eq("knight captures", art.moves("knight", "d4", knightCap, "w").filter((s) => knightCap[s]), ["c6"]);

if (art.isDark(0, 0) !== true) fail.push("a1 should be dark");
if (art.isDark(7, 0) !== false) fail.push("h1 should be light");

const lessons = HV.catalog.filter((ex) => ex.track === "khampha");
if (lessons.length !== 10) fail.push("expected 10 lessons, got " + lessons.length);
const ids = lessons.map((ex) => ex.id);
["mon-chess-board", "mon-chess-moves", "mon-life-safe", "mon-world-look"].forEach((id) => {
  if (ids.filter((x) => x === id).length !== 1) fail.push("missing id " + id);
});
if (HV.catalog.some((ex) => ex.child === "gin" && /cờ vua|chess/i.test(ex.title || ""))) {
  fail.push("gin got a chess lesson");
}
let totalQ = 0;
lessons.forEach((ex) => {
  if ((ex.child !== "mon" && ex.child !== "gin") || ex.subject !== "khampha") fail.push(ex.id + " wrong owner");
  const qList = ex.questions || (HV.khamphaBanks && HV.khamphaBanks[ex.id]) || [];
  if (qList.length < 10) fail.push(ex.id + " count " + qList.length);
  totalQ += qList.length;
  if (ex.child === "mon") {
    const tier = HV.storage.monTier(ex);
    const hard = ex.pay === 2;
    if (hard && tier !== 2) fail.push(ex.id + " tier " + tier);
    if (!hard && tier !== 1) fail.push(ex.id + " tier " + tier);
    if (HV.bandOf && HV.bandOf(ex) !== (hard ? "high" : "mid")) fail.push(ex.id + " band");
  }
  qList.forEach((raw, i) => {
    const q = HV.engine.normalize(raw);
    const where = ex.id + " Q" + (i + 1);
    if (!q) { fail.push(where + " dropped"); return; }
    const right = q.choices.filter((c) => c.correct);
    if (right.length !== 1) fail.push(where + " answers " + right.length);
    if (right[0] && right[0].text !== raw.choices.filter((c) => c.correct)[0].text) fail.push(where + " key");
    if (!q.scene || q.scene.layout !== "diagram") fail.push(where + " scene");
    if (q.prompt.length > 360 || q.explain.length > 460 || q.speak.length > 420) fail.push(where + " too long");
    [q.prompt, q.speak, q.explain].forEach((line) => {
      if (/[−–—-]/.test(line)) fail.push(where + " hyphen " + line);
    });
    const drawn = art.draw(q.scene);
    if (!drawn || !drawn.kids.length) fail.push(where + " svg");
    function countNodes(n) {
      return 1 + (n.kids || []).reduce(function (sum, kid) { return sum + countNodes(kid); }, 0);
    }
    if (countNodes(drawn.kids[0]) < 4) fail.push(where + " thin svg " + countNodes(drawn.kids[0]));
  });
});

const board = lessons.filter((ex) => ex.id === "mon-chess-moves")[0];
const capR = board.questions[8];
const capN = board.questions[9];
function capturedNames(q) {
  const occ = {};
  q.scene.units.forEach((u) => { occ[u.at] = u; });
  return art.moves(q.scene.attacker, q.scene.at, occ, "w")
    .filter((sq) => occ[sq])
    .map((sq) => ({ pawn: "Tốt", knight: "Mã", bishop: "Tượng", rook: "Xe", queen: "Hậu", king: "Vua" }[occ[sq].piece] + " đen"));
}
const rookNames = capturedNames(capR);
const knightNames = capturedNames(capN);
if (rookNames.join(",") !== "Tượng đen") fail.push("rook puzzle " + rookNames);
if (knightNames.join(",") !== "Tốt đen") fail.push("knight puzzle " + knightNames);

if (fail.length) {
  console.error(fail.join("\n"));
  process.exit(1);
}
console.log("khampha ok", lessons.length, "lessons", totalQ, "questions");
