# Earlier run 2: Groq models, training complete, final run blocked

Kept as evidence for `docs/one-page.md`. Same models as run 1, after the fix that stops a learned rule from breaking the puzzle format. Training finished, then the free tier's daily token cap on the player model stopped the final run. The submitted log is `output/improvement-log.md`.

Written by the engine after every training round; nothing here is edited by hand.
Target: each persona solves 5 or 6 of the 8 words. ✗ marks a persona outside the target.
"Words off target" adds up how far each persona landed from the target band. "Forecast error" is the average gap between the creator's predicted and actual words solved.

| Puzzle | News date | Sports fan | Entertainment fan | Current affairs fan | In band | Words off target | Forecast error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Round 1 | 2026-12-24 | 6/8 | 7/8 ✗ | 7/8 ✗ | 1/3 | 2 | 1.33 |
| Round 2 | 2026-12-25 | 4/8 (gave up) ✗ | 3/8 (gave up) ✗ | 4/8 ✗ | 0/3 | 4 | 2.03 |
| Round 3 | 2026-12-26 | 4/8 (gave up) ✗ | 5/8 | 5/8 | 2/3 | 1 | 0.89 |
| Round 4 | 2026-12-27 | 4/8 (gave up) ✗ | 4/8 (gave up) ✗ | 5/8 | 1/3 | 2 | 0.98 |
| Round 5 | 2026-12-28 | 7/8 ✗ | 7/8 ✗ | 6/8 | 1/3 | 2 | 1.59 |

## Round 1: news of 2026-12-24

**Words solved:** Sports fan 6/8, Entertainment fan 7/8 ✗, Current affairs fan 7/8 ✗

**Creator's forecast before play:** Sports fan 5.27, Entertainment fan 5.36, Current affairs fan 5.37 (average error 1.33 words)

**Word mix it chose:** sports: 4 headline; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 42 usable clues from 45 drafts; thrown away by its own checks: 3 answer was not 3 to 9 letters

**What the play showed**
- Headline clues consistently reached all solvers when they described the headline without using the answer.
- Deep clues correctly blocked headline‑only solvers when they relied on body‑only facts.
- Mis‑cluing (multiple possible answers) caused a deep clue to be missed, so ambiguity must be eliminated.

**Misses and their causes**
- Sports fan missed 1A MAMMA (tried: blank): needed a fact the solver never read
- Current affairs fan missed 1A MAMMA (tried: MUMMY): clue fit more than one answer
- Sports fan missed 5A ALTRIA (tried: ALTRUA): guess was a close variant
- Entertainment fan missed 5A ALTRIA (tried: ALTRUA): guess was a close variant

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 92% → 97%
- fan on deep clues: 85% → 90%
- outsider on headline clues: 70% → 93%
- outsider on deep clues: 10% → 5%

Clue-writing playbook:
- added: For headline clues, describe the story’s headline context without using the answer word.
- added: Use only answers that appear verbatim in the article’s headline for headline clues.
- added: Keep every clue to fourteen words or fewer.
- added: For deep clues, base the clue on a fact that appears only in the article body, never in the headline.
- added: Avoid wording that could plausibly match more than one answer.
- added: For hinted clues, reference a detail mentioned in the headline but require crossing letters to resolve.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 3 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.8, Entertainment fan 5.81, Current affairs fan 5.81

## Round 2: news of 2026-12-25

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 3/8 (gave up) ✗, Current affairs fan 4/8 ✗

**Creator's forecast before play:** Sports fan 5.81, Entertainment fan 5.41, Current affairs fan 5.88 (average error 2.03 words)

**Word mix it chose:** sports: 2 hinted; entertainment: 3 headline + 1 hinted; current_affairs: 2 hinted

**Clue pool it chose from:** 40 usable clues from 45 drafts; thrown away by its own checks: 2 answer was not a word in the article

**What the play showed**
- Headline clues that omit a clear headline phrase fail for headline‑only solvers.
- Hinted clues need an explicit headline fragment to give the intended half‑success rate.
- Deep clues behaved as expected, confirming the body‑only fact rule.

**Misses and their causes**
- Sports fan missed 1D ALBUMS (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1D ALBUMS (tried: blank): needed a fact the solver never read
- Current affairs fan missed 1D ALBUMS (tried: blank): needed a fact the solver never read
- Entertainment fan missed 2D CROCKERY (tried: blank): needed a fact the solver never read
- Current affairs fan missed 2D CROCKERY (tried: blank): needed a fact the solver never read
- Entertainment fan missed 3A GALLAGHER (tried: blank): needed a fact the solver never read
- Current affairs fan missed 3A GALLAGHER (tried: blank): needed a fact the solver never read
- Sports fan missed 4A SPEM (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4A SPEM (tried: SUIT): needed a fact the solver never read
- Sports fan missed 6D RBC (tried: blank): needed a fact the solver never read
- Entertainment fan missed 6D RBC (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 97% → 90%
- fan on hinted clues: 90% → 96%
- outsider on headline clues: 93% → 85%
- outsider on hinted clues: 40% → 13%

Clue-writing playbook:
- added: For headline clues, reference a distinctive word or phrase from the headline so solvers can identify the missing answer without reading the article.
- added: The answer must appear verbatim in the article’s headline, and the clue must not contain the answer word itself.
- added: For hinted clues, include an exact headline phrase plus a crossing‑dependent detail, allowing headline‑only solvers to succeed about half the time.
- added: For deep clues, base the clue on a fact that appears only in the article body and never in the headline.
- dropped: For headline clues, describe the story’s headline context without using the answer word.
- dropped: Use only answers that appear verbatim in the article’s headline for headline clues.
- dropped: For deep clues, base the clue on a fact that appears only in the article body, never in the headline.
- dropped: For hinted clues, reference a detail mentioned in the headline but require crossing letters to resolve.
- 2 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 3 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.45, Entertainment fan 5.52, Current affairs fan 5.38

## Round 3: news of 2026-12-26

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 5/8, Current affairs fan 5/8

**Creator's forecast before play:** Sports fan 5.58, Entertainment fan 5.62, Current affairs fan 5.47 (average error 0.89 words)

**Word mix it chose:** sports: 3 headline + 1 hinted; entertainment: 1 headline + 1 hinted; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 40 usable clues from 45 drafts; thrown away by its own checks: 4 answer was not 3 to 9 letters

**What the play showed**
- Hinted clues that omitted a headline phrase failed for all headline‑only solvers, so the phrase must be mandatory.
- Deep clues performed as intended; keeping the fact exclusive to the article body prevents accidental solves.
- Four drafts were discarded for answer length, confirming the need for an explicit length rule.

**Misses and their causes**
- Sports fan missed 1D WANDERERS (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1D WANDERERS (tried: blank): needed a fact the solver never read
- Current affairs fan missed 1D WANDERERS (tried: blank): needed a fact the solver never read
- Sports fan missed 3D BOUNDARY (tried: blank): needed a fact the solver never read
- Entertainment fan missed 3D BOUNDARY (tried: blank): needed a fact the solver never read
- Current affairs fan missed 3D BOUNDARY (tried: blank): needed a fact the solver never read
- Sports fan missed 4A BACKROOMS (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4A BACKROOMS (tried: blank): needed a fact the solver never read
- Entertainment fan missed 7A KORAM (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 90% → 87%
- fan on hinted clues: 96% → 87%
- fan on deep clues: 90% → 91%
- outsider on headline clues: 85% → 84%
- outsider on hinted clues: 13% → 10%
- outsider on deep clues: 5% → 4%

Clue-writing playbook:
- added: For hinted clues, include an exact phrase from the headline and add a crossing‑dependent detail, letting headline‑only solvers succeed about half the time.
- added: All answers must be a single word of three to nine letters that appears in the article.
- dropped: For hinted clues, include an exact headline phrase plus a crossing‑dependent detail, allowing headline‑only solvers to succeed about half the time.
- dropped: Avoid wording that could plausibly match more than one answer.
- 4 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 3 headline + 1 deep

Forecast for that mix: Sports fan 5.22, Entertainment fan 5.3, Current affairs fan 5.39

## Round 4: news of 2026-12-27

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 4/8 (gave up) ✗, Current affairs fan 5/8

**Creator's forecast before play:** Sports fan 5.26, Entertainment fan 5.28, Current affairs fan 5.41 (average error 0.98 words)

**Word mix it chose:** sports: 1 headline + 1 deep; entertainment: 1 headline + 1 hinted; current_affairs: 3 headline + 1 deep

**Clue pool it chose from:** 40 usable clues from 45 drafts; thrown away by its own checks: 3 answer was not 3 to 9 letters, 2 answer was not a word in the article

**What the play showed**
- Headline clues failed when the chosen answer was a common word; distinctiveness is essential.
- Hinted clues must contain a verbatim headline fragment to give headline‑only solvers a foothold.
- Deep clues behaved as intended, confirming the body‑only fact requirement.

**Misses and their causes**
- Sports fan missed 2A FLEE (tried: blank): needed a fact the solver never read
- Current affairs fan missed 2A FLEE (tried: blank): needed a fact the solver never read
- Sports fan missed 3D EXECRABLE (tried: blank): needed a fact the solver never read
- Entertainment fan missed 3D EXECRABLE (tried: blank): needed a fact the solver never read
- Current affairs fan missed 3D EXECRABLE (tried: DISMISSED): guess was a close variant
- Sports fan missed 4A HARVESTED (tried: blank): needed a fact the solver never read
- Entertainment fan missed 4A HARVESTED (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4A HARVESTED (tried: blank): needed a fact the solver never read
- Entertainment fan missed 5D DARK (tried: blank): needed a fact the solver never read
- Entertainment fan missed 6A BARIC (tried: blank): answer too unfamiliar to produce

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 87% → 86%
- fan on hinted clues: 87% → 88%
- fan on deep clues: 91% → 82%
- outsider on headline clues: 84% → 80%
- outsider on hinted clues: 10% → 9%
- outsider on deep clues: 4% → 3%

Clue-writing playbook:
- added: Choose a distinctive, non‑generic word from the headline as the answer.
- added: Phrase the headline clue using a recognizable word or phrase from that headline, without using the answer itself.
- added: For hinted clues, embed an exact phrase from the headline and rely on crossing letters to supply the answer, which does not appear in the headline.
- added: For deep clues, base the clue on a fact that occurs only in the article body and never in the headline.
- added: Ensure the answer is a single word of three to nine letters that appears somewhere in the article.
- dropped: For headline clues, reference a distinctive word or phrase from the headline so solvers can identify the missing answer without reading the article.
- dropped: The answer must appear verbatim in the article’s headline, and the clue must not contain the answer word itself.
- dropped: For hinted clues, include an exact phrase from the headline and add a crossing‑dependent detail, letting headline‑only solvers succeed about half the time.
- dropped: For deep clues, base the clue on a fact that appears only in the article body and never in the headline.
- dropped: All answers must be a single word of three to nine letters that appears in the article.
- 1 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 hinted; entertainment: 3 headline + 1 hinted; current_affairs: 1 headline + 1 hinted

Forecast for that mix: Sports fan 5.01, Entertainment fan 5.12, Current affairs fan 5.2

## Round 5: news of 2026-12-28

**Words solved:** Sports fan 7/8 ✗, Entertainment fan 7/8 ✗, Current affairs fan 6/8

**Creator's forecast before play:** Sports fan 5.04, Entertainment fan 5.02, Current affairs fan 5.17 (average error 1.59 words)

**Word mix it chose:** sports: 2 headline + 1 hinted; entertainment: 2 headline + 1 hinted; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 38 usable clues from 45 drafts; thrown away by its own checks: 6 answer was not 3 to 9 letters, 1 answer was not a word in the article

**What the play showed**
- Deep clues leaked when solvers could infer the answer from headline context, so the rule was tightened.
- Headline clues consistently worked: every headline‑only solver got them.
- Hinted clues behaved as intended, being solved about half the time by headline‑only solvers.

**Misses and their causes**
- Entertainment fan missed 6A MARATHON (tried: blank): needed a fact the solver never read
- Current affairs fan missed 6A MARATHON (tried: blank): needed a fact the solver never read
- Sports fan missed 6D MELE (tried: blank): needed a fact the solver never read
- Current affairs fan missed 6D MELE (tried: ALOE): guess was a close variant

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 86% → 88%
- fan on hinted clues: 88% → 90%
- fan on deep clues: 82% → 84%
- outsider on headline clues: 80% → 84%
- outsider on hinted clues: 9% → 7%
- outsider on deep clues: 3% → 17%

Clue-writing playbook:
- added: For hinted clues, embed an exact phrase from the headline; the answer must not appear in the headline and crossing letters complete it.
- added: For deep clues, ensure the answer never appears in the headline and the clue contains no wording that appears in the headline; only article‑body facts should be used.
- dropped: For hinted clues, embed an exact phrase from the headline and rely on crossing letters to supply the answer, which does not appear in the headline.
- dropped: For deep clues, base the clue on a fact that occurs only in the article body and never in the headline.
- 4 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 hinted; entertainment: 3 headline + 1 hinted; current_affairs: 1 headline + 1 hinted

Forecast for that mix: Sports fan 5.21, Entertainment fan 5.29, Current affairs fan 5.35
