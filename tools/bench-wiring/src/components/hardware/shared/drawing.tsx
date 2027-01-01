import type { ReactNode } from "react";
import type { Device } from "../../../model.ts";
import type { Model, Part, Pin } from "./contract.ts";

// Everything a drawing may depend on. Part faces live in <type>/Face.tsx.
export type FaceProps = {
  d: Device;
  model: Model;
  // Contacts where they really are, for parts with movable ends.
  contacts?: Pin[];
  // USB ports of the controller with a cable attached.
  plugged?: string[];
  // Contacts whose own conductor continues as a wire on the canvas.
  wired?: string[];
  // Insulation of the wire that ends in a loose connector.
  tint?: string;
  // Colors of the wires on the contacts of a cut piece, which continue its conductors.
  colors?: Record<string, string>;
  // Control or contact selected in the help panel.
  active?: string;
};

// Full-size equipment faces in catalog coordinates. Contacts come from the
// catalog, so connectors are drawn around them and cannot drift from the
// clickable targets. Proportions follow manufacturer images. Text is the
// marking printed on the part and stays untranslated.
export const silver = "#cbd5df",
  gold = "#d9a441",
  cream = "#efe6cb",
  ink = "#10161d",
  edge = "#5b6773";
type Point = [number, number];

export function Mark({ x, y, children, size = 11, fill = "#f3f6f8", anchor = "middle", turn = 0 }: {
  x: number; y: number; children: ReactNode; size?: number; fill?: string;
  anchor?: "start" | "middle" | "end"; turn?: number;
}) {
  return (
    <text
      transform={`translate(${x} ${y}) rotate(${turn})`}
      fontSize={size}
      fontWeight="bold"
      textAnchor={anchor}
      fill={fill}
    >
      {children}
    </text>
  );
}
export function Screw({ x, y, r = 8, cross }: { x: number; y: number; r?: number; cross?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#aeb8c1" stroke="#39424a" strokeWidth="1.5" />
      <path d={`M${-r * 0.65} ${-r * 0.3}L${r * 0.65} ${r * 0.3}${cross ? `M${r * 0.3} ${-r * 0.65}L${-r * 0.3} ${r * 0.65}` : ""}`} stroke="#48525b" strokeWidth="2.4" />
    </g>
  );
}
// Wire entries sit at the contacts, with the clamping screw behind each one.
export function ScrewBlock({ pins, dir, fill, depth = 44, pitch, cross }: {
  pins: Pin[]; dir: "up" | "down" | "left" | "right"; fill: string; depth?: number; pitch: number; cross?: boolean;
}) {
  const turn = { up: 0, right: 90, down: 180, left: 270 }[dir];
  return pins.map((p) => (
    <g key={p.id} transform={`translate(${p.x} ${p.y}) rotate(${turn})`}>
      <rect x={-pitch / 2} y="-12" width={pitch} height={depth} fill={fill} stroke="#0c131a" strokeOpacity=".55" />
      <rect x="-9" y="-10" width="18" height="19" rx="2" fill="#0a0f14" stroke="#ffffff30" />
      <Screw x={0} y={depth - (cross ? 34 : 24)} r={Math.min(cross ? 12 : 9, pitch / 2 - 4)} cross={cross} />
    </g>
  ));
}
export function Cable({ d, color = "#161b21", w = 10 }: { d: string; color?: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={color === "#f1f3f5" ? "#9aa5af" : "#6f7d8a"} strokeWidth={w + 2.5} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}
// Where the jacket of a fixed cable ends. The contacts move with it, so it
// follows from one of them.
export function tailEnd(part: Part, pins: Pin[]): Point {
  const [x, y] = part.tail!.tail;
  const home = part.model.pins[0];
  return [x + pins[0].x - home.x, y + pins[0].y - home.y];
}
// Conductors that come out of a cable jacket. A wired one continues on the canvas.
export function CableLeads({ tail: [u, v], conductors, pin, wired, labels }: {
  tail: Point; conductors: Record<string, string>; pin: (id: string) => Pin; wired?: string[]; labels: string[];
}) {
  return (
    <>
      {Object.entries(conductors).map(([id, color], i) => {
        const p = pin(id),
          used = wired?.includes(id),
          end = used ? p.x : p.x - 22;
        const d = `M${u - 4} ${v - 6 + i * 4}C${u + 44} ${v - 6 + i * 4} ${u + 42} ${p.y} ${end} ${p.y}`;
        return (
          <g key={id} data-conductor={id} data-wired={!!used} fill="none">
            {!used && (
              <>
                <path d={`M${end} ${p.y}H${p.x + 5}`} stroke="#8a4b22" strokeWidth="5" />
                <path d={`M${end} ${p.y}H${p.x + 5}`} stroke="#f0a96e" strokeWidth="3" strokeDasharray="3 1" />
              </>
            )}
            <path d={d} stroke={id === "GND" ? "#a0afc4" : "#0a1422"} strokeWidth="7" />
            <path d={d} stroke={color} strokeWidth="5" />
          </g>
        );
      })}
      <path d={`M${u - 16} ${v - 12}H${u + 2}V${v + 12}H${u - 16}Z`} fill="#0c0f12" stroke="#77838e" />
      {Object.keys(conductors).map((id, i) => (
        <LeadMark key={id} pin={pin(id)} below={i > 1}>{labels[i]}</LeadMark>
      ))}
    </>
  );
}
// One insulated conductor out of a cable jacket, with a stripped copper end.
export function Lead({ from: [x, y], pin, color }: { from: Point; pin: Pin; color: string }) {
  const s = pin.x > x ? 1 : -1;
  const end = pin.x - s * 18;
  const d = `M${x} ${y}C${x + s * 26} ${y} ${end - s * 34} ${pin.y} ${end} ${pin.y}`;
  return (
    <g fill="none">
      <path d={`M${end} ${pin.y}H${pin.x + s * 4}`} stroke="#8a4b22" strokeWidth="5" />
      <path d={`M${end} ${pin.y}H${pin.x + s * 4}`} stroke="#e59a5f" strokeWidth="3" strokeDasharray="3 1" />
      <path d={d} stroke="#8592a0" strokeWidth="10" />
      <path d={d} stroke={color} strokeWidth="8" />
    </g>
  );
}
export function LeadMark({ pin, below, children }: { pin: Pin; below?: boolean; children: ReactNode }) {
  const right = pin.x > 100;
  return (
    <text
      x={pin.x + (right ? -22 : 22)}
      y={pin.y + (below ? 17 : -8)}
      textAnchor={right ? "end" : "start"}
      fontSize="11"
      fontWeight="bold"
      fill="#f3f6f8"
      stroke="#122537"
      strokeWidth="3"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}
export function Board({ w, h, fill, r = 8, holes = [], children }: {
  w: number; h: number; fill: string; r?: number; holes?: Point[]; children?: ReactNode;
}) {
  return (
    <>
      <rect width={w} height={h} rx={r} fill={fill} stroke="#ffffff45" strokeWidth="1.5" />
      {holes.map(([x, y]) => (
        <circle key={x + "," + y} cx={x} cy={y} r="11" fill="#18222c" stroke={gold} strokeWidth="5" />
      ))}
      {children}
    </>
  );
}
export function Chip({ x, y, w = 30, h = 30 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4 5V${h - 4}M${w + 4} 5V${h - 4}`} stroke={silver} strokeWidth="6" strokeDasharray="3 3" />
      <rect width={w} height={h} rx="2" fill="#23282e" stroke="#4b555e" />
      <circle cx="5" cy="5" r="1.6" fill="#8b959e" />
    </g>
  );
}
// Small passives. Positions are decorative.
export function Parts({ at, fill = "#b98a52" }: { at: Point[]; fill?: string }) {
  return at.map(([x, y]) => (
    <g key={x + "," + y}>
      <rect x={x} y={y} width="13" height="8" fill={silver} />
      <rect x={x + 3} y={y} width="7" height="8" fill={fill} />
    </g>
  ));
}
export function Pad({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="8" fill="#141b22" stroke={gold} strokeWidth="4.5" />;
}
// Keyed JST shell opening toward the contacts at the board edge.
export function Jst({ pins, up = false }: { pins: Pin[]; up?: boolean }) {
  const x = pins[0].x - 17,
    w = pins.at(-1)!.x - pins[0].x + 34,
    s = up ? -1 : 1;
  return (
    <g transform={`translate(${x} ${pins[0].y}) scale(1 ${s})`}>
      <path d={`M0 -30H${w}V12H${w - 8}V5H8V12H0Z`} fill={cream} stroke="#8d8468" strokeWidth="1.5" />
      <path d={`M7 -22H${w - 7}V5H7Z`} fill="#d7cba6" />
      {pins.map((p) => (
        <path key={p.id} d={`M${p.x - x} -38V-30M${p.x - x} -20V2`} stroke="#a5afb8" strokeWidth="4" />
      ))}
    </g>
  );
}
// Barrel plug pointing right. The sleeve ends at x, the overmold is behind it.
export function Plug({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  const line = color === "#f1f3f5" ? "#9aa5af" : "#65717d";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-104 -6L-78 -9V9L-104 6Z" fill={color} stroke={line} />
      <path d="M-98 -6V6M-91 -7V7M-84 -8V8" stroke={line} strokeWidth="2" />
      <rect x="-80" y="-14" width="42" height="28" rx="5" fill={color} stroke={line} strokeWidth="1.5" />
      <path d="M-72 -12V12M-65 -12V12M-58 -12V12" stroke={line} strokeWidth="1.5" />
      <rect x="-38" y="-10" width="40" height="20" fill="#c7cdd2" stroke="#6b757e" />
      <path d="M-36 -5H0" stroke="#fff" strokeWidth="4" opacity=".8" />
      <rect x="2" y="-10" width="9" height="20" rx="2" fill="#15191d" stroke="#6b757e" />
    </g>
  );
}
// Expanded view of the two plug conductors, after the polarity mark on labels.
export function Poles({ pins, plug, verify }: { pins: Pin[]; plug: Pin; verify?: boolean }) {
  const plus = pins.find((p) => p.id === "+")!,
    minus = pins.find((p) => p.id === "-")!;
  const c = (plus.x + minus.x) / 2,
    y = plus.y;
  return (
    <g fill="none">
      <path
        d={`M${plug.x - 4} ${plug.y + 22}L${plus.x} ${y - 30}M${plug.x - 60} ${plug.y + 22}L${minus.x} ${y - 30}`}
        stroke="#8fa0b0"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <rect x={minus.x - 26} y={y - 32} width={plus.x - minus.x + 52} height="60" rx="10" fill="#1a2631" stroke="#8fa0b0" />
      <path d={`M${minus.x + 10} ${y}H${c - 16}M${c} ${y}H${plus.x - 10}`} stroke="#eef3f7" strokeWidth="3" />
      <path d={`M${c + 10} ${y - 12}A16 16 0 1 0 ${c + 10} ${y + 12}`} stroke="#eef3f7" strokeWidth="3.5" />
      <circle cx={c} cy={y} r="5" fill="#eef3f7" />
      <Mark x={minus.x} y={y - 14} size={16}>−</Mark>
      <Mark x={plus.x} y={y - 14} size={16}>+</Mark>
      {verify && <Mark x={c} y={y + 25} size={13} fill="#ffcf83">?</Mark>}
    </g>
  );
}
// Barrel connector seen from the front: center contact inside, sleeve around it.
// The sign appears only when somebody recorded the polarity.
export function BarrelPoles({ center, sleeve, polarity, to }: { center: Pin; sleeve: Pin; polarity?: string; to?: Pin }) {
  const [l, r] = [center, sleeve].sort((a, b) => a.x - b.x);
  const sign = (positive: boolean) => (polarity ? ((polarity === "center-positive") === positive ? "+" : "−") : "?");
  return (
    <g fill="none">
      {to && <path d={`M${to.x} ${to.y + 20}L${(l.x + r.x) / 2} ${l.y - 30}`} stroke="#8fa0b0" strokeWidth="1.5" strokeDasharray="4 4" />}
      <rect x={l.x - 26} y={l.y - 40} width={r.x - l.x + 52} height="66" rx="10" fill="#1a2631" stroke="#8fa0b0" />
      {[center, sleeve].map((p, i) => (
        <g key={p.id}>
          <g transform={`translate(${p.x - 8} ${p.y - 25})`}>
            <circle r="9" stroke={i ? "#eef3f7" : "#5d6b78"} strokeWidth="3" />
            <circle r="3" fill={i ? "#5d6b78" : "#eef3f7"} />
          </g>
          <Mark x={p.x + 11} y={p.y - 19} size={16} fill={polarity ? "#f3f6f8" : "#ffcf83"}>{sign(!i)}</Mark>
        </g>
      ))}
    </g>
  );
}
// USB-A shell facing left at the origin. A socket shows its open mouth.
export function UsbA({ x, y, socket, blue, flip, k = 1 }: { x: number; y: number; k?: number; socket?: boolean; blue?: boolean; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <rect x="32" y="-21" width="46" height="42" rx="6" fill={ink} stroke={edge} strokeWidth="1.5" />
      {socket ? (
        <>
          <rect x="-4" y="-21" width="40" height="42" rx="4" fill={ink} stroke={edge} strokeWidth="1.5" />
          <rect x="-4" y="-14" width="13" height="28" fill="#c4ccd3" />
          <rect x="-4" y="-9" width="13" height="18" fill="#080b0e" />
          <rect x="-4" y="-3" width="11" height="7" fill="#e9edf0" />
        </>
      ) : (
        <>
          <rect x="-4" y="-15" width="38" height="30" fill="#d3d9de" stroke="#77828c" />
          <rect x="-4" y="1" width="8" height="12" fill={blue ? "#2579d8" : "#f2f4f5"} />
          <path d="M14 -10H22V-3H14ZM14 3H22V10H14Z" fill="#2c343b" />
        </>
      )}
      <path d="M78 -9L96 -6V6L78 9Z" fill={ink} stroke={edge} />
      <path d="M52 8V-7M46 -2L52 -8L58 -2M47 4H57" stroke="#8794a0" strokeWidth="2" fill="none" />
    </g>
  );
}
export function Bnc({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-25" y="-5" width="50" height="10" rx="4" fill="#98a3ad" stroke="#48525b" />
      <circle r="21" fill="#b9c2ca" stroke="#4d5861" strokeWidth="2" />
      <circle r="14" fill="#e7e3d6" stroke="#59646d" strokeWidth="3" />
      <circle r="5" fill={gold} />
    </g>
  );
}

export type Equipment = {
  pins: Pin[];
  pin: (id: string) => Pin;
  some: (...ids: string[]) => Pin[];
  // Seated in its socket.
  plugged: boolean;
  // Settings somebody recorded for this unit.
  device: Device;
  // On a PCB outline.
  placed: boolean;
  wired?: string[];
};
// Faces drawn on their own grid get contacts in that grid. The part owns the
// transform, so a resized part keeps its terminals under the contacts.
export function equipmentFace(draw: (e: Equipment) => ReactNode) {
  return function EquipmentFace({ d, model, contacts, wired }: FaceProps) {
    const { w, h, art } = model;
    const own = (d.cableEnd && contacts) || model.pins;
    const pins = art ? own.map((p) => ({ ...p, x: (p.x - art.x) / art.k, y: (p.y - art.y) / art.k })) : own;
    const pin = (id: string) => pins.find((p) => p.id === id)!;
    const face = draw({ pins, pin, some: (...ids) => ids.map(pin), plugged: !!d.mount, device: d, placed: !!d.carrier, wired });
    return (
      <>
        <rect width={w} height={h} fill="transparent" />
        {art ? <g transform={`translate(${art.x} ${art.y}) scale(${art.k})`}>{face}</g> : face}
      </>
    );
  };
}
