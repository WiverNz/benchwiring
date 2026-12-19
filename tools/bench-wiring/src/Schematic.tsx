import { partOf } from "./components/hardware/registry.ts";
import { valueText } from "./values.ts";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, Scan } from "lucide-react";
import { local, num, ui } from "./i18n";
import { model, type Device, type Diagram, type Wire } from "./model.ts";
import type { Chain } from "./chain.ts";
import { flagWidth, header, pitch, schematic, textWidth, type Part, type Row, type SheetNet } from "./schematic.ts";

// Files must look the same without the page styles, so they get plain colors.
const papers = {
  page: {
    ink: "var(--ink)", soft: "var(--secondary)", line: "light-dark(#3f5a72,#a9bfd2)",
    fill: "var(--surface)", head: "var(--soft)", hot: "light-dark(#007f68,#42e8c5)", near: "light-dark(#4aa391,#7fcdbd)",
  },
  light: { ink: "#1c2c3d", soft: "#54687b", line: "#3f5a72", fill: "#ffffff", head: "#eef3f7", hot: "#007f68", near: "#4aa391" },
  dark: { ink: "#edf4fa", soft: "#b4c5d4", line: "#a9bfd2", fill: "#1a2837", head: "#24364a", hot: "#42e8c5", near: "#7fcdbd" },
};
export type Paper = keyof typeof papers;
const titleOf = (x: Device) => {
  const label = local(x.label);
  const name = label && label.length <= 32 ? label : ui(model(x).name);
  const text = name.length + x.id.length <= 36 && !name.includes(x.id) ? x.id + " · " + name : name;
  const { volts, amps } = x.rating || {};
  if (volts || amps) return text + " · " + [amps && num(amps) + " A", volts && num(volts) + " V"].filter(Boolean).join(" ");
  if (x.type === "resistor" && x.ohms != null && !/Ω|Ом/.test(text))
    return text + " · " + (x.ohms >= 1000 ? num(x.ohms / 1000) + " kΩ" : num(x.ohms) + " Ω");
  return x.carrier && valueText(x) ? x.id + " · " + valueText(x) : text;
};

export default function Schematic({
  d,
  wires,
  chain,
  selected = "",
  wire,
  pin = "",
  pick,
  paper = "page",
}: {
  d: Diagram;
  wires: Wire[];
  chain?: Chain;
  selected?: string;
  wire?: string;
  pin?: string;
  // Absent in an exported picture.
  pick?: (type: string, id: string) => void;
  paper?: Paper;
}) {
  const ink = papers[paper];
  // `ui` follows the language, which renders the page again.
  const language = document.documentElement.lang;
  const sheet = useMemo(() => schematic(d, wires, ui, titleOf), [d, wires, language]);
  const svg = useRef<SVGSVGElement>(null);
  const [view, set] = useState({ x: 0, y: 0, z: 1 });
  const drag = useRef<{ x: number; y: number; view: typeof view; moved: boolean } | null>(null);
  const manual = useRef(false);
  const legend = [
    { solid: true, text: ui("Every link electrically tested") },
    { solid: false, text: ui("Only drawn, not fully tested") },
  ];
  const legendWidth = legend.reduce((n, l) => n + textWidth(l.text) + 70, 0);
  const size = { w: Math.max(sheet.w, legendWidth), h: sheet.h + 34 };
  function fit() {
    manual.current = false;
    const el = svg.current!;
    const z = Math.min(1.6, el.clientWidth / (size.w + 40), Math.max(1, el.clientHeight - 50) / (size.h + 30));
    set({ z, x: (el.clientWidth - size.w * z) / 2, y: (el.clientHeight - 44 - size.h * z) / 2 });
  }
  function zoom(f: number, x = svg.current!.clientWidth / 2, y = svg.current!.clientHeight / 2) {
    manual.current = true;
    set((v) => {
      const z = Math.max(0.05, Math.min(4, v.z * f));
      return { x: x + ((v.x - x) * z) / v.z, y: y + ((v.y - y) * z) / v.z, z };
    });
  }
  useLayoutEffect(() => {
    if (!pick) return;
    const el = svg.current!;
    const observer = new ResizeObserver(() => {
      if (!manual.current) fit();
    });
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      zoom(Math.exp(-Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.002 : 0.00052)), e.clientX - box.left, e.clientY - box.top);
    };
    if (!manual.current) fit();
    observer.observe(el);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, [size.w, size.h]);

  const chosen = (n: SheetNet) => (!!wire && n.wires.includes(wire)) || (!!pin && n.contacts.includes(pin));
  const near = (n: SheetNet) => !!chain && n.wires.some((id) => chain.wires.has(id));
  const tone = (n: SheetNet) => (chosen(n) ? ink.hot : near(n) ? ink.near : ink.line);
  // A net is picked by one of its wires, so the wiring view shows the same one.
  function pickNet(n: SheetNet, part?: Part) {
    if (!pick) return;
    if (wire && n.wires.includes(wire)) return pick("wire", wire);
    const own = part && n.wires.find((id) => {
      const w = wires.find((w) => w.id === id)!;
      return [w.from, w.to].some((k) => k.startsWith(part.id + ":"));
    });
    const id = own || n.wires[0];
    if (id) pick("wire", id);
    else if (part) pick("device", part.id);
  }
  const click = (run: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!drag.current?.moved) run();
  };
  const row = (p: Part, r: Row) => {
    const n = sheet.nets.get(r.net)!;
    const out = r.side === "left" ? -1 : 1;
    const x = r.side === "left" ? p.x : p.x + p.w;
    const color = tone(n);
    const wide = r.flag ? flagWidth(r.flag) : 0;
    const tip = x + out * 16;
    return (
      <g
        key={r.pins[0]}
        data-row={r.pins[0]}
        data-kind={r.kind}
        data-proven={r.kind === "none" ? undefined : n.proven}
        onClick={r.kind === "none" || r.kind === "tap" ? undefined : click(() => pickNet(n, p))}
        cursor={pick && n.wires.length ? "pointer" : undefined}
      >
        <title>{r.pins.join(", ") + (n.name ? " · " + n.name : "")}</title>
        <text x={x - out * 8} y={r.y + 4} textAnchor={out < 0 ? "start" : "end"} fontSize="12" fill={r.kind === "none" ? ink.soft : ink.ink}>
          {r.label}
        </text>
        {r.kind === "none" && <path d={`M${x} ${r.y}H${x + out * 8}M${x + out * 5} ${r.y - 4}l8 8m0 -8l-8 8`} stroke={ink.soft} />}
        {r.flag && (
          <>
            <path d={`M${x} ${r.y}H${tip}`} stroke={color} strokeWidth="2" strokeDasharray={n.proven ? undefined : "5 4"} />
            {r.kind === "open" ? (
              <circle cx={tip + out * 5} cy={r.y} r="4.5" fill="none" stroke={color} strokeWidth="2" />
            ) : r.ground ? (
              <path d={`M${tip} ${r.y - 9}V${r.y + 9}M${tip + out * 4} ${r.y - 6}V${r.y + 6}M${tip + out * 8} ${r.y - 2.5}V${r.y + 2.5}`} stroke={color} strokeWidth="2.2" />
            ) : (
              <path
                d={`M${tip} ${r.y}l${out * 7} -9h${out * (wide - 9)}v18h${-out * (wide - 9)}Z`}
                fill={ink.head} stroke={color} strokeWidth={chosen(n) ? 2.5 : 1.4} strokeDasharray={n.proven ? undefined : "5 4"}
              />
            )}
            <text
              x={tip + out * 12} y={r.y + 4} textAnchor={out < 0 ? "end" : "start"} fontSize="12" fontWeight="bold"
              fill={chosen(n) ? ink.hot : ink.ink}
            >
              {r.flag}
            </text>
            <rect x={out < 0 ? tip - wide : tip} y={r.y - 11} width={wide} height="22" fill="transparent" />
          </>
        )}
      </g>
    );
  };
  return (
    <div className="canvas schematic">
      <svg
        ref={svg}
        width="100%"
        height="100%"
        data-schematic
        fontFamily="Segoe UI, Arial, sans-serif"
        onPointerDown={(e) => {
          if (!pick || e.button !== 0) return;
          drag.current = { x: e.clientX, y: e.clientY, view, moved: false };
        }}
        onPointerMove={(e) => {
          const a = drag.current;
          if (!a || !e.buttons) return;
          const [dx, dy] = [e.clientX - a.x, e.clientY - a.y];
          if (!a.moved && Math.hypot(dx, dy) < 3) return;
          if (!a.moved) e.currentTarget.setPointerCapture(e.pointerId);
          a.moved = true;
          manual.current = true;
          set({ ...a.view, x: a.view.x + dx, y: a.view.y + dy });
        }}
        onClick={click(() => pick?.("", ""))}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`} fill="none">
          {[...sheet.nets.values()]
            .filter((n) => n.paths.length)
            // The chosen net stays on top where lines cross.
            .sort((a, b) => Number(chosen(a)) - Number(chosen(b)))
            .map((n) => (
              <g
                key={n.id} data-net={n.name || n.id} data-wires={n.wires.join(" ")} data-proven={n.proven} data-selected={chosen(n)}
                onClick={click(() => pickNet(n))} cursor={pick && n.wires.length ? "pointer" : undefined}
              >
                <title>{n.pins.join(", ")}</title>
                <path d={n.paths.join("")} stroke="transparent" strokeWidth="12" />
                <path
                  d={n.paths.join("")} stroke={tone(n)} strokeWidth={chosen(n) ? 4 : n.proven ? 2.8 : 2}
                  strokeLinecap="round" strokeDasharray={n.proven ? undefined : "7 6"}
                />
                {n.dots.map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="4.5" fill={tone(n)} />)}
              </g>
            ))}
          {sheet.parts.map((p) => {
            const on = selected === p.id;
            return (
              <g key={p.id} data-part={p.id} data-selected={on}>
                <g onClick={click(() => pick?.("device", p.id))} cursor={pick ? "pointer" : undefined}>
                  <rect
                    x={p.x} y={p.y} width={p.w} height={p.h} rx="5" fill={ink.fill}
                    stroke={on ? ink.hot : chain?.devices.has(p.id) ? ink.near : ink.line} strokeWidth={on ? 4 : 2}
                  />
                  <path d={`M${p.x + 1} ${p.y + 26}H${p.x + p.w - 1}`} stroke={ink.line} strokeWidth="1" />
                  <text x={p.x + p.w / 2} y={p.y + 18} textAnchor="middle" fontSize="13" fontWeight="bold" fill={ink.ink}>{p.title}</text>
                  {partOf(p.type)?.capacitive && (
                    <path data-capacitor d={`M${p.x + p.w / 2 - 24} ${p.y + header + pitch / 2}h20m8 0h20m-28 -8v16m8 -16v16`} stroke={ink.ink} strokeWidth="1.6" />
                  )}
                  {partOf(p.type)?.resistive && (
                    <path d={`M${p.x + p.w / 2 - 24} ${p.y + header + pitch / 2}h8v-6h32v12h-32v-6m32 0h8`} stroke={ink.ink} strokeWidth="1.6" />
                  )}
                  {partOf(p.type)?.protection?.band && (
                    // The bar is the cathode, so it points to the side of K.
                    <path
                      data-cathode={p.rows.find((r) => r.pins[0].endsWith(":K"))?.side}
                      transform={
                        p.rows.find((r) => r.pins[0].endsWith(":K"))?.side === "right"
                          ? `translate(${2 * p.x + p.w} 0) scale(-1 1)`
                          : undefined
                      }
                      d={`M${p.x + p.w / 2 - 22} ${p.y + header + pitch / 2}h14v-8v16M${p.x + p.w / 2 - 8} ${p.y + header + pitch / 2}l16 -8v16Zm16 0h14`}
                      stroke={ink.ink} strokeWidth="1.6"
                    />
                  )}
                  {partOf(p.type)?.series && (
                    <path d={`M${p.x + p.w / 2 - 28} ${p.y + header + pitch / 2}h56m-12 -6v12h-32v-12Z`} stroke={ink.ink} strokeWidth="1.6" />
                  )}
                  {p.unused > 0 && (
                    <text x={p.x + p.w / 2} y={p.y + p.h - 8} textAnchor="middle" fontSize="11" fill={ink.soft}>
                      {ui("Unused contacts")}: {p.unused}
                    </text>
                  )}
                </g>
                {p.rows.map((r) => row(p, r))}
              </g>
            );
          })}
          {legend.map((l, i) => {
            const x = 12 + legend.slice(0, i).reduce((n, o) => n + textWidth(o.text) + 70, 0);
            return (
              <g key={l.text} data-legend>
                <path d={`M${x} ${sheet.h + 14}h34`} stroke={ink.line} strokeWidth={l.solid ? 2.8 : 2} strokeDasharray={l.solid ? undefined : "7 6"} />
                <text x={x + 42} y={sheet.h + 18} fontSize="12" fill={ink.soft}>{l.text}</text>
              </g>
            );
          })}
        </g>
      </svg>
      {pick && (
        <div className="zoom">
          <button title={ui("Zoom out")} onClick={() => zoom(1 / 1.15)}><Minus /></button>
          {Math.round(view.z * 100)}%
          <button title={ui("Zoom in")} onClick={() => zoom(1.15)}><Plus /></button>
          <button title={ui("Fit to view")} onClick={fit}><Scan />{ui("Fit")}</button>
        </div>
      )}
    </div>
  );
}
