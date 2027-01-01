import part from "./part.ts";
import { equipmentFace, gold } from "../shared/drawing";

// Seen from above with the plug on the left. The conductors leave to the right.
export default equipmentFace(({ pin, some, plugged }) => (
  <>
    {Object.entries(part.cable!.conductors).map(([name, color]) => (
      <g key={name}>
        <path d={`M24 ${pin(name).y}H${pin(name).x + 6}`} stroke="#8592a0" strokeWidth="8" />
        <path d={`M24 ${pin(name).y}H${pin(name).x + 6}`} stroke={color} strokeWidth="6" />
      </g>
    ))}
    <path d="M0 0H26V50H0Z" fill="#f1f3f2" stroke="#8d979d" strokeWidth="1.5" />
    {!plugged && some("1", "2", "3").map((p) => <rect key={p.id} x="2" y={p.y - 5} width="12" height="10" rx="1.5" fill="#23282d" stroke={gold} strokeWidth="1.5" />)}
    <path d="M20 8V42" stroke="#c3cacd" strokeWidth="4" />
  </>
));
