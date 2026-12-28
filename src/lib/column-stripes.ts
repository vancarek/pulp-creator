// The printed sheet's skills: listed down the columns, with every other row
// shaded right across them. That takes a grid that knows how many rows each
// width has.

/** Rows each column holds when `count` entries fill `columns` of them. */
export const rowsFor = (count: number, columns: number) =>
  Math.max(1, Math.ceil(count / columns));

/** Whether the entry at `index` sits in a shaded (every other) row. */
export const shadedRow = (index: number, count: number, columns: number) =>
  (index % rowsFor(count, columns)) % 2 === 1;
