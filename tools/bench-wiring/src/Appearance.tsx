import { createPortal } from "react-dom";
import { useLayoutEffect, useRef, useState } from "react";
import { Palette, PanelBottomClose, PanelBottomOpen, RotateCcw, X } from "lucide-react";
import { ui } from "./i18n.ts";

const themes = ["System", "Light", "Dark"] as const;
type Preferences = {
  theme: (typeof themes)[number];
  background: string | null;
  help: boolean;
};
const key = "bw-appearance";
const light = "#f3f6fa";
const dark = "#131e2a";
const presets = [light, "#fff6df", "#d0e9df", "#677586", dark, "#141414"];

function readPreferences(): Preferences {
  let saved: Partial<Preferences> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    // Fall back to the defaults for malformed or unavailable storage.
  }
  return {
    theme: themes.find((t) => t === saved?.theme) ?? "System",
    background: typeof saved?.background === "string" &&
      /^#[\da-f]{6}$/i.test(saved.background) ? saved.background : null,
    help: saved?.help !== false,
  };
}

// Choose the higher contrast dot color from the linear sRGB luminance.
function gridColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179
    ? "rgb(0 0 0 / 32%)" : "rgb(255 255 255 / 32%)";
}

export function useAppearance() {
  const [prefs, setPrefs] = useState(readPreferences);
  const [media] = useState(() => matchMedia("(prefers-color-scheme: dark)"));
  const [systemDark, setSystemDark] = useState(media.matches);
  useLayoutEffect(() => {
    const sync = () => setSystemDark(media.matches);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [media]);
  const isDark = prefs.theme === "System" ? systemDark : prefs.theme === "Dark";
  const color = prefs.background ?? (isDark ? dark : light);
  useLayoutEffect(() => {
    const style = document.documentElement.style;
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    style.setProperty("--canvas", color);
    style.setProperty("--grid", gridColor(color));
  }, [isDark, color]);
  function update(change: Partial<Preferences>) {
    const next = { ...prefs, ...change };
    setPrefs(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the session usable when the storage quota is exhausted.
    }
  }
  return { prefs, color, update };
}

export function Appearance({ prefs, color, update }: ReturnType<typeof useAppearance>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = ui(prefs.help ? "Hide help panel" : "Show help panel");
  return (
    <>
      <button title={toggle} aria-label={toggle} aria-controls="controlHelp"
        aria-expanded={prefs.help} onClick={() => update({ help: !prefs.help })}>
        {prefs.help ? <PanelBottomClose /> : <PanelBottomOpen />}
        {ui("Help")}
      </button>
      <button title={ui("Appearance")} aria-label={ui("Appearance")}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Palette />
      </button>
      {createPortal(<dialog className="appearance" ref={dialog} aria-labelledby="appearanceTitle">
        <div className="line">
          <h2 id="appearanceTitle">{ui("Appearance")}</h2>
          <button aria-label={ui("Close")} onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <label>
          {ui("Theme")}
          <select value={prefs.theme} onChange={(e) =>
            update({ theme: themes[e.target.selectedIndex] })}>
            {themes.map(t => <option key={t} value={t}>{ui(t)}</option>)}
          </select>
        </label>
        <label>
          {ui("Canvas background")}
          <input type="color" value={color}
            onChange={(e) => update({ background: e.target.value })} />
        </label>
        <div className="swatches">
          {presets.map(background => (
            <button key={background} style={{ background }}
              title={background} aria-label={ui("Canvas background") + " " + background}
              aria-pressed={color === background} onClick={() => update({ background })} />
          ))}
        </div>
        <button disabled={!prefs.background} onClick={() => update({ background: null })}>
          <RotateCcw />{ui("Reset to default")}
        </button>
        <label>
          {ui("Control help")}
          <input type="checkbox" checked={prefs.help}
            onChange={e => update({ help: e.target.checked })} />
        </label>
      </dialog>, document.body)}
    </>
  );
}
