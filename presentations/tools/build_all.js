// Builds every spec (or those of the groups named on the command line) and prints one line each.
const fs = require("fs"), path = require("path"), { build } = require("./render");
(async () => {
  const S = path.join(__dirname, "..", "specs"), groups = process.argv[2] ? process.argv.slice(2) : fs.readdirSync(S); let bad = 0, n = 0, slides = 0;
  for (const g of groups) for (const f of fs.readdirSync(path.join(S, g)).filter((q) => q.endsWith(".json")).sort()) {
    const r = await build(path.join(S, g, f), path.join(__dirname, "..", "out", g, f.replace(/json$/, "pptx"))); n++; slides += r.count; bad += r.issues.length;
    console.log(`${g}/${f}: ${r.count} slides, ${r.issues.length} problem(s)`); r.issues.forEach((q) => console.log("  - " + q));
  }
  console.log(`${n} files, ${slides} slides, ${bad} problem(s)`); process.exit(bad ? 1 : 0);
})();
