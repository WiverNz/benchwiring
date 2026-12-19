import part from "./part.ts";
import { equipmentFace, gold } from "../shared/drawing";

export default equipmentFace(({ pin, some, plugged }) => (
  <>
    {Object.entries(part.cable!.conductors).map(([name, color]) => (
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
));
