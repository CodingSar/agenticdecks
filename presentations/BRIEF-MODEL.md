# Brief: one picture per presentation

This replaces the structure and amounts in `BRIEF.md` and `BRIEF-DECKS.md`. From those files still use: the style rules, the slide types, the `draw` guide, the accuracy rules, and for decks the source rules and the Dutch section. Quality bar: `specs/medicine/06-physiology.json` (render it and look at it before you start).

## The aim

A reader who remembers one drawing and four or five rules can work out most of the subject. A few strong abstractions beat many facts. **High signal, low noise: 18 to 26 slides, never more than 30.** The number of source topics does not change this.

## Method

1. Read all your source material. Do not plan slides yet.
2. Write down the one sentence (`thesis`) from which most of the subject follows. The README's "the one abstraction this layer contributes" is a start, not the answer.
3. Draw the **model**: one picture in which every major idea has a place. It must show a mechanism (things that act on each other), not a list of chapters in boxes. Test: point at any source topic; can you say where in the picture it lives and what it does there? If not, find a better picture. Try at least three candidates before you choose.
4. Cut the picture into 3 to 6 **parts**. A part is an idea that gathers topics from several areas, never a copy of one source folder. Each part has a **rule**: a full sentence that lets you predict something.
5. For each part choose 2 to 5 slides. A slide earns its place only if it (a) proves the rule, (b) shows the mechanism, or (c) shows where the rule surprises or breaks. Let different fields share a slide when the same idea explains them both.
6. Write the **case**: one real situation that runs through the whole model, followed if useful by a slide on how the model is used or fails.
7. Cut. For each slide ask: if this were gone, could the reader still reason their way there? If yes, delete it. Put topics that do not serve the whole in `leftOut` with an honest reason.

## What counts as noise

Lists of names, history and dates, definitions that change nothing, classifications without a reason, a second example of the same point, tables of more than 6 rows, details that matter only to a specialist, slogans, and sentences that are true of any subject. On decks also: version numbers, product trivia and exam facts that no rule explains.

## Slides

- The title states the message. Few words on the slide: at most 70 in text slides and 75 as labels in a drawing, and usually half of that.
- At least two thirds of your slides are real visuals: `draw`, `chart`, `graph`, `flow`, `matrix` and so on. At most one `table` per part. Avoid `cards`, `terms`, `myths`, `hub` and `stats`.
- A drawing shows the mechanism to scale or in its true shape where possible: areas that are products, slopes that are rates, real curves. Boxes with arrows are the last choice.
- Keep the same colour for the same thing in the model and on every later slide.
- Notes: 60 to 120 words in plain prose. They carry the explanation, the numbers and the link back to the model. Say "illustrative" when a curve is made up.

## Spec

```
{ "taxonomy": "medicine", "layer": "06-physiology",        (or "deck": "<Deck_Name>")
  "title": "optional shorter title", "thesis": "one sentence",
  "model": { "title", "notes", "takeaway", "w": 100, "h": 35, "items": [ draw items, each with "part": "key" or ["k1","k2"] ] },
  "overview": [ optional, at most 1 slide ],
  "parts": [ { "key", "title": "one or two words", "rule": "sentence, at most about 52 characters",
               "question": "the question this part answers", "notes",
               "covers": [ "<area>/<topic file without .md>" or the subdeck keys of a deck ], "slides": [ 2-5 ] } ],
  "case": [ 1-2 slides ],
  "leftOut": { "<area>/<topic>": "reason" } }
```

The renderer adds the title slide, the model, the model again at the start of each part with the rest faded, and the closing slide with all rules. So do not write those. Model items without a `part` are always faded in the openers. Every topic or subdeck must be in `covers` or `leftOut`. If you cover a subdeck but drop a larger subject from it, record that too, with a key such as `"<subdeck>: <subject>": "reason"`. The renderer does not see labels that overlap each other, so look for them on the sheets. `covers` means its central idea is really there, on a slide or in the notes.

## Checks before you finish

1. `cd presentations/tools && node render.js ../specs/<group>/<name>.json` reports 0 problems.
2. `./shots.sh ../out/<group>/<name>.pptx <scratch>/shots`; look at **every** sheet. Labels must not touch lines, and axis labels stand outside the plot. Arrows point the right way. Legend colours can be told apart.
3. Read only the titles in order: they must tell one argument. Read only the rules: they must summarise the subject.
4. Recompute every number you did not copy from the source.
5. Edit no other files and do not commit. Report in under 120 words: the thesis, the number of slides, and any doubt about the source with the file name.
