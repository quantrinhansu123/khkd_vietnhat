export type KpiProjection = { baseline: number; beforeBudget: number; afterBudget: number; sensitivity: number; lowerIsBetter?: boolean; ceiling?: number };

export function projectKpi({ baseline, beforeBudget, afterBudget, sensitivity, lowerIsBetter, ceiling }: KpiProjection) {
  if (![baseline, beforeBudget, afterBudget, sensitivity].every(Number.isFinite) ||
    baseline < 0 || beforeBudget <= 0 || afterBudget < 0 || sensitivity < 0) return null;
  const ratio = afterBudget / beforeBudget;
  if (lowerIsBetter && ratio === 0 && sensitivity > 0) return null;
  const factor = sensitivity === 0 ? 1 : Math.pow(ratio, lowerIsBetter ? -sensitivity : sensitivity);
  const value = baseline * factor;
  if (!Number.isFinite(value)) return null;
  const projected = Math.min(ceiling ?? Infinity, Math.max(0, value));
  return { projected, change: projected - baseline, percent: baseline === 0 ? null : (projected / baseline - 1) * 100 };
}
