"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CostDetailModal from "@/components/CostDetailModal";
import {
  defaultCostRows,
  detailsFor,
  loadCostRows,
  saveCostRows,
  validDetails,
  type CostRow,
} from "@/lib/costStorage";

const fmt = (value: number) =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export default function CostOverview() {
  const [rows, setRows] = useState<CostRow[]>(defaultCostRows);
  const [ready, setReady] = useState(true);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<{ row: CostRow; index: number } | null>(
    null
  );
  const detailRow = rows.find((row) => row.id === detailId);

  useEffect(() => {
    setRows(loadCostRows());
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

  const total = rows.reduce((sum, row) => sum + row.yearly, 0);
  const opex = rows
    .filter((row) => row.monthly !== null)
    .reduce((sum, row) => sum + row.yearly, 0);
  const oneOff = rows
    .filter((row) => row.monthly === null)
    .reduce((sum, row) => sum + row.yearly, 0);

  return (
    <section id="cost-overview">
      <h2>01c / Tổng quan cơ cấu chi phí</h2>
      <p>
        Ngân sách KD số (triệu đồng). Chi tiết đầy đủ tại tab{" "}
        <Link href="/co-cau-chi-phi">Cơ cấu chi phí</Link>.
      </p>

      <div className="grid">
        <div className="tile">
          <small>Tổng ngân sách năm</small>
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

      <div className="cf-toolbar" style={{ marginTop: 14 }}>
        <button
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
        </button>
      </div>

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

      <div className="scroll" style={{ marginTop: 10 }}>
        <table className="kaizen-table cost-edit-table">
          <thead>
            <tr>
              <th>Khoản mục</th>
              <th>Loại</th>
              <th>Tháng (tr)</th>
              <th>Năm (tr)</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <input
                    className="kaizen-input"
                    value={row.item}
                    aria-label={`Tên ${row.item}`}
                    onChange={(e) => update(row.id, { item: e.target.value })}
                  />
                </td>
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
                    value={row.yearly}
                    onChange={(e) => amount(row, e.target.value)}
                  />
                </td>
                <td>
                  <div className="cost-row-actions">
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
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng</th>
              <td colSpan={2} />
              <td>
                <b>{fmt(total)}</b>
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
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
