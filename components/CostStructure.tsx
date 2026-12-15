"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useState } from "react";
import { digitalChannels } from "@/lib/data";
import MonthlyCostAllocation from "@/components/MonthlyCostAllocation";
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

export default function CostStructure() {
  const [rows, setRows] = useState<CostRow[]>(defaultCostRows);
  const [ready, setReady] = useState(true);
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState<{ row: CostRow; index: number } | null>(
    null
  );
  const [detailId, setDetailId] = useState<string | null>(null);
  const detailRow = rows.find((row) => row.id === detailId);

  useEffect(() => {
    setRows(loadCostRows());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    setError(!saveCostRows(rows));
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

  const digitalBudget = rows.reduce((sum, row) => sum + row.yearly, 0);
  const digitalOpex = rows
    .filter((row) => row.monthly !== null)
    .reduce((sum, row) => sum + row.yearly, 0);
  const oneOff = rows
    .filter((row) => row.monthly === null)
    .reduce((sum, row) => sum + row.yearly, 0);

  return (
    <section id="cost-structure">
      <h2>11 / Cơ cấu chi phí 2027</h2>
      <p>Ngân sách kinh doanh số theo kế hoạch hiện có. Đơn vị: triệu đồng.</p>

      <div className="grid">
        <div className="tile">
          <small>Tổng ngân sách năm</small>
          <div className="big">{fmt(digitalBudget)} tr</div>
        </div>
        <div className="tile">
          <small>Chi phí vận hành năm</small>
          <div className="big">{fmt(digitalOpex)} tr</div>
        </div>
        <div className="tile">
          <small>Đầu tư một lần</small>
          <div className="big">{fmt(oneOff)} tr</div>
        </div>
      </div>

      <h3 className="cf-sub">Phân bổ ngân sách</h3>
      <div className="cf-toolbar">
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
      <p role="status">
        {!ready
          ? "Đang tải…"
          : error
            ? "Không thể lưu trên trình duyệt. Thay đổi chỉ giữ trong phiên này."
            : "Sửa trực tiếp trong bảng. Tự động lưu trên trình duyệt này."}
      </p>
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
      <div className="scroll">
        <table className="kaizen-table cost-edit-table">
          <caption className="cost-caption">
            Tỷ trọng tính trên tổng ngân sách {fmt(digitalBudget)} triệu đồng
          </caption>
          <thead>
            <tr>
              <th scope="col">Khoản mục</th>
              <th scope="col">Loại chi phí</th>
              <th scope="col">Bình quân tháng (tr)</th>
              <th scope="col">Cả năm (tr)</th>
              <th scope="col">Tỷ trọng</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const share =
                digitalBudget > 0 ? (row.yearly / digitalBudget) * 100 : 0;
              return (
                <tr key={row.id}>
                  <td>
                    <input
                      className="kaizen-input"
                      aria-label={`Tên khoản mục ${row.item}`}
                      value={row.item}
                      onChange={(e) => update(row.id, { item: e.target.value })}
                    />
                  </td>
                  <td>
                    <select
                      className="kaizen-select"
                      aria-label={`Loại chi phí ${row.item}`}
                      value={row.monthly === null ? "one-off" : "recurring"}
                      onChange={(e) =>
                        update(row.id, {
                          monthly:
                            e.target.value === "one-off"
                              ? null
                              : row.yearly / 12,
                        })
                      }
                    >
                      <option value="recurring">Vận hành</option>
                      <option value="one-off">Đầu tư một lần</option>
                    </select>
                  </td>
                  <td>
                    {row.monthly === null ? (
                      "Không định kỳ"
                    ) : (
                      <input
                        type="number"
                        min="0"
                        step="any"
                        aria-label={`Bình quân tháng ${row.item}`}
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
                      aria-label={`Cả năm ${row.item}`}
                      value={row.yearly}
                      onChange={(e) => amount(row, e.target.value)}
                    />
                  </td>
                  <td>
                    <div className="cost-share">
                      <span>{fmt(share)}%</span>
                      <div className="cost-track" aria-hidden="true">
                        <div style={{ width: `${share}%` }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="cost-row-actions">
                      <RowActions>
                        <button
                          type="button"
                          aria-label={`Xem sửa ${row.item}`}
                          onClick={() => setDetailId(row.id)}
                        >
                          Xem / Sửa
                        </button>
                        <button
                          type="button"
                          className="bcg-del"
                          disabled={rows.length <= 1}
                          aria-label={`Xóa ${row.item}`}
                          onClick={() => {
                            setDeleted({
                              row,
                              index: rows.findIndex((r) => r.id === row.id),
                            });
                            setRows((prev) =>
                              prev.filter((r) => r.id !== row.id)
                            );
                          }}
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng cộng</th>
              <td>—</td>
              <td>—</td>
              <td>
                <b>{fmt(digitalBudget)}</b>
              </td>
              <td>
                <b>{digitalBudget > 0 ? "100%" : "0%"}</b>
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      {rows.length === 0 && (
        <p>Chưa có khoản mục. Chọn “Thêm mới” để bắt đầu.</p>
      )}
      <MonthlyCostAllocation costs={rows} costsReady={ready} />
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
            const yearly = details.reduce((sum, detail) => sum + detail.yearly, 0);
            update(detailRow.id, {
              details,
              yearly,
              monthly: detailRow.monthly === null ? null : yearly / 12,
            });
            setDetailId(null);
          }}
        />
      )}
      <h3 className="cf-sub">
        Ngân sách quảng cáo theo kênh — kế hoạch tham khảo ban đầu
      </h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Kênh</th>
              <th scope="col">Ngân sách năm (tr)</th>
            </tr>
          </thead>
          <tbody>
            {digitalChannels.map((channel) => (
              <tr key={channel.name}>
                <th scope="row">{channel.name}</th>
                <td>{fmt(channel.ads)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng quảng cáo</th>
              <td>
                <b>
                  {fmt(
                    digitalChannels.reduce((sum, channel) => sum + channel.ads, 0)
                  )}
                </b>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p>
        Bảng kênh là kế hoạch ban đầu, không tự thay đổi khi sửa khoản mục và
        không cộng thêm vào tổng chi phí phía trên.
      </p>
    </section>
  );
}
