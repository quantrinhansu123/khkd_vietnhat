"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import RowActions from "@/components/RowActions";
import styles from "./page.module.css";

const modules = [
  ["BHTY", "Tiếp cận khách hàng theo bốn bước Biết, Hiểu, Tin và Yêu."],
  ["AIDA", "Xây dựng điểm chạm qua bốn giai đoạn: thu hút, tạo quan tâm, khơi gợi mong muốn và thúc đẩy hành động."],
  ["Phễu khách hàng", "Mô tả hành trình từ nhận biết, hỏi hàng, tư vấn và báo giá đến mua hàng và mua lại."],
  ["Khung 6P", "Rà soát các yếu tố cần phối hợp khi xây dựng phương án kinh doanh."],
  ["SWOT", "Nhận diện điểm mạnh, điểm yếu, cơ hội và thách thức."],
  ["TOWS", "Kết hợp các yếu tố SWOT để đề xuất hướng hành động."],
  ["Phân tích đối thủ", "So sánh sản phẩm, giá, kênh bán và điểm khác biệt trên thị trường."],
  ["SMART", "Xác định mục tiêu cụ thể, đo được, khả thi, phù hợp và có thời hạn."],
  ["Kaizen", "Ghi nhận vấn đề, đề xuất cải tiến và đánh giá kết quả."],
] as const;

const groups = [
  { title: "Quy trình", items: ["Kaizen", "SWOT", "TOWS", "SMART"] },
  { title: "Khách hàng", items: ["AIDA", "BHTY", "Phễu khách hàng"] },
  { title: "MKT", items: ["Khung 6P", "Phân tích đối thủ"] },
] as const;

type Group = (typeof groups)[number]["title"];
type Item = { id: string; group: Group; name: string; description: string };
const storageKey = "khkd-process-kit-v1";
const defaultItems: Item[] = groups.flatMap(({ title, items }) =>
  items.map((name) => ({
    id: name,
    group: title,
    name,
    description: modules.find(([label]) => label === name)?.[1] ?? "",
  })),
);

export default function UsageTheoryPage() {
  const [items, setItems] = useState(defaultItems);
  const [activeGroup, setActiveGroup] = useState<Group>("Quy trình");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ group: Group; item?: Item; readOnly?: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved) && saved.every((item) => item
        && typeof item.id === "string" && typeof item.name === "string"
        && typeof item.description === "string" && groups.some(({ title }) => title === item.group))) {
        setItems(saved);
      }
      setReady(true);
    } catch {
      setError("Không đọc được bộ quy trình đã lưu.");
    }
  }, []);

  useEffect(() => {
    if (editor) dialog.current?.showModal();
  }, [editor]);

  function persist(next: Item[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setItems(next);
      setError("");
      return true;
    } catch {
      setError("Không lưu được thay đổi trong trình duyệt.");
      return false;
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || editor.readOnly) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const description = String(data.get("description") ?? "").trim();
    if (!name || !description) {
      setError("Nhập tên và mô tả.");
      return;
    }
    const item: Item = { id: editor.item?.id ?? crypto.randomUUID(), group: editor.group, name, description };
    const next = editor.item ? items.map((row) => row.id === item.id ? item : row) : [...items, item];
    if (persist(next)) dialog.current?.close();
  }

  return (
    <div id="product-kit" className="product-kit" role="region" aria-labelledby="product-kit-title">
      <div className="product-kit-head">
        <h2 id="product-kit-title">Lý thuyết sử dụng</h2>
        <p>Các phương pháp tham khảo để xây dựng kế hoạch kinh doanh, tiếp cận khách hàng và cải tiến quy trình.</p>
      </div>
      <div className="product-kit-body">
        {!editor && error && <p role="alert">{error}</p>}
        <div className={styles.tabs} role="tablist" aria-label="Nhóm bộ quy trình">
          {groups.map(({ title }, index) => (
            <button key={title} type="button" role="tab" id={`process-tab-${index}`}
              aria-controls={`process-panel-${index}`} aria-selected={activeGroup === title}
              tabIndex={activeGroup === title ? 0 : -1}
              onClick={() => setActiveGroup(title)}
              onKeyDown={(event) => {
                let next = index;
                if (event.key === "ArrowRight") next = (index + 1) % groups.length;
                else if (event.key === "ArrowLeft") next = (index - 1 + groups.length) % groups.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = groups.length - 1;
                else return;
                event.preventDefault();
                setActiveGroup(groups[next].title);
                document.getElementById(`process-tab-${next}`)?.focus();
              }}>
              {title}
            </button>
          ))}
        </div>
        {groups.map(({ title }, index) => (
          <div key={title} id={`process-panel-${index}`} role="tabpanel" aria-labelledby={`process-tab-${index}`}
            hidden={activeGroup !== title} tabIndex={0}>
            <div className="overview-table-toolbar">
              <button type="button" disabled={!ready} onClick={() => { setError(""); setEditor({ group: title }); }}>+ Thêm mục</button>
            </div>
            <div className="scroll">
              <table className="kaizen-table" aria-label={title}>
                <thead><tr><th scope="col">Tên</th><th scope="col">Mô tả</th><th scope="col">Thao tác</th></tr></thead>
                <tbody>
                  {items.filter((item) => item.group === title).map((item) => (
                    <tr key={item.id}>
                      <th scope="row">{item.name}</th>
                      <td style={{ whiteSpace: "pre-wrap" }}>{item.description}</td>
                      <td>
                        <RowActions>
                          <button type="button" onClick={() => { setError(""); setEditor({ group: title, item, readOnly: true }); }}>Xem</button>
                          <button type="button" disabled={!ready} onClick={() => { setError(""); setEditor({ group: title, item }); }}>Sửa</button>
                          <button type="button" disabled={!ready} onClick={() => {
                            if (window.confirm(`Xóa mục “${item.name}”?`)) persist(items.filter((row) => row.id !== item.id));
                          }}>Xóa</button>
                        </RowActions>
                      </td>
                    </tr>
                  ))}
                  {!items.some((item) => item.group === title) && <tr><td colSpan={3}>Chưa có mục nào.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="process-item-title" onClose={() => { setEditor(null); setError(""); }}>
        {editor && <form onSubmit={save}>
          <h3 id="process-item-title">{editor.readOnly ? "Xem mục" : editor.item ? "Sửa mục" : "Thêm mục"} · {editor.group}</h3>
          <p><label>Tên <input className="kaizen-input" name="name" defaultValue={editor.item?.name} readOnly={editor.readOnly} required /></label></p>
          <p><label>Mô tả <textarea className="kaizen-input" name="description" rows={4} defaultValue={editor.item?.description} readOnly={editor.readOnly} required /></label></p>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>{editor.readOnly ? "Đóng" : "Hủy"}</button>
            {!editor.readOnly && <button type="submit">Lưu</button>}
          </div>
        </form>}
      </dialog>
    </div>
  );
}
