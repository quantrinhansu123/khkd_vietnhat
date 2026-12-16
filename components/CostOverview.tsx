"use client";

import RowActions from "@/components/RowActions";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import CostDetailModal from "@/components/CostDetailModal";
import {
  allocatedExpense,
  costCategory,
  financeCategories,
  defaultCostRows,
  detailsFor,
  loadCostRows,
  loadCostMonths,
  MONTHLY_COST_STORAGE_KEY,
  saveCostRows,
  validDetails,
  type CostRow,
  type CostMonth,
  type FinanceCategory,
} from "@/lib/costStorage";

const fmt = (value: number) =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export default function CostOverview() {
  const [rows, setRows] = useState<CostRow[]>(defaultCostRows);
  const [ready, setReady] = useState(false);
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("year");
  const [selectedPeriod, setSelectedPeriod] = useState(1);
  const [months, setMonths] = useState<CostMonth[]>([]);
  const [allocationError, setAllocationError] = useState(false);
  const [entryError, setEntryError] = useState("");
  const [editingExpense, setEditingExpense] = useState<CostRow | null>(null);
  const entryDialog = useRef<HTMLDialogElement>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<{ row: CostRow; index: number } | null>(
    null
  );
  const detailRow = rows.find((row) => row.id === detailId);

  useEffect(() => {
    setRows(loadCostRows());
    try { setMonths(loadCostMonths() ?? []); }
    catch { setAllocationError(true); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveCostRows(rows);
  }, [rows, ready]);

  function update(id: string, patch: Partial<CostRow>) {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  function amount(row: CostRow, raw: string, monthly = false) {
    const n = Number(raw);
    const yearly = monthly ? n * 12 : n;
    if (!Number.isFinite(yearly) || yearly < 0) return;
    const details = row.details?.map((detail, index) => ({
      ...detail,
      yearly:
        row.yearly > 0
          ? (detail.yearly / row.yearly) * yearly
          : index === 0
            ? yearly
            : 0,
    }));
    update(row.id, {
      yearly,
      monthly: row.monthly === null ? null : yearly / 12,
      details: details?.length ? details : undefined,
    });
  }

  const yearly = period === "year";
  const periodSize = period === "quarter" ? 3 : 1;
  const first = (selectedPeriod - 1) * periodSize;
  const periodLabel = yearly ? "Năm 2027" : `${period === "quarter" ? "Quý" : "Tháng"} ${selectedPeriod}`;
  const periodMonths = yearly ? months : months.slice(first, first + periodSize);
  const periodAmount = (row: CostRow) => periodMonths.reduce(
    (sum, month) => sum + (allocatedExpense(month, row.id) ?? 0), 0,
  );
  const total = rows.reduce((sum, row) => sum + periodAmount(row), 0);
  const opex = rows
    .filter((row) => row.monthly !== null)
    .reduce((sum, row) => sum + periodAmount(row), 0);
  const oneOff = rows
    .filter((row) => row.monthly === null)
    .reduce((sum, row) => sum + periodAmount(row), 0);

  const monthAmounts = Object.fromEntries(rows.map((row) => [row.id, allocatedExpense(months[selectedPeriod - 1], row.id) ?? 0]));
  const visibleRows = yearly ? rows : rows.filter((row) =>
    row.yearly > 0 || defaultCostRows.some((entry) => entry.id === row.id)
    || periodMonths.some((month) => allocatedExpense(month, row.id) !== undefined)
  );

  function removeMonthlyCost(row: CostRow) {
    if (!window.confirm(`Xóa khoản chi “${row.item}” của tháng ${selectedPeriod}?`)) return;
    try {
      const saved = loadCostMonths();
      if (!saved) throw new Error();
      const next = saved.map((month, index) => {
        if (index !== selectedPeriod - 1) return month;
        const amounts = { ...month.amounts };
        delete amounts[row.id];
        return { ...month, amounts, entries: month.entries?.map((entry) => {
          if (entry.costType === "Thu") return entry;
          const amounts = { ...entry.amounts };
          delete amounts[row.id];
          return { ...entry, amounts };
        }) };
      });
      localStorage.setItem(MONTHLY_COST_STORAGE_KEY, JSON.stringify(next));
      setMonths(next);
      setAllocationError(false);
    } catch {
      setAllocationError(true);
    }
  }

  function addMonthlyCost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const item = String(data.get("item") ?? "").trim();
    const value = Number(String(data.get("amount") ?? "").replaceAll(".", "").replace(",", "."));
    if (!item || !Number.isFinite(value) || value <= 0) {
      setEntryError("Nhập tên khoản mục và số tiền lớn hơn 0.");
      return;
    }
    try {
      const saved = loadCostMonths() ?? Array.from({ length: 12 }, (): CostMonth => ({
        amounts: {}, work: "", result: "", costType: "Chi an toàn",
      }));
      const index = selectedPeriod - 1;
      const month = saved[index];
      if (month.costType === "Thu") {
        setEntryError("Tháng này đang được đặt là Thu. Chọn tháng chi để thêm khoản chi.");
        return;
      }
      const id = editingExpense?.id ?? crypto.randomUUID();
      const yearly = editingExpense?.yearly ?? 0;
      const cost = {
        ...editingExpense,
        id, item, yearly, monthly: data.get("kind") === "one-off" ? null : yearly / 12,
        note: String(data.get("note") ?? "").trim(),
        category: data.get("category") as FinanceCategory,
      };
      const nextRows = editingExpense ? rows.map((row) => row.id === id ? cost : row) : [...rows, cost];
      const nextMonths = saved.map((entry, i) => i === index
        ? { ...entry, deleted: false, amounts: { ...entry.amounts, [id]: value }, entries: entry.entries?.map((allocation) => {
          if (allocation.costType === "Thu") return allocation;
          const amounts = { ...allocation.amounts };
          delete amounts[id];
          return { ...allocation, amounts };
        }) }
        : entry);
      localStorage.setItem(MONTHLY_COST_STORAGE_KEY, JSON.stringify(nextMonths));
      if (!saveCostRows(nextRows)) {
        localStorage.setItem(MONTHLY_COST_STORAGE_KEY, JSON.stringify(saved));
        throw new Error("Cannot save cost rows");
      }
      setMonths(nextMonths);
      setRows(nextRows);
      setAllocationError(false);
      entryDialog.current?.close();
    } catch {
      setEntryError("Không thể lưu khoản chi trên trình duyệt. Vui lòng thử lại.");
    }
  }

  return (
    <section id="cost-overview">
      <h2>Tổng quan cơ cấu chi phí</h2>

      <div className="grid cost-summary-grid">
        <div className="tile">
          <small>Tổng chi đã phân bổ · {periodLabel}</small>
          <div className="big">{fmt(total)} tr</div>
        </div>
        <div className="tile">
          <small>Chi phí vận hành</small>
          <div className="big">{fmt(opex)} tr</div>
        </div>
        <div className="tile">
          <small>Đầu tư một lần</small>
          <div className="big">{fmt(oneOff)} tr</div>
        </div>
      </div>

      <h3 className="overview-detail-title">Chi phí chi tiết 2027</h3>
      <div className="overview-table-toolbar">
        <select className="kaizen-select" aria-label="Xem chi phí theo" value={period} onChange={(event) => {
          setPeriod(event.target.value as typeof period);
          setSelectedPeriod(1);
        }}>
          <option value="month">Theo tháng</option>
          <option value="quarter">Theo quý</option>
          <option value="year">Theo năm</option>
        </select>
          {!yearly && <select className="kaizen-select" aria-label="Kỳ chi phí" value={selectedPeriod}
            onChange={(event) => setSelectedPeriod(Number(event.target.value))}>
            {Array.from({ length: period === "quarter" ? 4 : 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>{period === "quarter" ? "Quý" : "Tháng"} {index + 1}</option>
            ))}
        </select>}
        {period === "month" && <button type="button" disabled={!ready} onClick={() => entryDialog.current?.showModal()}>
          + Thêm khoản chi
        </button>}
        {yearly && <button
          type="button"
          onClick={() =>
            setRows((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                item: "Khoản mục mới",
                yearly: 0,
                monthly: 0,
              },
            ])
          }
        >
          + Thêm mới
        </button>}
      </div>

      <dialog ref={entryDialog} className="cost-detail-modal personnel-dialog" aria-labelledby="monthly-entry-title"
        onClose={() => {
          entryDialog.current?.querySelector("form")?.reset();
          setEntryError("");
          setEditingExpense(null);
        }}>
        <form key={editingExpense?.id ?? "new"} onSubmit={addMonthlyCost}>
          <h3 id="monthly-entry-title">{editingExpense ? "Sửa khoản chi" : "Thêm khoản chi"} · Tháng {selectedPeriod}</h3>
          <p><label>Khoản mục <input className="kaizen-input" name="item" defaultValue={editingExpense?.item} required autoFocus /></label></p>
          <p><label>Nhóm tài chính <select className="kaizen-select" name="category" defaultValue={editingExpense ? costCategory(editingExpense) : "Vận hành"}>
            {financeCategories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select></label></p>
          <p><label>Loại chi phí <select className="kaizen-select" name="kind" defaultValue={editingExpense?.monthly === null ? "one-off" : "recurring"}>
            <option value="recurring">Vận hành</option>
            <option value="one-off">Đầu tư một lần</option>
          </select></label></p>
          <p><label>Số tiền (triệu đồng) <input className="kaizen-input" name="amount" type="text" inputMode="decimal"
            defaultValue={editingExpense && monthAmounts[editingExpense.id] !== undefined
              ? monthAmounts[editingExpense.id].toLocaleString("vi-VN", { maximumFractionDigits: 20 })
              : undefined}
            onChange={(event) => {
              const input = event.currentTarget;
              const [whole, ...decimals] = input.value.replace(/[^\d,]/g, "").split(",");
              const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
              input.value = decimals.length ? `${grouped},${decimals.join("")}` : grouped;
            }} required /></label></p>
          <p><label>Ghi chú <textarea className="kaizen-input" name="note" rows={3} defaultValue={editingExpense?.note} /></label></p>
          {entryError && <p role="alert">{entryError}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => entryDialog.current?.close()}>Hủy</button>
            <button type="submit">Lưu khoản chi</button>
          </div>
        </form>
      </dialog>

      {deleted && (
        <p>
          Đã xóa “{deleted.row.item}”.{" "}
          <button
            type="button"
            onClick={() => {
              setRows((prev) => {
                const next = [...prev];
                next.splice(deleted.index, 0, deleted.row);
                return next;
              });
              setDeleted(null);
            }}
          >
            Hoàn tác
          </button>
        </p>
      )}

      <div className="scroll overview-table-wrap">
        <table className="kaizen-table cost-edit-table">
          <thead>
            <tr>
              <th>Khoản mục</th>
              <th>Nhóm tài chính</th>
              <th>Loại</th>
              {yearly && <><th>Ngân sách BQ tháng (tr)</th><th>Ngân sách năm (tr)</th></>}
              <th>Đã phân bổ · {periodLabel} (tr)</th>
              {period !== "quarter" && <th>Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => !yearly ? (
              <tr key={row.id}>
                <th scope="row">{row.item}{row.note && <div style={{ whiteSpace: "pre-wrap", fontWeight: 400, textTransform: "none" }}>{row.note}</div>}</th>
                <td>{costCategory(row)}</td>
                <td>{row.monthly === null ? "Đầu tư một lần" : "Vận hành"}</td>
                <td>{fmt(periodAmount(row))}</td>
                {period === "month" && <td><RowActions>
                  <button type="button" disabled={!ready || months[selectedPeriod - 1]?.costType === "Thu"} onClick={() => {
                    setEditingExpense(row);
                    entryDialog.current?.showModal();
                  }}>Sửa</button>
                  <button type="button" disabled={!Object.hasOwn(monthAmounts, row.id) || months[selectedPeriod - 1]?.costType === "Thu"}
                    onClick={() => removeMonthlyCost(row)}>Xóa</button>
                </RowActions></td>}
              </tr>
            ) : (
              <tr key={row.id}>
                <td>
                  <input
                    className="kaizen-input"
                    value={row.item}
                    aria-label={`Tên ${row.item}`}
                    onChange={(e) => update(row.id, { item: e.target.value })}
                  />
                </td>
                <td><select className="kaizen-select" aria-label={`Nhóm tài chính: ${row.item}`} value={costCategory(row)}
                  onChange={(event) => update(row.id, { category: event.target.value as FinanceCategory })}>
                  {financeCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select></td>
                <td>
                  <select
                    className="kaizen-select"
                    value={row.monthly === null ? "one-off" : "recurring"}
                    onChange={(e) =>
                      update(row.id, {
                        monthly:
                          e.target.value === "one-off" ? null : row.yearly / 12,
                      })
                    }
                  >
                    <option value="recurring">Vận hành</option>
                    <option value="one-off">Đầu tư một lần</option>
                  </select>
                </td>
                <td>
                  {row.monthly === null ? (
                    "—"
                  ) : (
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={Number(row.monthly.toFixed(6))}
                      onChange={(e) => amount(row, e.target.value, true)}
                    />
                  )}
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={Number(row.yearly.toFixed(6))}
                    onChange={(e) => amount(row, e.target.value)}
                  />
                </td>
                <td>{fmt(periodAmount(row))}</td>
                <td>
                  <div className="cost-row-actions">
                    <RowActions>
                      <button type="button" onClick={() => setDetailId(row.id)}>
                        Xem / Sửa
                      </button>
                      <button
                        type="button"
                        className="bcg-del"
                        disabled={rows.length <= 1}
                        onClick={() => {
                          setDeleted({
                            row,
                            index: rows.findIndex((r) => r.id === row.id),
                          });
                          setRows((prev) => prev.filter((r) => r.id !== row.id));
                        }}
                      >
                        Xóa
                      </button>
                    </RowActions>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng</th>
              <td colSpan={yearly ? 4 : 2} />
              <td>
                <b>{fmt(total)}</b>
              </td>
              {period !== "quarter" && <td />}
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="overview-table-note">
        <p>{allocationError ? "Không đọc được dữ liệu phân bổ chi phí."
          : "Tổng hợp các khoản đã nhập trong bảng phân bổ theo tháng tại Cơ cấu chi phí. Tháng chưa nhập được tính là 0."}</p>
      <p>
        Ngân sách KD số (triệu đồng). Chi tiết đầy đủ tại tab{" "}
        <Link href="/co-cau-chi-phi">Cơ cấu chi phí</Link>.
      </p>
      </div>

      {detailRow && (
        <CostDetailModal
          key={detailRow.id}
          title={detailRow.item}
          recurring={detailRow.monthly !== null}
          details={
            validDetails(detailRow.details)
              ? detailRow.details
              : detailsFor({ ...detailRow, details: undefined })
          }
          onClose={() => setDetailId(null)}
          onSave={(details) => {
            const yearly = details.reduce((sum, d) => sum + d.yearly, 0);
            update(detailRow.id, {
              details,
              yearly,
              monthly: detailRow.monthly === null ? null : yearly / 12,
            });
            setDetailId(null);
          }}
        />
      )}
    </section>
  );
}
