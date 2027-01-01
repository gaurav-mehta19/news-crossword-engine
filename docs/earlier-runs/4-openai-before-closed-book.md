# Earlier run 4: OpenAI models, before the closed-book check

Kept as evidence for `docs/one-page.md`. Models: `gpt-5.4` creator, `gpt-5.1` player, `gpt-5.2` judge. Body-only clues were classed as hinted or deep by a judge's opinion of how guessable they were. Outsiders solved about a third of the "deep" clues, which capped how often all three personas could land in the band. The player model's cap of 50 requests a day ran out after two of the three final puzzles. The closed-book check replaced the opinion score and the run was repeated on models with unused allowance; that run is the submitted one in `output/`.


Written by the engine after every training round; nothing here is edited by hand.
Target: each persona solves 5 or 6 of the 8 words. ✗ marks a persona outside the target.
"Words off target" adds up how far each persona landed from the target band. "Forecast error" is the average gap between the creator's predicted and actual words solved.

| Puzzle | News date | Sports fan | Entertainment fan | Current affairs fan | In band | Words off target | Forecast error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Round 1 | 2026-12-24 | 7/8 ✗ | 7/8 ✗ | 8/8 ✗ | 0/3 | 4 | 2 |
| Round 2 | 2026-12-25 | 6/8 | 5/8 | 5/8 | 3/3 | 0 | 0.45 |
| Round 3 | 2026-12-26 | 7/8 ✗ | 7/8 ✗ | 6/8 | 1/3 | 2 | 0.86 |
| Round 4 | 2026-12-27 | 5/8 (gave up) | 6/8 | 6/8 | 3/3 | 0 | 0.57 |
| Round 5 | 2026-12-28 | 6/8 | 7/8 ✗ | 6/8 | 2/3 | 1 | 0.84 |

## Round 1: news of 2026-12-24

**Words solved:** Sports fan 7/8 ✗, Entertainment fan 7/8 ✗, Current affairs fan 8/8 ✗

**Creator's forecast before play:** Sports fan 5.27, Entertainment fan 5.36, Current affairs fan 5.37 (average error 2 words)

**Word mix it chose:** sports: 4 headline; entertainment: 1 headline + 1 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 36 usable clues from 45 drafts; thrown away by its own checks: 2 answer was not 3 to 9 letters

**What the play showed**
- Headline clues worked reliably: every headline-only solver got all six of them.
- The entertainment deep clue misbehaved because headline-only solvers could infer the answer from broad world knowledge rather than the article.
- Overall difficulty was too low, so deep clues need article-specific details that point to one printed word only.

**Misses and their causes**
- Sports fan missed 1A KUSHER (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1A KUSHER (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 92% → 97%
- fan on deep clues: 85% → 90%
- outsider on headline clues: 70% → 93%
- outsider on deep clues: 10% → 30%

Clue-writing playbook:
- added: Describe the headline story plainly enough that a headline-only solver can recognise it and supply the missing headline word.
- added: For headline clues, use the story's distinctive dispute, ranking, or claim rather than generic topic wording.
- added: For deep clues, anchor the clue in a detail stated in the article body but absent from the headline.
- added: Avoid deep clues solvable by general knowledge or broad category cues; require a specific article detail instead.
- added: Phrase every clue so one printed article word fits better than any plausible alternative.
- 0 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 2 headline + 2 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.74, Entertainment fan 5.48, Current affairs fan 5.41

## Round 2: news of 2026-12-25

**Words solved:** Sports fan 6/8, Entertainment fan 5/8, Current affairs fan 5/8

**Creator's forecast before play:** Sports fan 5.7, Entertainment fan 5.63, Current affairs fan 5.41 (average error 0.45 words)

**Word mix it chose:** sports: 1 headline + 1 hinted + 1 deep; entertainment: 1 headline + 2 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 33 usable clues from 45 drafts; thrown away by its own checks: 5 answer was not 3 to 9 letters, 1 answer was not a word in the article

**What the play showed**
- One deep clue was too gettable from general knowledge, so deep clues must avoid famous standalone references that bypass the article.
- The hinted clue invited equally plausible near-fits, so hinted clues need a sharper article-specific pointer to one printed word.
- Headline clues worked as intended: headline-only solvers consistently recognised the story and supplied the answer.

**Misses and their causes**
- Entertainment fan missed 2D RECITAL (tried: blank): answer too unfamiliar to produce
- Current affairs fan missed 2D RECITAL (tried: blank): answer too unfamiliar to produce
- Sports fan missed 3D SYBIL (tried: blank): needed a fact the solver never read
- Current affairs fan missed 3D SYBIL (tried: blank): needed a fact the solver never read
- Entertainment fan missed 4A CROCKERY (tried: CRICKETY): guess was a close variant
- Current affairs fan missed 4A CROCKERY (tried: CRACKERS): guess was a close variant
- Sports fan missed 6A PALMER (tried: blank): needed a fact the solver never read
- Entertainment fan missed 6A PALMER (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 97% → 98%
- fan on hinted clues: 90% → 92%
- fan on deep clues: 90% → 94%
- outsider on headline clues: 93% → 95%
- outsider on hinted clues: 40% → 27%
- outsider on deep clues: 30% → 28%

Clue-writing playbook:
- added: For hinted clues, add one article-specific detail that singles out the answer from close plausible variants.
- 5 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 3 headline + 1 deep; entertainment: 2 hinted; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.73, Entertainment fan 6.11, Current affairs fan 5.68

## Round 3: news of 2026-12-26

**Words solved:** Sports fan 7/8 ✗, Entertainment fan 7/8 ✗, Current affairs fan 6/8

**Creator's forecast before play:** Sports fan 5.71, Entertainment fan 6.15, Current affairs fan 5.55 (average error 0.86 words)

**Word mix it chose:** sports: 3 headline + 1 hinted; entertainment: 2 hinted; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 39 usable clues from 45 drafts; thrown away by its own checks: 2 answer was not 3 to 9 letters

**What the play showed**
- Headline clues worked as intended, but hinted clues split: one was too hard for headline-only solvers while two were too easy through broad cultural knowledge.
- One deep clue was gettable without the article because the clue named a uniquely identifying public figure and stance.
- The only discarded drafts were overlength answers, so no clue-phrasing rule needs changing for writer-check reasons.

**Misses and their causes**
- Sports fan missed 3A MORAN (tried: blank): needed a fact the solver never read
- Entertainment fan missed 4D MURPHY (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4D MURPHY (tried: blank): needed a fact the solver never read
- Current affairs fan missed 8A YORKSHIRE (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on headline clues: 98% → 98%
- fan on hinted clues: 92% → 95%
- fan on deep clues: 94% → 95%
- outsider on headline clues: 95% → 96%
- outsider on hinted clues: 27% → 38%
- outsider on deep clues: 28% → 30%

Clue-writing playbook:
- added: Avoid deep clues solvable from a uniquely identifying public figure, office, or widely reported stance; require a less famous article detail instead.
- added: For hinted clues, use a clueable detail from the article body that narrows the answer without making it inferable from broad cultural knowledge alone.
- dropped: Avoid deep clues solvable by general knowledge or broad category cues; require a specific article detail instead.
- dropped: For hinted clues, add one article-specific detail that singles out the answer from close plausible variants.
- 4 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 2 headline + 2 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.81, Entertainment fan 5.72, Current affairs fan 5.44

## Round 4: news of 2026-12-27

**Words solved:** Sports fan 5/8 (gave up), Entertainment fan 6/8, Current affairs fan 6/8

**Creator's forecast before play:** Sports fan 5.82, Entertainment fan 5.73, Current affairs fan 5.39 (average error 0.57 words)

**Word mix it chose:** sports: 2 headline + 1 hinted + 1 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 38 usable clues from 45 drafts; thrown away by its own checks: 2 answer was not 3 to 9 letters, 1 answer was not a word in the article

**What the play showed**
- One deep clue failed because the article reader knew the fact but still could not retrieve an unfamiliar answer from it.
- Another deep clue was too guessable from broad sports knowledge and a distinctive role label, so headline-only solvers all got it.
- The headline clues worked well when they pointed to a distinctive claim or image from the headline story.

**Misses and their causes**
- Sports fan missed 1A CROISETTE (tried: blank): needed a fact the solver never read
- Entertainment fan missed 1A CROISETTE (tried: blank): answer too unfamiliar to produce
- Current affairs fan missed 1A CROISETTE (tried: blank): needed a fact the solver never read
- Sports fan missed 5D YEAMAN (tried: blank): needed a fact the solver never read
- Entertainment fan missed 5D YEAMAN (tried: blank): needed a fact the solver never read
- Sports fan missed 6D PANDAL (tried: blank): needed a fact the solver never read
- Current affairs fan missed 6D PANDAL (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on hinted clues: 95% → 96%
- fan on deep clues: 95% → 89%
- outsider on headline clues: 96% → 97%
- outsider on hinted clues: 38% → 47%
- outsider on deep clues: 30% → 28%

Clue-writing playbook:
- added: Avoid deep clues solvable from a uniquely identifying public figure, office, role label, or widely reported stance; require a less famous article detail instead.
- added: For deep clues with unfamiliar answers, include a concrete article detail that strongly points to that printed word.
- dropped: Avoid deep clues solvable from a uniquely identifying public figure, office, or widely reported stance; require a less famous article detail instead.
- dropped: For hinted clues, use a clueable detail from the article body that narrows the answer without making it inferable from broad cultural knowledge alone.
- 4 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 2 headline + 2 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.54, Entertainment fan 5.6, Current affairs fan 5.35

## Round 5: news of 2026-12-28

**Words solved:** Sports fan 6/8, Entertainment fan 7/8 ✗, Current affairs fan 6/8

**Creator's forecast before play:** Sports fan 5.54, Entertainment fan 5.6, Current affairs fan 5.35 (average error 0.84 words)

**Word mix it chose:** sports: 2 headline + 2 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

**Clue pool it chose from:** 42 usable clues from 45 drafts; thrown away by its own checks: 1 answer was not 3 to 9 letters, 1 answer was not a word in the article

**What the play showed**
- Deep clues failed when a headline-only solver could identify the answer from a named person, team, or role without needing the article body.
- Headline clues worked when they described a distinctive event or action from the story rather than generic topic language.
- For unfamiliar deep answers, article-only clues still worked when they gave a specific body detail that uniquely pointed to the printed word.

**Misses and their causes**
- Sports fan missed 4D MADDEN (tried: blank): needed a fact the solver never read
- Current affairs fan missed 4D MADDEN (tried: blank): needed a fact the solver never read
- Sports fan missed 5D TENEO (tried: blank): needed a fact the solver never read
- Entertainment fan missed 5D TENEO (tried: BEGEB): answer too unfamiliar to produce
- Current affairs fan missed 6A REGNEY (tried: blank): needed a fact the solver never read

**What the creator changed**

Solve-rate estimates (chance a reader gets a clue of that kind):
- fan on deep clues: 89% → 92%
- outsider on deep clues: 28% → 34%

Clue-writing playbook:
- added: For headline clues, use the story's distinctive dispute, ranking, claim, or decisive event rather than generic topic wording.
- added: Anchor every deep clue in a body detail absent from the headline and unnecessary to anyone who only saw it.
- added: Avoid deep clues solvable from a named person, team, employer, role label, or other easily recognised identifier; use a less exposed body detail instead.
- dropped: For headline clues, use the story's distinctive dispute, ranking, or claim rather than generic topic wording.
- dropped: For deep clues, anchor the clue in a detail stated in the article body but absent from the headline.
- dropped: Avoid deep clues solvable from a uniquely identifying public figure, office, role label, or widely reported stance; require a less famous article detail instead.
- 3 earlier rule(s) kept unchanged

Word mix planned for the next puzzle: sports: 2 headline + 2 deep; entertainment: 2 deep; current_affairs: 1 headline + 1 deep

Forecast for that mix: Sports fan 5.72, Entertainment fan 5.96, Current affairs fan 5.59

## Final run (two of three puzzles played)

The trained creator, frozen, on news it had not seen. No learning happens during this run.

| Puzzle | News date | Sports fan | Entertainment fan | Current affairs fan | In band | Words off target | Forecast error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| final-1 | 2026-12-29 | 6/8 | 6/8 | 7/8 ✗ | 2/3 | 1 | 0.58 |
| final-2 | 2026-12-30 | 5/8 (gave up) | 5/8 | 4/8 ✗ | 2/3 | 1 | 1.09 |

Personas inside the target band: 4 of 6. Average forecast error: 0.84 words.

Word mix per puzzle:
- final-1: sports: 1 headline + 2 deep; entertainment: 2 deep; current_affairs: 2 headline + 1 deep
- final-2: sports: 1 headline + 2 deep; entertainment: 2 deep; current_affairs: 2 headline + 1 deep

Clue-writing playbook in force:
- Describe the headline story plainly enough that a headline-only solver can recognise it and supply the missing headline word.
- For headline clues, use the story's distinctive dispute, ranking, claim, or decisive event rather than generic topic wording.
- Anchor every deep clue in a body detail absent from the headline and unnecessary to anyone who only saw it.
- Avoid deep clues solvable from a named person, team, employer, role label, or other easily recognised identifier; use a less exposed body detail instead.
- For deep clues with unfamiliar answers, include a concrete article detail that strongly points to that printed word.
- Phrase every clue so one printed article word fits better than any plausible alternative.
