// Slide types. Each renderer draws into region r = {x,y,w,h} from spec s using kit k.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { layered, PAD, HEAD, BODY, MONO } = require("./kit");
const M = require("./measure");
const ROOT = path.resolve(__dirname, "..", "..");
const TONES = ["primary", "alt", "warn", "dark", "accent", "light"];

function need(k, s, key, min, max) {
  const v = s[key];
  if (!Array.isArray(v)) { k.issue(`"${key}" must be a list`); return []; }
  if (v.length < min || v.length > max) k.issue(`"${key}" has ${v.length} items, allowed ${min}-${max}`);
  return v;
}

// ---- text-carrying types -------------------------------------------------
function statement(k, sl, s, r) {
  const d = 2.5;
  k.box(sl, { x: r.x + 0.2, y: r.y + (r.h - d) / 2, w: d, h: d }, { shape: k.pres.shapes.OVAL, tone: "primary", label: s.glyph || "?", max: 66, min: 20, face: "head" });
  const x = r.x + d + 0.8, w = r.w - d - 0.9;
  const pts = s.points || [];
  const h = pts.length ? r.h * 0.55 : r.h;
  k.text(sl, s.text, { x, y: r.y, w, h }, { max: 28, min: 18, face: "head", valign: "middle", color: k.t.dark });
  if (pts.length) {
    const g = 0.25, cw = (w - g * (pts.length - 1)) / pts.length, y = r.y + h + 0.15, ch = r.h - h - 0.15;
    const pt = k.fitAll(pts, cw - 0.2, ch - 0.1, { max: 18, min: 13 });
    pts.forEach((p, i) => { const b = { x: x + i * (cw + g), y, w: cw, h: ch }; k.box(sl, b, { tone: "light", line: false }); k.text(sl, p, { x: b.x + 0.1, y: b.y + 0.05, w: cw - 0.2, h: ch - 0.1 }, { pt, valign: "middle" }); });
  }
}

function cards(k, sl, s, r) {
  const it = need(k, s, "items", 2, 6), n = it.length; if (!n) return;
  const cols = s.cols || (n <= 3 ? n : n === 4 ? 2 : 3), rows = Math.ceil(n / cols), g = 0.3;
  const w = (r.w - g * (cols - 1)) / cols; let h = (r.h - g * (rows - 1)) / rows;
  const d = 0.55, th = 0.7, wide = w - 0.4;
  const tp = k.fitAll(it.map((c) => c.title), wide - d - 0.1, th, { max: 20, min: 14, bold: true, maxLines: 2 });
  let bh = h - th - 0.4; const bp = k.fitAll(it.map((c) => c.text), wide, bh, { max: 20, min: 13 });
  bh = Math.min(bh, Math.max(...it.map((c) => M.height(k.plain(c.text), bp, wide - 2 * PAD, "body", /\*\*/.test(c.text)))) + 0.2); h = th + 0.4 + bh;
  const y0 = r.y + (r.h - rows * h - (rows - 1) * g) / 2.3;
  it.forEach((c, i) => {
    const x = r.x + (i % cols) * (w + g), y = y0 + Math.floor(i / cols) * (h + g);
    k.box(sl, { x, y, w, h }, { tone: "light", line: false });
    k.box(sl, { x: x + 0.2, y: y + 0.2, w: d, h: d }, { shape: k.pres.shapes.OVAL, tone: c.tone || "primary", label: c.glyph || String(i + 1), max: 20, min: 9 });
    k.text(sl, c.title, { x: x + 0.2 + d + 0.1, y: y + 0.12, w: wide - d - 0.1, h: th }, { pt: tp, bold: true, valign: "middle", color: k.t.dark });
    k.text(sl, c.text, { x: x + 0.2, y: y + th + 0.25, w: wide, h: bh }, { pt: bp });
  });
}

function terms(k, sl, s, r) {
  const it = need(k, s, "items", 3, 8), n = it.length; if (!n) return;
  const cols = n > 4 ? 2 : 1, rows = Math.ceil(n / cols), g = 0.3, gy = 0.15;
  const w = (r.w - g * (cols - 1)) / cols, h = (r.h - gy * (rows - 1)) / rows, tw = cols === 1 ? 3 : 2;
  const tp = k.fitAll(it.map((c) => c.term), tw, h, { max: 18, min: 12, bold: true });
  const dp = k.fitAll(it.map((c) => c.def), w - tw - 0.15, h, { max: 18, min: 13 });
  it.forEach((c, i) => {
    const x = r.x + Math.floor(i / rows) * (w + g), y = r.y + (i % rows) * (h + gy);
    k.box(sl, { x, y, w: tw, h }, { tone: "primary", label: c.term, pt: tp });
    k.text(sl, c.def, { x: x + tw + 0.1, y, w: w - tw - 0.15, h }, { pt: dp, valign: "middle" });
  });
}

function compare(k, sl, s, r) {
  const c = need(k, s, "columns", 2, 4), n = c.length; if (!n) return;
  const g = 0.35, w = (r.w - g * (n - 1)) / n, hh = 0.65;
  const hp = k.fitAll(c.map((q) => q.title), w - 0.2, hh, { max: 20, min: 14, bold: true });
  const body = c.map((q) => (q.points || []).map((p) => k.plain(p)));
  body.forEach((b, i) => { if (!b.length || b.length > 6) k.issue(`column ${i + 1} needs 1-6 points`); });
  const iw = w - 0.4 - 0.25; let pt = 20;
  const bh = r.h - hh - 0.35;
  const tall = (b, p) => b.reduce((a, q) => a + M.height(q, p, iw - 2 * PAD, "body", true) + 6 / 72, 0);
  while (pt > 13 && body.some((b) => tall(b, pt) > bh)) pt--;
  if (body.some((b) => tall(b, pt) > bh)) k.issue("compare columns do not fit at 13 pt, shorten the points");
  const used = Math.min(r.h, hh + 0.45 + Math.max(...body.map((b) => tall(b, pt)))), dy = (r.h - used) / 2.6;
  r = { ...r, y: r.y + dy, h: used };
  c.forEach((q, i) => {
    const x = r.x + i * (w + g);
    k.box(sl, { x, y: r.y, w, h: r.h }, { tone: "light", line: false, round: false });
    k.box(sl, { x, y: r.y, w, h: hh }, { tone: q.tone || TONES[i], label: q.title, pt: hp, round: false });
    bullets(k, sl, q.points || [], { x: x + 0.15, y: r.y + hh + 0.15, w: w - 0.3, h: r.h - hh - 0.2 }, pt);
  });
}

function bullets(k, sl, pts, b, pt) {
  const runs = [];
  pts.forEach((p, i) => {
    const rs = k.runs(p);
    rs.forEach((q, j) => runs.push({ text: q.text, options: { bold: q.bold, ...(j === 0 ? { bullet: { indent: 14 } } : {}), paraSpaceAfter: 6, breakLine: j === rs.length - 1 && i < pts.length - 1 } }));
  });
  sl.addText(runs, { ...b, fontSize: pt, fontFace: BODY, color: k.t.ink, valign: "top", margin: PAD * 72, isTextBox: true, fit: "none", objectName: `Points ${++k.n}` });
}

function table(k, sl, s, r) {
  const head = need(k, s, "header", 2, 6), rows = need(k, s, "rows", 1, 9); if (!head.length || !rows.length) return;
  const n = head.length; rows.forEach((q, i) => { if (q.length !== n) k.issue(`row ${i + 1} has ${q.length} cells, header has ${n}`); });
  const wt = s.widths && s.widths.length === n ? s.widths : head.map(() => 1), sum = wt.reduce((a, b) => a + b, 0);
  const cw = wt.map((v) => (v / sum) * r.w), mx = 0.1, my = 0.06;
  const hOf = (row, pt, bold) => Math.max(...row.map((c, i) => M.height(k.plain(c), pt, (cw[i] || 1) - 2 * mx - 0.03, "body", bold || i === 0 || /\*\*/.test(c)))) + 2 * my;
  let pt = 18, hs;
  for (; pt >= 12; pt--) { hs = [hOf(head, pt, true), ...rows.map((q) => hOf(q, pt))]; if (hs.reduce((a, b) => a + b, 0) <= r.h) break; }
  if (pt < 12) { pt = 12; k.issue("table does not fit at 12 pt, cut rows or words"); hs = hs.map((h) => Math.min(h, r.h / hs.length)); }
  const extra = Math.min(0.28, (r.h - hs.reduce((a, b) => a + b, 0)) / hs.length); hs = hs.map((h) => h + Math.max(0, extra));
  const cell = (c, i, o) => ({ text: k.runs(c).map((q) => ({ text: q.text, options: { bold: q.bold || o.bold || i === 0 } })), options: { fill: { color: o.fill }, color: o.color, valign: "middle", align: "left" } });
  sl.addTable([
    head.map((c, i) => cell(c, i, { fill: k.t.dark, color: "FFFFFF", bold: true })),
    ...rows.map((q, j) => q.map((c, i) => cell(c, i, { fill: j % 2 ? "FFFFFF" : k.t.tint, color: k.t.ink }))),
  ], { x: r.x, y: r.y, w: r.w, colW: cw, rowH: hs, fontSize: pt, fontFace: BODY, margin: [my, mx, my, mx], border: { type: "solid", pt: 0.5, color: k.t.pale }, objectName: "Table" });
}

function myths(k, sl, s, r) {
  const it = need(k, s, "items", 2, 4), n = it.length; if (!n) return;
  const g = 0.25, hh = 0.45, h = (r.h - hh - g * (n - 1)) / n, w1 = r.w * 0.38, gap = 0.7, w2 = r.w - w1 - gap;
  k.text(sl, k.nl ? "Wat je vaak hoort" : "What people often think", { x: r.x, y: r.y - 0.05, w: w1, h: hh }, { pt: 16, bold: true, color: k.t.a3 });
  k.text(sl, k.nl ? "Wat klopt" : "What is true", { x: r.x + w1 + gap, y: r.y - 0.05, w: w2, h: hh }, { pt: 16, bold: true, color: k.t.a1 });
  const p1 = k.fitAll(it.map((q) => q.myth), w1 - 0.3, h - 0.1, { max: 20, min: 14, italic: true }), p2 = k.fitAll(it.map((q) => q.truth), w2 - 0.3, h - 0.1, { max: 18, min: 13 });
  it.forEach((q, i) => {
    const y = r.y + hh + i * (h + g);
    k.box(sl, { x: r.x, y, w: w1, h }, { tone: "white", lineColor: k.t.a3, dash: true });
    k.text(sl, q.myth, { x: r.x + 0.15, y: y + 0.05, w: w1 - 0.3, h: h - 0.1 }, { pt: p1, italic: true, valign: "middle" });
    k.line(sl, r.x + w1 + 0.1, y + h / 2, r.x + w1 + gap - 0.1, y + h / 2, { width: 2.5, color: k.t.a1 });
    k.box(sl, { x: r.x + w1 + gap, y, w: w2, h }, { tone: "light", line: false });
    k.text(sl, q.truth, { x: r.x + w1 + gap + 0.15, y: y + 0.05, w: w2 - 0.3, h: h - 0.1 }, { pt: p2, valign: "middle" });
  });
}

function stats(k, sl, s, r) {
  const it = need(k, s, "items", 2, 4), n = it.length; if (!n) return;
  const g = 0.35, w = (r.w - g * (n - 1)) / n, h = Math.min(r.h, 4.2), y = r.y + (r.h - h) / 2;
  const vp = k.fitAll(it.map((q) => q.value), w - 0.3, 1.3, { max: 60, min: 24, face: "head", bold: true, maxLines: 1 });
  const lp = k.fitAll(it.map((q) => q.label), w - 0.4, 0.8, { max: 20, min: 14, bold: true });
  const tp = k.fitAll(it.map((q) => q.text), w - 0.4, h - 2.5, { max: 17, min: 13 });
  it.forEach((q, i) => {
    const x = r.x + i * (w + g);
    k.box(sl, { x, y, w, h }, { tone: "light", line: false });
    k.text(sl, q.value, { x: x + 0.15, y: y + 0.2, w: w - 0.3, h: 1.3 }, { pt: vp, face: "head", bold: true, color: k.t.a1, align: "center", valign: "middle" });
    k.text(sl, q.label, { x: x + 0.2, y: y + 1.5, w: w - 0.4, h: 0.8 }, { pt: lp, bold: true, align: "center", valign: "middle" });
    k.text(sl, q.text, { x: x + 0.2, y: y + 2.35, w: w - 0.4, h: h - 2.5 }, { pt: tp, align: "center" });
  });
}

function formula(k, sl, s, r) {
  const parts = need(k, s, "parts", 1, 8), n = parts.length; if (!n) return;
  const fh = Math.min(1.7, r.h * 0.36);
  k.box(sl, { x: r.x, y: r.y, w: r.w, h: fh }, { tone: "dark" });
  k.text(sl, s.formula, { x: r.x + 0.2, y: r.y, w: r.w - 0.4, h: fh }, { max: 40, min: 18, face: "head", color: "FFFFFF", align: "center", valign: "middle" });
  const cols = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), g = 0.25;
  const y0 = r.y + fh + 0.3, w = (r.w - g * (cols - 1)) / cols, h = Math.min(1.7, (r.h - fh - 0.3 - g * (rows - 1)) / rows);
  const sp = k.fitAll(parts.map((p) => p.sym), w - 0.3, 0.45, { max: 22, min: 13, face: "head", bold: true, maxLines: 1 });
  const mp = k.fitAll(parts.map((p) => p.meaning), w - 0.3, h - 0.55, { max: 18, min: 13 });
  parts.forEach((p, i) => {
    const x = r.x + (i % cols) * (w + g), y = y0 + Math.floor(i / cols) * (h + g);
    k.box(sl, { x, y, w, h }, { tone: "light", line: false });
    k.text(sl, p.sym, { x: x + 0.15, y: y + 0.05, w: w - 0.3, h: 0.45 }, { pt: sp, face: "head", bold: true, color: k.t.a1 });
    k.text(sl, p.meaning, { x: x + 0.15, y: y + 0.5, w: w - 0.3, h: h - 0.55 }, { pt: mp });
  });
}

function code(k, sl, s, r) {
  const lines = String(s.code || "").replace(/\t/g, "  ").split("\n"), n = lines.length, m = Math.max(...lines.map((l) => [...l].length));
  if (n > 20) k.issue(`code has ${n} lines, max 20`);
  const pt = Math.floor(Math.min(18, ((r.w - 0.5) * 72) / (0.6 * m), ((r.h - 0.4) * 72) / (1.17 * n)));
  if (pt < 11) k.issue(`code needs ${pt} pt, shorten lines (longest ${m} chars) or add no side panel`);
  const h = Math.min(r.h, (n * pt * 1.17) / 72 + 0.5);
  k.box(sl, { x: r.x, y: r.y, w: r.w, h }, { tone: "dark" });
  sl.addText(lines.map((l, i) => ({ text: l || " ", options: { breakLine: i < n - 1 } })), { x: r.x + 0.15, y: r.y + 0.1, w: r.w - 0.2, h: h - 0.2, fontFace: MONO, fontSize: Math.max(8, pt), color: "FFFFFF", valign: "middle", margin: 0, isTextBox: true, fit: "none", wrap: false, objectName: "Code" });
}

// ---- process and structure diagrams --------------------------------------
function flow(k, sl, s, r) {
  const st = need(k, s, "steps", 2, 7), n = st.length; if (!n) return;
  const two = n > 5, per = two ? Math.ceil(n / 2) : n, rows = two ? 2 : 1, g = 0.55;
  const w = (r.w - g * (per - 1)) / per, rh = (r.h - (two ? 0.4 : 0)) / rows, bh = two ? 0.8 : 1.25;
  const caps = st.some((q) => q.text);
  const lp = k.fitAll(st.map((q) => q.label), w, bh, { max: 20, min: 13, bold: true }), ch = rh - bh - (two ? 0.15 : 0.6);
  const cp = caps ? k.fitAll(st.map((q) => q.text), w, ch, { max: 20, min: 13 }) : 0;
  const capH = caps ? Math.max(...st.map((q) => (q.text ? M.height(k.plain(q.text), cp, w - 2 * PAD, "body", /\*\*/.test(q.text)) + 0.25 : 0))) : 0;
  const y0 = two ? r.y : r.y + Math.max(0, (r.h - bh - capH) / 2.3);
  const bx = [];
  st.forEach((q, i) => {
    const b = { x: r.x + (i % per) * (w + g), y: y0 + Math.floor(i / per) * (rh + 0.4), w, h: bh }; bx.push(b);
    k.box(sl, b, { tone: q.tone || "primary", label: q.label, pt: lp });
    k.text(sl, q.text, { x: b.x, y: b.y + bh + 0.12, w, h: ch }, { pt: cp });
    if (i % per) k.connect(sl, bx[i - 1], b, { width: 2.25, color: k.t.dark });
    else if (i) {
      const a = bx[i - 1], xr = a.x + w + 0.2, ym = b.y - 0.2;
      k.line(sl, a.x + w, a.y + bh / 2, xr, a.y + bh / 2, { arrow: false, color: k.t.dark, width: 2.25 });
      k.line(sl, xr, a.y + bh / 2, xr, ym, { arrow: false, color: k.t.dark, width: 2.25 });
      k.line(sl, xr, ym, b.x + w / 2, ym, { arrow: false, color: k.t.dark, width: 2.25 });
      k.line(sl, b.x + w / 2, ym, b.x + w / 2, b.y, { color: k.t.dark, width: 2.25 });
    }
  });
}

function cycle(k, sl, s, r) {
  const nd = need(k, s, "nodes", 3, 7), n = nd.length; if (!n) return;
  const hasText = nd.some((q) => q.text) && !s.side;
  const dw = hasText ? Math.min(6.4, r.w * 0.52) : r.w;
  const bw = Math.min(2.1, dw * 0.33), bh = 0.75, cx = r.x + dw / 2, cy = r.y + r.h / 2;
  const rx = Math.min(dw / 2 - bw / 2, r.h * 0.85), ry = r.h / 2 - bh / 2;
  const bx = nd.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return { x: cx + rx * Math.cos(a) - bw / 2, y: cy + ry * Math.sin(a) - bh / 2, w: bw, h: bh }; });
  bx.forEach((b, i) => k.connect(sl, b, bx[(i + 1) % n], { width: 2.25, color: k.t.dark }));
  const lp = k.fitAll(nd.map((q) => q.label), bw, bh, { max: 17, min: 12, bold: true });
  nd.forEach((q, i) => k.box(sl, bx[i], { tone: q.tone || "primary", label: q.label, pt: lp }));
  if (s.center) k.text(sl, s.center, { x: cx - bw * 0.62, y: cy - 0.6, w: bw * 1.24, h: 1.2 }, { max: 18, min: 12, italic: true, align: "center", valign: "middle", color: k.t.a1 });
  if (hasText) {
    const x = r.x + dw + 0.4, w = r.w - dw - 0.4, g = 0.12, h = (r.h - g * (n - 1)) / n;
    const tx = nd.map((q) => `**${q.label}:** ${q.text || ""}`), pt = k.fitAll(tx, w, h, { max: 17, min: 13 });
    tx.forEach((q, i) => k.text(sl, q, { x, y: r.y + i * (h + g), w, h }, { pt, valign: "middle" }));
  }
}

function stack(k, sl, s, r) { // layers[0] is the bottom
  const L = need(k, s, "layers", 2, 9), n = L.length; if (!n) return;
  const g = 0.1, h = (r.h - g * (n - 1)) / n, ax = s.axis ? 0.75 : 0, x = r.x + ax, w = r.w - ax;
  const txt = L.some((q) => q.text), lw = txt ? Math.max(2.3, w * 0.3) : w;
  const lp = k.fitAll(L.map((q) => q.label), lw, h, { max: 20, min: 13, bold: true }), tp = txt ? k.fitAll(L.map((q) => q.text), w - lw - 0.25, h, { max: 18, min: 13 }) : 0;
  L.forEach((q, i) => {
    const y = r.y + (n - 1 - i) * (h + g);
    if (txt) k.box(sl, { x, y, w, h }, { tone: "light", line: false, round: false });
    k.box(sl, { x, y, w: lw, h }, { tone: q.tone || (s.highlight === i ? "accent" : i % 2 ? "primary" : "dark"), label: q.label, pt: lp, round: false });
    k.text(sl, q.text, { x: x + lw + 0.15, y, w: w - lw - 0.25, h }, { pt: tp, valign: "middle" });
  });
  if (s.axis) {
    k.line(sl, r.x + 0.55, r.y + r.h - 0.1, r.x + 0.55, r.y + 0.1, { width: 2.5, color: k.t.a1 });
    sl.addText(s.axis, { x: r.x + 0.2 - r.h / 2, y: r.y + r.h / 2 - 0.2, w: r.h, h: 0.4, rotate: 270, align: "center", fontSize: 14, italic: true, fontFace: BODY, color: k.t.muted, margin: 0, isTextBox: true, objectName: "Axis label" });
  }
}

function graph(k, sl, s, r) {
  const nodes = need(k, s, "nodes", 2, 16), edges = s.edges || []; if (!nodes.length) return;
  const ids = new Set(nodes.map((n) => n.id));
  edges.forEach((e) => { if (!ids.has(e.from) || !ids.has(e.to)) k.issue(`edge ${e.from} -> ${e.to} names an unknown node`); });
  const TB = s.dir === "TB", { cols, paths, R } = layered(nodes, edges);
  const major = TB ? r.h : r.w, minor = TB ? r.w : r.h, step = major / R, most = Math.max(...cols.map((c) => c.length));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const nw = TB ? Math.min(s.onDark ? 3.6 : 2.7, (r.w / most) * 0.86) : Math.min(2.7, R === 1 ? r.w : step * (edges.some((e) => e.label) ? 0.58 : 0.7));
  const nh = TB ? Math.min(0.95, step * (s.onDark && R > 5 ? 0.72 : 0.58)) : Math.min(1.0, (r.h / most) * 0.72);
  const box = new Map();
  cols.forEach((c, i) => c.forEach((q, j) => {
    const a = R === 1 ? major / 2 : (TB ? nh : nw) / 2 + i * ((major - (TB ? nh : nw)) / (R - 1));
    const b = ((j + 0.5) / c.length) * minor, [cx, cy] = TB ? [r.x + b, r.y + a] : [r.x + a, r.y + b];
    const d = q.dummy ? [0.01, 0.01] : [nw, nh]; box.set(q.id, { x: cx - d[0] / 2, y: cy - d[1] / 2, w: d[0], h: d[1] });
  }));
  // Edges leave and enter at the facing sides, so they never cross their own boxes.
  const labels = [];
  paths.forEach(({ e, chain }) => {
    const pts = [];
    const A = box.get(chain[0]), B = box.get(chain[chain.length - 1]);
    const mid = chain.slice(1, -1).map((id) => { const b = box.get(id); return [b.x, b.y]; });
    const fa = mid[0] || [B.x + B.w / 2, B.y + B.h / 2], fb = mid[mid.length - 1] || [A.x + A.w / 2, A.y + A.h / 2];
    const port = (b, f) => { const c = [b.x + b.w / 2, b.y + b.h / 2]; if (TB) { if (Math.abs(f[1] - c[1]) < 0.05) return [f[0] > c[0] ? b.x + b.w : b.x, c[1]]; return [c[0], f[1] > c[1] ? b.y + b.h : b.y]; } if (Math.abs(f[0] - c[0]) < nw * 0.6) return [c[0], f[1] > c[1] ? b.y + b.h : b.y]; return [f[0] > c[0] ? b.x + b.w : b.x, c[1]]; };
    pts.push(port(A, fa), ...mid, port(B, fb));
    for (let i = 0; i + 1 < pts.length; i++) k.line(sl, ...pts[i], ...pts[i + 1], { arrow: i === pts.length - 2 && e.arrow !== false, dash: e.dash, both: e.both && pts.length === 2, width: 1.75, color: s.onDark ? k.t.pale : k.t.muted });
    if (e.label) { const i = Math.floor((pts.length - 1) / 2); labels.push([e.label, (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]); }
  });
  const lp = k.fitAll(nodes.map((n) => n.label), nw, nh - (s.onDark ? 0.12 : 0), { max: 17, min: 11, bold: true });
  nodes.forEach((n) => k.box(sl, box.get(n.id), { tone: n.tone || (s.onDark ? "white" : "light"), label: n.label, pt: lp }));
  labels.forEach(([t, x, y]) => {
    const w = Math.min(TB ? 2.4 : Math.max(1.1, step - nw - 0.1), M.width(t, 12, "body") + 0.2), n = M.lineCount(t, 12, w - 0.1), h = Math.min(0.75, (Number.isFinite(n) ? n : 1) * 0.2 + 0.06);
    if (n > 3) k.issue(`edge label "${t}" too long`);
    sl.addText(t, { x: x - w / 2, y: y - h / 2, w, h, fontSize: 12, fontFace: BODY, italic: true, align: "center", valign: "middle", color: k.t.ink, fill: { color: "FFFFFF" }, margin: 0, isTextBox: true, fit: "none", objectName: `Edge label ${++k.n}` });
  });
}

function tree(k, sl, s, r) {
  const root = s.root; if (!root || !Array.isArray(root.children)) { k.issue('tree needs "root" with "children"'); return; }
  const depth = (n) => 1 + Math.max(0, ...(n.children || []).map(depth)), leaves = (n) => (n.children && n.children.length ? n.children.reduce((a, c) => a + leaves(c), 0) : 1);
  const D = depth(root), N = leaves(root); if (D > 4) k.issue("tree deeper than 4 levels"); if (N > 12) k.issue(`tree has ${N} leaves, max 12`);
  // Left-to-right: leaf rows get the full height, so labels stay readable.
  const cw = r.w / D, bw = Math.min(3.4, cw * 0.78), slot = r.h / N, all = [];
  let cur = 0;
  const walk = (n, d) => {
    const kids = (n.children || []).map((c) => walk(c, d + 1));
    const cy = kids.length ? (kids[0].cy + kids[kids.length - 1].cy) / 2 : r.y + (cur++ + 0.5) * slot;
    const own = kids.length ? Math.max(slot, kids[kids.length - 1].cy - kids[0].cy + slot) : slot, h = Math.min(1.0, own * 0.8);
    const b = { cy, x: r.x + d * (D > 1 ? (r.w - bw) / (D - 1) : 0), y: cy - h / 2, w: bw, h, n, d }; all.push(b);
    if (kids.length) {
      const mx = b.x + bw + (kids[0].x - b.x - bw) / 2, o = { arrow: false, width: 1.75, color: k.t.muted };
      k.line(sl, b.x + bw, cy, mx, cy, o); if (kids.length > 1) k.line(sl, mx, kids[0].cy, mx, kids[kids.length - 1].cy, o);
      kids.forEach((c) => k.line(sl, mx, c.cy, c.x, c.cy, o));
    }
    return b;
  };
  walk(root, 0);
  for (let d = 0; d < D; d++) {
    const lv = all.filter((b) => b.d === d), h = Math.min(...lv.map((b) => b.h)), pt = k.fitAll(lv.map((b) => b.n.label), bw, h, { max: 18, min: 12, bold: true });
    lv.forEach((b) => k.box(sl, b, { tone: b.n.tone || ["dark", "primary", "light", "white"][d], label: b.n.label, pt }));
  }
}

function hub(k, sl, s, r) {
  const sp = need(k, s, "spokes", 3, 8), n = sp.length; if (!n) return;
  const cw = 2.6, ch = 1.2, cx = r.x + r.w / 2, cy = r.y + r.h / 2, c = { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
  const left = sp.slice(0, Math.ceil(n / 2)), right = sp.slice(Math.ceil(n / 2)), w = (r.w - cw) / 2 - 0.9, bx = [];
  [left, right].forEach((side, q) => { const g = 0.25, h = Math.min(1.5, (r.h - g * (side.length - 1)) / side.length), y0 = cy - (side.length * h + (side.length - 1) * g) / 2; side.forEach((p, i) => bx.push({ p, b: { x: q ? r.x + r.w - w : r.x, y: y0 + i * (h + g), w, h } })); });
  const min = Math.min(...bx.map((q) => q.b.h)), tx = bx.map(({ p }) => (p.text ? `**${p.label}:** ${p.text}` : `**${p.label}**`));
  const pt = k.fitAll(tx, w - 0.1, min, { max: 18, min: 12 });
  bx.forEach(({ p, b }, i) => {
    const q = b.x < cx ? [b.x + b.w, c.x] : [b.x, c.x + cw];
    const a = [q[0], b.y + b.h / 2], z = [q[1], cy + ((b.y + b.h / 2 - cy) / r.h) * ch * 0.8], inn = p.dir === "in";
    k.line(sl, ...(inn ? a : z), ...(inn ? z : a), { width: 2, color: k.t.muted, arrow: p.dir !== "none", both: p.dir === "both" });
    k.box(sl, b, { tone: p.tone || "light" }); k.text(sl, tx[i], { x: b.x + 0.05, y: b.y, w: w - 0.1, h: b.h }, { pt, valign: "middle", color: k.tone(p.tone || "light").text });
  });
  k.box(sl, c, { tone: "primary", label: s.center || "", max: 22, min: 13 });
}

function matrix(k, sl, s, r) {
  const q = need(k, s, "quadrants", 4, 4); if (q.length !== 4) return; // TL, TR, BL, BR
  const l = 1.0, b = 0.75, g = 0.12, w = (r.w - l - g) / 2, h = (r.h - b - g) / 2, xa = s.x || {}, ya = s.y || {};
  const tp = k.fitAll(q.map((c) => c.title), w - 0.3, 0.5, { max: 20, min: 14, bold: true }), bp = k.fitAll(q.map((c) => c.text), w - 0.3, h - 0.65, { max: 18, min: 13 });
  q.forEach((c, i) => {
    const x = r.x + l + (i % 2) * (w + g), y = r.y + Math.floor(i / 2) * (h + g), tone = c.tone || "light", col = k.tone(tone).text;
    k.box(sl, { x, y, w, h }, { tone, line: false, round: false });
    k.text(sl, c.title, { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.5 }, { pt: tp, bold: true, color: tone === "light" ? k.t.a1 : col });
    k.text(sl, c.text, { x: x + 0.15, y: y + 0.58, w: w - 0.3, h: h - 0.65 }, { pt: bp, color: col });
  });
  const xb = r.y + r.h - b + 0.1, o = { max: 14, min: 11, valign: "middle" };
  k.line(sl, r.x + l, xb, r.x + r.w, xb, { color: k.t.dark, width: 2 }); k.line(sl, r.x + l - 0.1, r.y + r.h - b, r.x + l - 0.1, r.y, { color: k.t.dark, width: 2 });
  const xy = xb + 0.08, tw = (r.w - l) / 3;
  k.text(sl, xa.low, { x: r.x + l, y: xy, w: tw, h: 0.5 }, o); k.text(sl, xa.label, { x: r.x + l + tw, y: xy, w: tw, h: 0.5 }, { ...o, align: "center", bold: true }); k.text(sl, xa.high, { x: r.x + l + 2 * tw, y: xy, w: tw, h: 0.5 }, { ...o, align: "right" });
  const yl = l - 0.15, yh = (r.h - b) / 3;
  k.text(sl, ya.high, { x: r.x, y: r.y, w: yl, h: yh }, { ...o, valign: "top" }); k.text(sl, ya.label, { x: r.x, y: r.y + yh, w: yl, h: yh }, { ...o, bold: true }); k.text(sl, ya.low, { x: r.x, y: r.y + 2 * yh, w: yl, h: yh }, { ...o, valign: "bottom" });
}

function along(k, sl, r, it, y, xs, items) { // captions alternating above and below a line
  const n = it.length, half = r.h / 2 - 0.35;
  // Each caption may use the space between its same-side neighbours.
  const gap = Math.min(...it.map((_, i) => Math.min(i + 2 < n ? xs[i + 2] - xs[i] : Infinity, i + 1 < n && n < 3 ? xs[i + 1] - xs[i] : Infinity)));
  const w = Math.min(3.2, (Number.isFinite(gap) ? gap : r.w / 2) - 0.2);
  if (w < 1.2) k.issue("items too close together, spread the positions or drop some");
  const tx = it.map((q) => `**${q.head}**${q.text ? "\n" + q.text : ""}`), pt = k.fitAll(tx, Math.max(1.2, w), half - 0.1, { max: 17, min: 12 });
  it.forEach((q, i) => {
    const up = i % 2 === 0, x = xs[i], cx = Math.max(r.x, Math.min(r.x + r.w - w, x - w / 2));
    k.line(sl, x, y, x, up ? y - 0.32 : y + 0.32, { arrow: false, color: k.t.muted });
    k.box(sl, { x: x - 0.12, y: y - 0.12, w: 0.24, h: 0.24 }, { shape: k.pres.shapes.OVAL, tone: q.tone || "accent" });
    k.text(sl, tx[i], { x: cx, y: up ? y - 0.32 - half + 0.05 : y + 0.34, w, h: half - 0.1 }, { pt, align: "center", valign: up ? "bottom" : "top" });
  });
}
function timeline(k, sl, s, r) {
  const ev = need(k, s, "events", 3, 9), n = ev.length; if (!n) return;
  const y = r.y + r.h / 2, m = 1.1, xs = ev.map((_, i) => r.x + m + (i * (r.w - 2 * m)) / (n - 1));
  k.line(sl, r.x, y, r.x + r.w, y, { width: 4, color: k.t.a1 });
  along(k, sl, r, ev.map((e) => ({ head: `${e.when}${e.label ? ": " + e.label : ""}`, text: e.text, tone: e.tone })), y, xs);
}
function spectrum(k, sl, s, r) {
  const it = [...need(k, s, "items", 2, 8)].sort((a, b) => a.pos - b.pos); if (!it.length) return;
  const y = r.y + r.h / 2 - 0.1, n = 12, w = r.w / n;
  for (let i = 0; i < n; i++) k.box(sl, { x: r.x + i * w, y: y - 0.15, w: w + 0.01, h: 0.3 }, { tone: "primary", line: false, round: false, transparency: Math.round(80 - (i * 75) / (n - 1)) });
  const reg = { x: r.x, y: r.y, w: r.w, h: r.h - 0.5 };
  k.text(sl, s.left, { x: r.x, y: r.y + r.h - 0.45, w: r.w / 2, h: 0.45 }, { max: 16, min: 12, bold: true, color: k.t.a1 });
  k.text(sl, s.right, { x: r.x + r.w / 2, y: r.y + r.h - 0.45, w: r.w / 2, h: 0.45 }, { max: 16, min: 12, bold: true, align: "right", color: k.t.a1 });
  along(k, sl, reg, it.map((q) => ({ head: q.label, text: q.text, tone: q.tone })), y, it.map((q) => r.x + 0.5 + q.pos * (r.w - 1)));
}

function venn(k, sl, s, r) {
  const st = need(k, s, "sets", 2, 3), n = st.length; if (!n) return;
  const T = k.pres.shapes, cx = r.x + r.w / 2, tones = ["primary", "accent", "alt"];
  const d = n === 2 ? Math.min(r.h, r.w * 0.58) : Math.min(r.h * 0.64, r.w * 0.55), off = d * (n === 2 ? 0.31 : 0.3);
  const c = n === 2 ? [[cx - off, r.y + r.h / 2], [cx + off, r.y + r.h / 2]] : [[cx - off, r.y + d / 2], [cx + off, r.y + d / 2], [cx, r.y + r.h - d / 2]];
  c.forEach(([x, y], i) => sl.addShape(T.OVAL, { x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: k.tone(tones[i]).fill, transparency: 72 }, line: { color: k.tone(tones[i]).fill, width: 2 }, objectName: `Set ${i + 1}` }));
  const w = d * (n === 2 ? 0.48 : 0.42), tx = st.map((q) => `**${q.label}**${q.text ? "\n" + q.text : ""}`), h = n === 2 ? d * 0.6 : d * 0.42, pt = k.fitAll(tx, w, h, { max: 18, min: 12 });
  const at = n === 2 ? [[c[0][0] - d * 0.2, c[0][1]], [c[1][0] + d * 0.2, c[1][1]]] : [[c[0][0] - d * 0.2, c[0][1] - d * 0.12], [c[1][0] + d * 0.2, c[1][1] - d * 0.12], [cx, c[2][1] + d * 0.22]];
  tx.forEach((q, i) => k.text(sl, q, { x: at[i][0] - w / 2, y: at[i][1] - h / 2, w, h }, { pt, align: "center", valign: "middle" }));
  if (s.overlap) { const ow = d * 0.34, oy = n === 2 ? r.y + r.h / 2 : (c[0][1] * 2 + c[2][1]) / 3; k.text(sl, s.overlap, { x: cx - ow / 2, y: oy - d * 0.2, w: ow, h: d * 0.4 }, { max: 17, min: 11, bold: true, align: "center", valign: "middle", color: k.t.dark }); }
}

// ---- charts --------------------------------------------------------------
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, log: Math.log, ln: Math.log, log2: Math.log2, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs, pow: Math.pow, floor: Math.floor, ceil: Math.ceil, round: Math.round, min: Math.min, max: Math.max, tanh: Math.tanh, sinh: Math.sinh, cosh: Math.cosh, atan: Math.atan, asin: Math.asin, acos: Math.acos, sign: Math.sign, pi: Math.PI, e: Math.E };
function compile(k, expr) {
  if (!/^[\w\s+\-*/().,<>=?:%&|!]+$/.test(expr) || (expr.match(/[A-Za-z_]\w*/g) || []).some((w) => w !== "x" && !Object.hasOwn(FN, w) && !/^\d/.test(w))) { k.issue(`expression "${expr}" uses something other than x, numbers and ${Object.keys(FN).join(" ")}`); return () => 0; }
  try { return new Function(...Object.keys(FN), "x", `return (${expr});`).bind(null, ...Object.values(FN)); } catch (e) { k.issue(`expression "${expr}": ${e.message}`); return () => 0; }
}
function chart(k, sl, s, r) {
  const C = k.pres.charts, kind = s.chart || "line", se = need(k, s, "series", 1, 6); if (!se.length) return;
  const pal = [k.t.a1, k.t.a2, k.t.a3, k.t.a4, k.t.a5, k.t.dark].map((c, i) => (se[i] && se[i].tone && k.tone(se[i].tone).fill) || c);
  const o = {
    x: r.x, y: r.y, w: r.w, h: r.h, chartColors: pal.slice(0, Math.max(1, se.length)), objectName: "Chart", altText: s.title,
    showLegend: se.length > 1 || kind === "doughnut", legendPos: "t", legendFontSize: 14, legendFontFace: BODY, legendColor: k.t.ink,
    catAxisLabelFontSize: 13, valAxisLabelFontSize: 13, catAxisLabelFontFace: BODY, valAxisLabelFontFace: BODY, catAxisLabelColor: k.t.ink, valAxisLabelColor: k.t.ink,
    valGridLine: { color: "E3E7EC", size: 0.75 }, catGridLine: { style: "none" },
    showCatAxisTitle: !!s.xTitle, catAxisTitle: s.xTitle, catAxisTitleFontSize: 14, catAxisTitleColor: k.t.ink, catAxisTitleFontFace: BODY,
    showValAxisTitle: !!s.yTitle, valAxisTitle: s.yTitle, valAxisTitleFontSize: 14, valAxisTitleColor: k.t.ink, valAxisTitleFontFace: BODY,
  };
  if (s.yMin !== undefined) o.valAxisMinVal = s.yMin; if (s.yMax !== undefined) o.valAxisMaxVal = s.yMax; if (s.yStep) o.valAxisMajorUnit = s.yStep;
  if (s.logY) o.valAxisLogScaleBase = 10; if (s.hideY) o.valAxisHidden = true; if (s.yFormat) o.valAxisLabelFormatCode = s.yFormat;
  else if (s.logY && kind !== "function" && Math.min(...se.flatMap((q) => q.values || (q.points || []).map((p) => p[1]))) >= 1) o.valAxisLabelFormatCode = "#,##0";
  if (s.yStep && s.yMin !== undefined && s.yMax !== undefined && Math.abs((s.yMax - s.yMin) / s.yStep - Math.round((s.yMax - s.yMin) / s.yStep)) > 1e-6) k.issue("yMin to yMax must be a whole number of yStep");
  if (!s.yStep && s.yMin < 0 && s.yMax > 0) k.issue("give yStep when the y axis crosses zero, so 0 is labelled");
  if (kind === "function" || kind === "scatter") {
    let xs, data;
    if (kind === "function") {
      const { from = 0, to = 1, n = 80 } = s.x || {}; xs = Array.from({ length: n + 1 }, (_, i) => +(from + ((to - from) * i) / n).toFixed(6));
      data = [{ name: "x", values: xs }, ...se.map((q) => { const f = compile(k, String(q.expr || "0")); return { name: q.name, values: xs.map((x) => { const v = Number(f(x)); return !Number.isFinite(v) || (s.yMin !== undefined && v < s.yMin) || (s.yMax !== undefined && v > s.yMax) ? null : +v.toPrecision(6); }) }; })];
      Object.assign(o, { catAxisMinVal: from, catAxisMaxVal: to, lineSize: 2.5, lineDataSymbol: "none" });
      if (from < 0 || s.yMin < 0) Object.assign(o, { catAxisLabelPos: "low", valAxisLabelPos: "low" });
    } else {
      // Each series has its own points: merge into one x column with gaps.
      const pts = se.map((q) => q.points || []); xs = pts.flat().map((p) => p[0]); let at = 0;
      data = [{ name: "x", values: xs }, ...se.map((q, i) => { const v = xs.map(() => null); pts[i].forEach((p) => { v[at++] = p[1]; }); return { name: q.name, values: v }; })];
      Object.assign(o, { lineSize: s.join ? 2 : 0, lineDataSymbolSize: 9, lineDataSymbol: "circle" });
      if (s.x) Object.assign(o, { catAxisMinVal: s.x.from, catAxisMaxVal: s.x.to });
    }
    if (s.xStep) o.catAxisMajorUnit = s.xStep;
    sl.addChart(C.SCATTER, data, o); return;
  }
  const labels = (s.labels || []).map(String); if (!labels.length) { k.issue('chart needs "labels"'); return; }
  se.forEach((q) => { if (!q.values || q.values.length !== labels.length) k.issue(`series "${q.name}" has ${(q.values || []).length} values for ${labels.length} labels`); });
  const data = se.map((q) => ({ name: q.name, labels, values: q.values || [] }));
  if (kind === "line" || kind === "area") { sl.addChart(kind === "line" ? C.LINE : C.AREA, data, { ...o, lineSize: 2.75, lineSmooth: !!s.smooth, lineDataSymbol: labels.length > 12 ? "none" : "circle", lineDataSymbolSize: 7, chartColorsOpacity: kind === "area" ? 60 : undefined }); return; }
  if (kind === "bar" || kind === "barh") {
    sl.addChart(C.BAR, data, { ...o, barDir: kind === "bar" ? "col" : "bar", barGrouping: s.stacked ? "stacked" : "clustered", barGapWidthPct: 55, ...(kind === "barh" ? { catAxisOrientation: "maxMin", valAxisLabelPos: "nextTo", catAxisLabelFrequency: "1", catAxisLabelFontSize: labels.length > 10 ? 12 : 13, ...(labels.length > 10 ? { layout: { x: 0.28, y: 0.09, w: 0.68, h: 0.87 } } : {}) } : {}), showValue: s.values !== false, dataLabelPosition: s.stacked ? "ctr" : "outEnd", dataLabelFontSize: 13, dataLabelFontFace: BODY, dataLabelColor: s.stacked ? "FFFFFF" : k.t.ink, dataLabelFormatCode: s.format || "General", ...(kind === "barh" ? { valAxisHidden: s.values !== false } : {}) }); return;
  }
  if (kind === "doughnut") { sl.addChart(C.DOUGHNUT, data.slice(0, 1), { ...o, chartColors: labels.map((_, i) => pal[i % 6]), holeSize: 55, showPercent: true, showValue: false, dataLabelColor: "FFFFFF", dataLabelFontSize: 14, legendPos: "r" }); return; }
  k.issue(`unknown chart kind "${kind}"`);
}

async function image(k, sl, s, r) {
  const f = path.join(ROOT, s.src || ""); if (!s.src || !fs.existsSync(f)) { k.issue(`image "${s.src}" not found`); return; }
  const buf = await sharp(f, { density: 200 }).flatten({ background: "#ffffff" }).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: false }).png({ compressionLevel: 9, palette: true }).toBuffer();
  const m = await sharp(buf).metadata(), q = Math.min(r.w / m.width, r.h / m.height), w = m.width * q, h = m.height * q;
  sl.addImage({ data: "image/png;base64," + buf.toString("base64"), x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h, altText: s.alt || s.title, objectName: "Diagram" });
}

// Free canvas. Units: width 100, height 100 * region height / region width unless "h" is given. y points down.
function draw(k, sl, s, r) {
  const W = s.w || 100, H = s.h || 50, q = Math.min(r.w / W, r.h / H), ox = r.x + (r.w - W * q) / 2, oy = r.y + (r.h - H * q) / 2;
  const X = (x) => ox + x * q, Y = (y) => oy + y * q, T = k.pres.shapes, labels = [], it = need(k, s, "items", 1, 140);
  const colour = (t) => (t ? k.tone(t).line || k.t.ink : k.t.ink);
  const inside = (x, y, i) => { if (!(x >= -1 && x <= W + 1 && y >= -1 && y <= H + 1)) k.issue(`draw item ${i + 1} at (${x}, ${y}) is outside the ${W} x ${H} canvas`); };
  it.forEach((d, i) => {
    if (d.k === "rect") { inside(d.x, d.y, i); inside(d.x + d.w, d.y + d.h, i); k.box(sl, { x: X(d.x), y: Y(d.y), w: d.w * q, h: d.h * q }, { tone: d.tone, label: d.label, round: !!d.round, transparency: d.see, dash: d.dash, line: d.line, max: d.size || 16, min: 10, bold: d.bold, valign: d.valign }); }
    else if (d.k === "circle" || d.k === "ellipse") { const rx = d.rx || d.r, ry = d.ry || d.r; inside(d.cx - rx, d.cy - ry, i); inside(d.cx + rx, d.cy + ry, i); k.box(sl, { x: X(d.cx - rx), y: Y(d.cy - ry), w: 2 * rx * q, h: 2 * ry * q }, { shape: T.OVAL, tone: d.tone, label: d.label, transparency: d.see, dash: d.dash, line: d.line, max: d.size || 16, min: 10, bold: d.bold }); }
    else if (d.k === "line") { inside(d.x1, d.y1, i); inside(d.x2, d.y2, i); k.line(sl, X(d.x1), Y(d.y1), X(d.x2), Y(d.y2), { arrow: !!d.arrow, both: d.both, dash: d.dash, width: d.width || 2, color: colour(d.tone) }); }
    else if (d.k === "curve" || d.k === "poly") { const p = d.pts || []; if (p.length < 2) { k.issue(`draw item ${i + 1} needs at least 2 points`); return; } p.forEach((a) => inside(a[0], a[1], i)); k.poly(sl, p.map((a) => [X(a[0]), Y(a[1])]), { smooth: d.k === "curve", closed: d.closed, fill: d.closed && d.tone ? k.tone(d.tone).fill : null, transparency: d.see, color: colour(d.tone), width: d.width || 2.25, dash: d.dash, arrow: d.arrow }); }
    else if (d.k === "text") labels.push([d, i]);
    else k.issue(`draw item ${i + 1} has unknown kind "${d.k}"`);
  });
  labels.forEach(([d, i]) => { // text last, so it stays on top; x,y is the anchor given by align
    inside(d.x, d.y, i);
    const pt = d.size || 14, w = d.w ? d.w * q : M.width(k.plain(d.text), pt, "body", true) * 1.05 + 0.15, n = M.lineCount(k.plain(d.text), pt, w - 0.09, "body", true), h = (Number.isFinite(n) ? n : 1) * pt * 1.2 / 72 + 0.12;
    if (pt < 11) k.issue(`draw text "${d.text}" below 11 pt`);
    if (!Number.isFinite(n)) k.issue(`draw text "${d.text}" is wider than its w`);
    const al = d.align || "center", x = X(d.x) - (al === "center" ? w / 2 : al === "right" ? w : 0), y = Y(d.y) - h / 2;
    if (x < r.x - 0.35 || x + w > r.x + r.w + 0.35) k.issue(`draw text "${d.text}" runs outside the drawing area`);
    k.text(sl, d.text, { x, y, w, h }, { pt, align: al, valign: "middle", bold: d.bold, italic: d.italic, color: d.tone === "white" ? "FFFFFF" : d.tone === "ghost" ? "A3ABB4" : d.tone ? colour(d.tone) : k.t.ink });
  });
}

function side(k, sl, s, b) { // right-hand explanation panel for any visual type
  const pts = s.points || [], hh = s.title ? 0.55 : 0.05;
  if (!pts.length || pts.length > 6) k.issue("side panel needs 1-6 points");
  const w = b.w - 0.3 - 0.25 - 2 * PAD, room = b.h - hh - 0.25; let pt = 20;
  const tall = (p) => pts.reduce((a, q) => a + M.height(k.plain(q), p, w, "body", /\*\*/.test(q)) + 6 / 72, 0.1);
  while (pt > 13 && tall(pt) > room) pt--;
  if (tall(pt) > room) k.issue("side panel does not fit at 13 pt, shorten it");
  const h = Math.min(room, tall(pt)), H = h + hh + 0.3; b = { ...b, y: b.y + Math.max(0, (b.h - H) / 2.3), h: Math.min(b.h, H) };
  k.box(sl, b, { tone: "light", line: false });
  if (s.title) k.text(sl, s.title, { x: b.x + 0.15, y: b.y + 0.1, w: b.w - 0.3, h: 0.5 }, { max: 20, min: 14, bold: true, color: k.t.a1, valign: "middle" });
  bullets(k, sl, pts, { x: b.x + 0.15, y: b.y + hh + 0.1, w: b.w - 0.3, h: h + 0.05 }, pt);
}

module.exports = { types: { statement, cards, terms, compare, table, myths, stats, formula, code, flow, cycle, stack, graph, tree, hub, matrix, timeline, spectrum, venn, chart, image, draw }, side };
