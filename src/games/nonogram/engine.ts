import type {
  NonogramCellMark,
  NonogramPuzzleDef,
  NonogramSizeTier,
} from '../../types/gameStation';

function parseAsciiGrid(rows: string[]): boolean[][] {
  return rows.map((row) => Array.from(row).map((ch) => ch === '#'));
}

export const NONOGRAM_PUZZLES: NonogramPuzzleDef[] = [
  // 5x5
  {
    id: 'nono-5-heart',
    title: 'Hati Piksel',
    tier: '5x5',
    size: 5,
    accentColor: '#fb7185',
    solution: parseAsciiGrid([
      '.#.#.',
      '#####',
      '#####',
      '.###.',
      '..#..',
    ]),
  },
  {
    id: 'nono-5-smile',
    title: 'Wajah Senyum',
    tier: '5x5',
    size: 5,
    accentColor: '#fbbf24',
    solution: parseAsciiGrid([
      '.#.#.',
      '.#.#.',
      '.....',
      '#...#',
      '.###.',
    ]),
  },
  {
    id: 'nono-5-tree',
    title: 'Pohon Cemara',
    tier: '5x5',
    size: 5,
    accentColor: '#34d399',
    solution: parseAsciiGrid([
      '..#..',
      '.###.',
      '#####',
      '..#..',
      '.###.',
    ]),
  },

  // 8x8
  {
    id: 'nono-8-cat',
    title: 'Kucing Cyber',
    tier: '8x8',
    size: 8,
    accentColor: '#f472b6',
    solution: parseAsciiGrid([
      '#......#',
      '##....##',
      '########',
      '#.####.#',
      '########',
      '###..###',
      '.######.',
      '..####..',
    ]),
  },
  {
    id: 'nono-8-trophy',
    title: 'Piala Juara',
    tier: '8x8',
    size: 8,
    accentColor: '#eab308',
    solution: parseAsciiGrid([
      '.######.',
      '########',
      '#.####.#',
      '.######.',
      '..####..',
      '...##...',
      '...##...',
      '.######.',
    ]),
  },
  {
    id: 'nono-8-gamepad',
    title: 'Kontroler Game',
    tier: '8x8',
    size: 8,
    accentColor: '#38bdf8',
    solution: parseAsciiGrid([
      '........',
      '.######.',
      '########',
      '##.##.#.',
      '########',
      '###..###',
      '##....##',
      '........',
    ]),
  },

  // 10x10
  {
    id: 'nono-10-rocket',
    title: 'Roket Antariksa',
    tier: '10x10',
    size: 10,
    accentColor: '#38bdf8',
    solution: parseAsciiGrid([
      '....##....',
      '...####...',
      '...####...',
      '..######..',
      '..##..##..',
      '..######..',
      '.########.',
      '##.####.##',
      '#..#..#..#',
      '...#..#...',
    ]),
  },
  {
    id: 'nono-10-robot',
    title: 'Robot Neon',
    tier: '10x10',
    size: 10,
    accentColor: '#a855f7',
    solution: parseAsciiGrid([
      '....##....',
      '.########.',
      '.##.##.##.',
      '.########.',
      '.#......#.',
      '..######..',
      '.########.',
      '#.##..##.#',
      '..######..',
      '..##..##..',
    ]),
  },
  {
    id: 'nono-10-gem',
    title: 'Kristal Permata',
    tier: '10x10',
    size: 10,
    accentColor: '#2dd4bf',
    solution: parseAsciiGrid([
      '..######..',
      '.########.',
      '###.##.###',
      '##########',
      '.########.',
      '..######..',
      '...####...',
      '....##....',
      '..........',
      '..........',
    ]),
  },
];

export function computeLineClue(line: boolean[]): number[] {
  const runs: number[] = [];
  let current = 0;
  for (const cell of line) {
    if (cell) {
      current++;
    } else if (current > 0) {
      runs.push(current);
      current = 0;
    }
  }
  if (current > 0) runs.push(current);
  return runs.length > 0 ? runs : [0];
}

export function computeNonogramClues(solution: boolean[][]): {
  rowClues: number[][];
  colClues: number[][];
} {
  const size = solution.length;
  const rowClues = solution.map((row) => computeLineClue(row));
  const colClues: number[][] = [];
  for (let c = 0; c < size; c++) {
    const col = Array.from({ length: size }, (_, r) => solution[r][c]);
    colClues.push(computeLineClue(col));
  }
  return { rowClues, colClues };
}

export function isClueSatisfied(line: boolean[], expectedClue: number[]): boolean {
  const actual = computeLineClue(line);
  if (actual.length !== expectedClue.length) return false;
  return actual.every((val, i) => val === expectedClue[i]);
}

export function isNonogramSolved(
  grid: NonogramCellMark[][],
  rowClues: number[][],
  colClues: number[][]
): boolean {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    const rowFilled = grid[r].map((v) => v === 1);
    if (!isClueSatisfied(rowFilled, rowClues[r])) return false;
  }
  for (let c = 0; c < size; c++) {
    const colFilled = Array.from({ length: size }, (_, r) => grid[r][c] === 1);
    if (!isClueSatisfied(colFilled, colClues[c])) return false;
  }
  return true;
}

export function createEmptyNonogramGrid(size: number): NonogramCellMark[][] {
  return Array.from({ length: size }, () => Array<NonogramCellMark>(size).fill(0));
}

export function generateRandomNonogramPuzzle(tier: NonogramSizeTier): NonogramPuzzleDef {
  const size = tier === '5x5' ? 5 : tier === '8x8' ? 8 : 10;
  const density = tier === '5x5' ? 0.62 : tier === '8x8' ? 0.56 : 0.52;

  const solution = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Math.random() < density)
  );
  // Guarantee at least one filled cell so puzzle is non-trivial
  if (!solution.some((row) => row.some(Boolean))) {
    solution[Math.floor(size / 2)][Math.floor(size / 2)] = true;
  }

  return {
    id: `random-${tier}-${Date.now()}`,
    title: `Pola Acak ${tier}`,
    tier,
    size,
    accentColor: '#ec4899',
    solution,
  };
}
