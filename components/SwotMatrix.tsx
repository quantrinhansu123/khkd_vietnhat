"use client";

import RowActions from "@/components/RowActions";
import { useState } from "react";
import { swot as swotSeed, type SwotItem } from "@/lib/data";

type Block = SwotItem & { id: string };
type Item = { id: string; text: string };

function newId() {
  return `sw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function SwotMatrix() {
  const [blocks, setBlocks] = useState<
    (Omit<Block, "items"> & { items: Item[] })[]
  >(() =>
    swotSeed.map((b) => ({
      ...b,
      id: newId(),
      items: b.items.map((text) => ({ id: newId(), text })),
    }))
  );

  function updateItem(blockId: string, itemId: string, text: string) {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id !== blockId
          ? b
          : {
              ...b,
              items: b.items.map((it) =>
                it.id === itemId ? { ...it, text } : it
              ),
            }
      )
    );
  }

  function addItem(blockId: string) {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id !== blockId
          ? b
          : { ...b, items: [...b.items, { id: newId(), text: "" }] }
      )
    );
  }

  function removeItem(blockId: string, itemId: string) {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id !== blockId
          ? b
          : { ...b, items: b.items.filter((it) => it.id !== itemId) }
      )
    );
  }

  return (
    <section id="swot">
      <h2>04 / Ma trận SWOT</h2>
      <p>Thêm, sửa hoặc xóa từng mục trong S / W / O / T.</p>
      <div className="grid">
        {blocks.map((block) => (
          <div className={`tile ${block.tone} swot-tile`} key={block.id}>
            <h3>{block.title}</h3>
            <div className="swot-items">
              {block.items.map((it) => (
                <div className="swot-item" key={it.id}>
                  <input
                    type="text"
                    className="kaizen-input"
                    value={it.text}
                    placeholder="Nội dung…"
                    aria-label={`${block.title} mục`}
                    onChange={(e) =>
                      updateItem(block.id, it.id, e.target.value)
                    }
                  />
                  <RowActions>
                    <button
                      type="button"
                      className="bcg-del"
                      aria-label="Xóa mục"
                      onClick={() => removeItem(block.id, it.id)}
                      disabled={block.items.length <= 1}
                    >
                      Xóa
                    </button>
                  </RowActions>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="swot-add"
              onClick={() => addItem(block.id)}
            >
              + Thêm mục
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
