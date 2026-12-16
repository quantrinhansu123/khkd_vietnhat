"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";

type BusinessApp = {
  id: string;
  category: string;
  link: string;
  note: string;
};

type Mode = "add" | "view" | "edit";

const storageKey = "khkd-business-apps-v1";

function toSafeHref(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

function isValidLinkInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return toSafeHref(trimmed) !== null;
}

export default function BusinessApps() {
  const [apps, setApps] = useState<BusinessApp[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<Mode>("add");
  const [selected, setSelected] = useState<BusinessApp | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const categories = Array.from(
    new Set(apps.map((item) => item.category.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "vi"));

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item) =>
              item &&
              typeof item.id === "string" &&
              typeof item.category === "string" &&
              typeof item.link === "string" &&
              typeof item.note === "string"
          )
        ) {
          setApps(parsed);
        }
      }
      setReady(true);
    } catch {
      setError("Không thể đọc danh sách app trên trình duyệt.");
    }
  }, []);

  function persist(next: BusinessApp[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setApps(next);
      setError("");
      return true;
    } catch {
      setError("Không thể lưu danh sách app trên trình duyệt. Vui lòng thử lại.");
      return false;
    }
  }

  function openDialog(nextMode: Mode, item: BusinessApp | null = null) {
    setError("");
    setSelected(item);
    setMode(nextMode);
    dialog.current?.showModal();
  }

  function saveApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "view") return;

    const fields = new FormData(event.currentTarget);
    const category = String(fields.get("category") ?? "").trim();
    const link = String(fields.get("link") ?? "").trim();
    const note = String(fields.get("note") ?? "").trim();

    if (!category) {
      setError("Vui lòng nhập danh mục app.");
      return;
    }
    if (!isValidLinkInput(link)) {
      setError("Link app phải là đường dẫn hợp lệ (ví dụ: https://example.com).");
      return;
    }

    const entry: BusinessApp = {
      id: selected?.id ?? crypto.randomUUID(),
      category,
      link,
      note,
    };

    const next = selected
      ? apps.map((row) => (row.id === selected.id ? entry : row))
      : [...apps, entry];

    if (persist(next)) {
      dialog.current?.close();
    }
  }

  function deleteApp(item: BusinessApp) {
    if (!window.confirm(`Xóa app “${item.category}”?`)) return;
    persist(apps.filter((row) => row.id !== item.id));
  }

  return (
    <section id="app-kinh-doanh">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0 }}>App kinh doanh</h2>
        <button
          type="button"
          style={{ flexShrink: 0 }}
          disabled={!ready}
          onClick={() => openDialog("add")}
        >
          Thêm app
        </button>
      </div>

      {error && !dialog.current?.open && <p role="alert">{error}</p>}

      <div className="scroll">
        <table className="kaizen-table">
          <thead>
            <tr>
              <th scope="col">STT</th>
              <th scope="col">Danh mục app</th>
              <th scope="col">Link app</th>
              <th scope="col">Ghi chú</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 ? (
              <tr>
                <td colSpan={5}>{ready ? "Chưa có app nào." : "Đang tải…"}</td>
              </tr>
            ) : (
              apps.map((item, index) => {
                const href = toSafeHref(item.link);
                return (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{item.category}</strong>
                    </td>
                    <td>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#1d4ed8", textDecoration: "underline", wordBreak: "break-all" }}
                        >
                          {item.link}
                        </a>
                      ) : (
                        item.link || "—"
                      )}
                    </td>
                    <td style={{ whiteSpace: "pre-wrap" }}>{item.note || "—"}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <RowActions>
                        <button type="button" onClick={() => openDialog("view", item)}>
                          Xem
                        </button>
                        <button type="button" onClick={() => openDialog("edit", item)}>
                          Sửa
                        </button>
                        <button type="button" onClick={() => deleteApp(item)}>
                          Xóa
                        </button>
                      </RowActions>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <dialog
        ref={dialog}
        className="cost-detail-modal personnel-dialog"
        aria-labelledby="business-app-dialog-title"
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setSelected(null);
          setMode("add");
          setError("");
        }}
      >
        <form key={`${mode}-${selected?.id ?? "new"}`} onSubmit={saveApp}>
          <h3 id="business-app-dialog-title">
            {mode === "add" ? "Thêm app" : mode === "edit" ? "Sửa app" : "Xem app"}
          </h3>
          <fieldset
            disabled={mode === "view"}
            style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
          >
            <p>
              <label>
                Danh mục app
                <input
                  className="kaizen-input"
                  name="category"
                  list="business-app-category-options"
                  defaultValue={selected?.category ?? ""}
                  placeholder="Nhập danh mục hoặc tên app"
                  required
                  autoFocus
                />
              </label>
              <datalist id="business-app-category-options">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </p>
            <p>
              <label>
                Link app
                <input
                  className="kaizen-input"
                  name="link"
                  type="text"
                  defaultValue={selected?.link ?? ""}
                  placeholder="https://..."
                />
              </label>
            </p>
            <p>
              <label>
                Ghi chú
                <textarea
                  className="kaizen-input"
                  name="note"
                  rows={4}
                  defaultValue={selected?.note ?? ""}
                  placeholder="Mô tả mục đích sử dụng, tài khoản, lưu ý..."
                />
              </label>
            </p>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>
              {mode === "view" ? "Đóng" : "Hủy"}
            </button>
            {mode !== "view" && <button type="submit">Lưu app</button>}
          </div>
        </form>
      </dialog>
    </section>
  );
}
