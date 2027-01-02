// Reads one Anki deck from work/out/<name>.json and presents it like a taxonomy layer: its subdecks are the areas.
// node decks.js <name>            prints the cards as readable text, for writers
// node decks.js <name> <nn>...    prints only the subdecks with these numbers
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");

// Theme per deck. Decks that are left out on purpose are not listed.
const GROUPS = {
  cloud: ["AZ-305_Solutions_Architect_Expert", "Cloud_Architecture", "Kubernetes", "Networking", "Platform_Engineering", "STACKIT_Hybrid_Cloud_Architect", "SRE_and_Observability"],
  security: ["CISSP_Cloud_K8s", "Identity_and_Zero_Trust", "Linux_Internals_for_K8s_Security", "Pipeline_Security_and_SOC_Monitoring"],
  code: ["Clean_Code_and_Design_Patterns", "Deep_C_Kernel_Drivers_Embedded", "From_Source_to_Silicon", "Go_and_K8s_Operators", "Pragmatic_Programmer", "Software_Engineering_Classics", "Software_Testing"],
  data: ["Data_Engineering", "Distributed_Systems_and_Data", "LLMs_and_Agentic_Engineering", "Quantitative_Foundations", "Robotics_Arduino_to_Physical_AI"],
  architecture: ["Architect_Craft", "BPMN_and_Business_Architecture", "Economics_for_Architects", "NORA_and_GEMMA", "Novius_Bedrijfsarchitectuur", "Open_Agile_Architecture", "SAFe_for_Architects", "Software_Architecture_and_DDD", "Team_Topologies", "Adoption_Epistemics_Governance", "Adaptive_Systems"],
  science: ["Chemistry", "Physics", "Physics_for_Datacenters"],
  humanities: ["Architecture_Styles", "Art_History", "Philosophy", "Foundations_Fitness_Sleep_Money"],
};
const DUTCH = ["NORA_and_GEMMA", "Novius_Bedrijfsarchitectuur"];

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", "#39": "'", "#x27": "'", rarr: "→", larr: "←", harr: "↔", ndash: "–", mdash: "—", micro: "µ", mu: "μ", phi: "φ", pi: "π", sigma: "σ", lambda: "λ", rdquo: "”", ldquo: "“", rsquo: "’", lsquo: "‘", ge: "≥", le: "≤", ne: "≠", times: "×", middot: "·", hellip: "…", deg: "°", asymp: "≈", sup2: "²", sup3: "³" };
const plain = (s) => (s || "").replace(/<br\s*\/?>|<\/(?:p|li|div|tr|pre)>/gi, "\n").replace(/<li[^>]*>/gi, "- ").replace(/<\/?(?:b|strong)>/gi, "**").replace(/<\/?[a-z][^>]*>/gi, "")
  .replace(/&([a-z]+|#x?[0-9a-f]+);/gi, (m, e) => ENT[e] || (/^#x/i.test(e) ? String.fromCodePoint(parseInt(e.slice(2), 16)) : /^#/.test(e) ? String.fromCodePoint(+e.slice(1)) : m))
  .replace(/\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g, "[$1]").replace(/\n{2,}/g, "\n").trim();

function loadDeck(name) {
  const file = path.join(ROOT, "work", "out", name + ".json"), d = JSON.parse(fs.readFileSync(file, "utf8")), map = new Map();
  for (const n of d.notes) {
    const key = n.deck.slice(d.deck_name.length).replace(/^::/, ""), m = /^(\d\d)\s+(.*)$/.exec(key) || [null, "", key];
    if (!map.has(key)) map.set(key, { key, num: m[1], title: m[2], leaves: [], cards: [] });
    map.get(key).cards.push({ front: plain(n.front || n.text), back: plain(n.back), analogy: plain(n.analogy), extra: plain(n.extra), source: plain(n.source) });
  }
  const areas = [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
  const theme = Object.keys(GROUPS).find((g) => GROUPS[g].includes(name)); if (!theme) throw new Error(`${name} is not in the list of decks to present`);
  return { id: name, deck: true, theme, lang: DUTCH.includes(name) ? "nl" : "en", title: d.deck_name.replace(" (Dutch Government Architecture)", ""), about: plain(d.description), areas, leaves: [], cards: d.notes.length };
}
module.exports = { loadDeck, GROUPS, DUTCH };

if (require.main === module) {
  const [name, ...nums] = process.argv.slice(2);
  if (!name) { for (const [g, ds] of Object.entries(GROUPS)) console.log(`${g}: ${ds.join(", ")}`); process.exit(0); }
  const L = loadDeck(name); console.log(`# ${L.title} (${L.cards} cards, language ${L.lang})\n${L.about}`);
  for (const A of L.areas.filter((a) => !nums.length || nums.includes(a.num))) {
    console.log(`\n## ${A.key}  (${A.cards.length} cards)`);
    for (const c of A.cards) console.log(`\nQ ${c.front}\nA ${c.back}${c.analogy ? `\nAnalogy: ${c.analogy}` : ""}${c.extra ? `\nExtra: ${c.extra}` : ""}${c.source ? `\nSource: ${c.source}` : ""}`);
  }
}
