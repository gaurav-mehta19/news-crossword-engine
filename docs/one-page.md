# Crossword engine: one page

## Key choices

- **Difficulty is who can know the answer, not how the clue is worded.** Every clue is classed by where its answer is printed: in the headline (anyone who glanced at it can get it), or only in the body (`hinted` or `deep`). A persona is a fan of one topic and an outsider to the rest, so the word mix decides the score.
- **The creator keeps a model of the player and plans against it.** It holds a solve-rate estimate per persona, reader type and clue class. For every possible mix of 8 words it computes each persona's exact chance of scoring 5 or 6, including the give-up limit, and builds the best mix the day's clue pool allows.
- **Two things change between rounds, both from play only.** The solve-rate tallies (numbers) and a six-rule clue-writing playbook (text, rewritten by the creator model from the play log).
- **Code checks everything that can be checked.** Grid search, a port of `check_puzzle.py` and clue screening are plain code. The language model only writes and judges clues.
- **The player cannot cheat.** A referee holds the answers and returns only right or wrong. The player is a different model from the creator, keeps no memory and is never changed.
- **Built for small quotas.** About 12 model calls per round, every response cached, so a run that hits a daily cap resumes where it stopped.

## What was rejected

- **Test-playing draft puzzles against the player before publishing.** It would hit the target faster, but the creator would be tuning on the exam.
- **Choosing 8 words first, then fitting a grid.** Most fixed sets do not fit 9×9. The grid search picks words from the whole pool under the planned mix.
- **Only asking the model to "make it harder or easier".** Not measurable. The playbook exists, but the numbers decide the mix.
- **One player call per guess.** Closer to a person, far too many calls. The player gets two looks at the grid.
- **Jev for typed decisions.** The typed decision interface is in place; it currently runs on the LLM.

## What the creator learned

- Outsiders almost always solve headline clues: 70% → 97%.
- "Deep" clues leak. Outsiders got them 10% → 34% of the time, from general knowledge and crossing letters. Round 1, built on the 10% guess, was far too easy (7, 7, 8).
- So it changed the mix from 6 headline and 2 body-only words to 3 headline and 5 body-only words.
- Its playbook now says to avoid deep clues that name a recognisable person, team or role, and to build headline clues on the story's distinctive event.
- A lesson can break the format. In the first run (`docs/earlier-runs/1-groq-abandoned.md`) it taught itself to quote the headline as the clue. Its own check threw those clues away, only hard clues were left, and one persona scored 0. The fixed rules now win over any lesson, and the creator sees how many drafts it lost and why.

## Did it improve?

Yes, within the limits of five rounds.

| | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 |
| --- | --- | --- | --- | --- | --- |
| Solved (sports, entertainment, current affairs) | 7, 7, 8 | 6, 5, 5 | 7, 7, 6 | 5, 6, 6 | 6, 7, 6 |
| Personas in the 5 to 6 band | 0 of 3 | 3 of 3 | 1 of 3 | 3 of 3 | 2 of 3 |
| Forecast error, words | 2.0 | 0.45 | 0.86 | 0.57 | 0.84 |

The frozen creator on unseen days scored 6, 6, 7 on `final-1` and 5, 5, 4 on `final-2`; `output/final-report.md` has all three. It is not solved: one persona is still a word out in most puzzles.

That is a ceiling of the design, not bad luck. `pnpm simulate` runs the same planner and learning rule against sample players with known solve rates (`output/simulation.md`). Against a player like this one, which gets a third of "deep" clues without reading the article, training lifts "all three in the band" from 5% of puzzles to about 30%, and a creator told the true rates does no better. When deep clues do not leak, the same loop reaches about 70% after one round. So the next fix is a closed-book check that throws away deep clues the creator's own model can answer without the article, not more tuning of the mix. Earlier runs against other player models were noisier (`docs/earlier-runs/`).

## Where the player is unlike a real person

- It knows far more general knowledge than a typical fan, and none of the day's talk a real fan would have picked up elsewhere. This is why deep clues leak.
- It reads only the first 350 words of five articles, and remembers all of them perfectly.
- It sometimes offers answers that do not fit the squares, which a person looking at the grid would not.
- Its confidence is not calibrated, and it never tires, plays a hunch or comes back later.
- It sees the whole clue list twice, not one square at a time.
