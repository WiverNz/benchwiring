import { equipmentFace, Mark, silver } from "./drawing";
import type { Model } from "./contract.ts";

// Two-lead body with a cathode band, for the diode and the TVS.
export const axialDiode = ({ size }: Model, tvs = false) => equipmentFace(() => {
  const [x, y, w, h] = size!.at;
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
});
