// Text measurement with the metric-compatible fonts LibreOffice uses for Calibri (Carlito)
// and Cambria (Caladea), so fit decisions match both PowerPoint and the QA render.
const opentype = require("opentype.js");

const DIR = "/usr/share/fonts/truetype/crosextra/";
const FILES = {
  "body": "Carlito-Regular.ttf", "body-b": "Carlito-Bold.ttf", "body-i": "Carlito-Italic.ttf", "body-bi": "Carlito-BoldItalic.ttf",
  "head": "Caladea-Regular.ttf", "head-b": "Caladea-Bold.ttf", "head-i": "Caladea-Italic.ttf", "head-bi": "Caladea-BoldItalic.ttf",
};
const MONO = 0.6; // Courier New advance = 0.6 em
const cache = {};
function font(key) {
  if (!cache[key]) {
    const buf = require("fs").readFileSync(DIR + FILES[key]);
    cache[key] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return cache[key];
}
function fkey(face, bold, italic) {
  return (face === "head" ? "head" : "body") + (bold || italic ? "-" : "") + (bold ? "b" : "") + (italic ? "i" : "");
}

// Width in inches of a string at size pt.
function width(text, pt, face = "body", bold = false, italic = false) {
  if (face === "mono") return text.length * MONO * pt / 72;
  const f = font(fkey(face, bold, italic));
  let w = 0;
  for (const ch of text) {
    const g = f.charToGlyph(ch);
    // Glyphs the font lacks fall back to another font in PowerPoint; assume a wide glyph.
    w += (g && g.unicode !== undefined ? g.advanceWidth : f.unitsPerEm * 0.6);
  }
  return (w / f.unitsPerEm) * pt / 72;
}

// Number of lines when word-wrapped into width w (inches). Explicit "\n" breaks lines.
function lineCount(text, pt, w, face, bold, italic) {
  let lines = 0;
  for (const para of String(text).split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines++; continue; }
    let cur = 0; lines++;
    const space = width(" ", pt, face, bold, italic);
    for (const word of words) {
      const ww = width(word, pt, face, bold, italic);
      if (ww * 1.04 > w) return Infinity; // a single word would break mid-word (4% margin for renderer differences)
      if (cur === 0) cur = ww;
      else if (cur + space + ww <= w) cur += space + ww;
      else { lines++; cur = ww; }
    }
  }
  return lines;
}

const LINE = 1.2; // single line spacing as a multiple of the font size

// Height in inches of wrapped text.
function height(text, pt, w, face, bold, italic, spacing = LINE) {
  const n = lineCount(text, pt, w, face, bold, italic);
  return n * pt * spacing / 72;
}

// Largest size in [min, max] at which text fits a w × h box (inner size, inches).
// Returns { pt, lines } or { pt: null } when even min does not fit.
function fit(text, w, h, { max = 18, min = 12, face = "body", bold = false, italic = false, maxLines = 99, spacing = LINE } = {}) {
  for (let pt = max; pt >= min; pt -= 1) {
    const n = lineCount(text, pt, w, face, bold, italic);
    if (n <= maxLines && n * pt * spacing / 72 <= h) return { pt, lines: n };
  }
  return { pt: null };
}

module.exports = { width, lineCount, height, fit, LINE };
