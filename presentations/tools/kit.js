// Drawing primitives shared by every slide type. All coordinates are inches on a 13.333 x 7.5 slide.
const M = require("./measure");
const PAD = 0.05; // inner text margin, inches
const HEAD = "Cambria", BODY = "Calibri", MONO = "Courier New";

class Kit {
  constructor(pres, theme) {
    this.pres = pres; this.t = theme; this.issues = []; this.where = ""; this.n = 0;
  }
  issue(msg) { this.issues.push(`${this.where}: ${msg}`); }

  tone(name) {
    const t = this.t;
    return ({
      primary: { fill: t.a1, text: "FFFFFF", line: t.a1 },
      dark: { fill: t.dark, text: "FFFFFF", line: t.dark },
      accent: { fill: t.a2, text: t.ink, line: t.a2 },
      warn: { fill: t.a3, text: "FFFFFF", line: t.a3 },
      alt: { fill: t.a4, text: "FFFFFF", line: t.a4 },
      light: { fill: t.tint, text: t.ink, line: t.a1 },
      muted: { fill: "F3F4F6", text: t.ink, line: "AAB2BD" },
      white: { fill: "FFFFFF", text: t.ink, line: t.muted },
      ghost: { fill: "F7F8F9", text: "A3ABB4", line: "D5DAE0" },
      none: { fill: null, text: t.ink, line: null },
    })[name || "light"] || (this.issue(`unknown tone "${name}"`), { fill: t.tint, text: t.ink, line: t.a1 });
  }

  // "**bold** rest" -> runs
  runs(text) {
    const out = [];
    String(text).split(/(\*\*[^*]+\*\*)/).filter(Boolean).forEach((p) => {
      const b = p.startsWith("**") && p.endsWith("**") && p.length > 4;
      out.push({ text: b ? p.slice(2, -2) : p, bold: b });
    });
    return out;
  }
  plain(text) { return String(text).replace(/\*\*([^*]+)\*\*/g, "$1"); }

  fit(text, w, h, o = {}) {
    const { max = 18, min = 12, face = "body", bold = false, italic = false, maxLines } = o;
    const hasBold = /\*\*/.test(text);
    const r = M.fit(this.plain(text), w - 2 * PAD, h - 2 * PAD + 0.02, { max, min, face, bold: bold || hasBold, italic, maxLines });
    return r.pt;
  }
  // One size for a group of texts, so siblings match.
  fitAll(texts, w, h, o = {}) {
    let pt = o.max || 18;
    for (const s of texts.filter(Boolean)) {
      const p = this.fit(s, w, h, { ...o, max: pt });
      if (p === null) {
        this.issue(`text does not fit (${w.toFixed(1)}x${h.toFixed(1)} in at ${o.min || 12} pt), shorten: "${this.plain(s).slice(0, 70)}"`);
        return o.min || 12;
      }
      pt = Math.min(pt, p);
    }
    return pt;
  }

  text(slide, text, b, o = {}) {
    if (text === undefined || text === null || text === "") return;
    const pt = o.pt || this.fitAll([text], b.w, b.h, o);
    const runs = this.runs(text).map((r) => ({ text: r.text, options: { bold: o.bold || r.bold } }));
    const face = o.face === "head" ? HEAD : o.face === "mono" ? MONO : BODY;
    slide.addText(runs, {
      x: b.x, y: b.y, w: b.w, h: b.h, fontSize: pt, fontFace: face, color: o.color || this.t.ink,
      italic: !!o.italic, align: o.align || "left", valign: o.valign || "top", margin: PAD * 72,
      isTextBox: true, fit: "none", objectName: o.name || `Text ${++this.n}`,
    });
    return pt;
  }

  // Filled shape with optional centred label.
  box(slide, b, o = {}) {
    const T = this.pres.shapes;
    const tone = this.tone(o.tone);
    const shape = o.shape || (o.round === false ? T.RECTANGLE : T.ROUNDED_RECTANGLE);
    const opt = {
      x: b.x, y: b.y, w: b.w, h: b.h, objectName: o.name || `Shape ${++this.n}`,
      fill: tone.fill ? { color: o.fill || tone.fill, transparency: o.transparency || 0 } : { type: "none" },
      line: o.line === false || !tone.line ? { type: "none" } : { color: o.lineColor || tone.line, width: o.lineWidth || 1, dashType: o.dash ? "dash" : "solid" },
    };
    if (shape === T.ROUNDED_RECTANGLE) opt.rectRadius = Math.min(0.1, Math.min(b.w, b.h) / 4);
    if (!o.label) { slide.addShape(shape, opt); return; }
    const inset = shape === T.OVAL ? Math.min(b.w, b.h) * 0.146 : 0;
    const w = b.w - 2 * inset, h = b.h - 2 * inset;
    const pt = o.pt || this.fitAll([o.label], w, h, { max: o.max || 16, min: o.min || 11, bold: o.bold !== false, face: o.face });
    const runs = this.runs(o.label).map((r) => ({ text: r.text, options: { bold: o.bold !== false || r.bold } }));
    slide.addText(runs, {
      ...opt, shape, fontSize: pt, fontFace: o.face === "head" ? HEAD : o.face === "mono" ? MONO : BODY,
      color: o.color || tone.text, align: o.align || "center", valign: o.valign || "middle",
      margin: PAD * 72, fit: "none",
    });
    return pt;
  }

  line(slide, x1, y1, x2, y2, o = {}) {
    if (Math.hypot(x2 - x1, y2 - y1) < 0.02) return;
    slide.addShape(this.pres.shapes.LINE, {
      x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      flipH: x2 < x1, flipV: y2 < y1, objectName: o.name || `Line ${++this.n}`,
      line: {
        color: o.color || this.t.muted, width: o.width || 1.5, dashType: o.dash ? "dash" : "solid",
        endArrowType: o.arrow === false ? "none" : "triangle", beginArrowType: o.both ? "triangle" : "none",
      },
    });
  }

  // Point where the ray from the centre of box b towards (px, py) leaves b.
  clip(b, px, py, gap = 0.04) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = px - cx, dy = py - cy;
    if (!dx && !dy) return [cx, cy];
    const s = Math.min(dx ? (b.w / 2 + gap) / Math.abs(dx) : Infinity, dy ? (b.h / 2 + gap) / Math.abs(dy) : Infinity);
    return [cx + dx * s, cy + dy * s];
  }
  connect(slide, a, b, o = {}) {
    const [x1, y1] = this.clip(a, b.x + b.w / 2, b.y + b.h / 2);
    const [x2, y2] = this.clip(b, a.x + a.w / 2, a.y + a.h / 2);
    this.line(slide, x1, y1, x2, y2, o);
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  }

  // Filled or open freeform through absolute points (inches).
  poly(slide, pts, o = {}) {
    let p = pts;
    if (o.smooth && pts.length > 2) {
      p = [];
      const n = pts.length, at = (i) => o.closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
      const last = o.closed ? n : n - 1;
      for (let i = 0; i < last; i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        for (let k = 0; k < 10; k++) {
          const u = k / 10, u2 = u * u, u3 = u2 * u;
          p.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3)));
        }
      }
      if (!o.closed) p.push(pts[n - 1]);
    }
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    const w = Math.max(0.01, Math.max(...xs) - x), h = Math.max(0.01, Math.max(...ys) - y);
    const points = p.map((q, i) => ({ x: q[0] - x, y: q[1] - y, moveTo: i === 0 }));
    if (o.closed) points.push({ close: true });
    slide.addShape(this.pres.shapes.CUSTOM_GEOMETRY, {
      x, y, w, h, points, objectName: o.name || `Curve ${++this.n}`,
      fill: o.closed && o.fill ? { color: o.fill, transparency: o.transparency || 0 } : { type: "none" },
      line: { color: o.color || this.t.a1, width: o.width || 2, dashType: o.dash ? "dash" : "solid", endArrowType: o.arrow ? "triangle" : "none" },
    });
  }
}

// Layered layout for a directed graph. Returns node centres on a unit grid with dummies for long edges.
function layered(nodes, edges) {
  const ids = nodes.map((n) => n.id), idx = new Map(ids.map((id, i) => [id, i]));
  const out = ids.map(() => []), state = ids.map(() => 0), back = new Set();
  edges.forEach((e, k) => { if (idx.has(e.from) && idx.has(e.to) && e.from !== e.to) out[idx.get(e.from)].push([idx.get(e.to), k]); });
  const dfs = (u) => { state[u] = 1; for (const [v, k] of out[u]) { if (state[v] === 1) back.add(k); else if (!state[v]) dfs(v); } state[u] = 2; };
  ids.forEach((_, i) => { if (!state[i]) dfs(i); });
  const rank = ids.map(() => 0);
  for (let pass = 0; pass < ids.length; pass++) {
    let ch = false;
    edges.forEach((e, k) => {
      if (back.has(k) || !idx.has(e.from) || !idx.has(e.to) || e.from === e.to) return;
      const a = idx.get(e.from), b = idx.get(e.to);
      if (rank[b] < rank[a] + 1) { rank[b] = rank[a] + 1; ch = true; }
    });
    if (!ch) break;
  }
  nodes.forEach((n, i) => { if (Number.isInteger(n.rank)) rank[i] = n.rank; });
  const R = Math.max(...rank) + 1;
  const cols = Array.from({ length: R }, () => []);
  ids.forEach((id, i) => cols[rank[i]].push({ id, i }));
  const paths = [];
  edges.forEach((e, k) => {
    if (!idx.has(e.from) || !idx.has(e.to)) return;
    let a = idx.get(e.from), b = idx.get(e.to);
    const rev = rank[a] > rank[b]; if (rev) [a, b] = [b, a];
    const chain = [ids[a]];
    for (let r = rank[a] + 1; r < rank[b]; r++) { const d = { id: `~${k}:${r}`, dummy: true }; cols[r].push(d); chain.push(d.id); }
    chain.push(ids[b]);
    paths.push({ e, chain: rev ? chain.reverse() : chain });
  });
  const pos = new Map();
  const place = () => cols.forEach((c) => c.forEach((n, i) => pos.set(n.id, (i + 0.5) / c.length)));
  place();
  const nb = new Map();
  paths.forEach(({ chain }) => { for (let i = 0; i + 1 < chain.length; i++) { for (const [p, q] of [[chain[i], chain[i + 1]], [chain[i + 1], chain[i]]]) { if (!nb.has(p)) nb.set(p, []); nb.get(p).push(q); } } });
  for (let it = 0; it < 12; it++) {
    const order = it % 2 ? cols.map((_, i) => R - 1 - i) : cols.map((_, i) => i);
    for (const r of order) {
      const key = new Map(cols[r].map((n) => { const v = nb.get(n.id) || []; return [n.id, v.length ? v.reduce((s, q) => s + pos.get(q), 0) / v.length : pos.get(n.id)]; }));
      cols[r].sort((a, b) => key.get(a.id) - key.get(b.id));
      cols[r].forEach((n, i) => pos.set(n.id, (i + 0.5) / cols[r].length));
    }
  }
  return { cols, paths, R };
}

module.exports = { Kit, layered, PAD, HEAD, BODY, MONO };
