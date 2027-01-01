# Earlier run 3: OpenAI models, stopped in round 5

Kept as evidence for `docs/one-page.md`. Models: `gpt-5.5` creator, `gpt-5.4-mini` player with three looks per persona. The account's cap of 50 requests a day per model stopped it in round 5, so the player was cut back to two looks and each role moved to a model with unused allowance. The submitted log is `output/improvement-log.md`.

Written by the engine after every training round; nothing here is edited by hand.
Target: each persona solves 5 or 6 of the 8 words. ✗ marks a persona outside the target.
"Words off target" adds up how far each persona landed from the target band. "Forecast error" is the average gap between the creator's predicted and actual words solved.

| Puzzle | News date | Sports fan | Entertainment fan | Current affairs fan | In band | Words off target | Forecast error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Round 1 | 2026-12-24 | 7/8 ✗ | 6/8 | 5/8 | 2/3 | 1 | 0.88 |
| Round 2 | 2026-12-25 | 4/8 (gave up) ✗ | 5/8 | 3/8 ✗ | 1/3 | 3 | 1.58 |
| Round 3 | 2026-12-26 | 8/8 ✗ | 8/8 ✗ | 8/8 ✗ | 0/3 | 6 | 2.86 |
| Round 4 | 2026-12-27 | 6/8 (gave up) | 5/8 | 7/8 ✗ | 2/3 | 1 | 0.87 |

## Round 1: news of 2026-12-24

**Words solved:** Sports fan 7/8 ✗, Entertainment fan 6/8, Current affairs fan 5/8

**Creator's forecast before play:** Sports fan 5.28, Entertainment fan 5.36, Current affairs fan 5.28 (average error 0.88 words)

**Word mix it chose:** sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 4 headline

**Clue pool it chose from:** 36 usable clues from 45 drafts; thrown away by its own checks: 1 answer was not a word in the article

**What the play showed**
- Deep clues failed when they used widely recognizable pop-culture descriptors that headline-only solvers could infer.
- Headline clues failed when phrasing identified a role or organization but left multiple plausible names or entities.
- Article readers missed only clues whose wording fit more than one answer, so specificity matters even for headline answers.

**Misses and their causes**
- Entertainment fan missed 3D IMPERIAL (tried: blank): clue fit more than one answer
- Current affairs fan missed 3D IMPERIAL (tried: blank): clue fit more than one answer
- Entertainment fan missed 5A HARMER (tried: blank): needed a fact the solver never read
- Current affairs fan missed 5A HARMER (tried: blank): needed a fact the solver never read
- Sports fan missed 6D NIGEL (tried: blank): clue fit more than one answer
- Current affairs fan missed 6D NIGEL (tried: blank): clue fit more than one answer

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 92% → 77%
- fan on deep clues: 85% → 90%
- outsider on headline clues: 70% → 80%
- outsider on deep clues: 10% → 30%

Clue-writing playbook:
- added: For headline clues, describe the headline event with enough unique context to identify one missing headline word without naming it.
- added: For headline clues, avoid role-only phrasing when several names or entities could satisfy the clue.
- added: For deep clues, choose article-body facts not inferable from famous traits, franchises, roles, or common background knowledge.
- added: For deep clues, anchor the clue in a specific reported detail that headline-only solvers would not know.
- added: For all clues, reject wording that could fairly point to multiple article words.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 3 headline + 1 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.66, Entertainment fan 5.43, Current affairs fan 5.66

## Round 2: news of 2026-12-25

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 5/8, Current affairs fan 3/8 ✗

**Creator's forecast before play:** Sports fan 5.67, Entertainment fan 5.42, Current affairs fan 5.66 (average error 1.58 words)

**Word mix it chose:** sports: 3 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 40 usable clues from 45 drafts

**What the play showed**
- Headline clues failed when they relied on article-only context or vague paraphrase instead of unmistakable headline recognition.
- Deep clues stayed hidden from headline-only solvers, but obscure body names or typo-like answers also blocked article readers.
- Close wrong guesses showed clues need stronger answer-specific wording, especially for short or easily confusable words.

**Misses and their causes**
- Entertainment fan missed 1D ALBUMS (tried: blank): answer too unfamiliar to produce
- Sports fan missed 2A ROOT (tried: SOFT): guess was a close variant
- Current affairs fan missed 2A ROOT (tried: FLEX): needed a fact the solver never read
- Current affairs fan missed 3D TOTTENHAM (tried: blank): needed a fact the solver never read
- Sports fan missed 4D CODLING (tried: BOOMING): needed a fact the solver never read
- Entertainment fan missed 4D CODLING (tried: COOLING): guess was a close variant
- Current affairs fan missed 4D CODLING (tried: blank): answer too unfamiliar to produce
- Entertainment fan missed 5D BOVARD (tried: UNITED): needed a fact the solver never read
- Current affairs fan missed 5D BOVARD (tried: LIKEND): needed a fact the solver never read
- Sports fan missed 7A SYBIL (tried: SALLY): needed a fact the solver never read
- Current affairs fan missed 7A SYBIL (tried: SADLY): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 77% → 71%
- fan on deep clues: 90% → 80%
- outsider on deep clues: 30% → 17%

Clue-writing playbook:
- added: For headline clues, use only facts visible in the headline, not article-only setup or interpretation.
- added: For deep clues, choose memorable article-body answers, not obscure names or typo-like words readers may not reproduce.
- added: For all clues, reject wording that could fairly point to multiple article words or close variants.
- dropped: For deep clues, choose article-body facts not inferable from famous traits, franchises, roles, or common background knowledge.
- dropped: For all clues, reject wording that could fairly point to multiple article words.
- 3 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 3 headline + 1 deep; entertainment: 1 headline + 1 hinted; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.24, Entertainment fan 5.2, Current affairs fan 4.88

## Round 3: news of 2026-12-26

**Words solved:** Sports fan 8/8 ✗, Entertainment fan 8/8 ✗, Current affairs fan 8/8 ✗

**Creator's forecast before play:** Sports fan 5.47, Entertainment fan 5.2, Current affairs fan 4.74 (average error 2.86 words)

**Word mix it chose:** sports: 1 headline + 1 deep; entertainment: 1 headline + 1 hinted; current_affairs: 3 headline + 1 deep

**Clue pool it chose from:** 41 usable clues from 45 drafts

**What the play showed**
- All solvers went 8/8, so this round was too easy overall.
- Deep clues failed hardest: headline-only solvers could infer body-only answers from named roles or vivid general imagery.
- Hinted clues also behaved too easily when the clue named a familiar platform directly.

**Misses and their causes**
- no attempted word was missed

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 71% → 78%
- fan on hinted clues: 90% → 92%
- fan on deep clues: 80% → 84%
- outsider on headline clues: 80% → 86%
- outsider on hinted clues: 40% → 60%
- outsider on deep clues: 17% → 36%

Clue-writing playbook:
- added: For hinted clues, give an indirect article context plus a mild category hint, not a direct definition of a familiar answer.
- added: For deep clues, anchor the clue in a specific reported detail that headline-only solvers would not know and cannot infer generically.
- dropped: For deep clues, choose memorable article-body answers, not obscure names or typo-like words readers may not reproduce.
- dropped: For deep clues, anchor the clue in a specific reported detail that headline-only solvers would not know.
- 4 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 2 headline + 2 deep

Forecast for that mix: Sports fan 5.54, Entertainment fan 5.45, Current affairs fan 5.38

## Round 4: news of 2026-12-27

**Words solved:** Sports fan 6/8 (gave up), Entertainment fan 5/8, Current affairs fan 7/8 ✗

**Creator's forecast before play:** Sports fan 5.43, Entertainment fan 5.45, Current affairs fan 5.41 (average error 0.87 words)

**Word mix it chose:** sports: 2 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 2 deep

**Clue pool it chose from:** 38 usable clues from 45 drafts; thrown away by its own checks: 1 answer was not 3 to 9 letters

**What the play showed**
- Headline clues were consistently accessible to headline-only solvers without breaking the no-answer-in-clue limit.
- One deep clue was too inferable because it defined a common object rather than requiring a specific article-only fact.
- Deep clues using specific names or places stayed inaccessible to headline-only solvers while remaining solvable for article readers.

**Misses and their causes**
- Entertainment fan missed 5D DRAYTON (tried: blank): needed a fact the solver never read
- Current affairs fan missed 5D DRAYTON (tried: blank): needed a fact the solver never read
- Sports fan missed 6D BARIC (tried: BASRA, HALAB): answer too unfamiliar to produce
- Entertainment fan missed 6D BARIC (tried: HANOI): answer too unfamiliar to produce
- Sports fan missed 8A YEAMAN (tried: MELTON): answer too unfamiliar to produce
- Entertainment fan missed 8A YEAMAN (tried: RECESS): answer too unfamiliar to produce

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 78% → 82%
- fan on deep clues: 84% → 89%
- outsider on headline clues: 86% → 88%
- outsider on deep clues: 36% → 32%

Clue-writing playbook:
- added: For deep clues, clue a specific article-only name, place, opponent, or role rather than defining a common object generically.
- dropped: For deep clues, anchor the clue in a specific reported detail that headline-only solvers would not know and cannot infer generically.
- 5 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 2 headline + 2 deep

Forecast for that mix: Sports fan 5.6, Entertainment fan 5.32, Current affairs fan 5.69
