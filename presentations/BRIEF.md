# Brief: writing one presentation spec

You turn one layer of a first-principles knowledge base into a slide spec (JSON). A renderer makes the PowerPoint file. You write content and choose visuals; you never touch the tools.

## Reader and style

- Reader: a capable, scientifically literate adult. The deck is presented live **and** read alone. So: the slide shows the idea, the speaker notes explain it.
- Plain English, British spelling, short sentences, active voice. No hype, no emoji, no "i.e." or "e.g.". No LaTeX: use Unicode (x², ≤, ∑, ∫, ℝ, →, α).
- Expand an abbreviation at its first use in each topic (slide or notes): "Metal-Oxide-Semiconductor Field-Effect Transistor (MOSFET)". Leave universal ones (CPU, DNA, SQL) alone.
- **Stay with the source files.** Take facts, numbers and dates from the topic files. If you add an example or a worked number, compute it (use Python) and be sure of it. Say "illustrative" in the notes when a curve or data set is made up to show a shape. Never invent data that looks measured.

## Method

1. Read `presentations/BRIEF.md` (this file), and skim the first 120 lines of `presentations/specs/cs/00-engineering-foundations.json` as the quality bar.
2. Read the layer README, the area READMEs and **every** topic file of your layer.
3. For each topic ask: what is the hard idea, and which picture makes it click? Then choose the type. The point of these decks is **visualising complex topics**.
4. Write `presentations/specs/<group>/<layer>.json`. Writing it area by area through a small Python script that holds dicts and dumps JSON is the easiest way to avoid syntax errors (keep that script in your scratch folder, not in the repo).
5. `cd presentations/tools && node render.js ../specs/<group>/<layer>.json` until it reports **0 problems**. "Does not fit" means shorten the text or split the slide.
6. `./shots.sh ../out/<group>/<layer>.pptx <scratch>/<layer>` and **look at every contact sheet** with the Read tool. Fix: labels over lines or shapes, drawings that do not say what they should, wrong arrows, half-empty slides, wrong mathematics or biology. Re-render and re-check the changed ones.
7. Do not edit other files, do not commit. Report in under 120 words: slides, problems left, and any factual doubt or contradiction you found in the source.

## Amount

| Topics in the layer | Slides you write per topic |
|---|---|
| up to 20 | 3, sometimes 4 for a hard one |
| 21 to 30 | 2 to 3 |
| over 30 | 1 to 2, picking the central idea |

Plus 1 to 3 `overview` slides and 1 to 2 `closing` slides. The renderer adds title, position, map, one divider per area, and a connections slide. Total at most 100; 50 to 85 is normal.

Mix: at least half of your slides should be real visuals (`draw`, `chart`, `graph`, `tree`, `cycle`, `flow`, `stack`, `matrix`, `venn`, `timeline`, `spectrum`, `hub`). At least one `draw` or `chart` in most areas. `cards`, `terms`, `myths`, `compare` and `table` for the rest; never more than two text-type slides in a row. One idea per slide. The title states the message ("Long wires get slow quadratically"), not the subject ("Wires").

## Spec

```
{ "taxonomy": "cs|math|medicine", "layer": "<folder name>",
  "tagline": "one line for the title slide",
  "position": { "text": "2-3 sentences: what this layer is for", "needs": ["2-4 items from below"], "gives": ["3-5 items to above"] },
  "overview": [ slides ],
  "areas": { "<area folder>": { "essence": "1-2 sentences", "slides": [ optional area-level slides ],
                                "leaves": { "<topic file without .md>": [ slides ] } } },
  "closing": [ slides ] }
```
A layer without area folders uses the single area key `"_"` (no essence needed).

Every slide: `type`, `title` (about 55 characters at most, no full stop), `notes` (50 to 110 words of real explanation, required), optional `takeaway` (one line, about 85 characters). Any diagram type may add `"side": {"title": "", "points": ["3 to 4 short points"]}` (and `"sideWidth": 4.6`). `**bold**` works in all text. `tone` values: `primary`, `dark`, `accent`, `warn`, `alt`, `light`, `muted`, `white`. Use colour to mean something, not to decorate.

| type | fields |
|---|---|
| `draw` | free drawing, see below |
| `chart` | `chart`: `function` (`x:{from,to,n}`, `series:[{name,expr}]`, expr in x with + - * / ?: < > and sin cos exp log log2 log10 sqrt abs pow tanh pi e...), `scatter` (`series:[{name,points:[[x,y]]}]`, `join:true` for a line, `x:{from,to}`), `line` / `area` / `bar` / `barh` / `doughnut` (`labels`, `series:[{name,values}]`). Options `xTitle yTitle xStep yMin yMax yStep logY yFormat format smooth stacked`. Any series may set a `tone` to choose its colour. Uneven x values need `scatter`, not `line`. Give `yStep` when y crosses zero. Use percent numbers 0-100 rather than fractions with a % format |
| `graph` | `nodes:[{id,label,tone?,rank?}]` (max 16), `edges:[{from,to,label?,dash?,both?,arrow?}]`, `dir`: `LR` (default) or `TB`. Laid out automatically |
| `tree` | `root:{label,tone?,children:[...]}` max 4 levels, 12 leaves, drawn left to right |
| `flow` | `steps:[{label,text?,tone?}]` 2-7 |
| `cycle` | `nodes:[{label,text?,tone?}]` 3-7, `center` |
| `stack` | `layers:[{label,text?,tone?}]` **bottom first**, `highlight`: index, `axis`: label of the upward arrow |
| `hub` | `center`, `spokes:[{label,text?,dir:"in|out|both|none"}]` 3-8 |
| `matrix` | `x:{low,label,high}`, `y:{low,label,high}`, `quadrants:[{title,text,tone?}]` in the order top-left, top-right, bottom-left, bottom-right |
| `timeline` | `events:[{when,label,text?}]` 3-9 |
| `spectrum` | `left`, `right`, `items:[{pos:0..1,label,text?}]` |
| `venn` | `sets:[{label,text?}]` 2-3, `overlap` |
| `formula` | `formula`, `parts:[{sym,meaning}]` 1-8 |
| `table` | `header`, `rows` (max 9), `widths` |
| `compare` | `columns:[{title,points,tone?}]` 2-4 |
| `cards` | `items:[{title,text,glyph?}]` 2-6; glyph = 1-3 characters |
| `terms` | `items:[{term,def}]` 3-8 |
| `myths` | `items:[{myth,truth}]` 2-4 |
| `stats` | `items:[{value,label,text?}]` 2-4 |
| `statement` | `glyph`, `text`, `points?`; use rarely |
| `code` | `code` (max 20 lines), good with `side` |
| `image` | `src`: a file in `media/` of the repo, for an existing diagram that fits |

### `draw`

`w`, `h`: canvas units; x goes right, **y goes down**. The canvas is scaled to fit the slide area, which is 12.1 × 5.1 in without extras, 7.9 × 5.1 with a side panel, 12.1 × 4.35 with a takeaway. Choose `w:h` in the same proportion (for example 100 × 40 for full width, 62 × 40 with a side panel) so the drawing fills it. At 62 units on 7.9 in, 14 pt text is about 1.5 units high and 0.75 units per character.

`items` (drawn in order, text always on top):
`{"k":"rect","x","y","w","h","label?","tone?","round?","dash?","size?","line?":false,"see?":transparency 0-100}` ·
`{"k":"circle","cx","cy","r","label?","tone?"}` · `{"k":"ellipse","cx","cy","rx","ry",...}` ·
`{"k":"line","x1","y1","x2","y2","arrow?","both?","dash?","width?","tone?"}` ·
`{"k":"curve","pts":[[x,y],...],"closed?","tone?","width?","arrow?"}` (smooth) · `{"k":"poly",...}` (straight; closed + tone = filled) ·
`{"k":"text","x","y","text","align?":"left|center|right","size?":14,"bold?","italic?","tone?","w?"}` (x,y = anchor, vertically centred; `w` wraps).

Compute coordinates in Python when the shape is mathematical (circles, vectors, curves, lattices). Keep labels off lines: move them at least 1.5 units away. Minimum text size 12.

Good uses: cross-sections, vector and geometry pictures, commutative diagrams, circuits, anatomy as labelled blocks, memory layouts, pathways with compartments, protocol message charts (vertical lifelines with arrows), state spaces, number lines, before and after.
