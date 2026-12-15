"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useState } from "react";

export type CostDetail = {
  id: string;
  name: string;
  yearly: number;
  note: string;
};

type Props = {
  title: string;
  recurring: boolean;
  details: CostDetail[];
  onSave: (details: CostDetail[]) => void;
  onClose: () => void;
};

const fmt = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export default function CostDetailModal({
  title,
  recurring,
  details,
  onSave,
  onClose,
}: Props) {
  const [draft, setDraft] = useState<CostDetail[]>(() =>
    details.map((detail) => ({ ...detail }))
  );
  const [deleted, setDeleted] = useState<{
    detail: CostDetail;
    index: number;
  } | null>(null);
  const total = draft.reduce((sum, detail) => sum + detail.yearly, 0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function update(id: string, patch: Partial<CostDetail>) {
    setDraft((prev) =>
      prev.map((detail) =>
        detail.id === id ? { ...detail, ...patch } : detail
      )
    );
  }

  function save() {
    if (!Number.isFinite(total)) return;
    onSave(
      draft.map((detail) => ({
        ...detail,
        name: detail.name.trim() || "Khoản chi",
      }))
    );
  }

  return (
    <div
      className="cost-modal-root"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="cost-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cost-detail-title"
      >
        <div className="cost-modal-head">
          <h3 id="cost-detail-title">
            Chi tiết — {title.split("(")[0].trim() || "Khoản mục"}
          </h3>
          <button type="button" aria-label="Đóng chi tiết" onClick={onClose}>
            Đóng
          </button>
        </div>
        <p>
          Đơn vị: triệu đồng. Lưu chi tiết sẽ cập nhật tổng tiền của khoản mục.
        </p>
        <button
          type="button"
          onClick={() =>
            setDraft((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                name: "",
                yearly: 0,
                note: "",
              },
            ])
          }
        >
          + Thêm mới
        </button>
        {deleted && (
          <p>
            Đã xóa “{deleted.detail.name || "Chi tiết"}”.{" "}
            <button
              type="button"
              onClick={() => {
                setDraft((prev) => {
                  const next = [...prev];
                  next.splice(deleted.index, 0, deleted.detail);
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
          <table className="kaizen-table cost-detail-table">
            <thead>
              <tr>
                <th scope="col">Khoản chi thành phần</th>
                {recurring && <th scope="col">Bình quân tháng (tr)</th>}
                <th scope="col">Cả năm (tr)</th>
                <th scope="col">Ghi chú</th>
                <th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {draft.map((detail, index) => (
                <tr key={detail.id}>
                  <td>
                    <input
                      className="kaizen-input"
                      aria-label={`Tên chi tiết ${index + 1}`}
                      placeholder="Tên khoản chi"
                      value={detail.name}
                      onChange={(event) =>
                        update(detail.id, { name: event.target.value })
                      }
                    />
                  </td>
                  {recurring && (
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        aria-label={`Bình quân tháng chi tiết ${index + 1}`}
                        value={Number((detail.yearly / 12).toFixed(6))}
                        onChange={(event) => {
                          const yearly = Number(event.target.value) * 12;
                          if (Number.isFinite(yearly) && yearly >= 0) {
                            update(detail.id, { yearly });
                          }
                        }}
                      />
                    </td>
                  )}
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label={`Cả năm chi tiết ${index + 1}`}
                      value={detail.yearly}
                      onChange={(event) => {
                        const yearly = Number(event.target.value);
                        if (Number.isFinite(yearly) && yearly >= 0) {
                          update(detail.id, { yearly });
                        }
                      }}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      aria-label={`Ghi chú chi tiết ${index + 1}`}
                      value={detail.note}
                      onChange={(event) =>
                        update(detail.id, { note: event.target.value })
                      }
                    />
                  </td>
                  <td>
                    <RowActions>
                      <button
                        type="button"
                        className="bcg-del"
                        aria-label={`Xóa chi tiết ${index + 1}`}
                        onClick={() => {
                          setDeleted({ detail, index });
                          setDraft((prev) =>
                            prev.filter((entry) => entry.id !== detail.id)
                          );
                        }}
                      >
                        Xóa
                      </button>
                    </RowActions>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Tổng cộng</th>
                {recurring && <td>{fmt(total / 12)}</td>}
                <td>
                  <b>{fmt(total)}</b>
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
        {draft.length === 0 && (
          <p>Chưa có chi tiết. Chọn “Thêm mới” để nhập.</p>
        )}
        <div className="cost-modal-actions">
          <button type="button" onClick={onClose}>
            Hủy
          </button>
          <button
            type="button"
            disabled={!Number.isFinite(total)}
            onClick={save}
          >
            Lưu chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}
