// The slides that every Anki-deck presentation gets: title with contents, what it is for, map of the parts, and one divider per part.
const { types } = require("./types");
const { HEAD, BODY } = require("./kit");
const X = 0.6, W = 12.133, Y0 = 1.6, Y1 = 6.75;

function opening({ spec, L, k, t, add, section, S }) {
  const nl = L.lang === "nl", n = L.areas.length;
  section(S.over); k.where = "title";
  { const sl = add("TITLE"), title = spec.title || L.title;
    sl.addText(title, { placeholder: "title", fontSize: k.fit(title, 6.6, 1.9, { max: 44, min: 28, face: "head", bold: true }) || 28 });
    if (!spec.tagline) k.issue('missing "tagline"');
    sl.addText(spec.tagline || "", { placeholder: "sub", fontSize: k.fit(spec.tagline || "", 7, 1.4, { max: 20, min: 16 }) || 16 });
    const h = Math.min(0.5, (6.1 - 0.06 * (n - 1)) / n), y0 = (7.5 - n * (h + 0.06)) / 2, pt = k.fitAll(L.areas.map((a) => a.key), 4.3, h, { max: 14, min: 9, bold: true });
    L.areas.forEach((a, i) => k.box(sl, { x: 8.2, y: y0 + i * (h + 0.06), w: 4.5, h }, { tone: "dark", fill: t.dark2, line: false, round: false, align: "left", label: a.key, pt, name: `Part ${a.num}` }));
    sl.addNotes(nl ? `${title}. ${n} onderdelen, gebaseerd op de ${L.cards} kaarten van het Anki-deck "${L.title}".\n\nBron: work/out/${L.id}.json` : `${title}. ${L.about.replace(/\*\*/g, "")}\n\n${n} parts, based on the ${L.cards} cards of the Anki deck "${L.title}".\n\nSource: work/out/${L.id}.json`); }
  { const p = spec.position || {}; if (!p.text || !p.needs || !p.gives) k.issue('"position" needs text, needs[] and gives[]');
    const sl = add("CONTENT"); k.where = "position slide"; sl.addText(S.over, { placeholder: "kicker" }); sl.addText(nl ? "Waar dit over gaat" : "What this is for", { placeholder: "title", fontSize: 32 });
    k.text(sl, p.text || "", { x: X, y: Y0, w: W, h: 1.35 }, { max: 22, min: 16, valign: "middle" });
    const top = Y0 + 1.6, h = Y1 - top, cw = (W - 0.4) / 2;
    [[nl ? "Handig om al te weten" : "Helps to know already", p.needs || [], "primary"], [nl ? "Wat je daarna kunt" : "What you can do afterwards", p.gives || [], "accent"]].forEach(([ti, v, tone], j) => {
      const b = { x: X + j * (cw + 0.4), y: top, w: cw, h }; k.box(sl, b, { tone: "light", line: false, round: false }); k.box(sl, { ...b, h: 0.55 }, { tone, label: ti, pt: 17, round: false });
      sl.addText(v.map((q, m) => ({ text: q, options: { bullet: { indent: 14 }, paraSpaceAfter: 7, breakLine: m < v.length - 1 } })), { x: b.x + 0.2, y: b.y + 0.7, w: cw - 0.4, h: h - 0.85, fontSize: k.fitAll([v.join("\n") || " "], cw - 0.8, h - 1.0 - 0.1 * v.length, { max: 19, min: 14 }), fontFace: BODY, color: t.ink, margin: 3, valign: "top", isTextBox: true, fit: "none", objectName: ti }); });
    sl.addNotes(p.text || ""); }
  { // Map: one card per part with the question it answers.
    const sl = add("CONTENT"); k.where = "map slide"; sl.addText(S.over, { placeholder: "kicker" }); sl.addText(nl ? `Kaart: ${n} onderdelen, elk met een eigen vraag` : `Map: ${n} parts, each with its own question`, { placeholder: "title", fontSize: 32 });
    const cp = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cp), g = 0.2, w = (W - g * (cp - 1)) / cp, h = Math.min(1.9, (Y1 - Y0 - g * (rows - 1)) / rows), hh = Math.min(0.62, h * 0.46);
    const qs = L.areas.map((a) => ((spec.areas || {})[a.key] || {}).question || ""), tp = k.fitAll(L.areas.map((a) => a.key), w - 0.1, hh, { max: 16, min: 11, bold: true }), qp = k.fitAll(qs.map((q) => q || " "), w - 0.3, h - hh - 0.1, { max: 16, min: 12 });
    L.areas.forEach((a, i) => { const b = { x: X + (i % cp) * (w + g), y: Y0 + Math.floor(i / cp) * (h + g), w, h };
      if (!qs[i]) k.issue(`subdeck "${a.key}" needs a "question"`);
      k.box(sl, b, { tone: "light", line: false, round: false }); k.box(sl, { ...b, h: hh }, { tone: "primary", label: a.key, pt: tp, round: false });
      k.text(sl, qs[i], { x: b.x + 0.12, y: b.y + hh + 0.04, w: w - 0.24, h: h - hh - 0.08 }, { pt: qp, valign: "middle" }); });
    sl.addNotes(L.areas.map((a, i) => `${a.key}: ${qs[i]}`).join("\n")); }
}

function divider({ as, A, L, k, t, add, section }) {
  const nl = L.lang === "nl"; section(A.key); const sl = add("SECTION"); k.where = `subdeck ${A.key}`;
  if (!as.essence) k.issue('subdeck needs "essence" (one or two sentences)');
  if (!as.map || !(as.map.nodes || []).length) k.issue('subdeck needs a "map" (nodes and edges of its key ideas)');
  sl.addText(A.title, { placeholder: "title", fontSize: k.fit(A.title, 4.6, 1.7, { max: 36, min: 22, face: "head", bold: true }) || 22 });
  sl.addText(as.essence || "", { placeholder: "sub", fontSize: k.fitAll([as.essence || " "], 4.6, 2.6, { max: 20, min: 15 }) });
  k.text(sl, A.num, { x: 0.8, y: 0.7, w: 2, h: 0.9 }, { pt: 48, face: "head", bold: true, color: t.a2 });
  if (as.map && (as.map.nodes || []).length) types.graph(k, sl, { dir: "TB", ...as.map, onDark: true }, { x: 5.9, y: 1.0, w: 6.8, h: 5.6 });
  const src = [...new Set(A.cards.map((c) => c.source).filter(Boolean))];
  sl.addNotes(`${as.essence || ""}\n\n${nl ? "De pijlen laten zien hoe de kernbegrippen van dit onderdeel samenhangen." : "The arrows show how the key ideas of this part hang together."}${src.length ? `\n\n${nl ? "Bronnen op de kaarten" : "Sources named on the cards"}: ${src.slice(0, 12).join("; ")}${src.length > 12 ? "; …" : ""}` : ""}`);
}
module.exports = { opening, divider };
