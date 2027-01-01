# Learning simulation

Written by `pnpm simulate`. No news and no language model are involved: each sample player is a set of hidden solve rates, and the creator's planner and learning rule are the real ones from the engine.
For every sample player the creator starts from scratch 150 times, learns for 5 rounds from simulated play, and is then frozen and scored on new puzzles.
The "untrained" column is the creator before round 1. The last column is a creator that was handed the hidden rates, which is the best this design can do against that player.

## Puzzles with all three personas in the 5 to 6 band

| Sample player | Untrained creator | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Trained creator, new puzzles | Creator told the true rates |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| as-assumed | 27% | 33% | 21% | 20% | 25% | 23% | 27% | 30% |
| knows-a-lot | 7% | 5% | 23% | 31% | 31% | 23% | 27% | 28% |
| sealed-clues | 6% | 5% | 74% | 68% | 71% | 68% | 73% | 71% |
| strict-reader | 27% | 27% | 35% | 37% | 37% | 37% | 39% | 39% |
| careless-fan | 11% | 7% | 3% | 12% | 9% | 14% | 14% | 17% |

## Average words off target per puzzle

| Sample player | Untrained creator | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Trained creator, new puzzles | Creator told the true rates |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| as-assumed | 1.30 | 1.19 | 1.55 | 1.46 | 1.59 | 1.53 | 1.42 | 1.28 |
| knows-a-lot | 2.23 | 2.23 | 1.35 | 1.21 | 1.15 | 1.21 | 1.27 | 1.20 |
| sealed-clues | 1.68 | 1.75 | 0.31 | 0.35 | 0.37 | 0.39 | 0.33 | 0.34 |
| strict-reader | 1.17 | 1.07 | 1.40 | 1.11 | 1.15 | 1.13 | 1.00 | 1.03 |
| careless-fan | 2.57 | 2.56 | 4.61 | 2.82 | 2.80 | 2.40 | 2.36 | 2.07 |

## Sample players

- **as-assumed**: Solves exactly as the creator assumes before round 1. True solve rates, fan: headline 92%, hinted 90%, deep 85%; outsider: headline 70%, hinted 60%, deep 10%.
- **knows-a-lot**: Gets headline clues almost always and a third of body-only clues from general knowledge. True solve rates, fan: headline 97%, hinted 95%, deep 92%; outsider: headline 96%, hinted 45%, deep 32%.
- **sealed-clues**: The same strong solver once body-only clues stop leaking and fans rarely slip. True solve rates, fan: headline 97%, hinted 96%, deep 95%; outsider: headline 96%, hinted 30%, deep 5%.
- **strict-reader**: Knows only what it read: body-only clues are nearly out of reach for outsiders. True solve rates, fan: headline 87%, hinted 88%, deep 84%; outsider: headline 82%, hinted 8%, deep 4%.
- **careless-fan**: Misses about a quarter of clues even on its own topic. True solve rates, fan: headline 75%, hinted 72%, deep 68%; outsider: headline 60%, hinted 20%, deep 5%.
