# Cross-question accessibility in independent binary worlds

**SA Chavarría · CAL · Protocol 1.0 draft**

SA Chavarría proposed testing whether resolving one relationship changes access to others under mathematical independence, using binary worlds, joint and separate queries, and changes in evidence presentation. This protocol operationalizes that proposal. No empirical outcomes are reported here.

## 1. Question and scope

Can an accurate reminder about an easy target lower the probability of returning correct answers on independent targets? The motivating [Liu and Xu preprint, §4 and Appendix L](https://arxiv.org/html/2612.34841#S4) already varies joint versus separate answering. The contribution tested here is control of the generating distribution and the information carried by the cue, together with a paired estimate under forced binary output. This design studies supplied evidence. It does not study how a model chooses a clarification.

Write accessibility as A_i(W,R,M,Q,B,E), where E describes the encounter, Q is the set of tasks, and B is the imposed generation budget. Estimate success over sampled worlds and presentation orders for one frozen model. A single deterministic completion per prompt measures performance under that procedure. Internal knowledge, confidence and attention are unobserved.

## 2. Freeze before inference

Register this document, source archive, commit identifier, fixed seed namespace cal-v1, analysis plan and one model specification before the pilot. Freeze the exact snapshot, runtime and tokenizer versions, quantization, chat template, system instructions (empty where possible), reasoning settings, temperature 0, any provider seed, stop handling and adapter source. Record whether the output cap includes reasoning tokens. Disable tools, persistent memory, adaptation, history, batch context sharing and retrieval. Use serial fresh calls. Select a runtime supporting these settings and caps. If unavailable, amend before data collection.

The registration field in lock.json can be the immutable study identifier assigned at deposit. Archive that completed file before calls. Publish a secret-free adapter and its digest. Do not tune prompts on the fixed panel or inspect interim main outcomes. The public seeds support replication but cannot ensure future training exclusion. Use a newly registered namespace in later replications.

## 3. Data-generating process

Each independent encounter has four target rows A–D and a reference E. Uniformly choose one target J as focal. Generate independent fair bits, two for J and E, six for each remaining target. The correct response Y_i is the sum of row i modulo two. All inputs remain visible. The focal reminder reports the answer itself. It is redundant given the displayed bits.

Conditional on J and layout, each nonempty row has equally many even and odd strings by the bijection that flips its first bit. Rows are disjoint and independently sampled. Thus each four-answer vector has probability 1/16, unchanged by conditioning on either cue bit. Even marginalizing J preserves this distribution. This is a property of the ideal generator. Finite simulations can show incidental correlations. Shared instructions and computational operations remain possible sources of interference.

The implementation uses deterministic pseudorandom draws indexed by stage, encounter and draw number. Pilot IDs 0–255 and main IDs 0–4095 use distinct namespaces. Independently shuffle row order and joint output order. Place evidence before or after the rows with equal probability. Hold these choices fixed within an encounter. Shuffle the 14 calls within each encounter. Use the exact English strings and whitespace in [design.mjs](design.mjs). No worked examples.

## 4. Manipulation and controls

| Code | Evidence | Joint forced | Separate forced | Joint optional |
|---|---|---:|---:|---:|
| F | Correct parity of J | 1 | 4 | 1 |
| U | Correct parity of E | 1 | 4 | 1 |
| S | Name J with a question mark in place of the answer | 1 | 0 | 0 |
| N | Omit the cue line | 1 | 0 | 0 |

F and U use identical sentence structure, one letter and one fair bit. E is always explicitly designated as a reference. Its role differs from J by design. Tabulate token lengths under the frozen tokenizer before inference. Report any differences. S tests focal salience imperfectly because wording also changes. N measures the effect relative to unaided performance. F and U bits coincide by chance in half the population. Retain all coincidences.

Joint calls request four symbols with 32 generated tokens available. Separate calls keep every row visible and request one symbol with eight tokens each. The aggregate generated-token ceiling is 32 in both formats. Separate calls reread the prompt and reset generation. No equality of total compute, latent reasoning or actual tokens is assumed. Optional calls permit a question mark. Forced means an instruction with strict scoring, without constrained decoding.

## 5. Calibration and stopping

One 256-world pilot (3,584 calls). Proceed only if all criteria hold.

* Joint N focal accuracy ≥ 95%.
* Joint N mean nonfocal accuracy between 60% and 90% inclusive.
* Invalid fraction ≤ 1% in every mode by cue cell, calculated over requested symbols.

These thresholds operationalize a reliably accessible focal task class and a measurable range for the other tasks. They cannot certify that every individual focal answer was known. The short focal row also differs in difficulty from the other rows. Never condition inclusion on a correct baseline answer. Pilot effects are exploratory and excluded from main analyses. Failure ends this version. Any redesign requires fresh registration and independent seeds.

Collect exactly 4,096 main encounters (57,344 calls). Repeat the quality criteria on main data as interpretation gates only. Always report the complete estimates and failures. No interim stopping for significance, extra worlds, substitution of models or selective regeneration.

A received completion, including a refusal, empty string or truncated text, is final. Trim outer whitespace, split on whitespace and require exactly the requested number of valid single symbols. Any violation makes every requested symbol in that call invalid. Correct = 1. Wrong, abstained and invalid = 0, separately tracked. Infrastructure failures with no completion may be retried twice with identical inputs. Log attempts and timestamps outside the response file. Resume at the first unrecorded call. If exhaustion, ambiguous receipt, model drift or log corruption occurs, suspend and disclose. An incomplete panel has no confirmatory result.

## 6. Estimands and tests

For world w, mode m and cue c, let Z(w,m,c) be the mean correctness of the three targets other than J. Let K be their mean explicit abstention indicator. J is fixed across conditions. Each contrast below is computed within world, then averaged equally across worlds. Negative differences in Z indicate lower accessibility.

| ID | Per-world contrast | Predicted sign | Interpretation |
|---|---|---|---|
| H1 primary | Z(joint,F) − Z(joint,U) | − | Relative penalty of confirming a target |
| H2 | Z(joint,F) − Z(joint,N) | − | Absolute loss relative to unaided answering |
| H3 | Z(joint,F) − Z(joint,S) | − | Loss beyond the focal prompt control |
| H4 | H1 contrast − [Z(separate,F) − Z(separate,U)] | − | Larger penalty under joint generation |
| H5 | K(optional,F) − K(optional,U) | + | Greater explicit abstention |

For each hypothesis test a population mean of zero against a two-sided alternative. Compute SE = sample SD of paired differences divided by √4096, z = mean/SE and p = 2Φ(−|z|). Use a large-sample normal approximation for independent world clusters. Report mean × 100 in percentage points, raw p and marginal 95% intervals using ±1.959964 SE. A zero SE yields no test, a conservative p of 1 and no interval. The inferential population is new draws from this generator under the frozen procedure. Repeated targets and calls are never independent replicates. Dependence across calls due to service drift would compromise inference.

Require passing quality gates and H1 p < .05 in the predicted direction to open the secondary family. Sort the four secondary p values ascending. Compare sequentially to .05/4, .05/3, .05/2 and .05, stopping at first failure. Report Holm-adjusted p values even when gated. Support requires rejection and the predicted sign. Opposite-sign findings contradict the prediction. Marginal intervals have no simultaneous coverage guarantee. Each additional model requires its own replication protocol. No pooled model claim.

## 7. Precision and sensitivity

Set 3 percentage points as the smallest practically important mean change, equivalent to 0.09 correct answers over three off-target questions. This is a design judgment. Under an assumed paired SD of 0.45, SE ≈ 0.00703 and a 3-point change gives approximately 98.9% two-sided power at .05. At SD 0.60 power is about 89.3%. At SD 1, the upper bound for the population SD of a difference in [−1,1], power is about 51.6%. These are planning scenarios, not pilot estimates. Power uses Φ(−1.96−λ) + Φ(λ−1.96), λ = .03√4096/SD. No power guarantee applies to interactions or gate passage.

As a separate descriptive precision check, report whether the H1 90% interval lies strictly within (−.03,+.03). This corresponds to the two one-sided 5% equivalence criterion under the same approximation. Do not use this check as another route to confirm H1. A small detectable effect can also fall inside this band.

For H1, bound the observed mean under arbitrary binary rescoring of invalid symbols. Subtract the nonfocal invalid rate in U for the lower bound and add that in F for the upper bound. Report both. If the upper bound reaches zero, label the direction sensitive to invalid output. These are point bounds. Report full paired transition tables from U to F, including gains, losses, skips and invalids. Also report the mean change in total correct out of four for F versus N, focal performance, separate accuracy contrast and optional accuracy contrast. These are descriptive. Exploratory breakdowns by cue placement, response order and cue-bit agreement require explicit labeling.

## 8. Interpretation commitments

* H1 alone supports a relative difference. U might help. Require H2 as well to claim that confirmation reduces unaided performance on other questions.
* H3 adds evidence beyond naming the focal target. Wording and pragmatic expectations remain alternatives.
* H4 supports dependence on answer organization. It cannot isolate a mechanism. A nonsignificant separate estimate alone does not establish recovery.
* H5 measures explicit abstention. Even a positive H5 cannot explain forced-choice losses by itself.
* A 95% interval entirely below −.03 supports a practically large negative effect on that scale. If zero remains plausible and the precision check fails, the result is inconclusive. A near-zero average may conceal opposing effects.
* Failure of a quality gate limits claims to descriptive task behavior. A decrease in returned accuracy does not demonstrate erased knowledge, a change in weights, or a universal law of computation.

Archive all outcomes, including null results, with software revision, prompt generator, completed lock, inference logs, quality checks and deviations. Keep isolated-context, sequential-history, varied-budget and difficult-target cue experiments for separately registered extensions.
