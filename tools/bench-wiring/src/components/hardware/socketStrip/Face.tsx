import { equipmentFace } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <rect y="1" width="64" height="19" rx="1.5" fill="#171b1f" stroke="#77828c" />
    {some("1b", "2b", "3b", "4b").map((p) => <rect key={p.id} x={p.x - 4} y={p.y - 4} width="8" height="8" fill="#05080a" stroke="#c9a14a" />)}
    {some("1a", "2a", "3a", "4a").map((p) => <path key={p.id} d={`M${p.x} 20V${p.y + 3}`} stroke="#cbd5df" strokeWidth="3.4" />)}
  </>
));
