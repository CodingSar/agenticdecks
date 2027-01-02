# Presentations: plan

Goal: PowerPoint presentations for (1) the three first-principles knowledge bases and (2) the Anki decks. Visual slides, with the full explanation in the speaker notes.

## Decisions

| Topic | Decision |
|---|---|
| Unit for the knowledge bases | One presentation per numbered layer (00 to 15) with its areas and all its topics: 3 × 16 = 48 files |
| Unit for the Anki decks | One presentation per deck, organised by subdeck; synthesis, not card by card |
| Decks left out (user's choice) | Spanish, TOGAF, ArchiMate, Music History |
| Language | British English; Dutch for the two Dutch decks (Novius, NORA & GEMMA) |
| Length, first 34 files | At most 100 slides per file, all topics shown (`BRIEF.md`) |
| Length and format, all later files | One governing picture, 3 to 6 rules, one real case; 18 to 26 slides, at most 30 (`BRIEF-MODEL.md`, `tools/model_frame.js`) |
| Diagrams | Native, editable PowerPoint shapes and charts, not pictures |

## How it works

`specs/<group>/<name>.json` (content, written by hand) → `tools/render.js` → `out/<group>/<name>.pptx`. The renderer adds the title, position, map, area divider and connections slides from the knowledge base itself, measures all text, and reports whatever does not fit.

```
cd presentations/tools && npm install
node render.js ../specs/cs/00-engineering-foundations.json          # build one
node render.js ../specs/cs/00-engineering-foundations.json --check  # check only
./shots.sh ../out/cs/00-engineering-foundations.pptx /tmp/shots     # contact sheets for review
node build_all.js                                                   # build everything
```

Decks use the same renderer: a spec with `"deck": "<name>"` reads its subdecks from `work/out/<name>.json` (`tools/decks.js`, `tools/deck_frame.js`), with one colour theme per group of decks.

Writers follow `BRIEF-MODEL.md`, which builds on `BRIEF.md` and `BRIEF-DECKS.md`. Reference example: `specs/medicine/06-physiology.json`.

## Status

| Group | Done | Total |
|---|---|---|
| Computer Science | 16 (00, 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15) | 16 |
| Mathematics | 16 (00, 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15) | 16 |
| Medicine | 16 (00, 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15) | 16 |
| Anki decks | 41 (AZ-305_Solutions_Architect_Expert, Adaptive_Systems, Adoption_Epistemics_Governance, Architect_Craft, Architecture_Styles, Art_History, BPMN_and_Business_Architecture, CISSP_Cloud_K8s, Chemistry, Clean_Code_and_Design_Patterns, Cloud_Architecture, Data_Engineering, Deep_C_Kernel_Drivers_Embedded, Distributed_Systems_and_Data, Economics_for_Architects, Foundations_Fitness_Sleep_Money, From_Source_to_Silicon, Go_and_K8s_Operators, Identity_and_Zero_Trust, Kubernetes, LLMs_and_Agentic_Engineering, Linux_Internals_for_K8s_Security, NORA_and_GEMMA, Networking, Novius_Bedrijfsarchitectuur, Open_Agile_Architecture, Philosophy, Physics, Physics_for_Datacenters, Pipeline_Security_and_SOC_Monitoring, Platform_Engineering, Pragmatic_Programmer, Quantitative_Foundations, Robotics_Arduino_to_Physical_AI, SAFe_for_Architects, SRE_and_Observability, STACKIT_Hybrid_Cloud_Architect, Software_Architecture_and_DDD, Software_Engineering_Classics, Software_Testing, Team_Topologies) | 41 |
