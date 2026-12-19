import { cutName, drillsOf, segments } from "../../../copper.ts";
import type { Device } from "../../../model.ts";
import type { Joint } from "../../../solder.ts";
import { partOf } from "../registry.ts";
import type { FaceProps } from "./drawing";
import { unitsPerMm, type Model, type Pin } from "./contract.ts";

const round = (n: number) => +n.toFixed(2);
// Many circles in one path keep boards with hundreds of holes light.
export const dots = (list: { x: number; y: number }[], r: number) =>
  list.map((p) => `M${round(p.x - r)} ${round(p.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join("");
export const colors = { silver: "#dfe6ea", joint: "#aab6bf", copper: "#c98642", gold: "#d9ac55" };

export function Joints({ joints, pins }: { joints: Joint[]; pins: Pin[] }) {
  const pos = new Map(pins.map((p) => [p.id, p]));
  return (
    <g data-joints={joints.length} pointerEvents="none">
      {joints.map((j) => {
        const p = pos.get(j.hole);
        const checked = j.evidence === "verified";
        return p && (
          <g key={j.hole} data-joint={j.hole} transform={`translate(${p.x} ${p.y})`}>
            <circle r="6.6" fill={colors.joint} stroke={checked ? "#1fa97c" : "#66737c"} strokeWidth={checked ? 2 : 1} />
            <path d="M-3.4 -1.5A4 4 0 0 1 1 -4.3" stroke="#fff" strokeWidth="1.5" fill="none" />
          </g>
        );
      })}
    </g>
  );
}
// Where a person parted the copper. Seen from both sides, like a marked spot.
function Cuts({ board, pins, faint }: { board: Device; pins: Pin[]; faint: boolean }) {
  const pos = new Map(pins.map((p) => [p.id, p]));
  return (
    <g data-cuts={board.cuts!.length} pointerEvents="none" opacity={faint ? 0.6 : 1}>
      {board.cuts!.map((c) => {
        const [a, b] = (c.between ?? [c.hole!, c.hole!]).map((h) => pos.get(h)!);
        const level = a.y === b.y;
        return (
          <g key={cutName(c)} data-cut={cutName(c)} transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${level ? 0 : 90})`}>
            {c.hole && <circle r="8.2" fill="#e8dfc6" stroke="#c22f3d" strokeWidth="1.4" />}
            <path d={c.hole ? "M-4.5 -4.5L4.5 4.5M-4.5 4.5L4.5 -4.5" : "M0 -8.5V8.5"} stroke="#fff" strokeWidth="4.4" />
            <path d={c.hole ? "M-4.5 -4.5L4.5 4.5M-4.5 4.5L4.5 -4.5" : "M0 -8.5V8.5"} stroke="#c22f3d" strokeWidth="2.2" strokeDasharray={faint ? "3 2" : undefined} />
          </g>
        );
      })}
    </g>
  );
}
// Component side or solder side. Both use the coordinates of the component
// side. Whoever shows the solder side mirrors the positions, see sideX.
export function BoardSide({ board, model: { w, h, pins }, joints = [], bottom, at = (x) => x }: {
  board: Device; model: Model; joints?: Joint[]; bottom?: boolean; at?: (x: number) => number;
}) {
  const { layout, holeMm, padMm, copper, print } = partOf(board.type)!.solder!;
  const own = pins.map((p) => ({ ...p, x: at(p.x) }));
  const printed = layout === "breadboard";
  const r = (mm: number) => round((mm * unitsPerMm) / 2);
  const first = (id: string) => own.filter((p) => p.id.startsWith(id));
  // Rails by height. The outer line of a pair is printed on its outer side.
  const rails = ["T-", "T+", "B-", "B+"].map((id) => ({ id, line: first(id) })).filter((r) => r.line.length);
  const upper = (id: string, y: number) => rails.every((r) => r.id === id || r.id[0] !== id[0] || r.line[0].y > y);
  return (
    <g data-side={bottom ? "bottom" : "top"}>
      <rect width={w} height={h} rx={printed ? 16 : 3} fill={printed ? (bottom ? "#e7ebe4" : "#f3f4f2") : bottom ? "#8d9c62" : "#a3ad6b"} stroke="#69735a" />
      {bottom && <path data-copper d={segments(board).map(([a, b]) => `M${at(a.x)} ${a.y}L${at(b.x)} ${b.y}`).join("")} stroke={colors.copper} strokeWidth={layout === "strips" ? round(padMm * unitsPerMm) : 7} strokeLinecap="round" />}
      {(bottom || !copper) && <path d={dots(own, r(padMm))} fill={layout === "strips" ? colors.copper : colors.gold} stroke="#8d6a2a" strokeWidth={layout === "strips" ? 0 : 0.6} />}
      <path d={dots(own, r(holeMm))} fill="#22282c" />
      {drillsOf(board).map(([x, y, d]) => <circle key={x + "," + y} data-drill="" cx={at(x)} cy={y} r={round(d)} fill="#2a3036" stroke="#8b8f8a" />)}
      {printed && !bottom && (
        <g fontSize="9" fontWeight="600" textAnchor="middle" fill="#25292c">
          {/* The HAT names its strips in words, the others have a colored line. */}
          {print?.names && rails.map(({ id, line }) => <text key={id} x={line[0].x - 24} y={line[0].y + 3}>{line[0].group}</text>)}
          {!print?.names && rails.map(({ id, line }) => {
            const up = (upper(id, line[0].y) ? -1 : 1) * (rails.length > 2 ? 11 : 8),
              color = id[1] === "+" ? "#d8402f" : "#1c7fb8";
            return (
              <g key={id} fill={color}>
                <path d={`M${line[0].x} ${line[0].y + up}H${line.at(-1)!.x}`} stroke={color} strokeWidth="2" />
                {[line[0].x - 14, line.at(-1)!.x + 14].map((x) => <text key={x} x={x} y={line[0].y + up + 4} fontSize="13">{id[1] === "+" ? "+" : "−"}</text>)}
              </g>
            );
          })}
          {print?.numbers && first("j").map((p) => <text key={p.id} x={p.x} y={p.y - 10.5} fontSize="7">{p.id.slice(1)}</text>)}
          {print?.numbers && first("a")[0].y + 16 < h && first("a").map((p) => <text key={p.id} x={p.x} y={p.y + 16} fontSize="7">{p.id.slice(1)}</text>)}
          {print?.names && own.filter((p) => p.group && /^(IO|[A-Z]{2})/.test(p.id)).map((p) => <text key={p.id} transform={`translate(${p.x + 2.5} ${p.y + 10}) rotate(-90)`} fontSize="6" textAnchor="end">{p.label}</text>)}
          {print?.letters && own.filter((p) => /^[a-j]1$/.test(p.id)).map((p) => [12, w - 12].map((x) => <text key={p.id + x} x={x === 12 ? p.x - 15 : w - p.x + 15} y={p.y + 3}>{p.id[0].toUpperCase()}</text>))}
        </g>
      )}
      {board.cuts?.length ? <Cuts board={board} pins={own} faint={!bottom} /> : null}
      <Joints joints={joints} pins={own} />
    </g>
  );
}
export default function SolderFace({ d, model }: FaceProps) {
  return <BoardSide board={d} model={model} joints={d.joints} />;
}
