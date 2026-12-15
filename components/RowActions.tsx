"use client";

import { useId, useRef, type ReactNode } from "react";

export default function RowActions({ children }: { children: ReactNode }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={trigger} className="row-actions-trigger" type="button" popoverTarget={id} aria-label="Thao tác" title="Thao tác">
        <span aria-hidden="true">⋯</span>
      </button>
      <div id={id} popover="auto" className="row-actions-panel" onToggle={(event) => {
        if (event.newState !== "open" || !trigger.current) return;
        const panel = event.currentTarget;
        const anchor = trigger.current.getBoundingClientRect();
        const { width, height } = panel.getBoundingClientRect();
        const left = Math.max(4, Math.min(anchor.right - width, window.innerWidth - width - 4));
        const top = anchor.bottom + height + 8 <= window.innerHeight
          ? anchor.bottom + 4
          : Math.max(4, anchor.top - height - 4);
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
      }} onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest("button:enabled")) {
          event.currentTarget.hidePopover();
        }
      }}>
        {children}
      </div>
    </>
  );
}
