"use client";

import { useId, type ReactNode } from "react";

export default function RowActions({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <>
      <button className="row-actions-trigger" type="button" popoverTarget={id} aria-label="Thao tác" title="Thao tác">
        <span aria-hidden="true">⋯</span>
      </button>
      <div id={id} popover="auto" className="row-actions-panel" onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest("button:enabled")) {
          event.currentTarget.hidePopover();
        }
      }}>
        {children}
      </div>
    </>
  );
}
