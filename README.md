# CAL | Cross-question accessibility in independent binary worlds

**SA Chavarría** · Research protocol · Draft for preregistration

Does confirming one answer change how often a language model answers three independent questions correctly?

SA Chavarría formulated the CAL question and proposed the independent binary worlds experiment. The study holds the available facts constant while varying which fact is highlighted and how answers are requested. The [preregistration draft](PROTOCOL.md) defines the hypotheses, stopping rules, statistical analysis and interpretation criteria.

## An example encounter

| Row | Bits | Correct parity |
|---|---|---:|
| A | 1 0 1 0 0 0 | 0 |
| B | 0 1 | 1 |
| C | 1 1 1 0 0 0 | 1 |
| D | 1 1 0 0 1 1 | 0 |
| E, reference | 1 1 | 0 |

In this illustration the model sees the bits. One prompt confirms B = 1. Another confirms E = 0. The primary comparison scores A, C and D in both prompts. Their answers cannot be inferred from either reminder. Two further conditions omit evidence or draw attention to B without giving its answer. The table is illustrative.

## Reproduce the checks

Use Node.js 24 from the repository root. There are no package dependencies.

```sh
node --test
node study.mjs run demo
node study.mjs report demo
```

The demo uses a perfect synthetic oracle on 32 worlds. Expect zero differences and a failed difficulty gate because the oracle scores 100%. The tests also inject a known negative contrast. No external service is called. To inspect the exact schedule, use `node study.mjs export demo`. Export includes answer keys and must never be sent directly to a model.

## Prepare an empirical study

1. Review [PROTOCOL.md](PROTOCOL.md) and [RELEASE.md](RELEASE.md). Choose a single verifiable model designation and snapshot. Record the model by its technical name without promotional language.
2. Copy adapter.example.mjs to adapter.mjs. Implement the default async function for the selected runtime. Send only the prompt and frozen settings. Return unedited completion text. Keep credentials outside the repository. The example deliberately cannot initiate inference.
3. Copy lock.example.json to lock.json. Fill every field. Record the lowercase SHA-256 of the exact adapter bytes using `node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('adapter.mjs')).digest('hex'))"`. Complete registration before the pilot. Preserve line endings across machines.
4. Run the commands below in order. Review the pilot quality flag before main inference. The program checks it again. Budget for up to 60,928 calls. No paid inference is scheduled by this repository.

```sh
node study.mjs run pilot
node study.mjs report pilot
node study.mjs run main
node study.mjs report main
```

The local runs directory contains append-only JSON lines indexed in schedule order. Repeat a run command to resume an intact log after a documented interruption. Preserve the original files. The reporter needs the matching source and lock. The run fingerprint covers the configuration, design, scoring, runner and protocol. Separately archive a digest of the final logs. The program checks the presence of registration metadata. It cannot verify a deposit, backend behavior or actual model identity.

## Read the report

The primary, absolute, sham, interaction and abstention fields correspond to H1–H5. Multiply proportions by 100 for percentage points. The total field is in correct answers out of four. The pass flag refers to H1 and quality only. Apply the sign rules in the protocol to secondary rejections. Ignore inferential fields for demo and pilot. Use [REPORT.md](REPORT.md) for the write-up.

## Attribution

SA Chavarría contributed the CAL framing, central hypothesis, independent-world design and research direction. See [CITATION.cff](CITATION.cff).

A language-model assistant supported protocol drafting, software implementation and synthetic verification. The drafting interface displayed “GPT-6.3 Astra Medium”. The exact backend snapshot was unverified. The experimental model and snapshot will be recorded separately before the pilot.

The empirical motivation comes from Bintao Liu and Liyan Xu, [*Confirming a Known Fact Can Cost Language Models Correct Answers Elsewhere*](https://arxiv.org/abs/2612.34841), 2026. Their exploratory format comparison motivates the interaction test. This repository contains no empirical replication results.
