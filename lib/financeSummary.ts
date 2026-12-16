import { costCategory, financeCategories, type CostAllocation, type CostMonth, type CostRow } from "@/lib/costStorage";

export type FinanceLine = { id: string; month: number; name: string; amount: number; note: string };
export type FinanceGroup = { name: string; amount: number; lines: FinanceLine[] };

export function financeSummary(months: CostMonth[], costs: CostRow[], from: number, to: number) {
  const income: FinanceLine[] = [];
  const groups = new Map<string, FinanceGroup>(financeCategories.map((name) => [name, { name, amount: 0, lines: [] }]));
  const categoryById = new Map(costs.map((cost) => [cost.id, costCategory(cost)]));
  const names = new Map(costs.map((cost) => [cost.id, cost.item.split("(")[0].trim()]));
  let previousNet = 0;
  months.forEach((month, index) => {
    if (index + 1 > to) return;
    const entries: (CostAllocation & { id: string })[] = [{ ...month, id: `base-${index}` }, ...(month.entries ?? [])];
    for (const entry of entries) {
      if (entry.deleted) continue;
      for (const [costId, amount] of Object.entries(entry.amounts)) {
        if (!amount) continue;
        const isIncome = entry.costType === "Thu";
        if (index + 1 < from) { previousNet += isIncome ? amount : -amount; continue; }
        const line = {
          id: `${index}-${entry.id}-${costId}`, month: index + 1,
          name: [names.get(costId) || "Khoản mục khác", entry.work].filter(Boolean).join(" · "), amount,
          note: entry.explanation || entry.result || "",
        };
        if (isIncome) income.push(line);
        else {
          const group = groups.get(categoryById.get(costId) ?? "Vận hành")!;
          group.amount += amount;
          group.lines.push(line);
        }
      }
    }
  });
  const expenses = [...groups.values()];
  const totalIncome = income.reduce((sum, line) => sum + line.amount, 0);
  const totalExpense = expenses.reduce((sum, group) => sum + group.amount, 0);
  return { income, expenses, totalIncome, totalExpense, net: totalIncome - totalExpense, previousNet };
}
