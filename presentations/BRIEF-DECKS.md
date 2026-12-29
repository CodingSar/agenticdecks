# Brief: writing the presentation for one Anki deck

Read `BRIEF.md` first: the style rules, slide types, `draw` guide, working method and checks there all apply. This file says what is different for a deck.

## Source

- `node presentations/tools/decks.js <Deck_Name>` prints all cards of the deck as readable text (add subdeck numbers, such as `01 02`, to print a part). `[...]` in a question marks a gap that the learner fills in. Read **every** card.
- Take facts, numbers and names from the cards. Common background knowledge may connect them, as long as you are sure of it. If a card looks wrong or outdated, do not repeat it: write it correctly or leave it out, and report it.
- Do not use the pictures in `media/`, do not show card numbers, and do not add quiz or self-test slides.

## Synthesis, not card by card

A deck is a pile of loose facts; the presentation gives back the structure behind them. For each subdeck ask: which 3 to 6 ideas would let someone work out most of these answers? Give each its picture, and put supporting detail from the cards in the speaker notes. Skip trivia. Combine cards that answer the same question from different sides into one comparison, map or worked example.

## Spec

`presentations/specs/decks/<Deck_Name>.json`, built to `presentations/out/decks/<Deck_Name>.pptx`:

```
{ "deck": "<Deck_Name>",
  "title": "optional shorter title",
  "tagline": "one line for the title slide",
  "position": { "text": "2-3 sentences: what this subject is for and when you need it",
                "needs": ["2-4 things that help to know already"], "gives": ["3-5 things you can do afterwards"] },
  "overview": [ 1-3 slides; one shows how the parts of the whole subject fit together ],
  "areas": { "<subdeck key, such as '01 Core Concepts'>": {
      "question": "the question this part answers, at most about 70 characters",
      "essence": "1-2 sentences",
      "map": { "nodes": [4 to 7 key ideas {id,label}], "edges": [{from,to}] },
      "slides": [ slides ] } },
  "closing": [ 1-2 slides, such as a decision guide or common mistakes ] }
```

The renderer adds the title slide with contents, the "what this is for" slide, the map of parts, and a divider per subdeck that shows its `map` graph. Edges mean "leads to" or "is needed for"; keep labels to 1 to 4 words.

## Amount

About one slide per 4 to 6 cards, with at least 3 (this minimum wins in small decks) and at most 8 per subdeck. Total for the file at most 100; 40 to 90 is normal. A small deck stays small.

At least half of your slides are real visuals, and no more than two text-type slides in a row. Pick the visual that explains: request and message flows as lifelines, layers as stacks, trade-offs as a matrix or curves, state machines as graphs, algorithms as worked examples with real values, buildings and paintings as schematic composition drawings, organisations as blocks with interactions. For `code`, use code that is correct and would run.

## Dutch decks

`NORA_and_GEMMA` and `Novius_Bedrijfsarchitectuur` are fully in Dutch: titles, slides and notes, also where the cards are in English. Plain, natural Dutch in the "je" form; keep official terms as the source names them. No English sentence structure, no "bijv." or "d.w.z.". Use a decimal comma in text.
