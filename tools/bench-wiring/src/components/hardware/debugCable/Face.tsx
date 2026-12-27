import part from "./part.ts";
import { equipmentFace, gold } from "../shared/drawing";

// White JST SH plug from above with its three conductors. Seated, the socket
// housing of the board covers the contacts.
export default equipmentFace(({ pin, some, plugged }) => (
  <>
    {Object.entries(part.cable!.conductors).map(([name, color]) => (
      <g key={name}>
        <path d={`M${pin(name).x} 30V${pin(name).y + 6}`} stroke="#8592a0" strokeWidth="7" />
        <path d={`M${pin(name).x} 30V${pin(name).y + 6}`} stroke={color} strokeWidth="5" />
      </g>
    ))}
    <path d={plugged ? "M5 2H59V30H5Z" : "M5 0H59V30H5Z"} fill="#f1f3f2" stroke="#8d979d" strokeWidth="1.5" />
    {!plugged && some("1", "2", "3").map((p) => (
      <rect key={p.id} x={p.x - 4} y="5" width="8" height="12" rx="1.5" fill="#23282d" stroke={gold} strokeWidth="1.5" />
    ))}
    <path d="M14 24H50" stroke="#c3cacd" strokeWidth="4" />
  </>
));
