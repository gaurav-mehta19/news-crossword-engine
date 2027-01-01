import { type Rng, weightedSample } from "../../shared/random";
import {
  DIRECTIONS,
  type Direction,
  EMPTY_CELL,
  extractRuns,
  GRID_SIZE,
  type GridRun,
  isConnected,
  STEP,
} from "./runs";

export interface Layout {
  readonly rows: string[];
  readonly runs: GridRun[];
  readonly crossings: number;
  readonly answers: string[];
}

export interface LayoutOptions {
  readonly restarts: number;
  readonly nodeBudget: number;
  readonly branching: number;
  readonly keepBestOf: number;
}

export interface PoolWord {
  readonly answer: string;
  readonly group: string;
  readonly bucket: string;
  readonly weight: number;
}

export interface PoolRequest {
  readonly words: readonly PoolWord[];
  readonly quotas: Readonly<Record<string, number>>;
  readonly maxPerBucket: number;
}

const DEFAULT_OPTIONS: LayoutOptions = {
  restarts: 60,
  nodeBudget: 250,
  branching: 6,
  keepBestOf: 4,
};

const CROSSING_RANK = 1;
const WEIGHT_RANK = 0.6;
const NOISE_RANK = 1.5;

interface Cell {
  letter: string;
  across: boolean;
  down: boolean;
}

interface Move {
  readonly entry: PoolWord;
  readonly word: string;
  readonly row: number;
  readonly col: number;
  readonly direction: Direction;
  readonly crossings: number;
}

const inBounds = (row: number, col: number): boolean =>
  row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;

class Board {
  private readonly cells: (Cell | null)[] = Array.from(
    { length: GRID_SIZE * GRID_SIZE },
    () => null,
  );

  at(row: number, col: number): Cell | null {
    if (!inBounds(row, col)) return null;
    return this.cells[row * GRID_SIZE + col] ?? null;
  }

  crossingsFor(word: string, row: number, col: number, direction: Direction): number | null {
    const { dr, dc } = STEP[direction];
    const endRow = row + dr * (word.length - 1);
    const endCol = col + dc * (word.length - 1);
    if (!inBounds(row, col) || !inBounds(endRow, endCol)) return null;
    if (this.at(row - dr, col - dc) || this.at(endRow + dr, endCol + dc)) return null;
    let crossings = 0;
    for (let index = 0; index < word.length; index += 1) {
      const y = row + dr * index;
      const x = col + dc * index;
      const cell = this.at(y, x);
      if (cell) {
        if (cell.letter !== word[index] || cell[direction]) return null;
        crossings += 1;
        continue;
      }
      if (this.at(y + dc, x + dr) || this.at(y - dc, x - dr)) return null;
    }
    return crossings === word.length ? null : crossings;
  }

  place(move: Move): () => void {
    const { dr, dc } = STEP[move.direction];
    const created: number[] = [];
    const flagged: Cell[] = [];
    for (let index = 0; index < move.word.length; index += 1) {
      const position = (move.row + dr * index) * GRID_SIZE + (move.col + dc * index);
      const existing = this.cells[position];
      if (existing) {
        existing[move.direction] = true;
        flagged.push(existing);
        continue;
      }
      this.cells[position] = {
        letter: move.word[index] as string,
        across: move.direction === "across",
        down: move.direction === "down",
      };
      created.push(position);
    }
    return () => {
      for (const cell of flagged) cell[move.direction] = false;
      for (const position of created) this.cells[position] = null;
    };
  }

  movesFor(entry: PoolWord): Move[] {
    const word = entry.answer;
    const moves: Move[] = [];
    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        const cell = this.at(row, col);
        if (!cell || (cell.across && cell.down) || !word.includes(cell.letter)) continue;
        for (let index = 0; index < word.length; index += 1) {
          if (word[index] !== cell.letter) continue;
          for (const direction of DIRECTIONS) {
            if (cell[direction]) continue;
            const { dr, dc } = STEP[direction];
            const startRow = row - dr * index;
            const startCol = col - dc * index;
            const crossings = this.crossingsFor(word, startRow, startCol, direction);
            if (crossings === null || crossings === 0) continue;
            moves.push({ entry, word, row: startRow, col: startCol, direction, crossings });
          }
        }
      }
    }
    return moves;
  }

  rows(): string[] {
    return Array.from({ length: GRID_SIZE }, (_, row) =>
      Array.from({ length: GRID_SIZE }, (_, col) => this.at(row, col)?.letter ?? EMPTY_CELL).join(
        "",
      ),
    );
  }

  crossingCount(): number {
    return this.cells.filter((cell) => cell?.across && cell.down).length;
  }
}

class Selection {
  private readonly used = new Set<string>();
  private readonly perBucket = new Map<string, number>();
  private readonly remaining: Map<string, number>;
  private open: number;

  constructor(private readonly request: PoolRequest) {
    this.remaining = new Map(Object.entries(request.quotas));
    this.open = [...this.remaining.values()].reduce((sum, quota) => sum + quota, 0);
  }

  get isComplete(): boolean {
    return this.open === 0;
  }

  get answers(): string[] {
    return [...this.used];
  }

  eligible(): PoolWord[] {
    return this.request.words.filter(
      (word) =>
        !this.used.has(word.answer) &&
        (this.remaining.get(word.group) ?? 0) > 0 &&
        (this.perBucket.get(word.bucket) ?? 0) < this.request.maxPerBucket,
    );
  }

  add(word: PoolWord): () => void {
    this.used.add(word.answer);
    this.remaining.set(word.group, (this.remaining.get(word.group) ?? 0) - 1);
    this.perBucket.set(word.bucket, (this.perBucket.get(word.bucket) ?? 0) + 1);
    this.open -= 1;
    return () => {
      this.used.delete(word.answer);
      this.remaining.set(word.group, (this.remaining.get(word.group) ?? 0) + 1);
      this.perBucket.set(word.bucket, (this.perBucket.get(word.bucket) ?? 0) - 1);
      this.open += 1;
    };
  }
}

const openingMove = (entry: PoolWord, rng: Rng): Move => {
  const direction = rng() < 0.5 ? "across" : "down";
  const slack = GRID_SIZE - entry.answer.length + 1;
  const along = Math.floor(rng() * slack);
  const across = Math.floor(rng() * GRID_SIZE);
  return {
    entry,
    word: entry.answer,
    row: direction === "across" ? across : along,
    col: direction === "across" ? along : across,
    direction,
    crossings: 0,
  };
};

const matchesAnswers = (runs: readonly GridRun[], answers: readonly string[]): boolean => {
  if (runs.length !== answers.length) return false;
  const expected = [...answers].sort();
  const actual = runs.map((run) => run.answer).sort();
  return expected.every((answer, index) => answer === actual[index]);
};

export const buildLayoutFromPool = (
  request: PoolRequest,
  rng: Rng,
  overrides: Partial<LayoutOptions> = {},
): Layout | null => {
  const options = { ...DEFAULT_OPTIONS, ...overrides };
  const usable = request.words.filter((word) => word.answer.length <= GRID_SIZE);
  const found: Layout[] = [];

  for (let restart = 0; restart < options.restarts; restart += 1) {
    const board = new Board();
    const selection = new Selection({ ...request, words: usable });
    const openers = selection.eligible();
    if (openers.length === 0) return null;
    const opener = weightedSample(openers, (word) => word.answer.length ** 2, 1, rng)[0];
    if (!opener) return null;
    board.place(openingMove(opener, rng));
    selection.add(opener);
    let budget = options.nodeBudget;

    const extend = (): boolean => {
      if (selection.isComplete) return true;
      if (budget <= 0) return false;
      budget -= 1;
      const moves = selection
        .eligible()
        .flatMap((word) => board.movesFor(word))
        .map((move) => ({
          move,
          rank:
            CROSSING_RANK * move.crossings + WEIGHT_RANK * move.entry.weight + NOISE_RANK * rng(),
        }))
        .sort((a, b) => b.rank - a.rank)
        .slice(0, options.branching);
      for (const { move } of moves) {
        const undoBoard = board.place(move);
        const undoSelection = selection.add(move.entry);
        if (extend()) return true;
        undoSelection();
        undoBoard();
      }
      return false;
    };

    if (!extend()) continue;
    const rows = board.rows();
    const runs = extractRuns(rows);
    const answers = selection.answers;
    if (!matchesAnswers(runs, answers) || !isConnected(rows)) continue;
    found.push({ rows, runs, crossings: board.crossingCount(), answers });
    if (found.length >= options.keepBestOf) break;
  }

  return found.sort((a, b) => b.crossings - a.crossings)[0] ?? null;
};

export const buildLayout = (
  answers: readonly string[],
  rng: Rng,
  overrides: Partial<LayoutOptions> = {},
): Layout | null =>
  buildLayoutFromPool(
    {
      words: answers.map((answer, index) => ({
        answer,
        group: String(index),
        bucket: String(index),
        weight: 1,
      })),
      quotas: Object.fromEntries(answers.map((_, index) => [String(index), 1])),
      maxPerBucket: 1,
    },
    rng,
    overrides,
  );
