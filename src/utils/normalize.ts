export function normalizeToBase100(series: number[]): number[] {
  const clean = series.filter((x) => Number.isFinite(x));
  if (clean.length === 0) return [];
  const base = clean[0];
  if (!Number.isFinite(base) || base === 0) return clean.map(() => 100);
  return clean.map((v) => (v / base) * 100);
}

/**
 * 将多条序列对齐到同一长度：
 * - 默认截取为所有序列的最短长度，保证每个点含义一致（同一相对时间位置）
 * - 若某条序列长度更长，尾部截断
 */
export function alignSeriesToMinLength(seriesList: number[][]): number[][] {
  const lengths = seriesList.map((s) => s.length).filter((n) => n > 0);
  if (lengths.length === 0) return seriesList.map(() => []);
  const minLen = Math.min(...lengths);
  return seriesList.map((s) => s.slice(0, minLen));
}
