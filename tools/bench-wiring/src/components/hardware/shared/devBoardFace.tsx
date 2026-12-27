import type { ReactNode } from "react";
import { plugSpace } from "./devBoard.ts";
import type { Pin } from "./contract.ts";
import { gold, Mark, type FaceProps } from "./drawing";

// Drawing shared by the controller boards of shared/devBoard.ts. Pads and USB
// ports follow the contacts. Everything between them is illustrative.
type Props = FaceProps & {
  fill: string;
  // Printing beside a pad. The label by default.
  mark?: (label: string) => string;
  buttons?: { id: string; x: number; y: number; w?: number; h?: number }[];
  drills?: [x: number, y: number, r: number][];
  // Pads printed square on the board, such as the ground pins of a Pico.
  square?: (pin: Pin) => boolean;
  // Middle of a port whose contact was moved aside.
  portX?: number;
  children?: ReactNode;
};
export function DevBoardFace({ d, model: { w, h, pins }, active, plugged = [], fill, mark = (s) => s, buttons = [], drills = [], square = () => false, portX, children }: Props) {
  const pads = pins.filter((p) => p.contact === "pad");
  const ports = pins.filter((p) => /^USB/.test(p.id));
  const top = ports[0].y < h / 2;
  return (
    <>
      <rect width={w} height={h} rx="9" fill={fill} stroke="#ffffff45" strokeWidth="1.5" />
      {drills.map(([x, y, r]) => <circle key={x + "," + y} cx={x} cy={y} r={r} fill="#18222c" stroke={gold} strokeWidth="2.5" />)}
      {children}
      {/* A soldered pin fills its hole, a missing one leaves it open. */}
      {pads.map((p) => (
        <g key={p.id}>
          {square(p)
            ? <rect x={p.x - 5} y={p.y - 5} width="10" height="10" rx="1" fill={p.form === "header" ? "#aeb4b8" : "#141b22"} stroke={gold} strokeWidth="3" />
            : <circle cx={p.x} cy={p.y} r="5" fill={p.form === "header" ? "#aeb4b8" : "#141b22"} stroke={gold} strokeWidth="3" />}
          {p.form === "header" && <rect x={p.x - 2} y={p.y - 2} width="4" height="4" fill="#4d5459" />}
        </g>
      ))}
      {buttons.map(({ id, x, y, w: bw = 20, h: bh = 20 }) => (
        <g key={id}>
          <rect x={x - bw / 2} y={y - bh / 2} width={bw} height={bh} rx="3" fill="#bec3c4" stroke="#59636b" />
          <circle cx={x} cy={y} r={Math.min(5, bw / 4)} fill="#151a20" />
          <rect x={x - bw / 2 - 3} y={y - bh / 2 - 3} width={bw + 6} height={bh + 6} rx="4" fill="transparent"
            data-control={id} data-device={d.id} stroke={active === id ? "#ff962b" : "none"} strokeWidth="3">
            <title>{id}</title>
          </rect>
        </g>
      ))}
      {ports.map((p) => (
        <g key={p.id} transform={`translate(${portX ?? p.x} ${top ? 0 : h})${top ? "" : " rotate(180)"}`}>
          <rect x="-25" y="-8" width="50" height="46" rx="5" fill="#c7cdd2" stroke="#6b757e" strokeWidth="1.5" />
          <path d="M-16 6V30M16 6V30" stroke="#8d979f" strokeWidth="3" />
          {plugged.includes(p.id) && (
            <g pointerEvents="none">
              <rect x="-20" y="-18" width="40" height="14" fill="#dfe4e8" stroke="#6b757e" />
              <rect x={-plugSpace.w / 2} y={-plugSpace.reach} width={plugSpace.w} height="62" rx="7" fill="#627284" stroke="#b8c5ce" strokeWidth="2" />
            </g>
          )}
        </g>
      ))}
      {/* Last and outlined, so no component hides a pin name. */}
      <g stroke={fill} strokeWidth="2.5" strokeLinejoin="round" paintOrder="stroke">
        {pads.map((p) => {
          const left = p.x < w / 2;
          return <Mark key={p.id} x={p.x + (left ? 9 : -9)} y={p.y + 3} size={w < 140 ? 7 : 8} anchor={left ? "start" : "end"}>{mark(p.label)}</Mark>;
        })}
      </g>
    </>
  );
}
