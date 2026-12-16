"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from "react";

type Product = { code: string; name: string; image: string; description: string; category?: string };
type Mode = "add" | "view" | "edit";
const storageKey = "khkd-products";
const maxImageBytes = 10 * 1024 * 1024;

function productStorage(next?: Product[]): Promise<Product[] | undefined> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(storageKey, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("catalog");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const database = open.result;
      const transaction = database.transaction("catalog", next ? "readwrite" : "readonly");
      const catalog = transaction.objectStore("catalog");
      const request = next ? catalog.put(next, storageKey) : catalog.get(storageKey);
      transaction.oncomplete = () => {
        database.close();
        resolve(next ? undefined : request.result);
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error);
      };
    };
  });
}

function isValidImage(value: string) {
  return !value || /^https?:\/\//i.test(value) || /^data:image\//i.test(value);
}

function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Chỉ chấp nhận file ảnh."));
      return;
    }
    if (file.size > maxImageBytes) {
      reject(new Error("Ảnh quá lớn (tối đa 10 MB)."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Không đọc được ảnh."));
    reader.readAsDataURL(file);
  });
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<Mode>("add");
  const [selected, setSelected] = useState<Product>();
  const [imageValue, setImageValue] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  const categoryNames = Array.from(new Set(products.map((product) => product.category?.trim() || "").filter(Boolean)))
    .sort((a, b) => a.localeCompare(b, "vi"));
  const groupedProducts = new Map<string, Product[]>();
  for (const product of products) {
    const category = product.category?.trim() || "";
    const group = groupedProducts.get(category) ?? [];
    group.push(product);
    groupedProducts.set(category, group);
  }
  const groups = Array.from(groupedProducts).sort(([a], [b]) =>
    !a ? 1 : !b ? -1 : a.localeCompare(b, "vi")
  );

  useEffect(() => {
    void productStorage().then((catalog) => {
      const legacy = catalog === undefined ? localStorage.getItem(storageKey) : null;
      setProducts(catalog ?? (legacy ? JSON.parse(legacy) : []));
      setReady(true);
    }).catch(() => setError("Không thể tải danh sách sản phẩm."));
  }, []);

  function open(nextMode: Mode, product?: Product) {
    setError("");
    setSelected(product);
    setImageValue(product?.image ?? "");
    setMode(nextMode);
    dialog.current?.showModal();
  }

  async function persist(next: Product[]) {
    if (saving.current) return false;
    saving.current = true;
    try {
      await productStorage(next);
      setProducts(next);
      setError("");
      return true;
    } catch {
      setError("Không thể lưu danh sách sản phẩm trên trình duyệt.");
      return false;
    } finally {
      saving.current = false;
    }
  }

  async function applyImageFile(file: File | undefined) {
    if (!file || mode === "view") return;
    try {
      const dataUrl = await readImageFile(file);
      setImageValue(dataUrl);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đọc được ảnh.");
    }
  }

  function onImagePaste(event: ClipboardEvent<HTMLDialogElement>) {
    if (mode === "view") return;
    const clipboard = event.clipboardData;
    const file = Array.from(clipboard.files).find((entry) => entry.type.startsWith("image/"))
      ?? Array.from(clipboard.items).find((item) => item.kind === "file" && item.type.startsWith("image/"))?.getAsFile();
    if (!file) return;
    event.preventDefault();
    void applyImageFile(file);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "view") return;
    const fields = new FormData(event.currentTarget);
    const enteredCategory = String(fields.get("category") ?? "").trim().replace(/\s+/g, " ");
    const category = categoryNames.find((name) => name.toLocaleLowerCase("vi") === enteredCategory.toLocaleLowerCase("vi")) ?? enteredCategory;
    const product = {
      code: String(fields.get("code")).trim(),
      name: String(fields.get("name")).trim(),
      image: imageValue.trim(),
      description: String(fields.get("description")).trim(),
      category,
    };
    if (!product.code || !product.name) return setError("Vui lòng nhập mã và tên sản phẩm.");
    if (products.some((row) => row !== selected && row.code.toLowerCase() === product.code.toLowerCase())) {
      return setError("Mã sản phẩm đã tồn tại.");
    }
    if (!isValidImage(product.image)) {
      return setError("Ảnh phải là link http(s) hoặc ảnh đã dán/tải lên.");
    }
    const next = selected ? products.map((row) => row === selected ? product : row) : [...products, product];
    if (await persist(next)) dialog.current?.close();
  }

  return (
    <section>
      <h2>Danh sách sản phẩm</h2>
      <button type="button" disabled={!ready} onClick={() => open("add")}>Thêm sản phẩm</button>
      {error && !dialog.current?.open && <p role="alert">{error}</p>}
      <div className="scroll" style={{ marginTop: 16 }}>
        <table className="kaizen-table">
          <thead><tr><th>Ảnh</th><th>Tên SP</th><th>Mã SP</th><th>Mô tả</th><th>Thao tác</th></tr></thead>
          {products.length === 0 && <tbody>
            {products.length === 0 && <tr><td colSpan={5}>{ready ? "Chưa có sản phẩm." : error || "Đang tải…"}</td></tr>}
          </tbody>}
          {groups.map(([category, group]) => <tbody key={category}>
            <tr>
              <th colSpan={5} scope="rowgroup" style={{ background: "#eaf3f5", color: "#163b56" }}>
                Loại SP: {category || "Chưa phân loại"} ({group.length})
              </th>
            </tr>
            {group.map((product) => (
              <tr key={product.code}>
                <td>{product.image ? <img className="product-table-image" src={product.image} alt={product.name} width={160} height={160} loading="lazy" /> : "—"}</td>
                <td><strong className="product-table-name">{product.name}</strong></td>
                <td>{product.code}</td>
                <td style={{ whiteSpace: "pre-wrap" }}>{product.description || "—"}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <RowActions>
                    <button type="button" onClick={() => open("view", product)}>Xem</button>
                    <button type="button" onClick={() => open("edit", product)}>Sửa</button>
                    <button type="button" onClick={() => {
                      if (window.confirm(`Xóa sản phẩm “${product.name}”?`)) persist(products.filter((row) => row !== product));
                    }}>Xóa</button>
                  </RowActions>
                </td>
              </tr>
            ))}
          </tbody>)}
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="product-dialog-title" onPaste={onImagePaste}
        onClose={() => { dialog.current?.querySelector("form")?.reset(); setImageValue(""); setError(""); }}>
        <form key={`${mode}-${selected?.code ?? ""}`} onSubmit={save}>
          <h3 id="product-dialog-title">{mode === "add" ? "Thêm sản phẩm" : mode === "edit" ? "Sửa sản phẩm" : "Xem sản phẩm"}</h3>
          <fieldset disabled={mode === "view"} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <p><label>Mã SP <input className="kaizen-input" name="code" defaultValue={selected?.code} required autoFocus /></label></p>
            <p><label>Tên SP <input className="kaizen-input" name="name" defaultValue={selected?.name} required /></label></p>
            <p>
              <label>Loại SP
                <input className="kaizen-input" name="category" list="product-category-options" defaultValue={selected?.category ?? ""} placeholder="Chọn loại có sẵn hoặc nhập loại mới" />
              </label>
              <datalist id="product-category-options">
                {categoryNames.map((category) => <option key={category} value={category} />)}
              </datalist>
            </p>
            <p>
              <label>
                Ảnh
                <input
                  className="kaizen-input"
                  type="text"
                  name="image"
                  value={imageValue}
                  placeholder="Dán ảnh (Ctrl+V), dán link, hoặc chọn file"
                  onChange={(e) => setImageValue(e.target.value)}
                />
              </label>
            </p>
            {mode !== "view" && (
              <p style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: -8 }}>
                <button type="button" onClick={() => fileInput.current?.click()}>Chọn ảnh</button>
                {imageValue && (
                  <button type="button" onClick={() => setImageValue("")}>Xóa ảnh</button>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    void applyImageFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </p>
            )}
            {imageValue && isValidImage(imageValue) && (
              <p>
                <img
                  src={imageValue}
                  alt="Xem trước"
                  width={120}
                  height={120}
                  style={{ objectFit: "contain", border: "1px solid #ddd", borderRadius: 8 }}
                />
              </p>
            )}
            <p><label>Mô tả <textarea className="kaizen-input" name="description" rows={4} defaultValue={selected?.description} /></label></p>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>{mode === "view" ? "Đóng" : "Hủy"}</button>
            {mode !== "view" && <button type="submit">Lưu sản phẩm</button>}
          </div>
        </form>
      </dialog>
    </section>
  );
}
