"use client";

import RowActions from "@/components/RowActions";
import { crmQuoteStatuses, crmQuotesSeed, type CrmQuoteStatus } from "@/lib/data";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

type Quote = {
  id: string;
  customer: string;
  product: string;
  amount: number;
  discount: number;
  owner: string;
  quoteDate: string;
  status: CrmQuoteStatus;
  note: string;
};

type Mode = "add" | "view" | "edit";

const storageKey = "khkd-quotes-v1";
const personnelStorageKey = "khkd-personnel";
const productsStorageKey = "khkd-products";

function today() {
  return new Date().toISOString().slice(0, 10);
}

const fmt = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

function afterDiscount(amount: number, discount: number) {
  const safeDiscount = Math.min(Math.max(discount, 0), 100);
  return Math.round(amount * (1 - safeDiscount / 100) * 100) / 100;
}

function isQuoteStatus(value: unknown): value is CrmQuoteStatus {
  return typeof value === "string" && (crmQuoteStatuses as readonly string[]).includes(value);
}

function readProductNames(): Promise<string[]> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve([]);
      return;
    }
    try {
      const open = indexedDB.open(productsStorageKey, 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains("catalog")) {
          open.result.createObjectStore("catalog");
        }
      };
      open.onerror = () => resolve([]);
      open.onsuccess = () => {
        const database = open.result;
        if (!database.objectStoreNames.contains("catalog")) {
          database.close();
          resolve([]);
          return;
        }
        const tx = database.transaction("catalog", "readonly");
        const req = tx.objectStore("catalog").get(productsStorageKey);
        tx.oncomplete = () => {
          database.close();
          const list = Array.isArray(req.result) ? req.result : [];
          const names = list
            .map((item) => (item && typeof item.name === "string" ? item.name.trim() : ""))
            .filter(Boolean);
          resolve(Array.from(new Set(names)));
        };
        tx.onabort = () => {
          database.close();
          resolve([]);
        };
      };
    } catch {
      resolve([]);
    }
  });
}

function createSeedQuotes(): Quote[] {
  const date = today();
  return crmQuotesSeed.map((entry, index) => ({
    id: `seed-quote-${index + 1}`,
    customer: entry.customer,
    product: entry.product,
    amount: entry.amount,
    discount: entry.discount,
    owner: entry.owner,
    quoteDate: date,
    status: entry.status,
    note: "",
  }));
}

export default function Quotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("Tất cả");
  const [mode, setMode] = useState<Mode>("add");
  const [selected, setSelected] = useState<Quote | null>(null);
  const [ownerOptions, setOwnerOptions] = useState<string[]>([]);
  const [productOptions, setProductOptions] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null) {
        const parsed: unknown = JSON.parse(stored);
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (item) =>
              item &&
              typeof item.id === "string" &&
              typeof item.customer === "string" &&
              typeof item.product === "string" &&
              typeof item.amount === "number" &&
              typeof item.discount === "number" &&
              typeof item.owner === "string" &&
              typeof item.quoteDate === "string" &&
              isQuoteStatus(item.status) &&
              typeof item.note === "string"
          )
        ) {
          setQuotes(parsed);
        } else {
          setQuotes(createSeedQuotes());
        }
      } else {
        setQuotes(createSeedQuotes());
      }
      setReady(true);
    } catch {
      setError("Không thể đọc danh sách báo giá trên trình duyệt.");
    }

    try {
      const personnelRaw = localStorage.getItem(personnelStorageKey);
      if (personnelRaw) {
        const parsed: unknown = JSON.parse(personnelRaw);
        if (Array.isArray(parsed)) {
          const names = parsed
            .map((p) => (p && typeof p.name === "string" ? p.name.trim() : ""))
            .filter(Boolean);
          setOwnerOptions(Array.from(new Set(names)));
        }
      }
    } catch {
      // Ignore optional autocomplete source errors
    }

    void readProductNames().then(setProductOptions);
  }, []);

  const visibleQuotes = useMemo(
    () =>
      filterStatus === "Tất cả"
        ? quotes
        : quotes.filter((row) => row.status === filterStatus),
    [quotes, filterStatus]
  );

  const stats = useMemo(() => {
    const total = quotes.length;
    const pending = quotes.filter((q) => q.status === "Chờ duyệt").length;
    const sentOrApproved = quotes.filter(
      (q) => q.status === "Đã duyệt" || q.status === "Đã gửi"
    ).length;
    const totalAfter = quotes
      .filter((q) => q.status !== "Từ chối")
      .reduce((sum, q) => sum + afterDiscount(q.amount, q.discount), 0);
    return { total, pending, sentOrApproved, totalAfter };
  }, [quotes]);

  function persist(next: Quote[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setQuotes(next);
      setError("");
      return true;
    } catch {
      setError("Không thể lưu danh sách báo giá trên trình duyệt. Vui lòng thử lại.");
      return false;
    }
  }

  function openDialog(nextMode: Mode, quote: Quote | null = null) {
    setError("");
    setSelected(quote);
    setMode(nextMode);
    dialog.current?.showModal();
  }

  function saveQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "view") return;

    const fields = new FormData(event.currentTarget);
    const customer = String(fields.get("customer") ?? "").trim();
    const product = String(fields.get("product") ?? "").trim();
    const amount = Number(fields.get("amount"));
    const discount = Number(fields.get("discount") ?? 0);
    const owner = String(fields.get("owner") ?? "").trim();
    const quoteDate = String(fields.get("quoteDate") ?? "").trim() || today();
    const rawStatus = fields.get("status");
    const status: CrmQuoteStatus = isQuoteStatus(rawStatus) ? rawStatus : "Nháp";
    const note = String(fields.get("note") ?? "").trim();

    if (!customer || !product) {
      setError("Vui lòng nhập khách hàng và sản phẩm.");
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Giá trị báo giá phải là số không âm.");
      return;
    }
    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      setError("Chiết khấu phải từ 0% đến 100%.");
      return;
    }

    const entry: Quote = {
      id: selected?.id ?? crypto.randomUUID(),
      customer,
      product,
      amount,
      discount,
      owner,
      quoteDate,
      status,
      note,
    };

    const next = selected
      ? quotes.map((row) => (row.id === selected.id ? entry : row))
      : [entry, ...quotes];

    if (persist(next)) {
      dialog.current?.close();
    }
  }

  function deleteQuote(quote: Quote) {
    if (!window.confirm(`Xóa báo giá cho “${quote.customer}”?`)) return;
    persist(quotes.filter((row) => row.id !== quote.id));
  }

  return (
    <section id="bao-gia">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0 }}>Danh sách báo giá</h2>
        <button
          type="button"
          style={{ flexShrink: 0 }}
          disabled={!ready}
          onClick={() => openDialog("add")}
        >
          Thêm báo giá
        </button>
      </div>

      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="tile">
          <small>Tổng báo giá</small>
          <div className="big">{stats.total}</div>
        </div>
        <div className="tile">
          <small>Chờ duyệt</small>
          <div className="big">{stats.pending}</div>
        </div>
        <div className="tile">
          <small>Đã duyệt / Đã gửi</small>
          <div className="big">{stats.sentOrApproved}</div>
        </div>
        <div className="tile">
          <small>Giá trị sau CK (tr)</small>
          <div className="big">{fmt(stats.totalAfter)}</div>
        </div>
      </div>

      <div className="crm-filters" style={{ marginBottom: 12 }}>
        <label>
          Trạng thái
          <select
            className="kaizen-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Tất cả">Tất cả</option>
            {crmQuoteStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && !dialog.current?.open && <p role="alert">{error}</p>}

      <div className="scroll">
        <table className="kaizen-table">
          <thead>
            <tr>
              <th scope="col">STT</th>
              <th scope="col">Khách hàng</th>
              <th scope="col">Sản phẩm</th>
              <th scope="col">Giá trị (tr)</th>
              <th scope="col">CK (%)</th>
              <th scope="col">Sau CK (tr)</th>
              <th scope="col">Phụ trách</th>
              <th scope="col">Ngày báo giá</th>
              <th scope="col">Trạng thái</th>
              <th scope="col">Ghi chú</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visibleQuotes.length === 0 ? (
              <tr>
                <td colSpan={11}>
                  {ready ? "Chưa có báo giá nào." : "Đang tải…"}
                </td>
              </tr>
            ) : (
              visibleQuotes.map((row, index) => (
                <tr key={row.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{row.customer}</strong>
                  </td>
                  <td>{row.product}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{fmt(row.amount)}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{fmt(row.discount)}%</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <strong>{fmt(afterDiscount(row.amount, row.discount))}</strong>
                  </td>
                  <td>{row.owner || "—"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{row.quoteDate || "—"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{row.status}</td>
                  <td style={{ whiteSpace: "pre-wrap" }}>{row.note || "—"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <RowActions>
                      <button type="button" onClick={() => openDialog("view", row)}>
                        Xem
                      </button>
                      <button type="button" onClick={() => openDialog("edit", row)}>
                        Sửa
                      </button>
                      <button type="button" onClick={() => deleteQuote(row)}>
                        Xóa
                      </button>
                    </RowActions>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <dialog
        ref={dialog}
        className="cost-detail-modal personnel-dialog"
        aria-labelledby="quote-dialog-title"
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setSelected(null);
          setMode("add");
          setError("");
        }}
      >
        <form key={`${mode}-${selected?.id ?? "new"}`} onSubmit={saveQuote}>
          <h3 id="quote-dialog-title">
            {mode === "add"
              ? "Thêm báo giá"
              : mode === "edit"
              ? "Sửa báo giá"
              : "Xem báo giá"}
          </h3>
          <fieldset
            disabled={mode === "view"}
            style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
          >
            <p>
              <label>
                Khách hàng
                <input
                  className="kaizen-input"
                  name="customer"
                  defaultValue={selected?.customer ?? ""}
                  placeholder="Tên công ty / khách hàng"
                  required
                  autoFocus
                />
              </label>
            </p>
            <p>
              <label>
                Sản phẩm
                <input
                  className="kaizen-input"
                  name="product"
                  list="quote-product-options"
                  defaultValue={selected?.product ?? ""}
                  placeholder="Chọn hoặc nhập sản phẩm"
                  required
                />
              </label>
              <datalist id="quote-product-options">
                {productOptions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </p>
            <p>
              <label>
                Giá trị (triệu đồng)
                <input
                  className="kaizen-input"
                  name="amount"
                  type="number"
                  step="any"
                  min="0"
                  defaultValue={selected?.amount ?? 0}
                  required
                />
              </label>
            </p>
            <p>
              <label>
                Chiết khấu (%)
                <input
                  className="kaizen-input"
                  name="discount"
                  type="number"
                  step="any"
                  min="0"
                  max="100"
                  defaultValue={selected?.discount ?? 0}
                />
              </label>
            </p>
            <p>
              <label>
                Phụ trách
                <input
                  className="kaizen-input"
                  name="owner"
                  list="quote-owner-options"
                  defaultValue={selected?.owner ?? ""}
                  placeholder="Chọn từ nhân sự hoặc nhập tên"
                />
              </label>
              <datalist id="quote-owner-options">
                {ownerOptions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </p>
            <p>
              <label>
                Ngày báo giá
                <input
                  className="kaizen-input"
                  name="quoteDate"
                  type="date"
                  defaultValue={selected?.quoteDate ?? today()}
                />
              </label>
            </p>
            <p>
              <label>
                Trạng thái
                <select
                  className="kaizen-input"
                  name="status"
                  defaultValue={selected?.status ?? "Nháp"}
                >
                  {crmQuoteStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </p>
            <p>
              <label>
                Ghi chú
                <textarea
                  className="kaizen-input"
                  name="note"
                  rows={3}
                  defaultValue={selected?.note ?? ""}
                  placeholder="Điều kiện thanh toán, lịch giao, lưu ý..."
                />
              </label>
            </p>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>
              {mode === "view" ? "Đóng" : "Hủy"}
            </button>
            {mode !== "view" && <button type="submit">Lưu báo giá</button>}
          </div>
        </form>
      </dialog>
    </section>
  );
}
