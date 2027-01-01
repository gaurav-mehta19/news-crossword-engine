# Learning simulation

Written by `pnpm simulate`. No news and no language model are involved: each sample player is a set of hidden solve rates, and the creator's planner and learning rule are the real ones from the engine.
For every sample player the creator starts from scratch 150 times, learns for 5 rounds from simulated play, and is then frozen and scored on new puzzles.
The "untrained" column is the creator before round 1. The last column is a creator that was handed the hidden rates, which is the best this design can do against that player.

## Puzzles with all three personas in the 5 to 6 band

| Sample player | Untrained creator | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Trained creator, new puzzles | Creator told the true rates |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| as-assumed | 24% | 25% | 26% | 20% | 26% | 21% | 25% | 27% |
| knows-a-lot | 5% | 5% | 23% | 28% | 27% | 25% | 31% | 27% |
| sealed-clues | 5% | 5% | 73% | 71% | 73% | 66% | 74% | 70% |
| strict-reader | 29% | 29% | 33% | 41% | 35% | 35% | 40% | 40% |
| careless-fan | 11% | 9% | 14% | 9% | 15% | 17% | 14% | 18% |

## Average words off target per puzzle

| Sample player | Untrained creator | Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Trained creator, new puzzles | Creator told the true rates |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| as-assumed | 1.35 | 1.39 | 1.58 | 1.55 | 1.49 | 1.42 | 1.40 | 1.33 |
| knows-a-lot | 2.39 | 2.23 | 1.38 | 1.30 | 1.17 | 1.33 | 1.22 | 1.15 |
| sealed-clues | 1.72 | 1.82 | 0.30 | 0.31 | 0.34 | 0.42 | 0.34 | 0.34 |
| strict-reader | 1.12 | 1.10 | 1.18 | 0.97 | 1.20 | 1.10 | 0.95 | 1.02 |
| careless-fan | 2.68 | 2.65 | 2.85 | 2.79 | 2.37 | 2.49 | 2.32 | 2.12 |

## Sample players

- **as-assumed**: Solves exactly as the creator assumes before round 1. True solve rates, fan: headline 92%, hinted 90%, deep 85%; outsider: headline 70%, hinted 40%, deep 10%.
- **knows-a-lot**: Gets headline clues almost always and a third of body-only clues from general knowledge. True solve rates, fan: headline 97%, hinted 95%, deep 92%; outsider: headline 96%, hinted 45%, deep 32%.
- **sealed-clues**: The same strong solver once body-only clues stop leaking and fans rarely slip. True solve rates, fan: headline 97%, hinted 96%, deep 95%; outsider: headline 96%, hinted 30%, deep 5%.
- **strict-reader**: Knows only what it read: body-only clues are nearly out of reach for outsiders. True solve rates, fan: headline 87%, hinted 88%, deep 84%; outsider: headline 82%, hinted 8%, deep 4%.
- **careless-fan**: Misses about a quarter of clues even on its own topic. True solve rates, fan: headline 75%, hinted 72%, deep 68%; outsider: headline 60%, hinted 20%, deep 5%.
