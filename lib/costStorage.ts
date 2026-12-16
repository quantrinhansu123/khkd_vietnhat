import { digitalCost } from "@/lib/data";

export const financeCategories = ["Thuế", "Nhân sự", "Hàng hóa", "Vận hành", "Marketing", "Đầu tư"] as const;
export type FinanceCategory = typeof financeCategories[number];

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
  category?: FinanceCategory;
  note?: string;
  details?: CostDetail[];
};

export function costCategory(cost: Pick<CostRow, "item" | "monthly" | "category">): FinanceCategory {
  if (cost.category) return cost.category;
  const original = cost.item.split("(")[0].toLocaleLowerCase("vi").normalize("NFC");
  const name = original.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  if (/(^|\s)thuế(\s|$)|\bvat\b|\b(tndn|tncn)\b/.test(original)) return "Thuế";
  if (/nhan su|luong|bao hiem|phu cap|thuong/.test(name)) return "Nhân sự";
  if (/hang hoa|nguyen (vat )?lieu|gia von|nhap hang|ton kho|san pham/.test(name)) return "Hàng hóa";
  if (/marketing|quang cao|tiep thi|seo|noi dung/.test(name)) return "Marketing";
  if (cost.monthly === null || /dau tu|tai san|may moc/.test(name)) return "Đầu tư";
  return "Vận hành";
}

export const COST_STORAGE_KEY = "khkd-costs-v1";
export const MONTHLY_COST_STORAGE_KEY = "khkd-monthly-cost-allocation-v1";

export function allocatedExpense(month: CostMonth | undefined, id: string) {
  if (!month) return undefined;
  const values = [month, ...(month.entries ?? [])]
    .filter((entry) => !entry.deleted && entry.costType !== "Thu")
    .map((entry) => entry.amounts[id]).filter((value) => value !== undefined);
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined;
}
export const costTypes = ["Thu", "Chi an toàn", "Chi mạo hiểm"] as const;
export type CostType = typeof costTypes[number];
export type CostAllocation = { amounts: Record<string, number>; work: string; result: string; explanation?: string; costType?: CostType; deleted?: boolean };
export type CostMonth = CostAllocation & { entries?: (CostAllocation & { id: string })[] };

export function summarizeCostPeriod(months: CostMonth[], costs: { id: string; monthly: number | null }[], fromMonth: number, toMonth: number) {
  let operating = 0;
  let oneOff = 0;
  for (const month of months.slice(fromMonth - 1, toMonth)) {
    for (const cost of costs) {
      const amount = allocatedExpense(month, cost.id) ?? 0;
      if (cost.monthly === null) oneOff += amount;
      else operating += amount;
    }
  }
  return { total: operating + oneOff, operating, oneOff };
}

function validAllocation(month: CostAllocation) {
  return month && typeof month.work === "string" && typeof month.result === "string" &&
    (month.deleted === undefined || typeof month.deleted === "boolean") &&
    (month.explanation === undefined || typeof month.explanation === "string") &&
    (month.costType === undefined || costTypes.includes(month.costType)) &&
    month.amounts && typeof month.amounts === "object" && !Array.isArray(month.amounts) &&
    Object.values(month.amounts).every((amount) => typeof amount === "number" && Number.isFinite(amount) && amount >= 0);
}

export function loadCostMonths(): CostMonth[] | null {
  const raw = localStorage.getItem(MONTHLY_COST_STORAGE_KEY);
  if (!raw) return null;
  const months = JSON.parse(raw);
  return Array.isArray(months) && months.length === 12 && months.every((month) =>
    validAllocation(month) && (month.entries === undefined || (Array.isArray(month.entries) &&
      month.entries.every((entry: CostAllocation & { id: string }) => validAllocation(entry) && typeof entry.id === "string") &&
      new Set(month.entries.map((entry: { id: string }) => entry.id)).size === month.entries.length))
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
        (r.category === undefined || financeCategories.includes(r.category)) &&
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
