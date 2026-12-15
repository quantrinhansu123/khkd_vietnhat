"use client";

import RowActions from "@/components/RowActions";
import { useState } from "react";
import {
  BCG_POTENTIAL_CUT,
  BCG_VALUE_CUT,
  bcgClass,
  bcgCustomers,
  bcgQuadrants,
} from "@/lib/data";

type Row = {
  id: string;
  name: string;
  potential: number;
  value: number;
  customers: number;
};

const W = 520;
const H = 340;
const PAD = { l: 48, r: 16, t: 16, b: 40 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;
const MAX_VALUE = 2;
const MAX_POTENTIAL = 30;

function newId() {
  return `bcg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function BcgMatrix() {
  const [rows, setRows] = useState<Row[]>(() =>
    bcgCustomers.map((p) => ({ ...p, id: newId() }))
  );

  function update(
    id: string,
    key: "name" | "potential" | "value" | "customers",
    v: string
  ) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (key === "name") return { ...r, name: v };
        const n = Number(v);
        return { ...r, [key]: Number.isFinite(n) ? n : 0 };
      })
    );
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: newId(),
        name: `Nhóm mới ${prev.length + 1}`,
        potential: 10,
        value: 1,
        customers: 100,
      },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  const xOf = (value: number) =>
    PAD.l +
    ((MAX_VALUE - Math.min(Math.max(value, 0), MAX_VALUE)) / MAX_VALUE) * PW;
  const yOf = (potential: number) =>
    PAD.t +
    ((MAX_POTENTIAL - Math.min(Math.max(potential, 0), MAX_POTENTIAL)) /
      MAX_POTENTIAL) *
      PH;

  const midX = xOf(BCG_VALUE_CUT);
  const midY = yOf(BCG_POTENTIAL_CUT);

  return (
    <section id="bcg">
      <h2>06 / Phân loại khách hàng theo ma trận BCG</h2>
      <p>
        Phân loại nhóm khách theo khả năng quay lại mua (ngưỡng{" "}
        {BCG_POTENTIAL_CUT}%) và giá trị doanh thu lịch sử so với trung bình
        (ngưỡng {BCG_VALUE_CUT}). Có thể <b>thêm nhóm mới</b>, sửa tên và số liệu
        — ma trận và phân loại tự cập nhật.
      </p>

      <div className="bcg-wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Ma trận BCG"
          className="bcg-svg"
        >
          <rect
            x={PAD.l}
            y={PAD.t}
            width={midX - PAD.l}
            height={midY - PAD.t}
            fill="#eaf7ef"
          />
          <rect
            x={midX}
            y={PAD.t}
            width={PAD.l + PW - midX}
            height={midY - PAD.t}
            fill="#fff5e5"
          />
          <rect
            x={PAD.l}
            y={midY}
            width={midX - PAD.l}
            height={PAD.t + PH - midY}
            fill="#eaf3ff"
          />
          <rect
            x={midX}
            y={midY}
            width={PAD.l + PW - midX}
            height={PAD.t + PH - midY}
            fill="#fff0f0"
          />

          <text x={PAD.l + 8} y={PAD.t + 18} className="bcg-q" fill="#219653">
            NGÔI SAO
          </text>
          <text
            x={PAD.l + PW - 8}
            y={PAD.t + 18}
            className="bcg-q"
            fill="#d78a25"
            textAnchor="end"
          >
            DẤU HỎI
          </text>
          <text x={PAD.l + 8} y={PAD.t + PH - 8} className="bcg-q" fill="#3478c9">
            BÒ SỮA
          </text>
          <text
            x={PAD.l + PW - 8}
            y={PAD.t + PH - 8}
            className="bcg-q"
            fill="#d65a5a"
            textAnchor="end"
          >
            CHÓ
          </text>

          <line
            x1={midX}
            y1={PAD.t}
            x2={midX}
            y2={PAD.t + PH}
            stroke="#94a3b8"
            strokeDasharray="4 4"
          />
          <line
            x1={PAD.l}
            y1={midY}
            x2={PAD.l + PW}
            y2={midY}
            stroke="#94a3b8"
            strokeDasharray="4 4"
          />
          <rect
            x={PAD.l}
            y={PAD.t}
            width={PW}
            height={PH}
            fill="none"
            stroke="#cbd5e1"
          />

          {rows.map((r) => {
            const q = bcgQuadrants[bcgClass(r)];
            const rad = 8 + Math.sqrt(Math.max(r.customers / 100, 0)) * 3;
            const cx = xOf(r.value);
            const cy = yOf(r.potential);
            const label =
              r.name.length > 18 ? `${r.name.slice(0, 16)}…` : r.name;
            return (
              <g key={r.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={rad}
                  fill={q.color}
                  fillOpacity={0.75}
                  stroke="white"
                  strokeWidth={2}
                />
                <text
                  x={cx}
                  y={cy + rad + 13}
                  textAnchor="middle"
                  className="bcg-label"
                >
                  {label}
                </text>
              </g>
            );
          })}

          <text
            x={PAD.l + PW / 2}
            y={H - 8}
            textAnchor="middle"
            className="bcg-axis"
          >
            Giá trị doanh thu lịch sử tương đối (cao → thấp)
          </text>
          <text
            x={14}
            y={PAD.t + PH / 2}
            textAnchor="middle"
            className="bcg-axis"
            transform={`rotate(-90 14 ${PAD.t + PH / 2})`}
          >
            Khả năng quay lại mua (%)
          </text>
          <text x={PAD.l} y={H - 24} className="bcg-axis" textAnchor="middle">
            {MAX_VALUE}
          </text>
          <text
            x={PAD.l + PW}
            y={H - 24}
            className="bcg-axis"
            textAnchor="middle"
          >
            0
          </text>
          <text x={midX} y={H - 24} className="bcg-axis" textAnchor="middle">
            {BCG_VALUE_CUT}
          </text>
          <text
            x={PAD.l - 6}
            y={PAD.t + 4}
            className="bcg-axis"
            textAnchor="end"
          >
            {MAX_POTENTIAL}
          </text>
          <text
            x={PAD.l - 6}
            y={midY + 4}
            className="bcg-axis"
            textAnchor="end"
          >
            {BCG_POTENTIAL_CUT}
          </text>
          <text
            x={PAD.l - 6}
            y={PAD.t + PH}
            className="bcg-axis"
            textAnchor="end"
          >
            0
          </text>
        </svg>

        <div className="bcg-table-panel">
          <div className="bcg-table-actions">
            <button type="button" onClick={addRow}>
              + Thêm mới
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Nhóm khách hàng</th>
                  <th>Khả năng quay lại (%)</th>
                  <th>Giá trị tương đối (× TB)</th>
                  <th>Số khách</th>
                  <th>Phân loại</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const q = bcgQuadrants[bcgClass(r)];
                  return (
                    <tr key={r.id}>
                      <td>
                        <input
                          className="bcg-name-input"
                          type="text"
                          aria-label={`Tên nhóm ${r.name}`}
                          value={r.name}
                          onChange={(e) => update(r.id, "name", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          aria-label={`Khả năng quay lại ${r.name}`}
                          value={r.potential}
                          onChange={(e) =>
                            update(r.id, "potential", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.1"
                          aria-label={`Giá trị tương đối ${r.name}`}
                          value={r.value}
                          onChange={(e) => update(r.id, "value", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          aria-label={`Số khách ${r.name}`}
                          value={r.customers}
                          onChange={(e) =>
                            update(r.id, "customers", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <b style={{ color: q.color }}>{q.title}</b>
                      </td>
                      <td>
                        <RowActions>
                          <button
                            type="button"
                            className="bcg-del"
                            aria-label={`Xóa ${r.name}`}
                            onClick={() => removeRow(r.id)}
                            disabled={rows.length <= 1}
                          >
                            Xóa
                          </button>
                        </RowActions>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        {(Object.keys(bcgQuadrants) as (keyof typeof bcgQuadrants)[]).map(
          (k) => {
            const q = bcgQuadrants[k];
            const members = rows
              .filter((r) => bcgClass(r) === k)
              .map((r) => r.name);
            return (
              <div className="tile" key={k} style={{ borderColor: q.color }}>
                <h3 style={{ color: q.color }}>{q.title}</h3>
                <b>{members.length ? members.join(", ") : "Chưa có nhóm khách"}</b>
                <p>{q.strategy}</p>
              </div>
            );
          }
        )}
      </div>
      <p className="temple-note">
        Kích thước bong bóng theo số khách của nhóm. Giá trị tương đối = doanh
        thu lịch sử bình quân của nhóm ÷ bình quân toàn bộ khách; lớn hơn 1 nghĩa
        là cao hơn mức trung bình.
      </p>
    </section>
  );
}
