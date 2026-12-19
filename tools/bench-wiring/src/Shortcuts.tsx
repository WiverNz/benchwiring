import { createPortal } from "react-dom";
import { createContext, useContext, useLayoutEffect, useRef, type RefObject, type PointerEvent } from "react";
import { Keyboard, X } from "lucide-react";
import { ui } from "./i18n";

export const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
export function blocked(e: KeyboardEvent) {
  return e.defaultPrevented || e.isComposing || e.altKey ||
    document.querySelector("dialog[open]") ||
    (e.target instanceof Element && e.target.closest(
      'input,textarea,select,[contenteditable],[role="textbox"],[role="combobox"],[role="slider"]',
    ));
}

export const Navigation = createContext<{
  guide: boolean;
  space: RefObject<{ step?: object } | null>;
} | null>(null);

// The drawing and schematic share view gestures, but own their transforms.
// Snapshots and comparison thumbnails never receive workspace listeners.
export function useViewport(
  ref: RefObject<SVGSVGElement | HTMLDivElement | null>,
  pan: (dx: number, dy: number) => void,
  zoom: (factor: number, x?: number, y?: number) => void,
  fit: () => void,
  busy: () => boolean = () => false,
) {
  const nav = useContext(Navigation);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppress = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!nav || !el) return;
    function wheel(e: WheelEvent) {
      if (e.altKey || e.metaKey || document.querySelector("dialog[open]")) return;
      if (!e.ctrlKey && el instanceof HTMLDivElement) return; // native solder scroll
      e.preventDefault();
      if (busy() || drag.current) return;
      const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * units;
      if (e.ctrlKey) {
        const box = el!.getBoundingClientRect();
        zoom(Math.exp(-Math.max(-120, Math.min(120, dy)) * 0.002),
          e.clientX - box.left, e.clientY - box.top);
      } else if (e.shiftKey && !e.deltaX) pan(-dy, 0);
      else pan(-e.deltaX * units, -dy);
    }
    function key(e: KeyboardEvent) {
      if (blocked(e)) return;
      if (e.key === "Escape") drag.current = null;
      if (busy() || drag.current) return;
      if (e.ctrlKey || e.metaKey) {
        if (["+", "="].includes(e.key)) zoom(1.15);
        else if (e.key === "-") zoom(1 / 1.15);
        else if (e.key === "0") fit();
        else return;
      } else if (!nav!.guide) {
        const n = e.shiftKey ? 160 : 40;
        if (e.key === "ArrowLeft") pan(n, 0);
        else if (e.key === "ArrowRight") pan(-n, 0);
        else if (e.key === "ArrowUp") pan(0, n);
        else if (e.key === "ArrowDown") pan(0, -n);
        else return;
      } else return;
      e.preventDefault();
    }
    el.addEventListener("wheel", wheel as EventListener, { passive: false });
    el.addEventListener("keydown", key as EventListener);
    return () => {
      el.removeEventListener("wheel", wheel as EventListener);
      el.removeEventListener("keydown", key as EventListener);
    };
  });

  if (!nav) return {};
  return {
    tabIndex: 0,
    "aria-label": ui("Canvas"),
    "data-viewport": "",
    onPointerDownCapture(e: PointerEvent<Element>) {
      suppress.current = false;
      if (e.button !== 0 && e.button !== 1) return;
      (e.currentTarget as SVGSVGElement | HTMLDivElement).focus({ preventScroll: true });
      const held = nav.space.current;
      if (e.button !== 1 && !held) return;
      if (held) held.step = undefined;
      e.preventDefault();
      e.stopPropagation();
      suppress.current = true;
      if (busy() || drag.current) return;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMoveCapture(e: PointerEvent<Element>) {
      const a = drag.current;
      if (a?.id !== e.pointerId) return;
      e.stopPropagation();
      pan(e.clientX - a.x, e.clientY - a.y);
      a.x = e.clientX;
      a.y = e.clientY;
    },
    onLostPointerCaptureCapture() { drag.current = null; },
    onClickCapture(e: React.MouseEvent) {
      if (suppress.current) e.stopPropagation();
    },
  };
}

export function Shortcuts({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const groups = [
    [ui("Guide"), [
      ["← / →", ui("Previous / next action across steps")],
      ["Home / End", ui("First / last action in this step")],
      [ui("Space"), ui("Toggle step completion")],
    ]],
    [ui("Editing"), [
      ["Delete / Backspace", ui("Delete")],
      [mod + "+Z", ui("Undo")],
      [mod + "+Y / " + mod + "+Shift+Z", ui("Redo")],
      ["Esc", ui("Cancel or deselect")],
    ]],
    [ui("Canvas"), [
      ["← ↑ ↓ →", ui("Pan in Edit mode (Shift for faster)")],
      [mod + " + / " + mod + " -", ui("Zoom in") + " / " + ui("Zoom out")],
      [mod + "+0", ui("Fit to view")],
      ["Ctrl + " + ui("Wheel"), ui("Zoom at cursor")],
      [ui("Space") + " / " + ui("Middle button"), ui("Drag to pan")],
    ]],
    [ui("General"), [
      [mod + "+S", ui("Save")],
      ["?", ui("Keyboard shortcuts")],
    ]],
  ] as const;
  return <>
    <button title={ui("Keyboard shortcuts") + " (?)"} aria-label={ui("Keyboard shortcuts")}
      aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><Keyboard /></button>
    {createPortal(<dialog className="shortcuts" ref={dialog} aria-labelledby="shortcutsTitle">
      <div className="line"><h2 id="shortcutsTitle">{ui("Keyboard shortcuts")}</h2>
        <button aria-label={ui("Close")} onClick={() => dialog.current?.close()}><X /></button>
      </div>
      {groups.map(([name, rows]) => <section key={name}>
        <h3>{name}</h3>
        {name === ui("Canvas") && <small>{ui("Focus the canvas with Tab or a click.")}</small>}
        {rows.map(([keys, text]) => <div key={keys}><span>{text}</span><kbd>{keys}</kbd></div>)}
      </section>)}
    </dialog>, document.body)}
  </>;
}
