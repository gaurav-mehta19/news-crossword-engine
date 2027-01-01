export const GRID_SIZE = 9;
export const EMPTY_CELL = "#";

export const DIRECTIONS = ["across", "down"] as const;
export type Direction = (typeof DIRECTIONS)[number];

export const STEP: Record<Direction, { readonly dr: number; readonly dc: number }> = {
  across: { dr: 0, dc: 1 },
  down: { dr: 1, dc: 0 },
};

export const perpendicular = (direction: Direction): Direction =>
  direction === "across" ? "down" : "across";

export interface GridRun {
  readonly id: string;
  readonly number: number;
  readonly direction: Direction;
  readonly row: number;
  readonly col: number;
  readonly answer: string;
}

const cellAt = (rows: readonly string[], row: number, col: number): string => {
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) return EMPTY_CELL;
  return rows[row]?.[col] ?? EMPTY_CELL;
};

export const extractRuns = (rows: readonly string[]): GridRun[] => {
  const runs: GridRun[] = [];
  let number = 0;
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (cellAt(rows, row, col) === EMPTY_CELL) continue;
      const starting: { direction: Direction; answer: string }[] = [];
      for (const direction of DIRECTIONS) {
        const { dr, dc } = STEP[direction];
        const startsHere =
          cellAt(rows, row - dr, col - dc) === EMPTY_CELL &&
          cellAt(rows, row + dr, col + dc) !== EMPTY_CELL;
        if (!startsHere) continue;
        let answer = "";
        let y = row;
        let x = col;
        while (cellAt(rows, y, x) !== EMPTY_CELL) {
          answer += cellAt(rows, y, x);
          y += dr;
          x += dc;
        }
        starting.push({ direction, answer });
      }
      if (starting.length === 0) continue;
      number += 1;
      for (const { direction, answer } of starting) {
        runs.push({
          id: `${number}${direction === "across" ? "A" : "D"}`,
          number,
          direction,
          row: row + 1,
          col: col + 1,
          answer,
        });
      }
    }
  }
  return runs;
};

export const isConnected = (rows: readonly string[]): boolean => {
  const filled: string[] = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (cellAt(rows, row, col) !== EMPTY_CELL) filled.push(`${row},${col}`);
    }
  }
  const remaining = new Set(filled);
  const queue = filled.slice(0, 1);
  while (queue.length > 0) {
    const key = queue.pop() as string;
    if (!remaining.delete(key)) continue;
    const [row, col] = key.split(",").map(Number) as [number, number];
    queue.push(`${row + 1},${col}`, `${row - 1},${col}`, `${row},${col + 1}`, `${row},${col - 1}`);
  }
  return remaining.size === 0;
};

export const cellsOf = (run: {
  direction: Direction;
  row: number;
  col: number;
  answer: string;
}): { row: number; col: number }[] => {
  const { dr, dc } = STEP[run.direction];
  return Array.from({ length: run.answer.length }, (_, index) => ({
    row: run.row + dr * index,
    col: run.col + dc * index,
  }));
};
