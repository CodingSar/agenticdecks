# Doubts about the source text

Points in the knowledge bases that the slide writers questioned. The source files are unchanged; the slides use the wording in the last column.

| File | What it says | Why it is in doubt | On the slides |
|---|---|---|---|
| `cs/01` `induction-and-recurrences.md` | "All horses are the same colour" illustrates a missing base case | Its base case holds; the step from 1 to 2 breaks, as the same sentence says | Example not used |
| `cs/01` `relations-and-orders.md` | Comparison sorting "requires a total order" | The same file says a strict weak order is enough | Not mentioned |
| `cs/01` `statistical-inference.md` | Many tests "guarantee" some false positives | Its own figure for 20 tests is a 64% chance | Likely, not certain |
| `cs/02` `kolmogorov-complexity.md` | The count bounds strings compressed by "k or more" bits | Off by one: it bounds strings compressed by more than k bits | More than k bits |
| `cs/03` `timing-and-power.md` | "Builds on" does not list hardware description languages or FPGA and ASIC | Both of those files say they enable it | Divider shows it unconnected |
| `cs/07` `file-system-implementation.md` | A random 4 KiB disk read is "about a thousand times slower per byte" | Its own figures (5 to 10 ms, 100 to 250 MB/s) give about 120 to 610 times | "Hundreds of times" |
| `cs/08` `layering-and-the-end-to-end-principle.md` | QUIC was "invented in 2021" | 2021 is the standard; `udp-and-tcp.md` cites a 2017 deployment paper | No date |
| `cs/05` approximation algorithms | Guarantees are "floors, not predictions" | For minimisation a ratio is a ceiling on the cost | "Worst-case promise" |
| `cs/15` `law-privacy-and-policy.md` | The General Data Protection Regulation applies to "anyone processing data of people in the EU" | Too broad: Article 3 sets conditions for organisations outside the EU | "Can also reach" organisations outside the EU (notes) |
| `cs/09` `isolation-levels.md` | MySQL InnoDB Repeatable Read is "implemented with snapshots" | Incomplete: writes act on the latest committed row, so it does not prevent lost updates as Snapshot Isolation does | States the difference |
| `cs/09` `02-storage-and-indexing/README.md` | Rates the space cost of a Log-Structured Merge-tree as "medium" | The topic file says levelled compaction wastes little space; it depends on the compaction strategy | Explains it per strategy |
| `cs/13` `training-at-scale.md` | Credits the loss formula E + A/N^α + B/D^β to both Kaplan et al. and Hoffmann et al. | It is the form of Hoffmann et al. (2022); Kaplan et al. (2020) fitted a different one | Credited to Hoffmann et al. |
| `cs/13` `generative-models.md` | A diffusion network predicts "the noise added at each step" | Its own formula predicts the total noise mixed into the clean data at step t | Follows the formula |
| `cs/13` `evaluation-and-experimentation.md` | Recall is measured "of true positives" | Should be "of actual positives", as its own table says; "true positives" has another fixed meaning | "Of actual positives" |
| `math/01` `the-axiom-of-choice.md` | The Banach–Tarski pieces "cannot be measured" | Some pieces can be measurable (in the five-piece version one can be a single point); not all of them can | "5 pieces, not all with a volume" |
| `math/06` `the-derivative-and-the-mean-value-theorem.md` | exp is "the function equal to its own derivative" | True only up to a constant factor; the condition value 1 at 0 singles it out | Not repeated |
| `math/04` `linear-systems-and-rank-nullity.md` | A solvable system with more unknowns than equations "has infinitely many solutions" | Only over an infinite field; over a finite field the number is finite, though more than one | Avoids the claim |
| `math/04` `02-determinants-and-eigenvalues/README.md` | The dominant eigenvalue of non-negative matrices is "real, simple and comes with a positive eigenvector" | Needs an irreducible matrix, as the topic file says (the identity matrix is a counterexample) | Follows the topic file |
| `math/04` `the-spectral-theorem.md` | For symmetric matrices there is "no numerical fragility" | The eigenvalues are stable, but eigenvectors of close eigenvalues are not | Claims stability for eigenvalues only |
| `math/11` `martingales.md` | Doubling in roulette "has the same structure" as the walk stopped at 1, whose mean waiting time is infinite | For doubling the mean waiting time is finite (2 rounds in a fair game); the unbounded stakes are what fails. Roulette is also not a fair game | Names the unbounded stakes |
| `math/10` `linear-systems` topic, Essence | "Near an equilibrium every smooth system looks linear" | Needs a hyperbolic equilibrium (no eigenvalue on the imaginary axis), as `stability-and-phase-portraits.md` says | States the condition |
| `math/10` `nonlinear-pdes.md` | Fujita's result is given for p below and above 1 + 2/n | The critical case p = 1 + 2/n is missing; solutions blow up there too | Follows the source |
| `math/13` `godels-incompleteness-theorems.md` | "No sentence is unprovable in every consistent effective theory" | False for contradictions; it needs "no true sentence" | Avoids the claim |
| `math/13` `README.md` | "Any consistent theory strong enough for arithmetic leaves some true statements unproved" | Needs "effectively axiomatised"; the set of all true sentences of arithmetic is a counterexample | States the condition |
| `math/12` `elliptic-curves.md` | Places the Sato–Tate remark beside y² = x³ − 2 | That curve has complex multiplication, so the law, which the text rightly limits to curves without it, does not cover it | Shows the law for y² + y = x³ − x² |
| `medicine/00` `scale-and-allometry.md` | A mouse burns energy per kilogram "roughly ten times faster than a human" | The file's own formula, 70 · M^0.75, gives about 7 | Uses 7 |
| `medicine/00` `acids-bases-and-buffers.md` | Aspirin is "uncharged in the stomach and absorbed there" | Most absorption is in the small intestine, because of its area | Says only that it can cross there |
| `medicine/00` `mechanics-and-materials.md` | "A dilated heart is a muscle past its optimum" | Doubtful: the heart hardly works beyond its optimal length; weak contraction and higher wall stress explain failure better | Leaves it out |
| `medicine/00` `waves-sound-light-and-radiation.md` | Ionising radiation breaks bonds and causes cancer; "everything else does not" | Ultraviolet light below the ionisation threshold damages DNA and causes skin cancer | Names ultraviolet in the speaker notes |
| `medicine/01` `information-signals-and-noise.md` | A move from 1% to 2% may have a larger likelihood ratio than one from 50% to 95% | The ratios are about 2 and 19, so it cannot | Leaves it out |
| `medicine/01` `information-signals-and-noise.md` | Averaging n repeats improves the signal-to-noise ratio by √n | √n holds for amplitude; the file defines the ratio as power, which improves by n | Says noise amplitude |
| `medicine/01` `feedback-and-control.md` | With a gain of 2–4, a 50 mmHg drop becomes "~10–15 mmHg" | The file's own formula gives 10–17 | Uses 10–17 |
| `medicine/03` `senescence-and-telomeres.md` | 50 divisions at 50–100 base pairs each use up the telomere | That removes 2.5–5 kb of 10–15 kb, so average length alone does not explain the stop | Does not derive the limit from average length |
| `medicine/03` `mitosis-meiosis-and-chromosome-segregation.md` | Meiosis works "by two reductions and one shuffle" | Only meiosis I halves the chromosome number | Says one halving |
| `medicine/04` `congenital-malformations-and-teratogens.md` | After week 8 insults affect growth, not form | `sex-determination-and-differentiation.md` has the outer genitals forming until week 12 | Shows the exception |
| `medicine/08` `diseases-of-aging-and-degeneration.md` | Losing 1 mL/min a year after 40 halves kidney clearance at 80 | That leaves about 60–67% | Leaves it out |
| `medicine/08` `oncogenes-tumour-suppressors-and-genomic-instability.md` | Imatinib is "curative" | It usually controls the leukaemia; most patients stay on treatment | Leaves it out |
| `medicine/08` `etiology-pathogenesis-and-natural-history.md` | Statins do not touch the origin of the plaque | `atherosclerosis.md` gives lipoproteins as the cause, which statins lower | Leaves it out |
| `medicine/02` `bioenergetics-atp-and-redox-carriers.md` | A displacement of 10^8 gives −50 to −60 kJ/mol | RT ln 10^8 is about 48 kJ/mol | Uses 10⁸ to 10¹⁰ |
| `medicine/02` `dna-replication-and-repair.md` | "Three layers of checking, each removing about 99%" | Fits two layers; base pairing is the starting accuracy | Shows pairing plus two checks |
| `medicine/02` `amino-acid-and-nitrogen-metabolism.md` | Protein restriction for hepatic encephalopathy | No longer advised | Leaves it out |
| `medicine/05` `vascular-and-lymphatic-architecture.md` | Varices bleed because they carry "arterial-scale pressure" | Portal hypertension stays far below arterial pressure | Says pressure backs up |
| `medicine/05` `biomechanics-of-the-musculoskeletal-system.md` | Gives the hip under third-class levers | The joint lies between muscle and weight, so it is first-class | Draws a seesaw |
| `medicine/07` `tolerance-and-self-recognition.md` | Half to three-quarters of thymocytes bind self dangerously | Most thymocytes die because they bind too weakly | Shows weak binding as the larger loss |
| `medicine/07` `barriers-and-pattern-recognition.md` | The adaptive system has ~10^11 receptors | `t-cells.md` gives 10^7 to 10^8 distinct receptors | Gives no number |
| `medicine/07` `transmission-and-the-chain-of-infection.md` | Immune threshold for measles ~95% at R0 12 to 18 | 1 − 1/R0 gives 92 to 94% | Says over 90% |
| `medicine/10` `systematic-reviews-and-meta-analysis.md` | Three trials pool to 0.85 (0.72–0.99) | Weighting them by precision gives 0.84 (0.69–1.03), which does not exclude chance | Uses its own illustrative trials |
| `medicine/10` `systematic-reviews-and-meta-analysis.md` | Unpublished antidepressant trials "reversed" the effect | As far as known they made it smaller, not opposite | Leaves it out |
| `medicine/10` `screening-principles-and-biases.md` | Five-year survival rises "from 100% of patients dying" to 100% surviving | Means from 0% to 100% | Shows it as a timeline |
| `medicine/11` `clinical-chemistry-and-reference-ranges.md` | Clotting factors have a half-life of hours | True of factor VII; others last days | Leaves it out |
| `medicine/09` `biologics-and-advanced-therapies.md` | Rituximab works "against CD19-positive B-cells" | Rituximab binds CD20; CD19 is the usual target of engineered T-cells | Leaves it out |
| `medicine/09` `fluids-nutrition-and-blood-products.md` | Plasma is a quarter (~3 L) of the fluid outside cells | 3 L of 14 L is 21% | Uses 21% |
| `medicine/14` `frailty-multimorbidity-and-polypharmacy.md` | Maximal heart rate and other reserves fall by about half between 30 and 80 | Maximal heart rate falls by about a quarter, as far as known | Gives no number |
| `medicine/14` `neurodevelopmental-personality-and-eating-disorders.md` | Anorexia has the highest mortality of any psychiatric disorder | Opioid dependence is probably higher, if counted as one | Leaves it out |
| `medicine/14` `fertility-contraception-and-menopause.md` | Emergency contraception delays ovulation "or prevents implantation" | Holds for the copper device; for the tablets it is disputed | Leaves it out |
| `medicine/15` `health-informatics-and-artificial-intelligence.md` | About nine false sepsis alarms for every true one | At 90% and 90% with 1% ill it is 99 to 9, so eleven | Uses eleven |
| `medicine/15` `03-populations-and-the-future/README.md` | A tenfold gap in child mortality between countries | Check against the numbers in `global-health-and-pandemics.md`, which suggest a wider gap | Leaves it out |
| `decks` `Kubernetes` | IPVS mode is presented as the faster alternative to iptables | Probably dated: nftables is its successor | Leaves it out |
| `decks` `Networking` | A BGP keepalive of 60 s with a hold time of 90 s | Unusual: keepalive is normally a third of the hold time | Uses only the 90 s |
| `medicine/12` `02-pulmonology/README.md` | Vascular disease "perfuses alveoli that are empty (dead space)" | The wrong way round: dead space is air without blood | Show air reaching the alveolus and no blood |
| `medicine/12` `electrolyte-and-acid-base-disorders.md` | About 60 mmol of potassium is in the plasma | That is the whole extracellular fluid; plasma alone holds roughly a quarter of it | Leave it out |
| `medicine/12` `skin-cancer-and-skin-infections.md` | Roughly 60,000 skin-cancer deaths a year, most from melanoma | Looks like melanoma alone; other skin cancers add a similar number. Not looked up | Leave it out |
| `medicine/13` `trauma-and-haemorrhage-control.md` | Bone gives way before ligament in the young, ligament before bone in the old | Looks reversed for the old, whose thinned bone usually breaks first | Leave it out |
| `medicine/13` `the-ear-hearing-and-balance.md` | The inner-ear window is twenty times smaller than the eardrum | The usual figures, 55 and about 3 square millimetres, give 18 | Leave it out |
| `medicine/13` `triage-and-the-abcde-approach.md` | Brain damage within about four minutes of arrest | `resuscitation-and-cardiac-arrest.md` says four to six | Use four to six |
