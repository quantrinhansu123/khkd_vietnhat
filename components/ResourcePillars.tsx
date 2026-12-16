"use client";

import { useEffect, useState } from "react";
import { perspectiveColors, resourcePillars } from "@/lib/data";

const foundations = [
  "Quản trị dữ liệu",
  "Tuân thủ bảo vệ dữ liệu cá nhân",
  "Phối hợp Sales – CSKH – Kinh doanh số",
];

const storageKey = "bsc-resource-pillar-items";
const mapPillars = resourcePillars.filter(({ name }) => name !== "Vốn và ngân sách");

export default function ResourcePillars() {
  const [items, setItems] = useState<Record<string, string[]>>({});
  const [editor, setEditor] = useState<{ pillar: string; index: number; value: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openMenu, setOpenMenu] = useState<{ pillar: string; index: number } | null>(null);
  const [revisions, setRevisions] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/bsc-resource-pillars", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const rows: { pillar: string; items: string[]; revision: number }[] = await response.json();
        let localItems: Record<string, string[]> = {};
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
          localItems = Object.fromEntries(resourcePillars.flatMap(({ name }) => {
            const list = saved?.[name];
            return Array.isArray(list) && list.every((item) => typeof item === "string") ? [[name, list]] : [];
          }));
        } catch {
          // Supabase remains available if browser storage cannot be read.
        }
        setItems({ ...localItems, ...Object.fromEntries(rows.map(({ pillar, items }) => [pillar, items])) });
        setRevisions(Object.fromEntries(rows.map(({ pillar, revision }) => [pillar, revision])));
        setReady(true);
      } catch {
        if (!controller.signal.aborted) setError("Không tải được các mục BSC từ Supabase. Hãy tải lại trang.");
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function save(pillar: string, list: string[]) {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/bsc-resource-pillars", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pillar, items: list, revision: revisions[pillar] ?? null }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Không lưu được thay đổi.");
        return;
      }
      setItems((previous) => ({ ...previous, [pillar]: list }));
      setRevisions((previous) => ({ ...previous, [pillar]: result.revision }));
      setEditor(null);
    } catch {
      setError("Không lưu được các mục BSC vào Supabase.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="temple">
      <h3>Trụ cột nguồn lực nâng đỡ bản đồ BSC</h3>

      <div className="temple-roof">
        MỤC TIÊU 2027: 30 TỶ · BSC: TÀI CHÍNH · KHÁCH HÀNG · QUY TRÌNH · PHÁT
        TRIỂN
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="pillars">
        {mapPillars.map((p) => {
          const list = items[p.name] ?? p.detail;
          const active = editor?.pillar === p.name ? editor : null;

          function renderEditor() {
            if (!active) return null;
            return (
              <form className="pillar-editor" onSubmit={(event) => {
                event.preventDefault();
                const value = active.value.trim();
                if (!value) return;
                const next = [...list];
                next[active.index] = value;
                save(p.name, next);
              }}>
                <input
                  aria-label={`Nội dung mục trong ${p.name}`}
                  autoFocus
                  required
                  maxLength={1000}
                  disabled={saving}
                  value={active.value}
                  onChange={(event) => setEditor({ ...active, value: event.target.value })}
                />
                <div className="pillar-actions">
                  <button type="submit" disabled={saving || !active.value.trim()}>{saving ? "Đang lưu…" : "Lưu"}</button>
                  <button type="button" disabled={saving} onClick={() => setEditor(null)}>Hủy</button>
                </div>
              </form>
            );
          }

          return (
          <div className="pillar" key={p.name}>
            <div className="pillar-head">
              <b>{p.name}</b>
              <span className="pillar-figure">{p.figure}</span>
            </div>
            <div className="pillar-cards">
              {list.map((item, index) => (
                <div className="pillar-card" key={index}>
                  {active?.index === index ? renderEditor() : (
                    <>
                      <span className="pillar-item-text" title={item}>{item}</span>
                      <div className="pillar-item-menu" onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
                      }} onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.currentTarget.querySelector("button")?.focus();
                          setOpenMenu(null);
                        }
                      }}>
                        <button type="button" className="pillar-menu-trigger" disabled={!ready || saving || !!editor}
                          aria-label={`Thao tác: ${item}`}
                          aria-expanded={openMenu?.pillar === p.name && openMenu.index === index}
                          onClick={() => setOpenMenu((current) => current?.pillar === p.name && current.index === index ? null : { pillar: p.name, index })}
                        >⋯</button>
                        {openMenu?.pillar === p.name && openMenu.index === index && (
                          <div className="pillar-actions pillar-menu-options">
                        <button type="button" aria-label={`Sửa: ${item}`} onClick={() => {
                          setOpenMenu(null);
                          setEditor({ pillar: p.name, index, value: item });
                        }}>Sửa</button>
                        <button type="button" disabled={!ready || saving || !!editor} aria-label={`Xóa: ${item}`} onClick={() => {
                          setOpenMenu(null);
                          if (window.confirm(`Xóa mục “${item}”?`)) {
                            save(p.name, list.filter((_, itemIndex) => itemIndex !== index));
                          }
                        }}>Xóa</button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
              {active?.index === list.length ? renderEditor() : (
                <div className="pillar-actions">
                  <button type="button" disabled={!ready || saving || !!editor} aria-label={`Thêm mục trong ${p.name}`} onClick={() => setEditor({ pillar: p.name, index: list.length, value: "" })}>+ Thêm mục</button>
                </div>
              )}
            </div>
            <div className="chips">
              {p.feeds.map((f) => (
                <span
                  key={f}
                  className="chip"
                  style={{ background: perspectiveColors[f] }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
          );
        })}
      </div>

      <div className="temple-base">
        <div className="base-title">NỀN MÓNG</div>
        <div className="base-cells">
          {foundations.map((f) => (
            <div className="base-cell" key={f}>
              {f}
            </div>
          ))}
        </div>
      </div>
      <p className="temple-note">
        Nhãn màu cho biết trụ cột nuôi viễn cảnh BSC nào. Số liệu lấy từ đề án
        CSKH và kế hoạch Kinh doanh số.
      </p>
    </div>
  );
}
