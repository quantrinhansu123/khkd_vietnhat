"use client";

import { useMemo, useState, type DragEvent } from "react";
import { actions as actionsSeed, eisenhowerQuads } from "@/lib/data";

type Item = {
  id: string;
  name: string;
  owner: string;
  time: string;
  urgent: boolean;
  important: boolean;
};

function seedItems(): Item[] {
  return actionsSeed.map((a, i) => ({
    id: `act-${i}-${a.name.slice(0, 12)}`,
    name: a.name,
    owner: a.owner,
    time: a.time,
    urgent: a.urgent,
    important: a.important,
  }));
}

export default function ActionPlan() {
  const [items, setItems] = useState(seedItems);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);

  const done = useMemo(
    () => items.filter((a) => checked[a.id]).length,
    [checked, items]
  );
  const percent = Math.round((done / Math.max(items.length, 1)) * 100);

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function moveToQuad(id: string, urgent: boolean, important: boolean) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, urgent, important } : item
      )
    );
  }

  function onDragStart(e: DragEvent, id: string) {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(id);
  }

  function onDragEnd() {
    setDraggingId(null);
    setOverKey(null);
  }

  function onDragOver(e: DragEvent, key: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (overKey !== key) setOverKey(key);
  }

  function onDragLeave(key: string) {
    setOverKey((prev) => (prev === key ? null : prev));
  }

  function onDrop(
    e: DragEvent,
    urgent: boolean,
    important: boolean,
    key: string
  ) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) moveToQuad(id, urgent, important);
    setDraggingId(null);
    setOverKey((prev) => (prev === key ? null : prev));
  }

  return (
    <section id="plan">
      <h2>07 / Kế hoạch hành động</h2>
      <p>
        Phân việc theo trục <b>Gấp</b> và <b>Quan trọng</b> (ma trận Eisenhower).
        Kéo thẻ giữa các ô để đổi mức ưu tiên; tick khi hoàn thành.
      </p>

      <div className="eisen-plot">
        <div className="eisen-y-label">Quan trọng ↑</div>

        <div className="eisen-frame">
          <div className="eisen-axis-vline" aria-hidden />
          <div className="eisen-axis-hline" aria-hidden />

          <div className="eisen-grid">
            {eisenhowerQuads.map((q) => {
              const quadItems = items.filter(
                (a) => a.urgent === q.urgent && a.important === q.important
              );
              const isOver = overKey === q.key;
              return (
                <div
                  className={`eisen-quad${isOver ? " eisen-quad-over" : ""}`}
                  key={q.key}
                  style={{ borderColor: q.color }}
                  onDragOver={(e) => onDragOver(e, q.key)}
                  onDragLeave={() => onDragLeave(q.key)}
                  onDrop={(e) => onDrop(e, q.urgent, q.important, q.key)}
                >
                  <div className="eisen-quad-head" style={{ color: q.color }}>
                    <b>{q.title}</b>
                    <small>{q.hint}</small>
                  </div>
                  <ul className="eisen-list">
                    {quadItems.length === 0 && (
                      <li className="eisen-empty">Thả thẻ vào đây</li>
                    )}
                    {quadItems.map((item) => {
                      const doneItem = !!checked[item.id];
                      return (
                        <li
                          key={item.id}
                          className={`eisen-card${doneItem ? " done" : ""}${draggingId === item.id ? " dragging" : ""}`}
                          draggable
                          onDragStart={(e) => onDragStart(e, item.id)}
                          onDragEnd={onDragEnd}
                        >
                          <span className="eisen-card-grip" aria-hidden>
                            ⋮⋮
                          </span>
                          <label>
                            <input
                              type="checkbox"
                              checked={doneItem}
                              onChange={() => toggle(item.id)}
                              onPointerDown={(e) => e.stopPropagation()}
                            />
                            <span>
                              <strong>{item.name}</strong>
                              <em>
                                {item.owner} · {item.time}
                              </em>
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          <span className="eisen-tick eisen-tick-top">Quan trọng</span>
          <span className="eisen-tick eisen-tick-bottom">Ít quan trọng</span>
          <span className="eisen-tick eisen-tick-left">Không gấp</span>
          <span className="eisen-tick eisen-tick-right">Gấp</span>
        </div>

        <div className="eisen-x-label">→ Gấp</div>
      </div>

      <div>
        Hoàn thành {done}/{items.length} công việc ({percent}%)
        <div style={{ background: "#e7edf3", borderRadius: 5 }}>
          <div className="bar" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </section>
  );
}
