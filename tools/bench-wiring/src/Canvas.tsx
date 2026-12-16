import { useRef, useState, useEffect } from "react";
import { Minus, Plus, Scan } from "lucide-react";
import {
  model,
  endpoint,
  analyze,
  type Diagram,
  type Wire,
  type Device,
} from "./model.ts";
import { Face } from "./Faces";
type Props = {
  d: Diagram;
  wires: Wire[];
  analysis: ReturnType<typeof analyze>;
  focus: string;
  selected: string;
  mode?: string;
  meter?: string;
  pick: (t: string, id: string) => void;
  move: (d: Device, x: number, y: number) => void;
};
export default function Canvas({
  d,
  wires,
  analysis: { net, pins },
  focus,
  selected,
  mode,
  meter,
  pick,
  move,
}: Props) {
  const [view, set] = useState({ x: 0, y: 0, z: 1 });
  const drag = useRef<{ d?: Device; x: number; y: number }>(null);
  const svg = useRef<SVGSVGElement>(null);
  const point = (x: number, y: number) =>
    new DOMPoint(x, y).matrixTransform(svg.current!.getScreenCTM()!.inverse());
  const zoom = (factor: number, c = new DOMPoint(570, 320)) =>
    set((v) => {
      const z = Math.max(0.08, Math.min(7, v.z * factor));
      return {
        z,
        x: c.x + ((v.x - c.x) * z) / v.z,
        y: c.y + ((v.y - c.y) * z) / v.z,
      };
    });
  function fit() {
    const l = Math.min(...d.devices.map((a) => a.x)) - 30,
      t = Math.min(...d.devices.map((a) => a.y)) - 44;
    const w = Math.max(...d.devices.map((a) => a.x + model(a).w)) - l + 30,
      h = Math.max(...d.devices.map((a) => a.y + model(a).h)) - t + 30;
    const z = Math.min(1140 / w, 640 / h, 1.5);
    set(
      !d.devices.length
        ? { x: 0, y: 0, z: 1 }
        : { x: (1140 - w * z) / 2 - l * z, y: (640 - h * z) / 2 - t * z, z },
    );
  }
  useEffect(() => {
    if (
      d.devices.some(
        (a) =>
          a.x < 0 ||
          a.y < 25 ||
          a.x + model(a).w > 1140 ||
          a.y + model(a).h > 640,
      )
    )
      fit();
  }, []);
  const colors = new Map<string, string>(),
    coords = new Map<string, number[]>();
  for (const x of d.devices)
    for (const p of model(x).pins)
      coords.set(endpoint(x, p), [x.x + p.x, x.y + p.y]);
  const hit = (s: string) => !!focus && net(focus) === net(s);
  return (
    <div className="canvas">
      <svg
        ref={svg}
        viewBox="-20 -15 1180 670"
        width="100%"
        height="100%"
        fill="#eef5ff"
        onWheel={(e) =>
          zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, point(e.clientX, e.clientY))
        }
        onPointerDown={(e) => {
          const el = (e.target as Element).closest(
            "[data-t]",
          ) as SVGElement | null;
          const t = el?.dataset.t || "",
            id = el?.dataset.id || "";
          pick(t, id);
          if (t && t !== "device") return;
          const a = d.devices.find((x) => x.id === id),
            p = point(e.clientX, e.clientY);
          drag.current = {
            d: a,
            x: p.x - (a ? a.x * view.z : view.x),
            y: p.y - (a ? a.y * view.z : view.y),
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          const a = drag.current;
          if (!a) return;
          const p = point(e.clientX, e.clientY),
            x = p.x - a.x,
            y = p.y - a.y;
          if (a.d) move(a.d, Math.round(x / view.z), Math.round(y / view.z));
          else set({ ...view, x, y });
        }}
      >
        <defs>
          <linearGradient id="metal">
            <stop stopColor="#989fa6" />
            <stop offset=".45" stopColor="#f5f6f7" />
            <stop offset="1" stopColor="#a1abb4" />
          </linearGradient>
          <pattern
            id="grid"
            width="20"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path d="M20 0H0V16" stroke="#304050" fill="none" />
          </pattern>
        </defs>
        <g
          transform={
            "translate(" + view.x + " " + view.y + ") scale(" + view.z + ")"
          }
        >
          {wires.map((w) => {
            colors.set(w.from, w.color);
            colors.set(w.to, w.color);
            const a = coords.get(w.from)!,
              b = coords.get(w.to)!;
            const path =
              "M" +
              a +
              (w.via
                ? " L" + [...w.via, b].join(" ")
                : " C" +
                  [(a[0] + b[0]) / 2, a[1]] +
                  " " +
                  [(a[0] + b[0]) / 2, b[1]] +
                  " " +
                  b);
            return (
              <g
                key={w.id}
                data-t="wire"
                data-id={w.id}
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={focus && !hit(w.from) ? 0.32 : 1}
              >
                <title>
                  {w.from} → {w.to}
                </title>
                <path d={path} stroke="transparent" strokeWidth="17" />
                <path
                  d={path}
                  stroke={
                    hit(w.from)
                      ? "white"
                      : w.color === "#161c27"
                        ? "#a0afc4"
                        : "#0a1422"
                  }
                  strokeWidth={hit(w.from) ? 10 : 7}
                />
                <path d={path} stroke={w.color} strokeWidth="5" />
                {w.kind === "lead" && (
                  <path
                    d={path}
                    stroke="#ffffff99"
                    strokeWidth="2"
                    strokeDasharray="5 10"
                  />
                )}
              </g>
            );
          })}
          {d.devices.map((x) => {
            const m = model(x),
              bb = x.type === "bb830",
              active = selected === x.id;
            return (
              <g
                key={x.id}
                data-t="device"
                data-id={x.id}
                transform={"translate(" + x.x + " " + x.y + ")"}
              >
                {active && (
                  <rect
                    x="-6"
                    y="-6"
                    width={m.w + 12}
                    height={m.h + 12}
                    fill="none"
                    stroke="#62f2c4"
                    strokeDasharray="6 4"
                    rx="10"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={m.w / 2}
                  y="-14"
                  fontSize="16"
                  textAnchor="middle"
                  fontWeight="600"
                  stroke="#101c2a"
                  strokeWidth="5"
                  paintOrder="stroke"
                >
                  {x.type === "resistor"
                    ? x.id +
                      " · " +
                      (x.ohms === 10000 ? "10 kΩ" : x.ohms + " Ω")
                    : x.type === "probe"
                      ? ""
                      : m.name}
                </text>
                <Face
                  d={
                    x.id === meter ? { ...x, mode: mode as Device["mode"] } : x
                  }
                />
                {m.pins.map((p) => {
                  const k = endpoint(x, p),
                    c = colors.get(k);
                  return (
                    <g
                      key={k}
                      data-id={k}
                      data-t="pin"
                      transform={"translate(" + p.x + " " + p.y + ")"}
                    >
                      <title>
                        {k} · {pins.get(k)?.signal}
                      </title>
                      {(hit(k) || c) && (
                        <circle
                          r={bb ? 7 : 10}
                          fill={hit(k) ? "#3ef6bf" : c}
                          stroke="white"
                          strokeWidth="2"
                        />
                      )}
                      <circle
                        r={bb ? 4 : 6}
                        fill={c || "#152333"}
                        stroke={c ? "white" : bb ? "#889299" : "#f2c673"}
                        strokeWidth="2"
                      />
                      <circle r={bb ? 8 : 11} fill="transparent" />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>
      <div className="zoom">
        <button title="Zoom out" onClick={() => zoom(0.8)}>
          <Minus />
        </button>
        {Math.round(view.z * 100)}%
        <button title="Zoom in" onClick={() => zoom(1.25)}>
          <Plus />
        </button>
        <button title="Fit devices" onClick={fit}>
          <Scan />
        </button>
      </div>
    </div>
  );
}
