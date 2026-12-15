import { digitalCost } from "@/lib/data";

export type CostDetail = {
  id: string;
  name: string;
  yearly: number;
  note: string;
};

export type CostRow = {
  id: string;
  item: string;
  yearly: number;
  monthly: number | null;
  note?: string;
  details?: CostDetail[];
};

export const COST_STORAGE_KEY = "khkd-costs-v1";
export const MONTHLY_COST_STORAGE_KEY = "khkd-monthly-cost-allocation-v1";
export const costTypes = ["Thu", "Chi an toàn", "Chi mạo hiểm"] as const;
export type CostType = typeof costTypes[number];
export type CostMonth = { amounts: Record<string, number>; work: string; result: string; costType?: CostType };

export function loadCostMonths(): CostMonth[] | null {
  const raw = localStorage.getItem(MONTHLY_COST_STORAGE_KEY);
  if (!raw) return null;
  const months = JSON.parse(raw);
  return Array.isArray(months) && months.length === 12 && months.every((month) =>
    month && typeof month.work === "string" && typeof month.result === "string" &&
    (month.costType === undefined || costTypes.includes(month.costType)) &&
    month.amounts && typeof month.amounts === "object" && !Array.isArray(month.amounts) &&
    Object.values(month.amounts).every((amount) => typeof amount === "number" && Number.isFinite(amount) && amount >= 0)
  ) ? months : null;
}

export const defaultCostRows: CostRow[] = [
  ...digitalCost.rows.map((row, i) => ({ ...row, id: `cost-${i}` })),
  { id: "one-off", item: "Đầu tư một lần", yearly: digitalCost.oneOff, monthly: null },
];

export function validDetails(value: unknown): value is CostDetail[] {
  return (
    Array.isArray(value) &&
    value.every(
      (detail) =>
        detail &&
        typeof detail.id === "string" &&
        typeof detail.name === "string" &&
        typeof detail.note === "string" &&
        typeof detail.yearly === "number" &&
        Number.isFinite(detail.yearly) &&
        detail.yearly >= 0
    ) &&
    new Set(value.map((detail) => detail.id)).size === value.length
  );
}

export function isValidCostRows(data: unknown): data is CostRow[] {
  return (
    Array.isArray(data) &&
    data.every(
      (r) =>
        r &&
        typeof r.id === "string" &&
        typeof r.item === "string" &&
        typeof r.yearly === "number" &&
        Number.isFinite(r.yearly) &&
        r.yearly >= 0 &&
        (r.note === undefined || typeof r.note === "string") &&
        (r.monthly === null ||
          (typeof r.monthly === "number" &&
            Number.isFinite(r.monthly) &&
            r.monthly >= 0)) &&
        (r.details === undefined || validDetails(r.details))
    ) &&
    new Set(data.map((r) => r.id)).size === data.length
  );
}

export function detailsFor(row: CostRow): CostDetail[] {
  if (row.details) return row.details;
  const original = digitalCost.rows.find(
    (cost) => cost.item === row.item && cost.yearly === row.yearly
  );
  const parts =
    original === digitalCost.rows[0]
      ? ([["Lương", 28], ["Bảo hiểm", 6], ["Phụ cấp", 2], ["Dự phòng", 1], ["Thưởng", 5]] as const)
      : original === digitalCost.rows[1]
        ? ([["Website/SEO", 2], ["ZNS", 2], ["Chatbot", 2], ["Ảnh/video", 2]] as const)
        : null;
  if (parts) {
    return parts.map(([name, monthly], index) => ({
      id: `${row.id}-detail-${index}`,
      name,
      yearly: monthly * 12,
      note: "",
    }));
  }
  return [
    {
      id: `${row.id}-detail-total`,
      name: row.item.split("(")[0].trim() || "Khoản chi",
      yearly: row.yearly,
      note: "",
    },
  ];
}

export function loadCostRows(): CostRow[] {
  try {
    const raw = localStorage.getItem(COST_STORAGE_KEY);
    if (!raw) return defaultCostRows;
    const data = JSON.parse(raw);
    if (isValidCostRows(data)) return data;
  } catch {
    /* ignore */
  }
  return defaultCostRows;
}

export function saveCostRows(rows: CostRow[]): boolean {
  try {
    localStorage.setItem(COST_STORAGE_KEY, JSON.stringify(rows));
    return true;
  } catch {
    return false;
  }
}
