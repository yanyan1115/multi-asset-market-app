export function formatCurrency(value: number, currency: string = 'USD'): string {
  if (!Number.isFinite(value)) return '--';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: value >= 1 ? 2 : 6,
    }).format(value);
  } catch {
    const fixed = value >= 1 ? value.toFixed(2) : value.toFixed(6);
    return `${currency} ${fixed}`;
  }
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '--';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatCompactCurrency(value: number, currency: string = 'USD'): string {
  if (!Number.isFinite(value)) return '--';
  try {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short',
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    // 简易降级：手动转为 K/M/B/T
    const abs = Math.abs(value);
    let suffix = '';
    let num = value;
    if (abs >= 1e12) {
      suffix = 'T';
      num = value / 1e12;
    } else if (abs >= 1e9) {
      suffix = 'B';
      num = value / 1e9;
    } else if (abs >= 1e6) {
      suffix = 'M';
      num = value / 1e6;
    } else if (abs >= 1e3) {
      suffix = 'K';
      num = value / 1e3;
    }
    return `${currency} ${num.toFixed(2)}${suffix}`;
  }
}
