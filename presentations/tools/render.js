#!/usr/bin/env node
// node render.js <spec.json> [out.pptx] [--check]     builds one presentation and reports problems
const fs = require("fs");
const path = require("path");
const PptxGenJS = require("pptxgenjs");
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
const { Kit, HEAD, BODY } = require("./kit");
const { types, side } = require("./types");
const THEMES = require("./themes");
const tx = require("./taxonomy");
const { loadDeck } = require("./decks");
const deckFrame = require("./deck_frame");
const modelFrame = require("./model_frame");

const X = 0.6, W = 12.133, Y0 = 1.6, Y1 = 6.75, MAX = 100;

function layouts(pres, t, footer) {
  const ph = (name, type, x, y, w, h, o) => ({ placeholder: { options: { name, type, x, y, w, h, margin: 0, ...o }, text: "" } });
  pres.defineSlideMaster({ title: "TITLE", background: { color: t.dark }, objects: [
    ph("title", "title", 0.8, 2.3, 7.0, 1.9, { fontSize: 44, bold: true, color: "FFFFFF", align: "left", valign: "bottom", fontFace: HEAD }),
    ph("sub", "body", 0.8, 4.4, 7.0, 1.4, { fontSize: 20, color: t.pale, align: "left", valign: "top", fontFace: BODY })] });
  pres.defineSlideMaster({ title: "SECTION", background: { color: t.dark }, objects: [
    ph("title", "title", 0.8, 2.0, 4.6, 1.7, { fontSize: 36, bold: true, color: "FFFFFF", align: "left", valign: "bottom", fontFace: HEAD }),
    ph("sub", "body", 0.8, 3.85, 4.6, 2.6, { fontSize: 18, color: t.pale, align: "left", valign: "top", fontFace: BODY })],
    slideNumber: { x: 12.1, y: 7.0, w: 0.65, h: 0.3, fontSize: 11, color: t.pale, align: "right" } });
  pres.defineSlideMaster({ title: "CONTENT", background: { color: "FFFFFF" }, objects: [
    ph("kicker", "body", X, 0.32, W, 0.3, { fontSize: 13, bold: true, color: t.a1, align: "left", valign: "middle", fontFace: BODY }),
    ph("title", "title", X, 0.62, W, 0.8, { fontSize: 32, bold: true, color: t.dark, align: "left", valign: "middle", fontFace: HEAD }),
    { text: { text: footer, options: { x: X, y: 7.0, w: 10, h: 0.3, fontSize: 11, color: t.muted, margin: 0, fontFace: BODY } } }],
    slideNumber: { x: 12.1, y: 7.0, w: 0.65, h: 0.3, fontSize: 11, color: t.muted, align: "right" } });
}

async function build(specPath, outPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const D = spec.deck ? loadDeck(spec.deck) : null, L = D || tx.loadLayer(spec.taxonomy, spec.layer), all = D ? [] : tx.listLayers(spec.taxonomy), tax = tx.TAXONOMIES[spec.taxonomy], t = THEMES[D ? D.theme : spec.taxonomy], nl = !!D && D.lang === "nl";
  const S = nl ? { over: "Overzicht", wrap: "Afronding" } : { over: D ? "Overview" : "Layer overview", wrap: "Wrap-up" };
  const pres = new PptxGenJS(); pres.layout = "LAYOUT_WIDE"; pres.title = D ? L.title : `${L.num} ${L.title}`; pres.author = "Agentic Decks"; pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  const k = new Kit(pres, t); k.nl = nl; layouts(pres, t, (D ? L.title : `${tax.name}  |  ${L.num} ${L.title}`).replace(/&/g, "&amp;"));
  let count = 0, sec = null; const counts = {};
  const section = (title) => { sec = title; pres.addSection({ title }); };
  const add = (master) => { count++; return pres.addSlide({ masterName: master, sectionTitle: sec }); };

  async function content(s, kicker, where, extraNotes) {
    const sl = add("CONTENT"); k.where = `${where} / slide ${count} "${s.title || "?"}" (${s.type})`; counts[s.type] = (counts[s.type] || 0) + 1;
    sl.addText(kicker, { placeholder: "kicker" });
    if (s.tracker) { const [at, n] = s.tracker; for (let i = 0; i < n; i++) k.box(sl, { x: X + W - (n - i) * 0.42 + 0.06, y: 0.4, w: 0.36, h: 0.12 }, { tone: i === at ? "accent" : "ghost", fill: i === at ? t.a2 : "DDE1E6", line: false, round: false, name: `Progress ${i + 1}` }); }
    if (spec.model && !s.model) modelFrame.checkWords(k, s);
    if (!s.title) k.issue("missing title"); if (/\.$/.test(s.title || "")) k.issue("title ends with a full stop");
    const tp = k.fit(s.title || "", W, 0.8, { max: 32, min: 26, face: "head", bold: true, maxLines: 1 }); if (!tp) k.issue(`title too long for one line at 26 pt (${(s.title || "").length} chars)`);
    sl.addText(s.title || "", { placeholder: "title", fontSize: tp || 26 });
    if (!s.auto && (!s.notes || s.notes.split(/\s+/).length < 35)) k.issue("speaker notes missing or under 35 words");
    sl.addNotes([s.notes, extraNotes].filter(Boolean).join("\n\n"));
    const r = { x: X, y: Y0, w: W, h: Y1 - Y0 };
    if (s.takeaway) { r.h -= 0.8; k.box(sl, { x: X, y: Y1 - 0.6, w: W, h: 0.6 }, { tone: "accent" }); k.text(sl, s.takeaway, { x: X + 0.2, y: Y1 - 0.6, w: W - 0.4, h: 0.6 }, { max: 18, min: 14, bold: true, valign: "middle", maxLines: 1 }); }
    if (s.side) { const sw = s.sideWidth || 3.9; side(k, sl, s.side, { x: X + W - sw, y: r.y, w: sw, h: r.h }); r.w -= sw + 0.35; }
    if (!types[s.type]) { k.issue(`unknown type, use one of ${Object.keys(types).join(", ")}`); return; }
    try { await types[s.type](k, sl, s, r); } catch (e) { k.issue(`crashed: ${e.message}`); }
  }

  if (spec.model) await modelFrame.build({ spec, L, D, tax, k, t, pres, add, section, content, S, nl });
  else {
  // --- opening -------------------------------------------------------------
  if (D) deckFrame.opening({ spec, L, k, t, add, section, S });
  else {
  section("Overview"); k.where = "title";
  { const sl = add("TITLE");
    sl.addText(L.title, { placeholder: "title", fontSize: k.fit(L.title, 7, 1.9, { max: 44, min: 30, face: "head", bold: true }) || 30 });
    if (!spec.tagline) k.issue('missing "tagline"');
    sl.addText(spec.tagline || "", { placeholder: "sub", fontSize: k.fit(spec.tagline || "", 7, 1.4, { max: 20, min: 16 }) || 16 });
    k.text(sl, `${tax.name}`, { x: 0.8, y: 0.7, w: 7, h: 0.4 }, { pt: 16, color: t.pale });
    k.text(sl, `Layer ${L.num} of 00 to 15`, { x: 0.8, y: 1.1, w: 7, h: 0.4 }, { pt: 16, bold: true, color: t.a2 });
    all.forEach((q, i) => { const h = 0.32, y = 6.75 - (i + 1) * (h + 0.06), w = 4.2 - i * 0.13, on = q.id === L.id; k.box(sl, { x: 8.6 + (4.2 - w) / 2, y, w, h }, { tone: on ? "accent" : "dark", fill: on ? t.a2 : t.dark2, line: false, round: false, name: `Layer ${q.num}`, ...(on ? { label: `${q.num} ${q.title}`, max: 12, min: 8 } : {}) }); });
    sl.addNotes(`${L.title}: layer ${L.num} of ${tax.name}. ${L.about}\n\nSource: ${tax.dir}/${L.id}/README.md`); }
  { const p = spec.position || {}; if (!p.text || !p.needs || !p.gives) k.issue('"position" needs text, needs[] and gives[]');
    const sl = add("CONTENT"); k.where = "position slide"; sl.addText("Layer overview", { placeholder: "kicker" }); sl.addText("Where this layer sits", { placeholder: "title", fontSize: 32 });
    const n = all.length, g = 0.05, h = (Y1 - Y0 - g * (n - 1)) / n, i0 = all.findIndex((q) => q.id === L.id);
    all.forEach((q, i) => k.box(sl, { x: X, y: Y1 - (i + 1) * h - i * g, w: 5.0, h }, { tone: i === i0 ? "accent" : i < i0 ? "primary" : "muted", label: `${q.num} ${q.title}`, pt: 12, bold: i === i0, align: "left", round: false, line: false, min: 11 }));
    const x = X + 5.4, w = W - 5.4; k.text(sl, p.text, { x, y: Y0, w, h: 1.75 }, { max: 20, min: 14, valign: "middle" });
    [["Rests on", p.needs, "primary"], ["Carries", p.gives, "accent"]].forEach(([ti, v, tone], j) => { const cw = (w - 0.3) / 2, b = { x: x + j * (cw + 0.3), y: Y0 + 1.95, w: cw, h: Y1 - Y0 - 1.95 }; k.box(sl, b, { tone: "light", line: false, round: false }); k.box(sl, { ...b, h: 0.5 }, { tone, label: ti, pt: 16, round: false }); sl.addText((v || []).map((q, m) => ({ text: q, options: { bullet: { indent: 12 }, paraSpaceAfter: 5, breakLine: m < v.length - 1 } })), { x: b.x + 0.1, y: b.y + 0.6, w: cw - 0.2, h: b.h - 0.7, fontSize: k.fitAll([(v || []).join("\n")], cw - 0.5, b.h - 0.9 - 0.07 * (v || []).length, { max: 16, min: 13 }), fontFace: BODY, color: t.ink, margin: 3, valign: "top", isTextBox: true, fit: "none", objectName: ti }); });
    sl.addNotes(L.why || p.text || ""); }
  { // One map slide, or one per half when there are more areas than fit side by side.
    const half = Math.ceil(L.areas.length / 2), pages = L.areas.length > 6 ? [L.areas.slice(0, half), L.areas.slice(half)] : [L.areas];
    pages.forEach((cols, pg) => {
      const sl = add("CONTENT"); k.where = "map slide"; sl.addText("Layer overview", { placeholder: "kicker" });
      sl.addText(L.flat ? `The ${L.leaves.length} topics of this layer` : `Map: ${L.areas.length} areas, ${L.leaves.length} topics${pages.length > 1 ? ` (${pg + 1} of 2)` : ""}`, { placeholder: "title", fontSize: 32 });
      if (L.flat) { const cp = L.leaves.length === 4 ? 2 : 3, rw = Math.ceil(L.leaves.length / cp), ch = Math.min(1.7, (Y1 - Y0 - 0.3 * (rw - 1)) / rw), cw = (W - 0.3 * (cp - 1)) / cp; L.leaves.forEach((l, i) => k.box(sl, { x: X + (i % cp) * (cw + 0.3), y: Y0 + Math.floor(i / cp) * (ch + 0.3), w: cw, h: ch }, { tone: "primary", label: l.title, max: 20 })); }
      else {
        const n = cols.length, g = 0.2, w = (W - g * (n - 1)) / n, h = Y1 - Y0, hh = 0.85, m = Math.max(...cols.map((a) => a.leaves.length)), lh = Math.min(0.95, (h - hh - 0.1) / m);
        const hp = k.fitAll(L.areas.map((a) => a.title), w, hh, { max: 17, min: 11, bold: true }), lp = k.fitAll(cols.flatMap((a) => a.leaves.map((l) => l.title)), w - 0.05, lh - 0.05, { max: 15, min: 10 });
        cols.forEach((a, i) => { const x = X + i * (w + g); k.box(sl, { x, y: Y0, w, h: hh }, { tone: "primary", label: a.title, pt: hp, round: false }); a.leaves.forEach((l, j) => k.box(sl, { x, y: Y0 + hh + 0.07 + j * lh, w, h: lh - 0.06 }, { tone: "light", line: false, label: l.title, bold: false, pt: lp, round: false })); });
      }
      sl.addNotes("Areas and topics:\n" + cols.map((a) => `${a.title}: ${a.leaves.map((l) => l.title).join("; ")}`).join("\n"));
    }); }
  }
  for (const s of spec.overview || []) await content(s, S.over, "overview");

  // --- areas and leaves ----------------------------------------------------
  const areasSpec = spec.areas || {};
  Object.keys(areasSpec).forEach((a) => { const A = L.areas.find((q) => q.key === a); k.where = "spec"; if (!A) k.issue(`unknown area "${a}"`); else Object.keys(areasSpec[a].leaves || {}).forEach((l) => { if (!A.leaves.some((q) => q.key === l)) k.issue(`unknown leaf "${a}/${l}"`); }); });
  for (const A of D ? L.areas : []) {
    const as = areasSpec[A.key] || {}; deckFrame.divider({ as, A, L, k, t, add, section });
    if ((as.slides || []).length < 2) k.issue("a subdeck needs at least 2 slides");
    for (const s of as.slides || []) await content(s, `${A.num} ${A.title}`, `subdeck ${A.key}`);
  }
  for (const A of D ? [] : L.areas) {
    const as = areasSpec[A.key] || {}; k.where = `area ${A.key}`;
    if (!L.flat) {
      section(`${A.num} ${A.title}`); const sl = add("SECTION"); k.where = `area ${A.key}`; if (!as.essence) k.issue('area needs "essence" (one or two sentences)');
      sl.addText(A.title, { placeholder: "title", fontSize: k.fit(A.title, 4.6, 1.7, { max: 36, min: 24, face: "head", bold: true }) || 24 }); sl.addText(as.essence || "", { placeholder: "sub", fontSize: k.fitAll([as.essence || " "], 4.6, 2.6, { max: 20, min: 15 }) });
      k.text(sl, A.num, { x: 0.8, y: 0.7, w: 2, h: 0.9 }, { pt: 48, face: "head", bold: true, color: t.a2 });
      const idx = new Map(A.leaves.map((l, i) => [l.id, i])), adj = A.leaves.map((l) => l.builds.filter((b) => idx.has(b)).map((b) => idx.get(b)));
      const reach = (from, to, seen = new Set()) => adj[from].some((q) => q === to || (!seen.has(q) && seen.add(q) && reach(q, to, seen)));
      const edges = []; adj.forEach((bs, i) => bs.forEach((b) => { if (!bs.some((o) => o !== b && reach(o, b))) edges.push({ from: "n" + b, to: "n" + i }); }));
      types.graph(k, sl, { dir: "TB", onDark: true, nodes: A.leaves.length > 1 ? A.leaves.map((l, i) => ({ id: "n" + i, label: l.title, ...(edges.length ? {} : { rank: i }) })) : [{ id: "n0", label: A.leaves[0].title }, { id: "x", label: A.title, tone: "accent" }], edges: A.leaves.length > 1 ? edges : [{ from: "n0", to: "x" }] }, { x: 5.9, y: 1.0, w: 6.8, h: 5.6 });
      sl.addNotes(`${A.essence}\n\nArrows run from a topic to the topics that build on it.`);
    } else section("Topics");
    for (const s of as.slides || []) await content(s, L.flat ? "Layer overview" : `${A.num} ${A.title}`, `area ${A.key}`);
    for (const l of A.leaves) {
      const ls = (as.leaves || {})[l.key] || []; k.where = `leaf ${A.key}/${l.key}`; if (!ls.length) k.issue("no slides for this topic");
      const md = fs.readFileSync(path.join(tx.ROOT, tax.dir, l.id + ".md"), "utf8"), go = (md.split(/^## Go deeper\s*$/m)[1] || "").trim().replace(/\*/g, "");
      for (let i = 0; i < ls.length; i++) await content(ls[i], L.flat ? l.title : `${A.title}  ›  ${l.title}`, `leaf ${A.key}/${l.key}`, i === 0 ? `Go deeper:\n${go}\n\nSource: ${tax.dir}/${l.id}.md` : "");
    }
  }
  // --- closing -------------------------------------------------------------
  section(S.wrap); k.where = "closing"; if (!(spec.closing || []).length) k.issue('needs at least one "closing" slide');
  for (const s of spec.closing || []) await content(s, S.wrap, "closing");
  if (!D) { const tally = (key) => all.map((q) => L.leaves.reduce((a, l) => a + l[key].filter((b) => b.startsWith(q.id + "/") || b === q.id).length, 0)), up = tally("enables"), down = tally("builds"), use = all.filter((q, i) => q.id !== L.id && (up[i] || down[i]));
    if (use.length) await content({ auto: true, type: "chart", chart: "barh", title: "How this layer connects to the others", format: "0;-0;;@", labels: use.map((q) => `${q.num} ${q.title}`), series: [{ name: "Topics here build on it", values: use.map((q) => down[all.indexOf(q)]) }, { name: "Topics here enable it", values: use.map((q) => up[all.indexOf(q)]) }].filter((q) => q.values.some(Boolean)), notes: "Number of prerequisite and follow-on links between the topics of this layer and the other layers, counted from the Builds on and Enables lines in the knowledge base." }, "Wrap-up", "links slide"); }
  }
  k.where = "deck"; const most = spec.model ? modelFrame.MAX_SLIDES : MAX; if (count > most) k.issue(`${count} slides, maximum is ${most}`);

  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true }); await pres.writeFile({ fileName: outPath });
    // Give the file the deck's own theme colours, so new shapes made in PowerPoint match.
    const z = await JSZip.loadAsync(fs.readFileSync(outPath)), part = "ppt/theme/theme1.xml", c = { dk1: t.ink, lt1: "FFFFFF", dk2: t.dark, lt2: t.tint, accent1: t.a1, accent2: t.a2, accent3: t.a3, accent4: t.a4, accent5: t.a5, accent6: t.muted, hlink: t.a1, folHlink: t.a4 };
    const xml = (await z.file(part).async("string")).replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, `<a:clrScheme name="${t.name}">${Object.entries(c).map(([n, v]) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`).join("")}</a:clrScheme>`);
    z.file(part, xml);
    // pptxgenjs writes one a:pPr per run; the schema allows one per paragraph, and the first carries the bullet.
    for (const n of Object.keys(z.files).filter((q) => /^ppt\/slides\/slide\d+\.xml$/.test(q))) {
      const src = await z.file(n).async("string");
      z.file(n, src.replace(/<a:p>[\s\S]*?<\/a:p>/g, (para) => { let seen = false; return para.replace(/<a:pPr\b[^>]*?(?:\/>|>[\s\S]*?<\/a:pPr>)/g, (q) => (seen ? "" : ((seen = true), q))); }));
    }
    // Proofing language: British English, or Dutch for the Dutch decks.
    for (const n of Object.keys(z.files).filter((q) => /^ppt\/(slides|notesSlides|slideLayouts)\/[^/]+\.xml$/.test(q))) z.file(n, (await z.file(n).async("string")).replace(/lang="en-US"/g, `lang="${nl ? "nl-NL" : "en-GB"}"`));
    // Axis labels stay at the edge of the plot when an axis crosses zero, and x values keep a plain format.
    for (const n of Object.keys(z.files).filter((q) => /^ppt\/charts\/chart\d+\.xml$/.test(q))) {
      let c2 = await z.file(n).async("string");
      if (!/<c:barDir val="bar"\/>/.test(c2)) c2 = c2.replace(/<c:tickLblPos val="nextTo"\/>/g, '<c:tickLblPos val="low"/>');
      // Labels that sit on a bar or a doughnut slice: dark ink on light fills, white on dark ones.
      const light = (h) => { const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 140; };
      const recolour = (labels, fill) => labels.replace(/(<c:txPr>[\s\S]*?<a:srgbClr val=")FFFFFF"/g, (m, q) => (light(fill) ? `${q}${t.ink}"` : m));
      c2 = c2.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, (ser) => {
        const pts = Object.fromEntries([...ser.matchAll(/<c:dPt>\s*<c:idx val="(\d+)"\/>[\s\S]*?<a:srgbClr val="([0-9A-F]{6})"/g)].map((m) => [m[1], m[2]]));
        if (Object.keys(pts).length) return ser.replace(/<c:dLbl>\s*<c:idx val="(\d+)"\/>[\s\S]*?<\/c:dLbl>/g, (d, i) => (pts[i] ? recolour(d, pts[i]) : d));
        const fill = /<c:spPr>\s*<a:solidFill>\s*<a:srgbClr val="([0-9A-F]{6})"/.exec(ser);
        return fill ? ser.replace(/<c:dLbls>[\s\S]*?<\/c:dLbls>/, (d) => recolour(d, fill[1])) : ser;
      });
      if (/<c:scatterChart>/.test(c2)) c2 = c2.replace(/<c:numFmt formatCode="[^"]*" sourceLinked="1"\/>/g, '<c:numFmt formatCode="General" sourceLinked="0"/>');
      z.file(n, c2);
    }
    z.forEach((n, f) => { if (f.dir) delete z.files[n]; }); fs.writeFileSync(outPath, await z.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));
  }
  return { count, issues: k.issues, counts };
}

if (require.main === module) {
  const a = process.argv.slice(2).filter((q) => !q.startsWith("--")), check = process.argv.includes("--check");
  const spec = path.resolve(a[0]), out = check ? null : path.resolve(a[1] || path.join(__dirname, "..", "out", path.basename(path.dirname(spec)), path.basename(spec, ".json") + ".pptx"));
  build(spec, out).then(({ count, issues, counts }) => {
    console.log(`${path.basename(spec)}: ${count} slides, ${issues.length} problem(s)`); issues.forEach((q) => console.log("  - " + q));
    console.log("  types: " + Object.entries(counts).sort((p, q) => q[1] - p[1]).map(([n, c]) => `${n} ${c}`).join(", ")); if (out) console.log("  wrote " + out); process.exit(issues.length ? 1 : 0);
  }).catch((e) => { console.error(e); process.exit(2); });
}
module.exports = { build };
