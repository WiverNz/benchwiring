import type { ReactNode } from "react";
import { cableTails, catalog, gravityConductors, type Pin } from "./catalog.ts";

// Full-size equipment faces in catalog coordinates. Contacts come from the
// catalog, so connectors are drawn around them and cannot drift from the
// clickable targets. Proportions follow manufacturer images. Text is the
// marking printed on the part and stays untranslated.
const silver = "#cbd5df",
  gold = "#d9a441",
  cream = "#efe6cb",
  ink = "#10161d",
  edge = "#5b6773";
type Point = [number, number];

function Mark({ x, y, children, size = 11, fill = "#f3f6f8", anchor = "middle", turn = 0 }: {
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
function Screw({ x, y, r = 8, cross }: { x: number; y: number; r?: number; cross?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#aeb8c1" stroke="#39424a" strokeWidth="1.5" />
      <path d={`M${-r * 0.65} ${-r * 0.3}L${r * 0.65} ${r * 0.3}${cross ? `M${r * 0.3} ${-r * 0.65}L${-r * 0.3} ${r * 0.65}` : ""}`} stroke="#48525b" strokeWidth="2.4" />
    </g>
  );
}
// Wire entries sit at the contacts, with the clamping screw behind each one.
function ScrewBlock({ pins, dir, fill, depth = 44, pitch, cross }: {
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
function Cable({ d, color = "#161b21", w = 10 }: { d: string; color?: string; w?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={color === "#f1f3f5" ? "#9aa5af" : "#6f7d8a"} strokeWidth={w + 2.5} />
      <path d={d} stroke={color} strokeWidth={w} />
    </g>
  );
}
// One insulated conductor out of a cable jacket, with a stripped copper end.
function Lead({ from: [x, y], pin, color }: { from: Point; pin: Pin; color: string }) {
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
function LeadMark({ pin, below, children }: { pin: Pin; below?: boolean; children: ReactNode }) {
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
function Board({ w, h, fill, r = 8, holes = [], children }: {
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
function Chip({ x, y, w = 30, h = 30 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4 5V${h - 4}M${w + 4} 5V${h - 4}`} stroke={silver} strokeWidth="6" strokeDasharray="3 3" />
      <rect width={w} height={h} rx="2" fill="#23282e" stroke="#4b555e" />
      <circle cx="5" cy="5" r="1.6" fill="#8b959e" />
    </g>
  );
}
// Small passives. Positions are decorative.
function Parts({ at, fill = "#b98a52" }: { at: Point[]; fill?: string }) {
  return at.map(([x, y]) => (
    <g key={x + "," + y}>
      <rect x={x} y={y} width="13" height="8" fill={silver} />
      <rect x={x + 3} y={y} width="7" height="8" fill={fill} />
    </g>
  ));
}
function Pad({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="8" fill="#141b22" stroke={gold} strokeWidth="4.5" />;
}
// Keyed JST shell opening toward the contacts at the board edge.
function Jst({ pins, up = false }: { pins: Pin[]; up?: boolean }) {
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
function Plug({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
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
function Poles({ pins, plug, verify }: { pins: Pin[]; plug: Pin; verify?: boolean }) {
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
function Bnc({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-25" y="-5" width="50" height="10" rx="4" fill="#98a3ad" stroke="#48525b" />
      <circle r="21" fill="#b9c2ca" stroke="#4d5861" strokeWidth="2" />
      <circle r="14" fill="#e7e3d6" stroke="#59646d" strokeWidth="3" />
      <circle r="5" fill={gold} />
    </g>
  );
}

// Faces drawn on their own grid get contacts in that grid. The catalog owns
// the transform, so a resized part keeps its terminals under the contacts.
type Art = {
  type: string;
  pins: Pin[];
  plugged?: boolean;
  // Contacts whose own conductor continues as a wire on the canvas.
  wired?: string[];
};
export function EquipmentArt({ type, pins, plugged, wired }: Art) {
  const art = catalog[type]?.art;
  if (!art) return <Drawing type={type} pins={pins} plugged={plugged} wired={wired} />;
  const { k, x, y } = art;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <Drawing type={type} plugged={plugged}
        pins={pins.map((p) => ({ ...p, x: (p.x - x) / k, y: (p.y - y) / k }))} />
    </g>
  );
}
function Drawing({ type, pins, plugged, wired }: Art) {
  const pin = (id: string) => pins.find((p) => p.id === id)!;
  const some = (...ids: string[]) => ids.map(pin);
  switch (type) {
    case "dfr0845":
      // Placement follows the V1.0 dimension drawing, 47 × 37 mm. Silk near the
      // screws reads from the terminal edge, so it is upside down here too.
      return (
        <Board w={320} h={256} fill="#15191d" r={20}>
          <path d="M30 160V150H54V160M66 190V214L88 240H114M120 176H214V174H262" stroke="#39434d" strokeWidth="2" fill="none" />
          {[[24, 24], [296, 24], [24, 232], [296, 232]].map(([x, y]) => (
            <g key={x + "," + y} transform={`translate(${x} ${y})`}>
              <circle r="19" fill="#d8dcdd" stroke={gold} strokeWidth="1.5" />
              <path d="M-7 0H7M0 -7V7" stroke="#9aa2a6" strokeWidth="4" />
            </g>
          ))}
          <ScrewBlock pins={some("IN-", "IN+", "B", "A", "GND", "12V")} dir="up" fill="#4cb52f" depth={56} pitch={36} cross />
          {[70, 106, 142, 178, 214, 250].map((x) => (
            <path key={x} d={`M${x - 6} 50H${x + 6}V56H${x - 6}Z`} fill="#23561a" />
          ))}
          <path d="M124 2V58M196 2V58" stroke="#2c7a1c" strokeWidth="2.5" />
          {["GND", "12V", "B", "A", "GND", "12V"].map((t, i) => (
            <Mark key={i} x={70 + i * 36} y={64} size={11} turn={180}>{t}</Mark>
          ))}
          <path d="M52 60V84H64M112 84H124V60M124 84H172M228 84H268V60" stroke="#e8edf1" strokeWidth="1.5" fill="none" />
          <Mark x={88} y={79} size={12} turn={180}>12V-IN</Mark>
          <Mark x={200} y={79} size={12} turn={180}>RS485</Mark>
          <Mark x={23} y={62} size={11} turn={180}>120Ω</Mark>
          <path d="M0 101H12M0 114H12" stroke="#e8edf1" />
          <path d="M16 78V130M29 78V130M31 88H38M31 112H38M31 120H38" stroke={silver} strokeWidth="4" />
          <rect x="12" y="82" width="20" height="44" rx="2" fill="#c9cfd3" stroke="#68737d" />
          <Mark x={42} y={85} size={10} turn={90}>ON</Mark>
          <Mark x={42} y={124} size={10} turn={90}>OFF</Mark>
          <path d="M43 97V110M40 106L43 110M49 110V97M52 101L49 97" stroke="#e8edf1" strokeWidth="1.4" fill="none" />
          {/* Gas discharge tube between the two resettable fuses */}
          <rect x="140" y="94" width="46" height="30" rx="3" fill={silver} />
          <rect x="148" y="92" width="30" height="33" fill="#aeb4b7" stroke="#69737b" />
          {[122, 196].map((x) => (
            <g key={x}>
              <rect x={x} y="94" width="11" height="31" fill={silver} />
              <rect x={x} y="101" width="11" height="17" fill="#1a1f24" />
              <Mark x={x + 2} y={104} size={8} turn={90}>JN</Mark>
            </g>
          ))}
          {[95, 143, 191].map((x) => (
            <g key={x}>
              <rect x={x} y="132" width="42" height="16" rx="3" fill={silver} />
              <rect x={x + 5} y="129" width="32" height="20" fill="#262b30" stroke="#4b555e" />
            </g>
          ))}
          <Parts at={[[104, 110], [214, 110], [24, 160], [48, 160], [24, 202], [48, 202], [236, 190], [254, 190]]} />
          {[30, 54].map((x) => (
            <g key={x}>
              <path d={`M${x} 176V182M${x - 6} 192V199M${x + 6} 192V199`} stroke={silver} strokeWidth="4" />
              <rect x={x - 10} y="181" width="20" height="11" fill="#262b30" stroke="#4b555e" />
            </g>
          ))}
          {/* Isolated DC/DC converter */}
          <path d="M260 82H318V168H260Z" stroke="#e8edf1" fill="none" />
          <rect x="264" y="85" width="54" height="79" fill="#0c0f12" stroke="#4b555e" strokeWidth="1.5" />
          <path d="M267 88H315" stroke="#3a434b" strokeWidth="3" />
          <rect x="131" y="154" width="62" height="17" fill="#e9eef0" />
          <Mark x={162} y={167} size={14} fill={ink}>Gravity</Mark>
          {[74, 90].map((x, i) => (
            <g key={x}>
              <rect x={x - 5} y="192" width="10" height="20" fill={silver} />
              <rect x={x - 5} y="197" width="10" height="10" fill="#efe9c6" />
              <Mark x={x - 4} y={218} size={9} turn={90}>{["TX", "RX"][i]}</Mark>
            </g>
          ))}
          <rect x="97" y="198" width="13" height="46" fill="#e9eef0" />
          <Mark x={100} y={221} turn={90} size={12} fill={ink}>UART</Mark>
          <path d="M222 206V236M233 206V236M244 206V236" stroke={silver} strokeWidth="5" />
          <rect x="217" y="212" width="32" height="18" fill="#262b30" />
          <rect x="254" y="206" width="20" height="24" rx="4" fill="#59636c" stroke={silver} />
          {some("T", "R", "-", "+").map((p) => (
            <g key={p.id}>
              <Mark x={p.x} y={189} size={13}>{p.id === "-" ? "−" : p.id}</Mark>
              <path d={`M${p.x} 194V206`} stroke={silver} strokeWidth="6" />
            </g>
          ))}
          {/* Side-entry shell. Wires meet the contacts at the board edge. */}
          <path d="M114 202H122V205H202V202H210V254H202V250H122V254H114Z" fill="#c9b998" stroke="#857658" strokeWidth="1.5" />
          <path d="M128 216V234M196 216V234" stroke="#8d7f62" strokeWidth="6" />
          <path d="M124 250V236Q124 233 127 233H197Q200 233 200 236V250Z" fill="#4c4433" />
        </Board>
      );
    case "gravityCable":
      return (
        <>
          {Object.entries(gravityConductors).map(([name, color]) => (
            <g key={name}>
              <path d={`M${pin(name).x} 34V${pin(name).y + 6}`} stroke="#8592a0" strokeWidth="8" />
              <path d={`M${pin(name).x} 34V${pin(name).y + 6}`} stroke={color} strokeWidth="6" />
            </g>
          ))}
          {/* Seated, the socket shell covers the front of the housing. */}
          {plugged ? (
            <path d="M8 20H96V28L101 38H94V34H10V38H3L8 28Z" fill="#f1f3f2" stroke="#8d979d" strokeWidth="1.5" />
          ) : (
            <>
              <path d="M8 4H96V28L101 38H94V34H10V38H3L8 28Z" fill="#f1f3f2" stroke="#8d979d" strokeWidth="1.5" />
              {some("1", "2", "3", "4").map((p) => (
                <rect key={p.id} x={p.x - 5} y="5" width="10" height="14" rx="1.5" fill="#23282d" stroke={gold} strokeWidth="1.5" />
              ))}
            </>
          )}
          <path d="M28 24H76" stroke="#c3cacd" strokeWidth="5" />
        </>
      );
    case "sen0601": {
      // The contacts move with the jacket end, so it follows from one of them.
      const { tail, conductors } = cableTails.sen0601;
      const home = catalog.sen0601.pins[0];
      const [u, v] = [tail[0] + pins[0].x - home.x, tail[1] + pins[0].y - home.y];
      const jacket = `M-14 68C66 68 206 58 206 130C206 190 106 190 106 130C106 66 ${u - 110} ${v} ${u} ${v}`;
      return (
        <>
          {/* 123 × 45 mm body at 83 percent. The 2 m cable is shortened to one loop. */}
          <path d={jacket} fill="none" stroke="#77838e" strokeWidth="22" />
          <path d={jacket} fill="none" stroke="#171b20" strokeWidth="19" />
          <path d={jacket} fill="none" stroke="#4a545e" strokeWidth="2.5" transform="translate(0 -5)" />
          <g transform="translate(-686.2 -83.5) scale(2.228)">
            {[40, 68, 96].map((y) => (
              <path key={y} d={`M152 ${y - 4}H24L2 ${y}L24 ${y + 4}H152Z`} fill="#c9cfd4" stroke="#7d8790" />
            ))}
            <path d="M24 38H150M24 66H150M24 94H150" stroke="#fff" opacity=".7" />
            <rect x="148" y="14" width="142" height="108" rx="16" fill="#20252a" stroke={edge} strokeWidth="2" />
            <rect x="162" y="27" width="112" height="82" rx="6" fill="#ef7d1a" />
            <Mark x={218} y={46} size={13}>Soil Sensor</Mark>
            <path d="M168 53H268" stroke="#fff" strokeDasharray="4 2" />
            <Mark x={168} y={68} size={9} anchor="start">POWER 5-30V</Mark>
            <Mark x={168} y={82} size={9} anchor="start">OUTPUT RS485</Mark>
            <Mark x={168} y={96} size={9} anchor="start">TEMP · HUM · EC</Mark>
          </g>
          <path d="M-42 42L-20 48L18 56V80L-20 88L-42 94Z" fill="#171b20" stroke={edge} strokeWidth="2" />
          <path d="M-22 50V86M-11 52V84M0 54V82" stroke="#4a545e" strokeWidth="3" />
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
            <LeadMark key={id} pin={pin(id)} below={i > 1}>{["VCC", "GND", "485-A", "485-B"][i]}</LeadMark>
          ))}
        </>
      );
    }
    case "fit0737":
      return (
        <>
          <rect x="2" y="38" width="62" height="52" fill="#d3d9de" stroke="#77828c" strokeWidth="2" />
          <path d="M22 46H34V57H22ZM22 71H34V82H22Z" fill="#2c343b" />
          <path d="M242 16H320V112H242Z" fill="#171b1f" stroke={edge} />
          <path d="M60 14Q60 6 70 6H238Q248 6 248 14V108L254 120H54L60 108Z" fill="#34322c" stroke="#77756b" strokeWidth="2" />
          <path d="M78 42H236V108H78Z" fill="#e8452c" />
          <path d="M92 18H236V42H78V32Z" fill="#14181c" />
          <Mark x={116} y={37} size={12}>TX</Mark>
          <Mark x={146} y={37} size={12}>RX</Mark>
          <circle cx="116" cy="23" r="3.5" fill="#6ce08b" />
          <circle cx="146" cy="23" r="3.5" fill="#ff6a58" />
          <Mark x={92} y={77} size={15} turn={90}>USB</Mark>
          <rect x="112" y="64" width="84" height="26" rx="13" fill="#14181c" />
          <path d="M116 77L136 68V86Z" fill="#e8452c" />
          <Mark x={166} y={82} size={14} fill="#ff6a50">485</Mark>
          {some("GND", "B", "A", "5V").map((p) => (
            <Mark key={p.id} x={234} y={p.y + (p.id === "B" ? 8 : p.id === "GND" ? 13 : p.id === "5V" ? -4 : 2)} size={12} anchor="end">{p.label}</Mark>
          ))}
          <path d="M254 36H304M254 64H304M254 92H304" stroke="#39424a" strokeWidth="2" />
          <ScrewBlock pins={some("GND", "B", "A", "5V")} dir="right" fill="#23282d" depth={72} pitch={28} />
        </>
      );
    case "dfr0523":
      // Left: driver board seen from the rear of the motor. Right: side view.
      return (
        <>
          <path d="M112 86L236 82M112 254L236 258" stroke="#8fa0b0" strokeDasharray="5 5" />
          <g transform="translate(-292.2 29.3) scale(1.135)">
            <circle cx="342" cy="124" r="76" fill="#15191d" stroke="#d8ccb0" strokeWidth="4" />
            <circle cx="342" cy="124" r="29" fill="#a7b0b8" stroke="#59646d" strokeWidth="2" />
            <Chip x={330} y={163} w={24} h={22} />
            <Parts at={[[300, 96], [372, 96], [304, 162], [366, 162]]} />
          </g>
          <Jst pins={some("D", "+", "-")} up />
          {some("D", "+", "-").map((p) => (
            <Mark key={p.id} x={p.x} y={120} size={15}>{p.id === "-" ? "−" : p.id}</Mark>
          ))}
          {some("M+", "M-").map((p) => (
            <g key={p.id}>
              <rect x={p.x - 8} y={p.y - 16} width="16" height="32" rx="8" fill={silver} stroke="#efe23c" strokeWidth="3" />
              <Mark x={p.x + (p.id === "M+" ? 8 : -8)} y={p.y + 34} size={13}>{p.id}</Mark>
            </g>
          ))}
          {/* Motor 44 mm long and 29 mm wide, head 23.5 mm deep and 40.3 mm high */}
          <path d="M230 152H250V188H230Z" fill={silver} stroke="#59646d" />
          <rect x="248" y="79" width="262" height="183" rx="8" fill="#b9c1c8" stroke="#59646d" strokeWidth="2" />
          <path d="M252 98H506" stroke="#fff" strokeWidth="14" opacity=".6" />
          <path d="M286 80V261" stroke="#7c8790" strokeWidth="3" />
          <Mark x={398} y={156} size={26} fill="#262d33">DFROBOT</Mark>
          <Mark x={398} y={186} size={21} fill="#262d33">DFR0523</Mark>
          <Mark x={398} y={212} size={17} fill="#262d33">6V 5W</Mark>
          {[574, 606].map((x) => (
            <g key={x}>
              <path d={`M${x} 64V8`} stroke="#a98b4e" strokeWidth="28" />
              <path d={`M${x} 64V8`} stroke="#f3e3b3" strokeWidth="23" />
              <ellipse cx={x} cy="8" rx="9" ry="4" fill="#867447" />
            </g>
          ))}
          <path d="M532 56H636L655 78V262L636 284H532Z" fill="#24292e" stroke={edge} strokeWidth="2" />
          <rect x="507" y="43" width="26" height="254" rx="3" fill="#1d2226" stroke={edge} strokeWidth="2" />
          <path d="M560 60V280M628 74V266" stroke="#48525b" strokeWidth="4" />
          <rect x="578" y="150" width="34" height="42" rx="4" fill="#39424a" stroke={edge} />
          <path d="M636 100V240" stroke="#4d8f5b" strokeWidth="7" />
        </>
      );
    case "dfr0457":
      return (
        <Board w={300} h={222} fill="#15191d" r={14} holes={[[142, 24], [276, 24], [142, 198], [276, 198]]}>
          <rect x="0" y="20" width="102" height="182" fill="#202428" stroke={edge} />
          {some("VIN", "GND", "VOUT").map((p) => (
            <g key={p.id}>
              <rect x="2" y={p.y - 24} width="98" height="48" fill="#0c1014" />
              <path d={`M2 ${p.y - 27}H100M2 ${p.y + 27}H100`} stroke="#3a424a" strokeWidth="5" />
              <rect x="6" y={p.y - 17} width="72" height="34" fill="#bcc5cd" />
              <Screw x={50} y={p.y} r={15} />
              <Mark x={114} y={p.y} turn={90} size={13}>{p.label}</Mark>
            </g>
          ))}
          <rect x="152" y="112" width="44" height="42" fill="#30363c" stroke={edge} />
          <rect x="158" y="154" width="32" height="9" fill={silver} />
          <path d="M162 98V112M186 98V112" stroke={silver} strokeWidth="6" />
          <Chip x={196} y={44} w={26} h={26} />
          <Parts at={[[154, 60], [172, 60], [212, 96], [212, 124]]} />
          <rect x="212" y="109" width="13" height="8" fill="#e6ff8a" />
          <path d="M254 74H298V82H291V140H298V148H254Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
          <path d="M240 93H254M240 111H254M240 129H254M262 93H286M262 111H274M262 129H286" stroke="#a5afb8" strokeWidth="5" />
          <rect x="246" y="48" width="18" height="18" fill="#f3f6f8" />
          <Mark x={255} y={62} size={14} fill={ink}>D</Mark>
          <rect x="164" y="170" width="46" height="14" fill="#39e24a" />
          <Mark x={187} y={181} size={11} fill={ink}>Gravity</Mark>
          <Mark x={209} y={197} size={9} fill="#f0bd3e">MOSFET Power</Mark>
          <Mark x={209} y={209} size={9} fill="#f0bd3e">Controller</Mark>
        </Board>
      );
    case "ina260":
      return (
        <Board w={236} h={244} fill="#1767ae" r={12} holes={[[26, 28], [210, 28]]}>
          <rect x="62" y="1" width="112" height="72" fill="#23282d" stroke={edge} />
          <ScrewBlock pins={some("VIN+", "VIN-")} dir="up" fill="#23282d" depth={64} pitch={52} />
          <Mark x={46} y={64} size={12}>Vin+</Mark>
          <Mark x={192} y={64} size={12}>Vin-</Mark>
          <Chip x={94} y={104} w={48} h={44} />
          <Mark x={118} y={131} size={10} fill="#aeb7bf">INA260</Mark>
          <Mark x={42} y={98} size={10}>I²C Addr</Mark>
          <path d="M24 106H58V122H24ZM24 130H58V146H24Z" fill={gold} stroke="#fff" />
          <path d="M39 106L43 114L39 122M39 130L43 138L39 146" stroke="#1767ae" strokeWidth="3" fill="none" />
          <Parts at={[[158, 112], [158, 130], [70, 160]]} />
          <Mark x={216} y={132} turn={-90} size={13}>Power Sensor</Mark>
          {["Vcc", "GND", "SCL", "SDA", "Alert", "VBus", "Vin+", "Vin-"].map((t, i) => (
            <g key={t}>
              <Pad x={24 + i * 27} y={226} />
              <Mark x={28 + i * 27} y={211} turn={-60} size={11} anchor="start">{t}</Mark>
            </g>
          ))}
        </Board>
      );
    case "tps63070":
      return (
        <Board w={300} h={300} fill="#c8202f" r={3} holes={[[28, 28], [272, 28], [28, 272], [272, 272]]}>
          {["VIN", "EN", "GND", "PS", "GND", "PG", "VOUT"].map((t, i) => (
            <g key={i}>
              <Pad x={78 + i * 24} y={16} />
              <Mark x={82 + i * 24} y={32} turn={-90} size={11} anchor="end">{t}</Mark>
            </g>
          ))}
          {some("IN", "GND", "OUT", "GND2").map((p) => (
            <g key={p.id}>
              <rect x={p.x - 11} y={p.y - 11} width="22" height="22" fill={silver} stroke="#7b1019" />
              <circle cx={p.x} cy={p.y} r="7" fill="#141b22" />
              <Mark x={p.x < 150 ? 44 : 256} y={p.y + 4} size={12} anchor={p.x < 150 ? "start" : "end"}>{p.label}</Mark>
            </g>
          ))}
          <rect x="128" y="78" width="44" height="40" rx="3" fill="#7c858d" stroke="#3d464e" strokeWidth="2" />
          <Mark x={150} y={102} size={10} fill="#e9edf0">152</Mark>
          <Chip x={135} y={138} w={30} h={30} />
          <Parts at={[[94, 132], [94, 148], [94, 164], [192, 132], [192, 148], [192, 164], [112, 190], [132, 190], [152, 190], [172, 190]]} />
          <Mark x={128} y={240} turn={-90} size={10} anchor="start">CUST</Mark>
          <Mark x={152} y={240} turn={-90} size={10} anchor="start">5V0</Mark>
          <Mark x={176} y={240} turn={-90} size={10} anchor="start">3V3</Mark>
          <rect x="104" y="252" width="92" height="26" rx="2" fill="#d5dbe0" stroke="#59646d" />
          <rect x="112" y="257" width="76" height="16" fill="#23282d" />
          <rect x="142" y="262" width="16" height="36" rx="2" fill="#f3f6f8" stroke="#59646d" />
          <rect x="216" y="194" width="10" height="16" fill="#ffb3a8" />
          <Mark x={221} y={224} size={9}>PWR</Mark>
        </Board>
      );
    case "bq25185": {
      const right = ["−", "+", "−", "+", "−", "+"];
      return (
        <Board w={290} h={246} fill="#15191d" r={16} holes={[[24, 24], [266, 24], [24, 222], [266, 222]]}>
          <rect x="112" y="-4" width="68" height="54" rx="10" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
          <rect x="122" y="0" width="48" height="15" rx="7" fill="#0b0f13" />
          <Mark x={74} y={18} size={11}>CHRG</Mark>
          <Mark x={218} y={18} size={11}>FAULT</Mark>
          <rect x="68" y="24" width="14" height="9" fill="#ffb04e" />
          <rect x="210" y="24" width="14" height="9" fill="#ff6757" />
          {["TH", "VS", "IS", "S1", "S2", "CE"].map((t, i) => (
            <g key={t}>
              <Pad x={18} y={56 + i * 26} />
              <Mark x={30} y={60 + i * 26} size={10} anchor="start">{t}</Mark>
            </g>
          ))}
          {right.map((t, i) => (
            <g key={i}>
              <Pad x={270} y={56 + i * 26} />
              <Mark x={251} y={61 + i * 26} size={14}>{t}</Mark>
            </g>
          ))}
          {["DCIN", "LOAD", "BATT"].map((t, i) => (
            <g key={t}>
              <path d={`M241 ${46 + i * 52}H224V${92 + i * 52}H241`} fill="none" stroke="#e8edf1" />
              <Mark x={236} y={69 + i * 52} size={10} turn={-90}>{t}</Mark>
            </g>
          ))}
          <Chip x={131} y={92} w={28} h={28} />
          <Parts at={[[80, 92], [80, 108], [176, 92], [176, 108], [100, 134], [186, 134]]} />
          <Mark x={102} y={160} size={13}>BATT</Mark>
          <Mark x={190} y={160} size={13}>LOAD</Mark>
          <Jst pins={some("BATT", "BATT-")} />
          <Jst pins={some("LOAD", "LOAD-")} />
          {some("BATT", "BATT-", "LOAD", "LOAD-").map((p, i) => (
            <Mark key={p.id} x={p.x} y={188} size={15}>{i % 2 ? "−" : "+"}</Mark>
          ))}
        </Board>
      );
    }
    case "dc12":
      return (
        <>
          <Cable color="#f1f3f5" w={20} d="M552 190C650 190 560 70 648 70" />
          {[70, 190].map((y) => (
            <g key={y}>
              <rect x="0" y={y - 12} width="104" height="24" rx="12" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2" />
              <rect x="0" y={y - 12} width="56" height="24" rx="12" fill="#b9c2ca" stroke="#77828c" strokeWidth="2" />
            </g>
          ))}
          <path d="M96 40H120V220H96L88 206V54Z" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2" />
          <rect x="118" y="0" width="437" height="261" rx="34" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2.5" />
          <path d="M124 222H549" stroke="#d3d9de" strokeWidth="3" />
          <Mark x={336} y={52} size={22} fill="#68737d">SWITCHING ADAPTER</Mark>
          <Mark x={336} y={122} size={58} fill="#39434c">12 V ⎓ 2 A</Mark>
          <Mark x={336} y={164} size={22} fill="#68737d">Seeed 110061506</Mark>
          <Mark x={336} y={200} size={24} fill="#68737d">CE</Mark>
          <Plug x={820} y={70} color="#f1f3f5" scale={1.75} />
          <Poles pins={pins} plug={pin("plug")} />
        </>
      );
    case "dc595":
      return (
        <>
          <Cable w={20} d="M524 158C560 158 540 90 590 90H790" />
          <path d="M8 70H26V246H8L0 230V86Z" fill="#0a0e12" stroke={edge} strokeWidth="2" />
          <path d="M4 118H18M4 158H18M4 198H18" stroke={silver} strokeWidth="9" />
          <rect x="20" y="0" width="508" height="315" rx="22" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${62 + i * 18} 30V66M${62 + i * 18} 250V286`} stroke="#0a0d10" strokeWidth="7" strokeLinecap="round" />
          ))}
          <rect x="86" y="84" width="376" height="148" rx="8" fill="#dfe4e8" />
          <Mark x={274} y={122} size={28} fill="#22303d">GlobTek</Mark>
          <Mark x={274} y={176} size={46} fill="#22303d">5.95 V ⎓ 3 A</Mark>
          <Mark x={274} y={214} size={20} fill="#22303d">TR9CB3000LCP-N</Mark>
          {/* Ferrite 28.5 × 14.2 mm */}
          <rect x="574" y="45" width="180" height="90" rx="16" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
          <path d="M582 90H746" stroke="#3a434b" strokeWidth="3" />
          <Plug x={952} y={90} color="#1b2025" scale={1.75} />
          <Poles pins={pins} plug={pin("plug")} />
        </>
      );
    case "dc5":
      return (
        <>
          <Cable w={22} d="M370 126H414" />
          <rect x="1" y="1" width="376" height="250" rx="20" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
          <Mark x={188} y={130} size={62}>5 V ⎓</Mark>
          <Mark x={188} y={174} size={28} fill="#ffcf83">? A</Mark>
          <Lead from={[412, 122]} pin={pin("+")} color="#d73b3b" />
          <Lead from={[412, 130]} pin={pin("-")} color="#15181c" />
          <LeadMark pin={pin("+")}>+</LeadMark>
          <LeadMark pin={pin("-")} below>−</LeadMark>
        </>
      );
    case "dcJackScrew":
      return (
        <>
          <rect x="2" y="28" width="22" height="32" rx="3" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
          <path d="M16 22H74L84 18H142L150 4H194V84H150L142 70H84L74 66H16Z" fill="#1d2226" stroke={edge} strokeWidth="2" />
          <path d="M84 19V69M95 18V70M106 17V71M117 17V71M128 16V72M139 14V74" stroke="#48525b" strokeWidth="3.5" />
          <rect x="4" y="33" width="13" height="22" rx="6" fill="#080b0e" />
          <path d="M4 44H16" stroke={silver} strokeWidth="4" />
          <ScrewBlock pins={some("+", "-")} dir="right" fill="#55b98a" depth={48} pitch={32} />
          <Mark x={172} y={34} size={18}>+</Mark>
          <Mark x={172} y={65} size={18}>−</Mark>
          <Mark x={44} y={48} size={10} fill="#b9c4ce">5.5×2.1</Mark>
        </>
      );
    case "terminalBlock":
      return (
        <>
          <rect x="1" y="1" width="206" height="106" rx="5" fill="#dfe3df" stroke="#828c87" strokeWidth="2" />
          {[1, 2, 3, 4].map((n) => (
            <g key={n} transform={`translate(${pin(n + "a").x} 0)`}>
              <rect x="-21" y="3" width="42" height="102" rx="7" fill="#f4f6f3" stroke="#a4ada8" />
              <rect x="-12" y="4" width="24" height="19" rx="2" fill="#141a1f" />
              <rect x="-12" y="85" width="24" height="19" rx="2" fill="#141a1f" />
              <path d="M0 26V82" stroke="#b79a54" strokeWidth="16" />
              <Screw x={0} y={36} r={10} />
              <Screw x={0} y={72} r={10} />
              <Mark x={0} y={58} size={11} fill="#22303d">{n}</Mark>
            </g>
          ))}
        </>
      );
    case "pinHeader":
      return [1, 2, 3, 4].map((n) => {
        const x = pin(n + "a").x;
        return (
          <g key={n}>
            <path d={`M${x} 3V70`} stroke="#8f6a24" strokeWidth="6" />
            <path d={`M${x} 3V70`} stroke="#efc463" strokeWidth="3.6" />
            <path d={`M${x - 8} 37L${x - 5} 34H${x + 5}L${x + 8} 37V47L${x + 5} 50H${x - 5}L${x - 8} 47Z`} fill="#171b1f" stroke="#77828c" />
          </g>
        );
      });
    case "leverSplice":
      return (
        <>
          <rect x="1" y="30" width="116" height="86" rx="6" fill="#dfe8ee" fillOpacity=".75" stroke="#7d8b97" strokeWidth="2" />
          <path d="M8 60H110" stroke="#c98b4b" strokeWidth="9" />
          {pins.map((p) => (
            <g key={p.id}>
              <path d={`M${p.x - 15} 4H${p.x + 15}V50L${p.x + 11} 56H${p.x - 11}L${p.x - 15} 50Z`} fill="#ef7a1a" stroke="#8d430a" strokeWidth="1.5" />
              <path d={`M${p.x - 9} 12H${p.x + 9}`} stroke="#ffc08a" strokeWidth="3" />
              <path d={`M${p.x} 62V96`} stroke="#98a5b0" strokeWidth="5" strokeDasharray="4 3" />
              <circle cx={p.x} cy={p.y} r="10" fill="#141a1f" />
            </g>
          ))}
          <Mark x={59} y={80} size={10} fill="#31404d">WAGO 221-413</Mark>
        </>
      );
    case "hookLead":
      return (
        <>
          <Cable w={14} color="#b3261e" d="M240 32C280 32 262 14 284 18S302 32 330 32" />
          <path d="M2 32H74" stroke="#8f9aa4" strokeWidth="23" />
          <path d="M10 24H70M10 40H70" stroke="#e6ecf1" strokeWidth="3" />
          <path d="M72 6H236L250 18V46L236 58H72Z" fill="#b3261e" stroke="#64120d" strokeWidth="2" />
          <path d="M196 10V54M208 10V54M220 10V54" stroke="#7d1812" strokeWidth="4" />
          <circle cx="120" cy="32" r="13" fill="#4d0f0b" stroke="#e0827b" />
          <path d="M328 20H520L600 27V37L520 44H328Z" fill="#b3261e" stroke="#64120d" strokeWidth="2" />
          <path d="M344 10H366V54H344Z" fill="#8e1e17" stroke="#64120d" />
          <path d="M600 32H628Q636 32 634 40Q628 46 622 40" fill="none" stroke="#d9a441" strokeWidth="4" />
        </>
      );
    case "cableGland":
      return (
        <>
          <path d="M2 70H193" stroke="#3a444d" strokeWidth="40" opacity=".25" />
          <path d="M6 24H62V115H6Z" fill="#2a3037" stroke={edge} strokeWidth="2" />
          <path d="M14 24V115M22 24V115M30 24V115M38 24V115M46 24V115M54 24V115" stroke="#4e5963" strokeWidth="3" />
          <path d="M62 8H84V131H62Z" fill="#111519" stroke="#77828c" strokeWidth="2" />
          <path d="M84 3H116V136H84Z" fill="#2c333a" stroke={edge} strokeWidth="2" />
          <path d="M84 42H116M84 97H116" stroke="#56616b" strokeWidth="2" />
          <path d="M116 12H162Q186 18 190 40V99Q186 121 162 127H116Z" fill="#23292f" stroke={edge} strokeWidth="2" />
          <path d="M126 16V123M138 14V125M150 14V125" stroke="#48525b" strokeWidth="4" />
          <ellipse cx="189" cy="69.5" rx="4" ry="27" fill="#090c0f" />
          <Mark x={100} y={73} size={10} fill="#aeb9c3" turn={-90}>M16</Mark>
        </>
      );
    case "diode":
    case "tvs": {
      const [x, y, w, h] = catalog[type].size!.at;
      const tvs = type === "tvs";
      return (
        <>
          <path d="M4 16H124" stroke="#6c7782" strokeWidth="5.5" />
          <path d="M4 16H124" stroke={silver} strokeWidth="3.5" />
          <rect x={x} y={y} width={w} height={h} rx="2.5" fill={tvs ? "#2a2f36" : "#15181b"} stroke="#8d99a4" />
          {/* The band sits at the cathode, next to K. */}
          <rect x={x + 4} y={y} width={tvs ? 6 : 5} height={h} fill="#e8edf1" />
          <Mark x={18} y={10} size={9}>K</Mark>
          <Mark x={110} y={10} size={9}>A</Mark>
          {tvs && <Mark x={x + 25} y={20} size={9}>TVS</Mark>}
        </>
      );
    }
    case "fuse":
      return (
        <>
          <Cable w={9} color="#c22b23" d="M24 38H80" />
          <Cable w={9} color="#c22b23" d="M300 38H356" />
          <path d="M4 38H26M354 38H376" stroke="#e59a5f" strokeWidth="4" />
          <rect x="64" y="8" width="252" height="60" rx="16" fill="#1a1f24" stroke={edge} strokeWidth="2" />
          <rect x="112" y="20" width="156" height="36" rx="6" fill="#cfdde6" fillOpacity=".85" stroke="#7d8b97" />
          <path d="M112 20H138V56H112ZM242 20H268V56H242Z" fill="#b9c3cb" stroke="#76828c" />
          <path d="M138 38C160 30 170 46 190 38S222 30 242 38" fill="none" stroke="#5d6871" strokeWidth="2" />
          <path d="M88 10V66M98 10V66M282 10V66M292 10V66" stroke="#48525b" strokeWidth="3" />
        </>
      );
    case "float":
      return (
        <>
          <Cable w={22} d="M84 80H150" />
          <Lead from={[84, 75]} pin={pin("1")} color="#15181c" />
          <Lead from={[84, 85]} pin={pin("2")} color="#15181c" />
          <LeadMark pin={pin("1")}>1</LeadMark>
          <LeadMark pin={pin("2")} below>2</LeadMark>
          <g transform="translate(-76.1 -15.7) scale(1.84)">
          <rect x="112" y="32" width="62" height="40" fill="#23282d" stroke={edge} strokeWidth="2" />
          <path d="M120 32V72M128 32V72M136 32V72M144 32V72M152 32V72M160 32V72M168 32V72" stroke="#56616b" strokeWidth="3" />
          <rect x="132" y="11" width="20" height="82" rx="3" fill="#2c3238" stroke="#77828c" strokeWidth="2" />
          <path d="M132 42H152M132 62H152" stroke="#77828c" />
          <rect x="172" y="15" width="18" height="74" rx="3" fill="#2c3238" stroke="#77828c" strokeWidth="2" />
          <rect x="168" y="27" width="6" height="50" fill="#090c0f" />
          <path d="M190 38H246V48H276V58H232L224 66H190Z" fill="#23282d" stroke={edge} strokeWidth="2" />
          <path d="M256 34H292V28H390Q396 28 396 34V70Q396 76 390 76H292V64H268L256 58Z" fill="#1b2025" stroke="#77828c" strokeWidth="2" />
          <path d="M296 36H388" stroke="#5f6b76" strokeWidth="4" />
          <circle cx="264" cy="50" r="6" fill="#9aa5af" stroke="#39424a" strokeWidth="2" />
          <Mark x={342} y={59} size={12} fill="#aeb9c3">PA FLOAT</Mark>
          <Mark x={122} y={84} size={8} fill="#8fa0b0">M16</Mark>
          </g>
        </>
      );
    case "sen0454":
      return (
        <>
          <Cable w={28} d="M270 150H346" />
          <g transform="translate(-8.2 -14.4) scale(2.055)">
          <circle cx="76" cy="80" r="72" fill="#edeadf" stroke="#a7a393" strokeWidth="2" />
          {[45, 135, 225, 315].map((a) => (
            <path key={a} d="M-9 -72H9L7 -58H-7Z" fill="#c7c3b4" transform={`translate(76 80) rotate(${a})`} />
          ))}
          <circle cx="76" cy="17" r="4" fill="#8e8a7b" />
          <circle cx="76" cy="143" r="4" fill="#8e8a7b" />
          <circle cx="76" cy="80" r="47" fill="#14181c" stroke="#8a744a" strokeWidth="3" />
          <path d="M44 62Q54 44 74 42" stroke="#59646d" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[58, 94].map((x) => (
            <g key={x}>
              <circle cx={x} cy="82" r="11" fill="#252b31" stroke="#48525b" />
              <circle cx={x} cy="82" r="6.5" fill="#d8dde1" stroke="#77828c" />
            </g>
          ))}
          </g>
          {(["V+", "GND", "COM", "NO", "NC"] as const).map((id, i) => (
            <g key={id}>
              <Lead from={[346, 140 + i * 5]} pin={pin(id)} color={["#d73b3b", "#15181c", "#2b6fd6", "#2fa65a", "#f2cf2c"][i]} />
            </g>
          ))}
          {(["V+", "GND", "COM", "NO", "NC"] as const).map((id, i) => (
            <LeadMark key={id} pin={pin(id)} below={i > 2}>{id}</LeadMark>
          ))}
        </>
      );
    case "solar":
      return (
        <>
          <Cable color="#f0592a" w={22} d="M540 14C700 -20 690 110 790 110" />
          <g transform="translate(-8 -24.7) scale(4.1 4.16)">
          <rect x="2" y="6" width="172" height="206" rx="10" fill="#4a545c" stroke="#b4bec6" strokeWidth="1" />
          <rect x="14" y="28" width="148" height="170" fill="#152a48" />
          <path
            d="M14 40H162M14 52H162M14 64H162M14 76H162M14 88H162M14 100H162M14 112H162M14 124H162M14 136H162M14 148H162M14 160H162M14 172H162M14 184H162"
            stroke="#38577f"
          />
          <path d="M51 28V198M88 28V198M125 28V198" stroke="#7e99b8" strokeWidth="1.5" />
          <path d="M14 28H92L40 198H14Z" fill="#fff" opacity=".07" />
          <circle cx="15" cy="18" r="5" fill="#111a22" stroke="#b4bec6" />
          <circle cx="161" cy="18" r="5" fill="#111a22" stroke="#b4bec6" />
          <Mark x={88} y={208} size={9}>P126 · 6 V · 2 W</Mark>
          </g>
          <Plug x={894} y={110} color="#1b2025" scale={1.1} />
          <Poles pins={pins} plug={pin("plug")} verify />
        </>
      );
    case "pico":
      return (
        <>
          <rect x="142" y="0" width="46" height="26" rx="3" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
          <path d="M152 4H178V20H172V24H158V20H152Z" fill="#0b0f13" />
          <path d="M34 18H296L316 170H14Z" fill="#2477b5" stroke="#9cc3df" strokeWidth="2" />
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M${99 + i * 33} 36V58M${95 + i * 35} 124V150`} stroke="#123f63" strokeWidth="11" strokeLinecap="round" />
          ))}
          <path d="M58 38L48 148M272 38L282 148" stroke="#123f63" strokeWidth="11" strokeLinecap="round" />
          <Mark x={165} y={96} size={30}>pico</Mark>
          <Mark x={165} y={112} size={10}>PicoScope 2205A</Mark>
          <rect x="8" y="166" width="314" height="58" rx="6" fill="#d6dce1" stroke="#77828c" strokeWidth="2" />
          {some("A", "B", "AWG").map((p) => (
            <g key={p.id}>
              <Bnc x={p.x} y={p.y} />
              <Mark x={p.x + 40} y={186} size={13} fill="#22303d">{p.id}</Mark>
            </g>
          ))}
          <circle cx="132" cy="205" r="5" fill="#ff6757" stroke="#59646d" />
          <path d="M92 205H104" stroke="#48525b" strokeWidth="4" />
          <rect x="97" y="200" width="14" height="16" rx="3" fill="#98a3ad" stroke="#48525b" />
        </>
      );
    case "xvf3800":
      return (
        <>
          <rect x="60" y="222" width="40" height="36" rx="5" fill="#c7cdd2" stroke="#6b757e" />
          <rect x="66" y="246" width="28" height="10" rx="5" fill="#0b0f13" />
          <rect x="108" y="230" width="32" height="40" rx="5" fill="#23282d" stroke={edge} strokeWidth="2" />
          <circle cx="124" cy="260" r="9" fill="#090c0f" stroke="#9aa5af" strokeWidth="2" />
          <g transform="rotate(-38 204 234)">
            <rect x="188" y="212" width="32" height="32" fill={cream} stroke="#8d8468" strokeDasharray="4 3" />
            <path d="M198 222V240M210 222V240" stroke="#a5afb8" strokeWidth="4" />
          </g>
          <circle cx="130" cy="124" r="118" fill="#171c21" stroke={edge} strokeWidth="3" />
          <circle cx="130" cy="124" r="98" fill="#0d1115" stroke="#69d7ee" strokeWidth="4" />
          <circle cx="130" cy="124" r="98" fill="none" stroke="#c8f6ff" strokeWidth="6" strokeDasharray="8 43.3" />
          {[0, 90, 180, 270].map((a) => (
            <circle key={a} cx="130" cy="42" r="4.5" fill="#000" stroke="#7a8791" strokeWidth="2" transform={`rotate(${a + 45} 130 124)`} />
          ))}
          <Mark x={130} y={118} size={17}>seeed studio</Mark>
          <Mark x={130} y={137} size={12} fill="#aeb9c3">reSpeaker XVF3800</Mark>
          <Mark x={84} y={198} size={10}>USB-C</Mark>
          <Mark x={126} y={208} size={10}>AUX</Mark>
          <Mark x={176} y={198} size={10}>SPK</Mark>
        </>
      );
    case "usb3":
    case "usbExtension":
      return (
        <>
          <Cable w={24} d={type === "usb3" ? "M240 56C300 56 270 84 300 84S310 56 350 56" : "M240 56C300 56 264 84 295 84S290 56 350 56"} />
          <UsbA x={10} y={56} k={2.5} blue={type === "usb3"} />
          {type === "usb3" ? (
            <g transform="translate(488 56) scale(1.5)">
              <path d="M-78 -9L-96 -6V6L-78 9Z" fill={ink} stroke={edge} />
              <path d="M-78 -18L-66 -30H-26V30H-66L-78 18Z" fill={ink} stroke={edge} strokeWidth="1.5" />
              {/* Micro-B section and the separate SuperSpeed section */}
              <path d="M-26 -26H4V2L-2 6H-26ZM-26 10H4V26H-26Z" fill="#d3d9de" stroke="#77828c" />
              <path d="M-4 -21V-2M-4 14V22" stroke="#2c343b" strokeWidth="4" />
              <Mark x={-48} y={5} size={13} fill="#8fb9ee">SS</Mark>
            </g>
          ) : (
            <UsbA x={580} y={56} k={2.5} socket flip />
          )}
        </>
      );
    case "jumper":
      return (
        <>
          <path d="M128 18C150 18 146 36 170 36S192 18 212 18" stroke="#0a1422" strokeWidth="9" fill="none" />
          <path d="M128 18C150 18 146 36 170 36S192 18 212 18" stroke="#8b5cf6" strokeWidth="6.5" fill="none" />
          <path d="M4 18H48" stroke="#8f6a24" strokeWidth="5.5" />
          <path d="M4 18H48" stroke="#efc463" strokeWidth="3.5" />
          {[44, 208].map((x) => (
            <g key={x}>
              <rect x={x} y="10" width="88" height="16" rx="2" fill="#1b2025" stroke="#8795a2" strokeWidth="1.3" />
              <rect x={x + 30} y="14" width="16" height="8" fill="#d9a441" />
            </g>
          ))}
          <rect x="284" y="12" width="12" height="12" fill="#05080a" stroke="#d9a441" strokeWidth="2" />
        </>
      );
    default:
      return null;
  }
}
