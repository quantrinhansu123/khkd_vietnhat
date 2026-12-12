"use client";

import { useEffect, useState } from "react";

type Cost = { id: string; item: string; yearly: number };
const costTypes = ["Thu", "Chi an toàn", "Chi mạo hiểm"] as const;
type CostType = typeof costTypes[number];
type Month = { amounts: Record<string, number>; work: string; result: string; costType?: CostType };
const storageKey = "khkd-monthly-cost-allocation-v1";
const emptyMonths = (): Month[] => Array.from({ length: 12 }, () => ({ amounts: {}, work: "", result: "", costType: "Chi an toàn" }));
const typeOf = (month: Month): CostType => month.costType ?? "Chi an toàn";
const fmt = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const columnTitle = (item: string) => item.split("(")[0].trim() || "Chưa đặt tên";

function validMonths(value: unknown): value is Month[] {
  return Array.isArray(value) && value.length === 12 && value.every((month) =>
    month && typeof month.work === "string" && typeof month.result === "string" &&
    (month.costType === undefined || costTypes.includes(month.costType)) &&
    month.amounts && typeof month.amounts === "object" && !Array.isArray(month.amounts) &&
    Object.values(month.amounts).every((amount) => typeof amount === "number" && Number.isFinite(amount) && amount >= 0)
  );
}

export default function MonthlyCostAllocation({ costs, costsReady }: { costs: Cost[]; costsReady: boolean }) {
  const [months, setMonths] = useState<Month[]>(emptyMonths);
  const [ready, setReady] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (validMonths(parsed)) setMonths(parsed);
      }
    } catch { setError(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(months)); setError(false); }
    catch { setError(true); }
  }, [months, ready]);

  const enabled = ready || costsReady;
  const budget = costs.reduce((sum, cost) => sum + cost.yearly, 0);
  const monthTotal = (month: Month) => costs.reduce((sum, cost) => sum + (month.amounts[cost.id] ?? 0), 0);
  const costTotal = (id: string) => months.reduce((sum, month) => sum + (typeOf(month) === "Thu" ? 0 : month.amounts[id] ?? 0), 0);
  const typeTotal = (type: CostType) => months.filter((month) => typeOf(month) === type).reduce((sum, month) => sum + monthTotal(month), 0);
  const safe = typeTotal("Chi an toàn");
  const risk = typeTotal("Chi mạo hiểm");
  const total = safe + risk;
  const remaining = budget - total;

  function setAmount(index: number, id: string, raw: string) {
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount < 0) return;
    setMonths((prev) => prev.map((month, i) => i === index ? { ...month, amounts: { ...month.amounts, [id]: amount } } : month));
  }
  function setText(index: number, field: "work" | "result", text: string) {
    setMonths((prev) => prev.map((month, i) => i === index ? { ...month, [field]: text } : month));
  }

  return (
    <div className="monthly-costs">
      <h3 className="cf-sub">Phân bổ chi tiết theo tháng</h3>
      {error && <p role="alert">Không thể lưu phân bổ trên trình duyệt. Thay đổi chỉ giữ trong phiên này.</p>}
      {costs.length === 0 && <p>Thêm khoản mục ở bảng ngân sách phía trên để phân bổ tiền.</p>}
      <div className="scroll">
        <table className="kaizen-table monthly-cost-table">
          <caption className="cost-caption">Phân bổ tiền và theo dõi công việc năm 2027 — cuộn ngang để xem đầy đủ các cột</caption>
          <thead><tr><th scope="col">Tháng</th><th scope="col">Loại CP</th>{costs.map((cost) => <th scope="col" key={cost.id}>{columnTitle(cost.item)}</th>)}<th scope="col">Tổng tiền (tr)</th><th scope="col">Công việc / mục tiêu</th><th scope="col">Kết quả đạt được</th></tr></thead>
          <tbody>{months.map((month, index) => <tr key={index}>
            <th scope="row">Tháng {index + 1}</th>
            <td><select className="kaizen-select" disabled={!enabled} aria-label={`Loại CP tháng ${index + 1}`} value={typeOf(month)} onChange={(event) => {
              const costType = event.target.value as CostType;
              setMonths((prev) => prev.map((entry, i) => i === index ? { ...entry, costType } : entry));
            }}>{costTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select></td>
            {costs.map((cost) => <td key={cost.id}><input type="number" min="0" step="any" disabled={!enabled} aria-label={`Tháng ${index + 1} — ${cost.item}`} value={month.amounts[cost.id] ?? 0} onChange={(event) => setAmount(index, cost.id, event.target.value)} /></td>)}
            <td><b>{fmt(monthTotal(month))}</b></td>
            <td><textarea className="kaizen-area" rows={3} disabled={!enabled} aria-label={`Công việc tháng ${index + 1}`} placeholder="Công việc, mục tiêu cần hoàn thành…" value={month.work} onChange={(event) => setText(index, "work", event.target.value)} /></td>
            <td><textarea className="kaizen-area" rows={3} disabled={!enabled} aria-label={`Kết quả tháng ${index + 1}`} placeholder="Công việc đã hoàn thành, số liệu đạt được…" value={month.result} onChange={(event) => setText(index, "result", event.target.value)} /></td>
          </tr>)}</tbody>
          <tfoot>
            <tr><th scope="row">Đã phân bổ chi</th><td>Hai loại chi</td>{costs.map((cost) => <td key={cost.id}><b>{fmt(costTotal(cost.id))}</b></td>)}<td><b>{fmt(total)}</b></td><td colSpan={2} /></tr>
            <tr><th scope="row">Ngân sách năm</th><td>—</td>{costs.map((cost) => <td key={cost.id}>{fmt(cost.yearly)}</td>)}<td>{fmt(budget)}</td><td colSpan={2} /></tr>
            <tr><th scope="row">Còn lại / vượt</th><td>—</td>{costs.map((cost) => {
              const difference = cost.yearly - costTotal(cost.id);
              return <td key={cost.id}>{difference < -0.005 ? "Vượt " : "Còn "}{fmt(Math.abs(difference))}</td>;
            })}<td>{remaining < -0.005 ? "Vượt " : "Còn "}{fmt(Math.abs(remaining))}</td><td colSpan={2}>Đối chiếu từng khoản mục với ngân sách năm.</td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
