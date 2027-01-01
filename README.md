# Crossword engine that learns

Two agents. The **creator** turns one day of news into a 9×9 crossword with exactly 8 connected words. The **player** solves it three times, as a sports fan, an entertainment fan and a current affairs fan. After every round the creator reads how the three personas played and updates itself, with no human step in between.

Target: each persona solves 5 or 6 of the 8 words.

## Run it

Requirements: Node.js 22.15 or newer, pnpm, Python 3 (only for the official checker).

```bash
pnpm install
```

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Where to get it |
| --- | --- |
| `GUARDIAN_API_KEY` | Free key from https://open-platform.theguardian.com/access/ |
| `OPENAI_API_KEY` | Key from https://platform.openai.com/api-keys |

One command runs all five training rounds and then the three final puzzles:

```bash
pnpm start
```

By default the final run covers the three days ending yesterday and training covers the five days before that. To pin the dates:

```bash
pnpm start --final-end 2026-12-31
```

Other commands:

| Command | What it does |
| --- | --- |
| `pnpm train` | Only the five training rounds |
| `pnpm final` | Only the three final puzzles, using the saved creator |
| `pnpm check` | Runs the official `check_puzzle.py` on the three final puzzles |
| `pnpm check:all` | Runs it on the sample puzzle, the five training puzzles and the final puzzles |
| `pnpm simulate` | Offline check of the learning loop against five sample players; needs no API key |
| `pnpm test` | Unit tests plus an offline end-to-end run with fake news and a fake model |
| `pnpm typecheck` / `pnpm lint` | Static checks |

A full run makes about 110 model calls (48 by the player, plus a repeat only when a first reply is empty) and takes 30 to 40 minutes on a low rate-limit tier. The client reads the provider's rate-limit headers and waits for the per-minute token budget instead of failing. Model responses and news are cached in `.cache/`, so an interrupted run resumes where it stopped and a repeated run is identical. Delete `.cache/` to force fresh calls.

## What comes out

| File | Content |
| --- | --- |
| `output/puzzles/final-1.json` … `final-3.json` | The three submitted puzzles, with each persona's play |
| `output/improvement-log.md` | One entry per training round: words solved per persona and what the creator changed |
| `output/improvement-log.json` | The same log as data |
| `output/final-report.md` | Summary of the final run |
| `output/simulation.md` | Result of `pnpm simulate` |
| `output/creator-state.json` | The trained creator: solve-rate tallies and the clue-writing playbook |
| `output/rounds/round-N.json` | Each training puzzle in the same format, plus `round-N.insights.json` |
| `docs/one-page.md` | Key choices, what was rejected, what the creator learned |
| `docs/earlier-runs/` | Logs of four earlier runs, each with a note on why it was abandoned, stopped by a quota or superseded |

## How the creator works

1. **News.** The Guardian Content API returns that day's articles with full text. Five articles are picked per persona topic (cricket, football and other sport; film, music and celebrity; politics, business and tech) plus four from other sections.
2. **Clue writing.** One model call per topic drafts three clues per article: one whose answer is printed in the headline and two whose answers appear only in the body.
3. **Screening, in code.** A draft is dropped unless the answer is a single word that really appears in the article, is 3 to 9 letters, is not filler, and is not given away by the clue (the same rule `check_puzzle.py` applies).
4. **Closed-book check.** The creator's own model then tries every body-only clue without the article, seeing only the headline, the length and the first letter. A clue it gets right leaks, so it is classed `hinted`; a clue it cannot get is `deep`, meaning only someone who read the article should solve it. Clues whose answer is in the headline are `headline`.
5. **Judging.** A typed decision call scores every surviving clue: is it supported by the article, does it point to one answer, how appealing is the answer. Unsupported or vague clues are dropped. It also records an opinion of how guessable the clue looks, kept in the puzzle file for comparison only.
6. **Planning the mix.** The creator holds a solve-rate estimate for each reader type (read the article or saw only the headline) and clue class. For every possible mix of 8 words it computes each persona's exact chance of landing on 5 or 6, including the persona's miss limit, and ranks the mixes.
7. **Building the grid.** A backtracking search picks words from the pool to match the best mix and lays them out, crossing only at shared letters and never forming a stray word. The result is re-read with a port of the official checker before it is accepted.

## How the player works

Each persona gets the first 350 words of the five articles on its own topic and only the headlines of everything else. It never receives the grid letters or the answers: the referee (`PlaySession`) holds the answer key and returns only right or wrong, then reveals crossing letters of solved words. A persona answers what it can, most confident first, then looks once more at what is left with the new crossing letters, and finally leaves blanks. An answer that does not fit the squares is never written in; the persona is told it did not fit. A first reply with nothing that fits is asked for once more. Misses in a row are counted against the persona's limit (3, 4 or 6) and play stops there.

The player is a different model from the creator, is stateless and is never changed.

## How the creator improves

After each round, with no human input:

1. **Read the play.** Every word becomes solved, missed or never reached, per persona.
2. **Diagnose.** A typed decision call labels each miss: fact never read, vague clue, near miss or obscure answer.
3. **Update solve rates.** Attempted words update a Beta-style tally per persona, reader type and clue class, partially pooled across personas. Words a persona never reached are left out, because giving up says nothing about that clue.
4. **Rewrite the playbook.** The creator model reads the play log and returns a revised list of at most six clue-writing rules, which are injected into the next round's clue-writing prompt.
5. **Re-plan.** The next puzzle's word mix is recomputed from the new rates.

The improvement log records the before and after of each of these.

A learned rule can never override the puzzle format. The clue writer is told that the fixed rules win over any lesson, the reflection step is told the hard limits, and it is shown how many of the last round's drafts its own checks threw away and why, so a lesson that damages the clue pool gets rewritten in the next round. `docs/one-page.md` explains the failed run that led to this.

## Sample cases to check

Three checks run without any API key.

1. **Puzzle format.** `pnpm check:all` runs the official checker on the assignment's sample puzzle and on every puzzle this engine produced.
2. **Rules and pipeline.** `pnpm test` runs 32 tests: grid layout and numbering, the port of the checker against the sample puzzle and broken variants of it, the referee's give-up rule, clue screening (including a clue that quotes its own headline), the closed-book check, the forecast maths, the learning simulation, and a full five-round run plus final run on fake news with a fake model whose puzzles must pass the official checker.
3. **Learning.** `pnpm simulate` plays the real planner and learning rule against five sample players with known, hidden solve rates: one that matches the creator's starting guesses, one that knows a lot, one whose clues never leak, one strict reader and one careless fan. It reports how often all three personas land in the band before training, in each round, after training, and for a creator that was told the true rates. The last run is saved in `output/simulation.md`.

## Code layout

```
src/
  domain/          Pure rules, no I/O
    grid/          Run extraction, numbering, connectivity, layout search
    play/          Referee: attempts, streaks, revealed letters
    difficulty/    Solve-rate beliefs, exact forecast, word-mix ranking
    puzzle.ts      Zod schemas for the puzzle file format
    puzzleRules.ts Port of check_puzzle.py
  application/     Use cases, depends only on domain and ports
    ports.ts       NewsSource, TextModel, DecisionModel, DocumentStore, Logger
    creator/       Clue writer, screen, closed-book check, judge, composer, creator agent
    player/        Reading list, player agent
    learning/      Round review, miss diagnoser, playbook reflector, learner
    simulation/    Offline learning simulation with sample players
    pipeline/      Round runner, training run, final run
    reporting/     Improvement log and final report
  infrastructure/  Adapters: Guardian, chat-completions LLM, file storage, caches, config
  cli/             Composition root and command line
tests/             Unit tests and an offline end-to-end test
```

Every model response is validated against a Zod schema, and the same schema is sent to the model as a strict JSON schema. Decisions go through a small typed `DecisionModel` port with three question types (yes/no probability, rubric score, choice), so the answer type is inferred from the question. The adapter behind it currently asks the LLM; a dedicated decision model can replace it without touching the callers.

## Errors and exit codes

Failures are typed (`AppError` with a code) and mapped to a process exit code. Upstream HTTP statuses are handled explicitly: 401/403 stop with an auth error, 429 waits for `retry-after` (or stops if the daily quota is gone), 408 and 5xx retry with backoff, other 4xx stop as rejected.

| Exit code | Meaning |
| --- | --- |
| 0 | Success |
| 64 | Wrong command-line usage |
| 65 | Missing or invalid saved state, news or puzzle data |
| 69 | Upstream service unavailable or returned unusable output |
| 70 | Could not build a valid puzzle, or an unexpected failure |
| 75 | Rate limit or quota reached; run again later to resume |
| 77 | An API key was rejected |
| 78 | Missing or invalid configuration |

## Models

| Role | Model | Why |
| --- | --- | --- |
| Creator (clues, closed-book check, playbook) | `gpt-5.6-sol` | Strong writer with wide general knowledge, which makes the closed-book check strict |
| Player | `gpt-4.1` | A different model, so the creator is not playing against itself |
| Judge (typed decisions) | `gpt-4o` | Short structured judgements |

All calls run at temperature 0 with a fixed seed. The models can be changed in `.env`. The LLM adapter speaks the chat-completions API with strict JSON schemas, so `LLM_PROVIDER=groq` with a `GROQ_API_KEY` also works. The model choice was shaped by quotas: the OpenAI account used here allows 50 requests a day per model, so each role runs on its own model and the player is limited to two looks per persona. The submitted run used the models above; the earlier runs used others, named in each file under `docs/earlier-runs/`.
