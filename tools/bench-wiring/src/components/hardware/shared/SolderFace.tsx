import type { Joint } from "../../../solder.ts";
import { partOf } from "../registry.ts";
import type { FaceProps } from "./drawing";
import { unitsPerMm, type Model, type Pin } from "./contract.ts";

const round = (n: number) => +n.toFixed(2);
// Many circles in one path keep boards with hundreds of holes light.
export const dots = (list: { x: number; y: number }[], r: number) =>
  list.map((p) => `M${round(p.x - r)} ${round(p.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join("");
// Copper that the maker put between holes, one line per group.
export function copper(pins: Pin[]) {
  const groups = new Map<string, Pin[]>();
  for (const p of pins) if (p.group) groups.set(p.group, [...(groups.get(p.group) ?? []), p]);
  return [...groups.values()].map((g) => `M${g[0].x} ${g[0].y}L${g.at(-1)!.x} ${g.at(-1)!.y}`).join("");
}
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
// Component side or solder side. Both use the coordinates of the component
// side. Whoever shows the solder side mirrors the positions, see sideX.
export function BoardSide({ type, model: { w, h, pins }, joints = [], bottom, at = (x) => x }: {
  type: string; model: Model; joints?: Joint[]; bottom?: boolean; at?: (x: number) => number;
}) {
  const { layout, holeMm, padMm, drills } = partOf(type)!.solder!;
  const own = pins.map((p) => ({ ...p, x: at(p.x) }));
  const printed = layout === "breadboard";
  const r = (mm: number) => round((mm * unitsPerMm) / 2);
  const first = (id: string) => own.filter((p) => p.id.startsWith(id));
  return (
    <g data-side={bottom ? "bottom" : "top"}>
      <rect width={w} height={h} rx={printed ? 16 : 3} fill={printed ? (bottom ? "#e7ebe4" : "#f3f4f2") : bottom ? "#8d9c62" : "#a3ad6b"} stroke="#69735a" />
      {bottom && <path data-copper d={copper(own)} stroke={colors.copper} strokeWidth="7" strokeLinecap="round" />}
      <path d={dots(own, r(padMm))} fill={colors.gold} stroke="#8d6a2a" strokeWidth=".6" />
      <path d={dots(own, r(holeMm))} fill="#22282c" />
      {drills.map(([x, y, d]) => <circle key={x} cx={at(x)} cy={y} r={r(d)} fill="#2a3036" stroke="#8b8f8a" />)}
      {printed && !bottom && (
        <g fontSize="9" fontWeight="600" textAnchor="middle" fill="#25292c">
          {["T-", "T+", "B-", "B+"].map((id) => {
            const line = first(id),
              up = id === "T-" || id === "B-" ? -11 : 11,
              color = id[1] === "+" ? "#d8402f" : "#1c7fb8";
            return (
              <g key={id} fill={color}>
                <path d={`M${line[0].x} ${line[0].y + up}H${line.at(-1)!.x}`} stroke={color} strokeWidth="2" />
                {[line[0].x - 14, line.at(-1)!.x + 14].map((x) => <text key={x} x={x} y={line[0].y + up + 4} fontSize="13">{id[1] === "+" ? "+" : "−"}</text>)}
              </g>
            );
          })}
          {first("j").map((p) => <text key={p.id} x={p.x} y={p.y - 10.5} fontSize="7">{p.id.slice(1)}</text>)}
          {first("a").map((p) => <text key={p.id} x={p.x} y={p.y + 16} fontSize="7">{p.id.slice(1)}</text>)}
          {own.filter((p) => /^[a-j]1$/.test(p.id)).map((p) => [12, w - 12].map((x) => <text key={p.id + x} x={x === 12 ? p.x - 15 : w - p.x + 15} y={p.y + 3}>{p.id[0].toUpperCase()}</text>))}
        </g>
      )}
      <Joints joints={joints} pins={own} />
    </g>
  );
}
export default function SolderFace({ d, model }: FaceProps) {
  return <BoardSide type={d.type} model={model} joints={d.joints} />;
}
