export async function readPages<T>(
  read: (from: number, to: number) => Promise<T[]>,
) {
  const rows: T[] = [];
  const size = 250;
  for (;;) {
    const batch = await read(rows.length, rows.length + size - 1);
    rows.push(...batch);
    if (batch.length < size) return rows;
  }
}
