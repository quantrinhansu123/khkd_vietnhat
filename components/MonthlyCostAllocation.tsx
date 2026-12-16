"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import RowActions from "@/components/RowActions";
import { costTypes, loadCostMonths, summarizeCostPeriod, MONTHLY_COST_STORAGE_KEY, type CostMonth as Month, type CostAllocation, type CostType } from "@/lib/costStorage";

type Cost = { id: string; item: string; yearly: number; monthly: number | null };
type Entry = CostAllocation & { month: number; id: string };
const blank = (): CostAllocation => ({ amounts: {}, work: "", result: "", explanation: "", costType: "Chi an toàn" });
const emptyMonths = (): Month[] => Array.from({ length: 12 }, blank);
const fmt = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const monthNumbers = Array.from({ length: 12 }, (_, index) => index + 1);

export default function MonthlyCostAllocation({ costs, costsReady }: { costs: Cost[]; costsReady: boolean }) {
  const [months, setMonths] = useState<Month[]>(emptyMonths);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [fromMonth, setFromMonth] = useState(1);
  const [toMonth, setToMonth] = useState(12);
  const [draft, setDraft] = useState<Entry | null>(null);
  const [original, setOriginal] = useState<Entry | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved = loadCostMonths();
      if (saved) setMonths(saved);
      setReady(true);
    } catch { setError("Không thể tải phân bổ trên trình duyệt. Hãy tải lại trang."); }
  }, []);

  const entries: Entry[] = months.flatMap((month, index) => [
    ...(!month.deleted ? [{ ...month, month: index + 1, id: `base-${index}` }] : []),
    ...(month.entries ?? []).filter((entry) => !entry.deleted).map((entry) => ({ ...entry, month: index + 1 })),
  ]);
  const visible = entries.filter((entry) => entry.month >= fromMonth && entry.month <= toMonth);
  const entryTotal = (entry: CostAllocation) => costs.reduce((sum, cost) => sum + (entry.amounts[cost.id] ?? 0), 0);
  const budget = costs.reduce((sum, cost) => sum + cost.yearly, 0);
  const expenses = (list: Entry[]) => list.reduce((sum, entry) => sum + (entry.costType === "Thu" ? 0 : entryTotal(entry)), 0);
  const remaining = budget - expenses(entries);
  const summary = summarizeCostPeriod(months, costs, fromMonth, toMonth);
  const periodLabel = fromMonth === toMonth ? `Tháng ${fromMonth}` : `Tháng ${fromMonth}–${toMonth}`;

  function persist(next: Month[]) {
    try {
      localStorage.setItem(MONTHLY_COST_STORAGE_KEY, JSON.stringify(next));
      setMonths(next);
      setError("");
      return true;
    } catch {
      setError("Không thể lưu phân bổ trên trình duyệt. Vui lòng thử lại.");
      return false;
    }
  }

  function open(entry?: Entry) {
    setOriginal(entry ?? null);
    setDraft(entry ? { ...entry, amounts: { ...entry.amounts } } : { ...blank(), id: crypto.randomUUID(), month: fromMonth });
    setError("");
    dialog.current?.showModal();
  }

  function removeFrom(list: Month[], entry: Entry) {
    return list.map((month, index) => {
      if (index !== entry.month - 1) return month;
      if (entry.id === `base-${index}`) return { ...blank(), deleted: true, entries: month.entries };
      return { ...month, entries: (month.entries ?? []).filter((row) => row.id !== entry.id) };
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    let next = original ? removeFrom(months, original) : months;
    const allocation = { amounts: draft.amounts, work: draft.work.trim(), result: draft.result.trim(), explanation: draft.explanation?.trim(), costType: draft.costType };
    next = next.map((month, index) => {
      if (index !== draft.month - 1) return month;
      if (original?.id === `base-${index}` && original.month === draft.month) {
        return { ...allocation, entries: month.entries };
      }
      return { ...month, entries: [...(month.entries ?? []), { ...allocation, id: crypto.randomUUID() }] };
    });
    if (persist(next)) {
      setFromMonth((value) => Math.min(value, draft.month));
      setToMonth((value) => Math.max(value, draft.month));
      dialog.current?.close();
    }
  }

  return (
    <div className="monthly-costs">
      <div className="grid" aria-live="polite">
        <div className="tile">
          <small>Tổng chi đã phân bổ · {periodLabel}</small>
          <div className="big">{ready && costsReady ? `${fmt(summary.total)} tr` : "…"}</div>
        </div>
        <div className="tile">
          <small>Chi phí vận hành · {periodLabel}</small>
          <div className="big">{ready && costsReady ? `${fmt(summary.operating)} tr` : "…"}</div>
        </div>
        <div className="tile">
          <small>Đầu tư một lần · {periodLabel}</small>
          <div className="big">{ready && costsReady ? `${fmt(summary.oneOff)} tr` : "…"}</div>
        </div>
      </div>
      <h3 className="cf-sub">Phân bổ chi tiết theo tháng</h3>
      <div className="cf-toolbar">
        <label>Từ tháng{" "}<select className="kaizen-select" value={fromMonth} onChange={(event) => {
          const value = Number(event.target.value); setFromMonth(value); setToMonth((end) => Math.max(end, value));
        }}>{monthNumbers.map((month) => <option key={month} value={month}>{month}</option>)}</select></label>
        <label>Đến tháng{" "}<select className="kaizen-select" value={toMonth} onChange={(event) => {
          const value = Number(event.target.value); setToMonth(value); setFromMonth((start) => Math.min(start, value));
        }}>{monthNumbers.map((month) => <option key={month} value={month}>{month}</option>)}</select></label>
        <button type="button" disabled={!ready || !costsReady} onClick={() => open()}>+ Thêm phân bổ</button>
      </div>
      {error && !dialog.current?.open && <p role="alert">{error}</p>}
      <div className="scroll">
        <table className="kaizen-table monthly-cost-table">
          <caption className="cost-caption">Phân bổ tiền và theo dõi công việc năm 2027 — cuộn ngang để xem đầy đủ các cột</caption>
          <thead><tr>{["Tháng", "Loại chi phí", "Hạng mục chi phí", "Tổng tiền (tr)", "Công việc / mục tiêu", "Kết quả đạt được", "Giải trình", "Thao tác"].map((title) => <th key={title} scope="col">{title}</th>)}</tr></thead>
          <tbody>
            {!visible.length && <tr><td colSpan={8}>{ready ? "Chưa có phân bổ trong khoảng tháng này." : "Đang tải…"}</td></tr>}
            {visible.map((entry) => <tr key={`${entry.month}-${entry.id}`}>
              <th scope="row">Tháng {entry.month}</th>
              <td>{entry.costType ?? "Chi an toàn"}</td>
              <td>{costs.length ? <details className="monthly-cost-items"><summary>Chi tiết khoản mục</summary>
                {costs.map((cost) => <p key={cost.id}>{cost.item.split("(")[0].trim() || "Chưa đặt tên"}: <b>{fmt(entry.amounts[cost.id] ?? 0)}</b> tr</p>)}
              </details> : "—"}</td>
              <td><b>{fmt(entryTotal(entry))}</b></td>
              <td style={{ whiteSpace: "pre-wrap" }}>{entry.work || "—"}</td>
              <td style={{ whiteSpace: "pre-wrap" }}>{entry.result || "—"}</td>
              <td style={{ whiteSpace: "pre-wrap" }}>{entry.explanation || "—"}</td>
              <td><RowActions>
                <button type="button" disabled={!ready || !costsReady} onClick={() => open(entry)}>Sửa</button>
                <button type="button" disabled={!ready || !costsReady} onClick={() => {
                  if (window.confirm(`Xóa phân bổ tháng ${entry.month}${entry.work ? ` “${entry.work}”` : ""}?`)) persist(removeFrom(months, entry));
                }}>Xóa</button>
              </RowActions></td>
            </tr>)}
          </tbody>
          <tfoot>
            <tr><th scope="row">Đã phân bổ chi</th><td colSpan={2}>{periodLabel}</td><td><b>{fmt(summary.total)}</b></td><td colSpan={4} /></tr>
            <tr><th scope="row">Ngân sách năm</th><td colSpan={2}>—</td><td>{fmt(budget)}</td><td colSpan={4} /></tr>
            <tr><th scope="row">Còn lại / vượt cả năm</th><td colSpan={2}>—</td><td>{remaining < -0.005 ? "Vượt " : "Còn "}{fmt(Math.abs(remaining))}</td><td colSpan={4} /></tr>
          </tfoot>
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="allocation-editor-title" onClose={() => { setDraft(null); setOriginal(null); setError(""); }}>
        {draft && <form onSubmit={save}>
          <h3 id="allocation-editor-title">{original ? "Sửa phân bổ" : "Thêm phân bổ"}</h3>
          <p><label>Tháng <select className="kaizen-select" autoFocus value={draft.month} onChange={(event) => setDraft({ ...draft, month: Number(event.target.value) })}>
            {monthNumbers.map((month) => <option key={month} value={month}>Tháng {month}</option>)}
          </select></label></p>
          <p><label>Loại chi phí <select className="kaizen-select" value={draft.costType ?? "Chi an toàn"} onChange={(event) => setDraft({ ...draft, costType: event.target.value as CostType })}>
            {costTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select></label></p>
          <fieldset style={{ border: "1px solid #cbd5e1", borderRadius: 8, maxHeight: 280, overflowY: "auto" }}>
            <legend>Hạng mục chi phí (triệu đồng)</legend>
            {costs.length ? costs.map((cost) => <p key={cost.id}><label>{cost.item}
              <input className="kaizen-input" type="number" min="0" step="any" value={draft.amounts[cost.id] ?? 0} onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value) && value >= 0) setDraft({ ...draft, amounts: { ...draft.amounts, [cost.id]: value } });
              }} />
            </label></p>) : <p>Chưa có hạng mục chi phí.</p>}
          </fieldset>
          <p><b>Tổng tiền: {fmt(entryTotal(draft))} tr</b></p>
          <p><label>Công việc / mục tiêu <textarea className="kaizen-input" rows={3} value={draft.work} onChange={(event) => setDraft({ ...draft, work: event.target.value })} /></label></p>
          <p><label>Kết quả đạt được <textarea className="kaizen-input" rows={3} value={draft.result} onChange={(event) => setDraft({ ...draft, result: event.target.value })} /></label></p>
          <p><label>Giải trình <textarea className="kaizen-input" rows={3} value={draft.explanation ?? ""} onChange={(event) => setDraft({ ...draft, explanation: event.target.value })} /></label></p>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions"><button type="button" onClick={() => dialog.current?.close()}>Hủy</button><button type="submit">Lưu phân bổ</button></div>
        </form>}
      </dialog>
    </div>
  );
}
