import { createPortal } from "react-dom";
import { createContext, useContext, useLayoutEffect, useRef, type RefObject, type PointerEvent } from "react";
import { Keyboard, X } from "lucide-react";
import { ui } from "./i18n";

export const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
export function blocked(e: KeyboardEvent) {
  return e.defaultPrevented || e.isComposing || e.altKey ||
    document.querySelector("dialog[open]") ||
    (e.target instanceof Element && e.target.closest(
      'input:not([data-nav]),textarea,select,[contenteditable],[role="textbox"],[role="combobox"],[role="slider"]',
    ));
}

// Text entry and dialogs keep every key. Buttons, checkboxes and selectors do
// not, so the guide can be driven from the keyboard wherever the focus is.
export function typing(e: KeyboardEvent) {
  return e.isComposing || !!document.querySelector("dialog[open]") ||
    (e.target instanceof Element && !!e.target.closest(
      'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=color]):not([type=range]),textarea,[contenteditable],[role="textbox"],[role="slider"]',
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
  background?: (target: Element) => boolean,
) {
  const nav = useContext(Navigation);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppress = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!nav || !el) return;
    function wheel(e: WheelEvent) {
      if (e.altKey || e.metaKey || document.querySelector("dialog[open]")) return;
      if (!e.deltaY) return;
      e.preventDefault();
      if (busy() || drag.current) return;
      const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * units;
      const box = el!.getBoundingClientRect();
      const rate = e.ctrlKey ? 0.002 : 0.00052;
      zoom(Math.exp(-Math.max(-120, Math.min(120, dy)) * rate),
        e.clientX - box.left, e.clientY - box.top);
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
      } else {
        // Physical keys also work with the Russian keyboard layout.
        const arrow = e.key.startsWith("Arrow");
        if (arrow && nav!.guide) return;
        const n = e.shiftKey ? 160 : 40;
        switch (arrow ? e.key : e.code) {
          case "KeyA": case "ArrowLeft": pan(n, 0); break;
          case "KeyD": case "ArrowRight": pan(-n, 0); break;
          case "KeyW": case "ArrowUp": pan(0, n); break;
          case "KeyS": case "ArrowDown": pan(0, -n); break;
          default: return;
        }
      }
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
    onBlur(e: React.FocusEvent<Element>) { e.currentTarget.removeAttribute("data-pointer-focus"); },
    onKeyDownCapture(e: React.KeyboardEvent<Element>) { e.currentTarget.removeAttribute("data-pointer-focus"); },
    onPointerDownCapture(e: PointerEvent<Element>) {
      suppress.current = false;
      if (e.button !== 0 && e.button !== 1) return;
      // Programmatic SVG focus may inherit the previous keyboard focus ring.
      e.currentTarget.setAttribute("data-pointer-focus", "");
      (e.currentTarget as SVGSVGElement | HTMLDivElement).focus({ preventScroll: true });
      const held = nav.space.current;
      if (e.button !== 1 && !held && !background?.(e.target as Element)) return;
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
      [ui("Space"), ui("Mark done and go to the next action, Shift+Space removes the mark")],
    ]],
    [ui("Editing"), [
      ["Delete / Backspace", ui("Delete")],
      [mod + "+Z", ui("Undo")],
      [mod + "+Y / " + mod + "+Shift+Z", ui("Redo")],
      ["Esc", ui("Cancel or deselect")],
    ]],
    [ui("Canvas"), [
      ["W A S D", ui("Pan (Shift for faster)")],
      ["← ↑ ↓ →", ui("Pan in Edit mode (Shift for faster)")],
      [mod + " + / " + mod + " -", ui("Zoom in") + " / " + ui("Zoom out")],
      [mod + "+0", ui("Fit to view")],
      [ui("Wheel"), ui("Zoom at cursor")],
      [ui("Left button"), ui("Drag an empty area to pan")],
      [ui("Space") + " / " + ui("Middle button"), ui("Drag to pan")],
      [ui("Right button"), ui("Menu of a part, wire or the view, Shift+right button opens the browser menu")],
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
