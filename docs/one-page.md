# Crossword engine: one page

## Key choices

- **Difficulty is who can know the answer, not how the clue is worded.** Every clue is classed by where its answer is printed: in the headline (anyone who glanced at it can get it), or only in the body (`hinted` or `deep`). A persona is a fan of one topic and an outsider to the rest, so the word mix decides the score.
- **The creator keeps a model of the player and plans against it.** It holds a solve-rate estimate per persona, reader type and clue class. For every possible mix of 8 words it computes each persona's exact chance of scoring 5 or 6, including the give-up limit, and builds the best mix the day's clue pool allows.
- **Two things change between rounds, both from play only.** The solve-rate tallies (numbers) and a six-rule clue-writing playbook (text, rewritten by the creator model from the play log).
- **Code checks everything that can be checked.** Grid search, a port of `check_puzzle.py`, and clue screening are plain code. The language model only writes and judges clues.
- **The player cannot cheat.** A referee holds the answers and returns only right or wrong. The player is a different model family from the creator, keeps no memory and is never changed.
- **Built for a 100-requests-a-day free tier.** About 12 model calls per round, every response cached, so a run resumes after a quota stop.

## What was rejected

- **Test-playing draft puzzles against the player before publishing.** It would hit the target faster, but the creator would be tuning on the exam and it triples the calls.
- **Choosing 8 words first, then fitting a grid.** Most fixed sets do not fit 9×9. The grid search now picks words from the whole pool under the planned mix.
- **Only asking the model to "make it harder or easier".** Not measurable. The playbook exists, but the numbers decide the mix.
- **One player call per guess.** Closer to a person, far too many calls. The player gets two looks at the grid instead.
- **Jev for typed decisions.** The typed decision interface is in place; it currently runs on the LLM.

## What the creator learned

- Outsiders solve headline clues far more often than it assumed: 70% → 84%.
- "Hinted" body clues do not help outsiders: 40% → 7%. Round 2 trusted that 40% and was too hard.
- Fans are not certain on their own topic: 92% → about 87%.
- Its plan moved from two hard words to three, one per topic, so each persona meets two words it cannot know.
- A lesson can break the format. In the first run (`docs/first-run/`) it taught itself to quote the headline as the clue. Its own check threw those clues away, only hard clues were left, and one persona scored 0. The fixed rules now win over any lesson, and the creator sees how many drafts it lost and why.

## Did it improve?

Partly, and not enough to claim success. Words off target per round: 2, 4, 1, 2, 2. Personas in the 5 to 6 band: 1, 0, 2, 1, 1 of 3. Its forecast error went 1.33, 2.03, 0.89, 0.98, 1.59 words. It corrected its two worst assumptions within two rounds, but five rounds of 24 observations each are too few to hold the band: round 5 swung back to too easy (7, 7, 6) when outsiders guessed a "deep" answer from general knowledge. Two causes it cannot yet see: the player blanks on 8 and 9 letter answers even in its own topic, and the sports fan's limit of 3 misses ends its game early. Answer length should be the next feature in the solve-rate model. Results on the three unseen days are in `output/final-report.md`.

## Where the player is unlike a real person

- It knows far more general knowledge than a typical fan, and none of the day's gossip a real fan would have picked up elsewhere.
- It reads only the first 350 words of five articles, and remembers all of them perfectly.
- It miscounts letters and offers answers that do not fit, which a person looking at the squares would not.
- Its confidence is not calibrated, and it never tires, guesses from a hunch or comes back later.
- It sees the whole clue list twice, not one square at a time.
