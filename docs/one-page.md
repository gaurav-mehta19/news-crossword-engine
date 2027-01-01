# Crossword engine: one page

## Key choices

- **Difficulty is who can know the answer.** A clue is `headline` (answer printed in the headline), or body-only: `deep` if the creator's own model cannot answer it without the article, `hinted` if it can. Each persona is a fan of one topic and an outsider to the rest, so the word mix decides the score.
- **The creator models the player and plans against it.** It keeps a solve-rate estimate per persona, reader type and clue class, computes each persona's exact chance of scoring 5 or 6 for every mix of 8 words (give-up limit included), and builds the best mix the day's clues allow.
- **Two things change between rounds, both from play only:** the solve-rate tallies and a six-rule clue-writing playbook the creator rewrites from the play log.
- **The player cannot cheat.** A referee holds the answers and returns only right or wrong. It is a different model, stateless and never changed.

## What was rejected

- **Test-playing drafts against the player before publishing.** The creator would be tuning on the exam. The closed-book check uses the creator's own model, never the player.
- **A judge's opinion of how guessable a clue is.** Used in the earlier runs; outsiders still solved a third of the "deep" clues. Replaced by the closed-book check, which measures it.
- **Only telling the model "make it harder".** Not measurable; the numbers decide the mix.
- **Jev for typed decisions.** The typed decision interface exists; it runs on the LLM for now.

## What the creator learned

- Outsiders solve headline clues far more often than assumed: 70% → 91%.
- Hinted clues are nearly as easy for outsiders: 60% → 78%. Rounds 2 and 3 leaned on the 60% guess and came out too easy (6, 7, 7 and 6, 8, 6).
- Deep clues hold: outsiders got 12%, fans 91%.
- Its playbook now says to build deep clues on a body detail not guessable from place, role or the headline, and to reject a clue when another word fits as well.
- A lesson can break the format. In run 1 it taught itself to quote the headline as the clue, its own check threw those clues away, and one persona scored 0. Fixed rules now win over any lesson, and the creator sees how many drafts it lost and why.

## Did it improve?

Partly, and the largest gain was a design change, not the five rounds.

| | R1 | R2 | R3 | R4 | R5 | final-1 | final-2 | final-3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Solved (sports, entertainment, current affairs) | 5, 6, 5 | 6, 7, 7 | 6, 8, 6 | 4, 6, 5 | 6, 6, 7 | 6, 6, 7 | 6, 7, 6 | 5, 6, 5 |
| Personas in band | 3 | 1 | 2 | 2 | 2 | 2 | 2 | 3 |
| Forecast error, words | 0.43 | 1.42 | 1.30 | 0.66 | 0.69 | 0.52 | 0.56 | 0.30 |

Within this run, round 1 already hit the target, rounds 2 and 3 overshot while the creator learned how easy hinted clues are, and it then recovered: words off target went 0, 2, 2, 1, 1 and then 1, 1, 0 on the unseen days. Seven of nine final scores are in the band, the other two are one word over, and `final-3` has all three in.

The run before it (`docs/earlier-runs/`, run 4) started at 7, 7, 8 and scored 6, 6, 7 and 5, 5, 4 on its two finals. The offline simulation (`pnpm simulate`) showed why: when deep clues leak, even a creator told the true solve rates gets all three personas in the band about 30% of the time, against about 70% when they do not. The closed-book check was added by hand after that run, as a design change, and everything was rerun from scratch with no edits between rounds. Eight puzzles and one player model are a small sample.

## Where the player is unlike a real person

- It has far more general knowledge than a typical fan, and none of the day's talk a real fan would have picked up elsewhere.
- It reads only the first 350 words of five articles, and remembers all of them perfectly.
- It sometimes offers answers that do not fit the squares, and it sees the whole clue list twice, not one square at a time.
- It never tires, plays a hunch or comes back later.
