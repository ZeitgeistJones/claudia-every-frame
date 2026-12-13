// Pick column count for the mosaic wall and balance uneven last rows.

export type WallShape = { cols: number; rows: number };

function rowLengths(count: number, cols: number): number[] {
  const rows = Math.ceil(count / cols);
  const lengths: number[] = [];
  let left = count;
  for (let r = 0; r < rows; r++) {
    const n = Math.min(cols, left);
    lengths.push(n);
    left -= n;
  }
  return lengths;
}

/** Choose a grid column count that fits the viewport aspect and avoids lopsided rows. */
export function wallShape(count: number, targetAspect: number): WallShape {
  if (count < 1) return { cols: 1, rows: 1 };
  let best: WallShape & { score: number } = { cols: 1, rows: count, score: Number.POSITIVE_INFINITY };
  for (let rows = 1; rows <= count; rows++) {
    const cols = Math.ceil(count / rows);
    const waste = cols * rows - count;
    const aspect = cols / rows;
    const lengths = rowLengths(count, cols);
    const imbalance = Math.max(...lengths) - Math.min(...lengths);
    const singleton = lengths.some((l) => l === 1) && count > 3 ? 1.25 : 0;
    // Landscape walls should stay short so 16:9 prints are not clipped.
    const tall = targetAspect >= 1.4 ? Math.max(0, rows - 2) * 0.55 : 0;
    const score =
      Math.abs(Math.log(aspect / targetAspect)) +
      waste * 0.12 +
      imbalance * 0.4 +
      singleton +
      tall;
    if (score < best.score) best = { cols, rows, score };
  }
  return { cols: best.cols, rows: best.rows };
}

/** 1-based grid column for a card when its row is short (mobile grid layout). */
export function wallCardGridColumn(index: number, count: number, cols: number): string | undefined {
  if (count < 1 || cols < 1) return undefined;
  const rowStart = Math.floor(index / cols) * cols;
  const indexInRow = index - rowStart;
  const rowCount = Math.min(cols, count - rowStart);
  if (rowCount >= cols) return undefined;
  const offset = Math.floor((cols - rowCount) / 2);
  return `${offset + indexInRow + 1}`;
}