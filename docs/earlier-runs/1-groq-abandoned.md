# Earlier run 1: Groq models, abandoned in round 4

Kept as evidence for `docs/one-page.md`. This run was stopped during round 4. The creator had taught itself to quote the headline as the clue, its own validity check then threw every such clue away, and the puzzles were built from the hard clues that were left. The submitted log is `output/improvement-log.md`. Models: `openai/gpt-oss-120b` creator, `qwen/qwen3.8-27b` player.

Written by the engine after every training round; nothing here is edited by hand.
Target: each persona solves 5 or 6 of the 8 words. ✗ marks a persona outside the target.
"Words off target" adds up how far each persona landed from the target band. "Forecast error" is the average gap between the creator's predicted and actual words solved.

| Puzzle | News date | Sports fan | Entertainment fan | Current affairs fan | In band | Words off target | Forecast error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Round 1 | 2026-12-24 | 6/8 | 7/8 ✗ | 7/8 ✗ | 1/3 | 2 | 1.33 |
| Round 2 | 2026-12-25 | 4/8 (gave up) ✗ | 4/8 (gave up) ✗ | 3/8 ✗ | 0/3 | 4 | 1.11 |
| Round 3 | 2026-12-26 | 4/8 (gave up) ✗ | 0/8 (gave up) ✗ | 4/8 ✗ | 0/3 | 7 | 1.46 |

## Round 1: news of 2026-12-24

**Words solved:** Sports fan 6/8, Entertainment fan 7/8 ✗, Current affairs fan 7/8 ✗

**Creator's forecast before play:** Sports fan 5.27, Entertainment fan 5.36, Current affairs fan 5.37 (average error 1.33 words)

**Word mix it chose:** sports: 4 headline; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

**What the play showed**
- Headline clues were solved by every solver, confirming exact‑headline phrasing works.
- Deep clues blocked headline‑only solvers but were sometimes ambiguous, prompting stricter specificity.
- No hinted clues appeared, so we’ll need data before adding rules for that type.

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
- added: Use the exact phrase from the article headline as the clue for headline‑type entries.
- added: Base deep‑type clues on a detail that appears only in the article body and cannot be guessed from the headline.
- added: Craft deep‑type clues so that only the article’s specific fact fits; avoid wording that could plausibly describe another answer.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 3 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.8, Entertainment fan 5.81, Current affairs fan 5.81

## Round 2: news of 2026-12-25

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 4/8 (gave up) ✗, Current affairs fan 3/8 ✗

**Creator's forecast before play:** Sports fan 4.81, Entertainment fan 5.19, Current affairs fan 4.33 (average error 1.11 words)

**Word mix it chose:** sports: 2 headline + 1 hinted + 1 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

**What the play showed**
- Verbatim headline clues reliably reached headline‑only solvers; paraphrased clues failed.
- Hinted clues need a stronger surface hint to achieve the intended 50% solve rate.
- Deep clues behaved perfectly, confirming they should remain tightly tied to article‑only details.

**Misses and their causes**
- Sports fan missed 1A CENTURION (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1A CENTURION (tried: blank): needed a fact the solver never read
- Current affairs fan missed 1A CENTURION (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1D COLLARD (tried: blank): needed a fact the solver never read
- Current affairs fan missed 1D COLLARD (tried: blank): needed a fact the solver never read
- Sports fan missed 3D SEIZING (tried: blank): needed a fact the solver never read
- Entertainment fan missed 3D SEIZING (tried: blank): needed a fact the solver never read
- Sports fan missed 4D PIED (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4D PIED (tried: blank): needed a fact the solver never read
- Entertainment fan missed 5A AUSILIO (tried: DEZERBI): needed a fact the solver never read
- Current affairs fan missed 5A AUSILIO (tried: blank): needed a fact the solver never read
- Current affairs fan missed 7A RIDGELEY (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 97% → 90%
- fan on hinted clues: 90% → 92%
- fan on deep clues: 90% → 94%
- outsider on headline clues: 93% → 85%
- outsider on hinted clues: 40% → 27%
- outsider on deep clues: 5% → 3%

Clue-writing playbook:
- added: Use the exact headline wording as the clue for every headline‑type entry; do not paraphrase or add extra description.
- added: Ensure headline clues contain a clear definition component so a solver seeing only the headline can recognise the answer.
- added: For hinted clues, embed a straightforward surface hint that points to the answer without requiring article details.
- added: Make hinted clues short enough that crossing letters can supply any missing specificity.
- added: Base deep clues on a fact that appears only in the article body and cannot be inferred from the headline.
- added: Phrase deep clues so that only the article’s specific fact fits, avoiding any wording that could describe an alternative answer.
- dropped: Use the exact phrase from the article headline as the clue for headline‑type entries.
- dropped: Base deep‑type clues on a detail that appears only in the article body and cannot be guessed from the headline.
- dropped: Craft deep‑type clues so that only the article’s specific fact fits; avoid wording that could plausibly describe another answer.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 3 headline + 1 deep

Forecast for that mix: Sports fan 5.45, Entertainment fan 5.37, Current affairs fan 5.47

## Round 3: news of 2026-12-26

**Words solved:** Sports fan 4/8 (gave up) ✗, Entertainment fan 0/8 (gave up) ✗, Current affairs fan 4/8 ✗

**Creator's forecast before play:** Sports fan 4.61, Entertainment fan 3.45, Current affairs fan 4.32 (average error 1.46 words)

**Word mix it chose:** sports: 1 headline + 3 hinted; entertainment: 1 headline + 1 deep; current_affairs: 2 deep

**What the play showed**
- Exact headline wording is essential; paraphrasing caused headline clues to be missed.
- A clear, specific hint lets headline‑only solvers solve hinted clues roughly half the time.
- Deep clues must hinge on a unique article fact and be phrased to exclude any other plausible answer.

**Misses and their causes**
- Sports fan missed 1A LUDWIG (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1A LUDWIG (tried: blank): clue fit more than one answer
- Current affairs fan missed 1A LUDWIG (tried: blank): needed a fact the solver never read
- Sports fan missed 2D GALLANTRY (tried: blank): needed a fact the solver never read
- Entertainment fan missed 2D GALLANTRY (tried: blank): needed a fact the solver never read
- Sports fan missed 3D KETAMINE (tried: blank): needed a fact the solver never read
- Entertainment fan missed 3D KETAMINE (tried: blank): needed a fact the solver never read
- Entertainment fan missed 4D HOWLER (tried: blank): clue fit more than one answer
- Current affairs fan missed 5A ZODIAC (tried: blank): needed a fact the solver never read
- Current affairs fan missed 6A HULL (tried: WOLF): guess was a close variant
- Current affairs fan missed 8A MURPHY (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 90% → 85%
- fan on hinted clues: 92% → 95%
- fan on deep clues: 94% → 95%
- outsider on headline clues: 85% → 76%
- outsider on hinted clues: 27% → 29%
- outsider on deep clues: 3% → 2%

Clue-writing playbook:
- added: Use the exact headline text as the clue for every headline‑type entry; never paraphrase or add extra description.
- added: Make headline clues unambiguous by ensuring only one answer fits the wording.
- added: For hinted clues, embed a concrete, general‑knowledge hint that narrows to the answer and keep the clue concise.
- added: Write hinted clues so the hint is necessary but not sufficient; headline‑only solvers should succeed about half the time.
- added: Base deep clues on a detail that appears only in the article body and cannot be inferred from the headline or common knowledge.
- added: Phrase deep clues so that no alternative answer fits; the wording must point uniquely to the article‑specific fact.
- dropped: Use the exact headline wording as the clue for every headline‑type entry; do not paraphrase or add extra description.
- dropped: Ensure headline clues contain a clear definition component so a solver seeing only the headline can recognise the answer.
- dropped: For hinted clues, embed a straightforward surface hint that points to the answer without requiring article details.
- dropped: Make hinted clues short enough that crossing letters can supply any missing specificity.
- dropped: Base deep clues on a fact that appears only in the article body and cannot be inferred from the headline.
- dropped: Phrase deep clues so that only the article’s specific fact fits, avoiding any wording that could describe an alternative answer.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 1 headline + 1 deep; entertainment: 1 headline + 1 deep; current_affairs: 3 headline + 1 deep

Forecast for that mix: Sports fan 4.83, Entertainment fan 4.83, Current affairs fan 5.19
