/** 55 → "55", 12.5 → "12.5" (no trailing zeros, Western digits as used in Libyan shops). */
export function money(n: number | string): string {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export function pctOff(old: number, now: number): number {
  if (!(old > 0) || now >= old) return 0;
  return Math.round((1 - now / old) * 100);
}
