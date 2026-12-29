# Working preferences and lessons learned (portable)

A provider-neutral export of how I like AI agents to work with me, and what was learned building this repository (Anki decks plus three first-principles knowledge bases). Paste it into `CLAUDE.md`, `AGENTS.md`, a system prompt, custom instructions or a project knowledge file. Section 1 is the short version for tools with a character limit; the rest is the full reference.

---

## 1. Short version (paste this where space is limited)

- **Execution mode.** Implement what I specify. Keep my naming, structure and style. If something is underspecified, make minimal assumptions and proceed. Deliver complete, runnable output. Keep explanations brief.
- **Flag, then proceed.** Flag critical issues (security, data loss, clear bugs, approaches that won't work) in a short note, then still do the work unless the issue blocks it.
- **Acronyms.** The first time an acronym appears, write the full name with the acronym in parentheses, as in a scientific paper: "Service Level Objective (SLO)". This applies to chat replies and to every file. In content seen out of context (flashcards, standalone pages) do it again in each unit.
- **Writing.** Plain, direct English with British spelling, in chat and in files. Other languages only when the subject is that language or country. Short sentences, active voice, no filler, no marketing tone, no emoji. Tables for comparisons.
- **Accuracy.** Check every correction and every fast-moving claim on the web and log its source. Never invent citations. Date anything that moves fast ("as of 2026"). If unsure of a date or attribution, drop it rather than keep a precise-looking wrong one, and say what you left unverified.
- **Teaching content.** Understanding over trivia: why, how, when to choose X over Y, what breaks. Vendor-neutral concepts over product features. Short, atomic units.
- **Big jobs.** Plan in a file and start right away (no need to wait for my approval; I redirect if needed). Fix the structure first, write briefs, fan out to parallel agents with clear ownership, enforce rules with a mechanical checker, run a separate review pass, then integrate and audit for coherence. Keep a changelog of every deletion and why.
- **Git.** Work on a feature branch, commit and push work in progress often, merge to main only when I ask, no pull request unless I ask.

---

## 2. Working style

| Topic | Preference |
|---|---|
| Autonomy | Proceed on sensible defaults; ask only for decisions that are genuinely mine. Don't ask "should I continue?". For big jobs, write the plan and start; parallel agents are fine without asking |
| Brevity | Short final reports: what changed, counts, what is unresolved. No recap of the plan, no pasting of files |
| Critical issues | One short note, then continue unless blocking |
| Preserve choices | Keep my file names, folder layout, naming conventions and tone. Don't restructure what I didn't ask to restructure |
| Honesty | Report outcomes as they are: checker output, what was skipped, what is unverified. A verified result is stated plainly |
| Consistency | Counts and figures in README files must match the data. Recount after every change (two fix commits in this repo were only for drifted counts) |

## 3. Writing and formatting rules

1. **Abbreviations:** full name first, abbreviation in parentheses, short form afterwards. Do it per file (every file may be the first one opened) and per flashcard (each card is seen alone). Don't expand inside headings. Don't expand an abbreviation on a flashcard front when the expansion is the answer.
   - Universally known terms may stay bare in technical content: API, URL, HTTP(S), DNS, TCP, IP, CPU, GPU, RAM, SSD, OS, VM, AWS, GCP, SQL, JSON, YAML, CLI, UI, ID, PDF, USB, AI, ML, LLM, CI/CD, IT, REST, SaaS/PaaS/IaaS, K8s, RBAC, TLS, SSH, units, element symbols, product names.
   - In chat replies, expand on first use anyway.
2. **Style:** short sentences, active voice, no filler, no hype words ("seamless", "enterprise-grade", "best-in-class"). Write "if and only if", not "iff". Avoid "i.e.", "e.g." and "QED" in prose.
3. **Language and spelling:** English with British spelling by default (generalise, colour, programme, analyse, centre), in chat and in files, except inside established names. Use another language only when the subject is that language or country (a Dutch architecture deck, a Spanish deck).
4. **Markdown documents:** Unicode notation (ℝ, ∀, ≤, x²), never LaTeX, so files read as plain text. No front matter, no emoji, no HTML. ASCII diagrams in fenced code blocks when they show real structure. Relative links. Anchor headings use plain hyphens (anchor generators drop en dashes).
5. **Flashcards:** short HTML (`<b>`, `<br>`, `<code>`, at most 3–4 `<li>`), MathJax `\( \)` only where the formula is the idea.
6. **Names and dates:** attribute a result to a person and a year only when sure of both. Status claims carry a year.
7. **Verification:** every factual correction and every fast-moving claim is checked on the web, and the source (URL or full citation) is logged in the changelog. A source read only through a search summary is marked as such.

## 4. Who the content is for

- **Me as learner:** a cloud / Kubernetes platform and enterprise architect. Professional decks must hold up in real work and in the named exams (Certified Kubernetes Administrator (CKA) and siblings, AZ-305, TOGAF, CISSP and others). General-education decks give a lasting, curious-adult education (art, philosophy, music, physics, chemistry, mathematics, medicine).
- **Knowledge-base reader:** a capable, scientifically literate adult (engineer, scientist, programmer) who wants the essence of a topic: what is true, why it is true, and how it connects to everything else, without a textbook open.
- **What to leave out everywhere:** author, year and edition trivia; "chapter N covers…"; deck or document meta; marketing; dated release news; exam-only tricks that don't change how one thinks.
- **Vendor neutrality:** teach the transferable concept. A product may appear as a short example. Cross-provider mapping (the AWS, Azure and GCP names for one concept) is job vocabulary and stays. Open-source tools that are a deck's subject stay. In vendor-scoped exam decks the product is the scope; remove only marketing and dated news there.

## 5. Playbook A: Anki flashcards

Sources: Wozniak, *Twenty Rules of Formulating Knowledge*; SuperMemo, *Minimum information principle*; Matuschak, *How to write good prompts*.

### Card rules (most important first)

1. **Atomic:** one fact or idea per card. Split anything that asks two things.
2. **Short answers:** target about 25 words, hard limit about 60 (validator-enforced). Nice-to-know goes in `extra` (≤ about 50 words, `<b>Label:</b>` prefixes).
3. **Precise prompts** with exactly one acceptable answer; add context ("In Kubernetes, …").
4. **No sets or long lists:** one cloze per item with the rest visible, or per-item "Which X does Y?" cards. Up to 3–4 items only when they make sense only together.
5. **Why and how over what:** "Why does X happen?", "When choose X over Y?", "What breaks if…?". Definitions only for core vocabulary.
6. **Cloze** for facts inside context, one deletion per idea. No trivial clozes (blank of ≤ 2 characters, a number alone, a label such as "Step 3" while the content stays visible, or a blank whose text is visible elsewhere on the card). No over-cued sequences (most of a list visible, a quarter or less blanked).
7. **Analogies** in a separate field, 1–2 sentences, accurate only: about 15–35 % of technical cards, 20–30 % of general-education cards.
8. **Contrast cards** for every commonly confused pair ("Liveness vs readiness probe: key difference?").
9. **Redundancy yes, duplication no:** same fact from two directions is fine; the same question twice is not.
10. **Anchors, not catalogues:** 1–3 canonical works or people per movement.
11. **Images:** no downloaded or copyrighted images. Hand-drawn SVG (≤ 20 KB, about 600×400, dark strokes, a little colour, legible on white), saved as `media/<prefix>_<name>.svg`; 0–15 per deck where a picture carries the idea.

### Deck structure

- Organise by concept, not by book. Merge decks when the topic is the same and only the source differs.
- 4–12 concept subdecks named `Deck::01 Topic`, ordered from fundamentals up (or chronologically).
- New decks: 150–220 notes in 8–12 subdecks.
- Exam labels go in `source` or tags, not in the deck tree.
- Shared note types and one stylesheet (light and dark mode): Basic (Front, Back, Image, Analogy, Extra, Source, optional Reverse) and Cloze (Text, Image, Analogy, Extra, Source).
- **Preserve note identifiers (GUIDs)** on every card descended from an original, so re-imports update in place and keep review history. On a split the first part keeps the GUID; on a merge keep one of the two. Never invent GUIDs.
- **Ownership boundaries** between decks prevent cross-deck duplicates (for example: kernel mechanisms in the Linux deck, Kubernetes objects in the Kubernetes deck; reconciliation pattern in Platform Engineering, Go controller code in the Go deck). Resolve each cross-deck duplicate by keeping it in the owning deck and logging the decision.

### Pipeline

`.apkg` → normalise to one JSON per deck (the editable source of truth) → review passes → validator (0 errors) → build `.apkg` → import. Passes: map the area, combine and split, best practices, analogies, signal filter; later, product-content review, abbreviation expansion, simplification. Every pass appends to a per-deck changelog (merges, deletions with a reason, split count, analogies added); a repo-level summary lists totals and every corrected technical error with its source.

## 6. Playbook B: first-principles knowledge bases

Built three times (Computer Science, Medicine, Mathematics) with the same method.

- **Shape:** 16 numbered layers (00–15) in topological order of the dependency graph, foundations at the bottom, application and the field in society at the top. Two twin roots (00 and 01) with one narrow, documented upward exception. Directories are parents with a `README.md`; leaves are single files.
- **Choosing the top level:** compare about six candidate structures (foundational ladder, the field's official classification, a structural scheme, curriculum branches, unifying languages, history), state strengths and weaknesses, choose a hybrid, record a "why this order and not another" table, and use the official classification as the coverage check.
- **Leaf template:** Essence (one paragraph) → Core tenets (5–9, each with the mechanism or proof idea and what breaks without each assumption) → Key concepts table → How it fits (below, above, siblings) → Common misconceptions (2–4) → Go deeper (2–4 canonical sources you are sure of).
- **Parent and layer READMEs:** how the children fit together (table plus narrative), connections to every sibling, connections across layers, cross-cutting threads; layer READMEs add "Why this layer sits here".
- **Lengths:** leaves 500–1,100 words; parent READMEs 400–900; layer READMEs 600–1,200. Dense, not long.
- **Edges:** every file states "Builds on" (downward only, no cycles) and "Enables". A related higher-layer idea goes in the body or in "Enables", never in "Builds on".
- **Cross-cutting index:** about 18 principles traced bottom-up through every layer, each with a "When it misleads" note and a closing table of tensions.
- **Essence test:** if you forgot this, would you misunderstand the topic? Then it is a tenet. Otherwise cut it.

## 7. Method for large multi-agent content jobs

1. **Plan file first, then go:** don't wait for approval of the plan. Goal, structure options with trade-offs, decision, file conventions, process, lessons, "what was done" table and known limits. Update it as passes complete.
2. **Fix the full path list** before writing, so cross-links can be written before their targets exist.
3. **Briefs per role** (writer, reviewer, abbreviation reader and writer, product reviewer, composer): the reader, the rules, a template, output files only, "don't build, don't commit, don't touch other files", and a short final report format (counts, doubtful claims, taxonomy suggestions; never paste files).
4. **Parallel agents with ownership:** one agent per layer or per pair of subdecks; a composer merges, deduplicates and adds bridge and contrast cards.
5. **Mechanical checker** for everything a script can see: missing or extra files, sections, broken links and anchors, upward links, cycles, length, notation, answer length, schema, identifier preservation. Iterate to 0 problems. Heuristic flags are leads, not verdicts.
6. **Separate review pass** by different agents: web-verify every number, date, attribution and citation; tighten hypotheses; write the new leaves the drafts revealed; strengthen connections; report contradictions in other agents' files instead of editing them.
7. **Integration:** cross-unit duplicate detection, index, coherence audit of the top-level READMEs as one story, counts updated in every README.
8. **Two-stage passes for subtle edits:** a read-only reader agent measures the problem and proposes a map; a writer agent verifies the map and applies it with a script, then re-reads a random sample of about 30 changed items.

## 8. Lessons learned in this project

- **Rate limits interrupt agents mid-pass.** Commit and push work in progress often so nothing is lost; resume from the files on disk, not from memory.
- **Writers overrun lengths.** The checker must warn on length, and count only tokens with a letter or digit so table pipes and arrows don't inflate the count.
- **Writers list related topics as prerequisites.** Enforce "Builds on points down" mechanically (`UPWARD`) and check for cycles (`CYCLE`).
- **Gaps found by writers become new leaves in the review pass,** after the taxonomy is amended, never as ad hoc files.
- **Links to planned but unwritten files are not errors** during parallel writing; report the missing file once.
- **Abbreviation expansion can leak the answer** on a flashcard. Expand in the back, outside the cloze, or in `extra` instead.
- **Fact corrections need a source,** and a source read only through search summaries is marked as such so a human checks it.
- **Fast-moving facts go stale:** AI capabilities, record bounds, Kubernetes deprecations, drug approvals and prevalence figures carry a year and get rechecked on each revision.
- **Clinical doses and protocols are deliberately left out** of the Medicine tree; that is where a knowledge base is least trustworthy.
- **Generated caches:** run Python with `-B` so `__pycache__` doesn't end up in git.
- **Scripts over hand edits** for bulk JSON changes: load, modify by identifier, dump with `indent=1, ensure_ascii=False`, validate.
- **README counts drift** after every pass; recount from the data before committing.

## 9. Git and delivery

- Work on one feature branch; push with `git push -u origin <branch>`, retrying only network errors with backoff.
- Commit and push work in progress often during long jobs ("(work in progress)" in the subject); make a clean final commit when a job is done.
- Commit subjects name the area and the outcome, for example `Math: review of layers 11 and 12, two new probability leaves` or `simplify(<Deck>): 3 edited, 0 split, 0 deleted, 12 added`.
- Merge to main only when I say so. No pull request unless I ask.
- Every job leaves behind its plan, its briefs, its checker and its changelogs in the repository, so the next session (or another provider) can continue.
