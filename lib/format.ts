/** Formatting helpers. Inputs are Kina MILLION unless stated. */

export const kinaM = (m: number, digits = 1): string => {
  const a = Math.abs(m);
  const sign = m < 0 ? '−' : '';
  if (a >= 1000) return `${sign}K${(a / 1000).toFixed(digits)}bn`;
  return `${sign}K${a.toFixed(a >= 100 ? 0 : 1)}m`;
};

/** Signed, e.g. +K250m / −K1.6bn */
export const kinaSigned = (m: number, digits = 1) => (m > 0 ? '+' : '') + kinaM(m, digits);

/** Full kina (not millions), e.g. K164.9m */
export const kina = (k: number, digits = 1) => kinaM(k / 1e6, digits);

export const kinaExact = (m: number) =>
  'K' + m.toLocaleString('en-PG', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'm';

export const pct = (x: number, digits = 1) => `${x.toFixed(digits)}%`;

export const change = (cur: number, prev: number) => (prev ? ((cur - prev) / Math.abs(prev)) * 100 : NaN);

export const share = (part: number, total: number) => (total ? (part / total) * 100 : 0);

export const toCsv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((c) => {
    const s = String(c);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(',')).join('\n');
