export type SymbolId = "cherry" | "clover" | "bell" | "star" | "gem" | "crown";

export const SYMBOLS: { id: SymbolId; weight: number; pays: [number, number, number] }[] = [
  { id: "cherry", weight: 30, pays: [6, 16, 64] },
  { id: "clover", weight: 25, pays: [10, 25, 95] },
  { id: "bell", weight: 20, pays: [16, 48, 160] },
  { id: "star", weight: 14, pays: [25, 80, 320] },
  { id: "gem", weight: 8, pays: [48, 190, 800] },
  { id: "crown", weight: 4, pays: [95, 480, 3200] },
];

export const PAYLINES: number[][] = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2],
  [2, 2, 1, 0, 0],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [0, 1, 0, 1, 0],
];

const TOTAL_WEIGHT = SYMBOLS.reduce((s, x) => s + x.weight, 0);

export function pickSymbol(rand: () => number): SymbolId {
  let r = rand() * TOTAL_WEIGHT;
  for (const s of SYMBOLS) {
    if (r < s.weight) return s.id;
    r -= s.weight;
  }
  return SYMBOLS[0].id;
}

export function spinGrid(rand: () => number): SymbolId[][] {
  return Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => pickSymbol(rand)));
}

export type LineWin = { line: number; symbol: SymbolId; count: number; amount: number };

export function evaluate(grid: SymbolId[][], lineBet: number, payScale = 1): LineWin[] {
  const wins: LineWin[] = [];
  PAYLINES.forEach((rows, line) => {
    const first = grid[0][rows[0]];
    let count = 1;
    while (count < 5 && grid[count][rows[count]] === first) count++;
    if (count >= 3) {
      const sym = SYMBOLS.find((s) => s.id === first)!;
      wins.push({ line, symbol: first, count, amount: sym.pays[count - 3] * lineBet * payScale });
    }
  });
  return wins;
}
