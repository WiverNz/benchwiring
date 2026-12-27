import { equipmentFace, Mark } from "../shared/drawing";
import { chemistries, connectors } from "../shared/battery.ts";
import { specs } from "./part.ts";

// A silver pouch with a printed label, the sealed edge on the right and a short
// red and black cable to a white two-pin plug, or two bare ends. No brand. The
// outline follows the contacts, which the part places after the recorded size.
// The print shows recorded or profile values, nothing while they are unknown.
export default equipmentFace(({ pin, device }) => {
  const plus = pin("+"), minus = pin("-");
  const s = specs(device.variant);
  const w = plus.x - 94, h = plus.y + minus.y;
  const k = Math.min(1, w / 378, h / 252);
  const chem = s.chemistry ? chemistries[s.chemistry.value].name : "Battery";
  const volts = s.nominalVolts ? s.nominalVolts.value + "V" : "";
  const rated = [s.capacity && s.capacity.value + " mAh", s.energy && s.energy.value + " Wh"].filter(Boolean).join(" · ");
  const plug = s.connector?.value === "leads" ? undefined : connectors[s.connector?.value ?? "jst-ph"].name;
  const end = plus.x - 26;
  return (
    <>
      <rect x="2" y="2" width={w - 28} height={h - 4} rx="10" fill="#c9ced3" stroke="#7d868e" strokeWidth="2" />
      <rect x={w - 26} y="12" width="26" height={h - 24} rx="4" fill="#b3b9bf" stroke="#7d868e" />
      <rect x={w * 0.1} y={h * 0.2} width={w * 0.7} height={h * 0.6} rx="6" fill="#e9eef2" stroke="#9aa3ab" />
      <Mark x={w * 0.45} y={h * 0.42} size={Math.round(26 * k)} fill="#2a3138">{(chem + " " + volts).trim()}</Mark>
      {rated && <Mark x={w * 0.45} y={h * 0.58} size={Math.round(18 * k)} fill="#2a3138">{rated}</Mark>}
      {s.cells && <Mark x={w * 0.45} y={h * 0.72} size={Math.round(12 * k)} fill="#5b6570">{s.cells.value + "S"}</Mark>}
      <path d={`M${w} ${h / 2 - 8} C${w + 24} ${h / 2 - 8} ${w + 24} ${plus.y} ${end} ${plus.y}`} stroke="#d63a2f" strokeWidth="5" fill="none" />
      <path d={`M${w} ${h / 2 + 8} C${w + 24} ${h / 2 + 8} ${w + 24} ${minus.y} ${end} ${minus.y}`} stroke="#1b1f23" strokeWidth="5" fill="none" />
      {plug ? (
        <>
          <rect x={end} y={plus.y - 14} width="30" height={minus.y - plus.y + 28} rx="3" fill="#f1efe8" stroke="#8a8778" />
          <Mark x={end + 14} y={plus.y + 4} size={10} fill="#2a3138">+</Mark>
          <Mark x={end + 14} y={minus.y + 4} size={10} fill="#2a3138">−</Mark>
        </>
      ) : (
        [plus, minus].map((p) => <rect key={p.id} x={end} y={p.y - 3} width="28" height="6" fill="#c08a3e" />)
      )}
    </>
  );
});
