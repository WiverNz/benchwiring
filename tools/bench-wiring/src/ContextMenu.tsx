import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, type ReactNode } from "react";

export type MenuItem =
  | { label: string; icon?: ReactNode; keys?: string; disabled?: boolean; run: () => void }
  | "separator";

// A right-click menu. It opens as a modal dialog, so keyboard shortcuts of the
// canvas and the editor stay blocked while it is open, Escape closes it and a
// click anywhere outside it closes it too.
export function ContextMenu({ x, y, title, items, close }: {
  x: number;
  y: number;
  title?: string;
  items: MenuItem[];
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!el.open) el.showModal();
    // Keep the whole menu inside the window.
    const box = el.getBoundingClientRect();
    el.style.left = Math.max(4, Math.min(x, innerWidth - box.width - 4)) + "px";
    el.style.top = Math.max(4, Math.min(y, innerHeight - box.height - 4)) + "px";
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [x, y]);
  // The backdrop belongs to the dialog element, so compare with its box.
  function outside(e: React.MouseEvent) {
    const b = ref.current!.getBoundingClientRect();
    return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
  }
  function step(e: React.KeyboardEvent) {
    const buttons = [...ref.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
    if (next === undefined || !buttons.length) return;
    e.preventDefault();
    buttons[(next + buttons.length) % buttons.length].focus();
  }
  return createPortal(
    <dialog
      ref={ref}
      className="contextMenu"
      role="menu"
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={step}
      onPointerDown={(e) => { if (outside(e)) close(); }}
      onContextMenu={(e) => { e.preventDefault(); if (outside(e)) close(); }}
    >
      {title && <div className="menuTitle">{title}</div>}
      {items.map((item, i) =>
        item === "separator" ? <hr key={i} /> : (
          <button
            key={i}
            role="menuitem"
            disabled={item.disabled}
            onClick={() => { close(); item.run(); }}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.keys && <kbd aria-hidden="true">{item.keys}</kbd>}
          </button>
        ),
      )}
    </dialog>,
    document.body,
  );
}
