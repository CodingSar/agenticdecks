// Model mode: a whole layer or deck told through ONE picture. The renderer shows that picture in full,
// reopens it at every part with the rest faded, and ends with the rule of each part side by side.
const { types } = require("./types");
const { HEAD, BODY } = require("./kit");
const X = 0.6, W = 12.133, Y0 = 1.6, Y1 = 6.75;
const MAX_SLIDES = 30, MAX_WORDS = 70, MAX_LABELS = 75;

const tagged = (d, key) => [].concat(d.part || []).includes(key);
const words = (v) => (typeof v === "string" ? v.split(/\s+/).filter((q) => /[\p{L}\p{N}]/u.test(q)).length : Array.isArray(v) ? v.reduce((a, q) => a + words(q), 0) : v && typeof v === "object" ? Object.entries(v).reduce((a, [n, q]) => a + (["tone", "k", "id", "from", "to", "dir", "expr", "part", "align", "src", "pts", "code"].includes(n) ? 0 : words(q)), 0) : 0);

function checkWords(k, s) {
  const { title, notes, type, items, nodes, edges, ...rest } = s, drawn = ["draw", "graph"].includes(type);
  const labels = drawn ? words(items) + words(nodes) + words(edges) : 0, text = words(rest) + (drawn ? 0 : words(items) + words(nodes) + words(edges));
  if (text > MAX_WORDS) k.issue(`${text} words on the slide, maximum is ${MAX_WORDS}: cut, or move to the notes`);
  if (labels > MAX_LABELS) k.issue(`${labels} words in the drawing, maximum is ${MAX_LABELS}: simplify it`);
}

function leavesOf(L, D) { return D ? L.areas.map((a) => a.key) : L.leaves.map((l) => (L.flat ? l.key : `${l.area.key}/${l.key}`)); }

async function build({ spec, L, D, tax, k, t, pres, add, section, content, S, nl }) {
  const P = spec.parts || [], m = spec.model || {}, all = leavesOf(L, D), out = spec.leftOut || {};
  const title = spec.title || L.title, home = D ? `work/out/${L.id}.json` : `${tax.dir}/${L.id}/`;
  k.where = "model"; 
  if (P.length < 3 || P.length > 6) k.issue(`${P.length} parts, allowed 3-6`);
  if (!spec.thesis) k.issue('missing "thesis": the whole subject in one sentence');
  if (!(m.items || []).length) k.issue('"model" needs a drawing (w, h, items)');
  (m.items || []).forEach((d, i) => [].concat(d.part || []).forEach((q) => { if (!P.some((p) => p.key === q)) k.issue(`model item ${i + 1} names unknown part "${q}"`); }));
  P.forEach((p) => { if (!(m.items || []).some((d) => tagged(d, p.key))) k.issue(`part "${p.key}" has no item in the model`); });
  const seen = new Set(); P.forEach((p) => (p.covers || []).forEach((c) => { if (!all.includes(c)) k.issue(`part "${p.key}" covers unknown topic "${c}"`); seen.add(c); }));
  Object.keys(out).forEach((c) => { if (!all.includes(c) && !all.some((a) => c.startsWith(a + ": "))) k.issue(`leftOut names unknown topic "${c}"`); });
  all.forEach((c) => { if (!seen.has(c) && !out[c]) k.issue(`topic "${c}" is neither covered nor in leftOut`); });

  section(S.over); k.where = "title";
  { const sl = add("TITLE"), n = P.length || 1, h = 0.95, g = 0.15, y0 = (7.5 - n * (h + g) + g) / 2;
    sl.addText(title, { placeholder: "title", fontSize: k.fit(title, 6.8, 1.9, { max: 44, min: 28, face: "head", bold: true }) || 28 });
    sl.addText(spec.thesis || "", { placeholder: "sub", fontSize: k.fit(spec.thesis || "", 6.8, 1.4, { max: 22, min: 16 }) || 16 });
    k.text(sl, D ? "" : `${tax.name}  |  ${nl ? "Laag" : "Layer"} ${L.num}`, { x: 0.8, y: 0.7, w: 7, h: 0.4 }, { pt: 16, color: t.pale });
    P.forEach((p, i) => { const y = y0 + i * (h + g); k.box(sl, { x: 8.4, y, w: 0.95, h }, { tone: "accent", round: false, line: false, label: String(i + 1), pt: 24, face: "head" }); k.box(sl, { x: 9.35, y, w: 3.3, h }, { tone: "dark", fill: t.dark2, round: false, line: false, label: p.title || "?", max: 20, min: 14 }); });
    sl.addNotes(`${title}. ${spec.thesis || ""}\n\n${(D ? L.about || "" : L.about).replace(/\*\*/g, "")}\n\n${nl ? "Bron" : "Source"}: ${home}`); }

  const show = (ti, kicker, notes, takeaway, key, at) => content({ type: "draw", title: ti, notes, takeaway, w: m.w, h: m.h, model: true, tracker: at === undefined ? null : [at, P.length],
    items: (m.items || []).map(({ part, ...d }) => (key && !tagged({ part }, key) ? { ...d, tone: "ghost", ...(d.k === "text" ? {} : { see: 0 }) } : d)) }, kicker, `model${key ? ` (${key})` : ""}`);
  await show(m.title, S.over, m.notes, m.takeaway);
  for (const s of spec.overview || []) await content(s, S.over, "overview");

  for (let i = 0; i < P.length; i++) {
    const p = P[i]; section(`${i + 1} ${p.title}`); k.where = `part ${p.key}`;
    ["title", "rule", "question", "notes"].forEach((q) => { if (!p[q]) k.issue(`part needs "${q}"`); });
    const n = (p.slides || []).length; if (n < 2 || n > 5) k.issue(`${n} slides, allowed 2-5 per part`);
    const src = D ? (p.covers || []).join("; ") : (p.covers || []).map((c) => `${home}${c}.md`).join("\n");
    await show(p.rule, `${i + 1}  ${p.title}`, `${p.notes || ""}\n\n${nl ? "Dit deel bundelt" : "Topics gathered here"}:\n${src}`, p.question, p.key, i);
    for (const s of p.slides || []) await content({ ...s, tracker: [i, P.length] }, `${i + 1}  ${p.title}`, `part ${p.key}`);
  }

  section(S.wrap); k.where = "closing"; if (!(spec.case || []).length) k.issue('needs "case": 1-2 slides that run one real case through the whole model');
  for (const s of spec.case || []) await content(s, nl ? "Alles samen" : "The whole at work", "case");
  { const sl = add("CONTENT"); k.where = "rules slide"; sl.addText(nl ? "Alles samen" : "The whole at work", { placeholder: "kicker" }); sl.addText(nl ? `Het geheel in ${["nul", "één", "twee", "drie", "vier", "vijf", "zes"][P.length] || P.length} regels` : `The whole in ${["no", "one", "two", "three", "four", "five", "six"][P.length] || P.length} rules`, { placeholder: "title", fontSize: 32 });
    const g = 0.15, n = P.length || 1, h = Math.min(1.0, (Y1 - Y0 - g * (n - 1)) / n), y0 = Y0 + (Y1 - Y0 - n * (h + g) + g) / 2.3, rp = k.fitAll(P.map((p) => p.rule), 7.9, h, { max: 24, min: 15, face: "head" });
    P.forEach((p, i) => { const y = y0 + i * (h + g); k.box(sl, { x: X, y, w: 0.9, h }, { tone: "accent", round: false, line: false, label: String(i + 1), pt: 24, face: "head" }); k.box(sl, { x: X + 0.9, y, w: 2.9, h }, { tone: "primary", round: false, line: false, label: p.title, max: 18, min: 13 }); k.text(sl, p.rule, { x: X + 4.05, y, w: 8.0, h }, { pt: rp, face: "head", valign: "middle", color: t.dark }); });
    const left = Object.entries(out).map(([c, why]) => `${c}: ${why}`).join("\n");
    sl.addNotes(`${spec.thesis || ""}\n\n${P.map((p, i) => `${i + 1}. ${p.question} ${p.rule}.`).join("\n")}${left ? `\n\n${nl ? "Bewust weggelaten" : "Left out on purpose"}:\n${left}` : ""}`); }
}
module.exports = { build, checkWords, MAX_SLIDES };
