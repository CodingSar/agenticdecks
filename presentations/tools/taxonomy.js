// Reads one layer of a first-principles knowledge base from disk: layer, areas, leaves,
// their titles, order (from each README's "Children:" line) and Builds on / Enables links.
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const TAXONOMIES = {
  cs: { dir: "cs-first-principles", name: "Computer Science from First Principles", short: "Computer Science" },
  math: { dir: "math-first-principles", name: "Mathematics from First Principles", short: "Mathematics" },
  medicine: { dir: "medicine-first-principles", name: "Medicine from First Principles", short: "Medicine" },
};

const read = (p) => fs.readFileSync(p, "utf8");
const h1 = (md) => ((md.match(/^#\s+(.+)$/m) || [])[1] || "").trim();
const stripLinks = (s) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

function headerLine(md, key) {
  const m = md.match(new RegExp("^>\\s*\\*\\*" + key + ":\\*\\*\\s*(.+)$", "m"));
  return m ? m[1] : "";
}

function links(line) {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)#]+)(#[^)]*)?\)/g;
  let m;
  while ((m = re.exec(line))) out.push({ title: m[1], href: m[2] });
  return out;
}

// First paragraph of a "## <heading>" section, links flattened.
function section(md, heading) {
  const re = new RegExp("^##\\s+" + heading + "\\s*$([\\s\\S]*?)(?=^##\\s|$(?![\\s\\S]))", "m");
  const m = md.match(re);
  if (!m) return "";
  return stripLinks(m[1].trim());
}
function firstPara(text) {
  return (text.split(/\n\s*\n/)[0] || "").replace(/\s+/g, " ").trim();
}

function orderedChildren(dir) {
  const readme = path.join(dir, "README.md");
  const md = fs.existsSync(readme) ? read(readme) : "";
  const kids = links(headerLine(md, "Children")).map((l) => l.href.replace(/\/README\.md$/, "").replace(/\.md$/, ""));
  const onDisk = fs.readdirSync(dir).filter((f) => f !== "README.md" && !f.startsWith("_") && !f.startsWith("."))
    .map((f) => f.replace(/\.md$/, ""));
  const ordered = kids.filter((k) => onDisk.includes(k));
  for (const f of onDisk.sort()) if (!ordered.includes(f)) ordered.push(f);
  return ordered;
}

// Resolve a relative link from file `from` to a repo-relative id like "cs/00-x/01-y/leaf".
function resolveId(tax, fromFile, href) {
  const abs = path.resolve(path.dirname(fromFile), href);
  const base = path.join(ROOT, TAXONOMIES[tax].dir) + path.sep;
  if (!abs.startsWith(base)) return null;
  return abs.slice(base.length).replace(/\/README\.md$/, "").replace(/\.md$/, "");
}

function listLayers(tax) {
  const dir = path.join(ROOT, TAXONOMIES[tax].dir);
  return fs.readdirSync(dir).filter((d) => /^\d\d-/.test(d)).sort().map((d) => ({
    id: d, num: d.slice(0, 2), title: h1(read(path.join(dir, d, "README.md"))).replace(/^\d\d\s+/, ""),
  }));
}

function loadLayer(tax, layerId) {
  const tdir = path.join(ROOT, TAXONOMIES[tax].dir);
  const ldir = path.join(tdir, layerId);
  const lmd = read(path.join(ldir, "README.md"));
  const layer = {
    tax, id: layerId, num: layerId.slice(0, 2), title: h1(lmd).replace(/^\d\d\s+/, ""),
    about: firstPara(section(lmd, "What this area is about") || section(lmd, "What this layer is about")),
    why: firstPara(section(lmd, "Why this layer sits here")),
    areas: [], leaves: [],
  };
  const kids = orderedChildren(ldir);
  const flat = kids.every((k) => fs.existsSync(path.join(ldir, k + ".md")));
  const mkLeaf = (file, area) => {
    const md = read(file);
    const id = resolveId(tax, file, file);
    const builds = links(headerLine(md, "Builds on")).map((l) => resolveId(tax, file, l.href)).filter(Boolean);
    const enables = links(headerLine(md, "Enables")).map((l) => resolveId(tax, file, l.href)).filter(Boolean);
    const leaf = { key: path.basename(file, ".md"), id, title: h1(md), area, builds, enables,
      essence: firstPara(section(md, "Essence")) };
    layer.leaves.push(leaf);
    return leaf;
  };
  if (flat) {
    const area = { key: "_", title: layer.title, num: "", essence: layer.about, leaves: [] };
    for (const k of kids) area.leaves.push(mkLeaf(path.join(ldir, k + ".md"), area));
    layer.areas.push(area);
    layer.flat = true;
  } else {
    for (const k of kids) {
      const adir = path.join(ldir, k);
      if (!fs.statSync(adir).isDirectory()) { continue; }
      const amd = read(path.join(adir, "README.md"));
      const area = { key: k, num: k.slice(0, 2), title: h1(amd), essence: firstPara(section(amd, "What this area is about")), leaves: [] };
      for (const lk of orderedChildren(adir)) {
        const f = path.join(adir, lk + ".md");
        if (fs.existsSync(f)) area.leaves.push(mkLeaf(f, area));
      }
      layer.areas.push(area);
    }
  }
  return layer;
}

module.exports = { ROOT, TAXONOMIES, listLayers, loadLayer };
