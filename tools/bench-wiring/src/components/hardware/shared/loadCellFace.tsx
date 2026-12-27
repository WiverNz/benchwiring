import type { Part } from "./contract.ts";
import { CableLeads, edge, Mark, tailEnd, type Equipment } from "./drawing";
import { barTop, barWidth } from "./loadCell.ts";

// The bar from above: aluminium, the gauge area under its potting in the middle,
// mounting holes where the maker draws them (in mm from the left end) and the
// arrow of the load direction beside the gauge. The cable leaves at the right end.
export function LoadCellFace({ part, e, holes, gauge, label }: {
  part: Part; e: Equipment; holes: { at: number; r: number }[]; gauge: [from: number, to: number]; label: string;
}) {
  const { pin, pins, wired } = e;
  const [u, v] = tailEnd(part, pins);
  const size = part.model.size!;
  const [, , w] = size.at;
  const mm = w / size.mm[0];
  const mid = barTop + barWidth / 2;
  const arrow = gauge[1] * mm + 14;
  const jacket = `M${w - 8} ${mid}C${w + 24} ${mid} ${u - 30} ${v} ${u} ${v}`;
  return (
    <>
      <path d={jacket} fill="none" stroke="#77838e" strokeWidth="13" />
      <path d={jacket} fill="none" stroke="#2a3038" strokeWidth="10" />
      <rect x="0" y={barTop} width={w} height={barWidth} rx="3" fill="#c9cfd4" stroke={edge} strokeWidth="2" />
      <path d={`M2 ${barTop + 6}H${w - 2}`} stroke="#fff" opacity=".6" strokeWidth="3" />
      <rect x={gauge[0] * mm} y={barTop + 8} width={(gauge[1] - gauge[0]) * mm} height={barWidth - 16} rx="4" fill="#e8e2c8" stroke="#a39a78" />
      <path d={`M${gauge[0] * mm + 6} ${barTop + 14}L${gauge[1] * mm - 6} ${barTop + barWidth - 14}M${gauge[0] * mm + 6} ${barTop + barWidth - 14}L${gauge[1] * mm - 6} ${barTop + 14}`} stroke="#a39a78" strokeWidth="1.5" />
      {holes.map((h) => (
        <circle key={h.at} cx={h.at * mm} cy={mid} r={h.r * mm} fill="#20262c" stroke="#8b959e" strokeWidth="2" />
      ))}
      {/* Load direction, printed beside the gauge. */}
      <path d={`M${arrow} ${barTop + 12}V${barTop + barWidth - 14}M${arrow - 7} ${barTop + barWidth - 22}L${arrow} ${barTop + barWidth - 12}L${arrow + 7} ${barTop + barWidth - 22}`} stroke="#39434c" strokeWidth="3" fill="none" />
      <Mark x={(gauge[0] * mm) / 2 + 4} y={barTop - 8} size={11} fill="#39434c">{label}</Mark>
      <CableLeads tail={[u, v]} conductors={part.tail!.conductors} pin={pin} wired={wired} labels={["E+", "E-", "S+", "S-"]} />
    </>
  );
}
