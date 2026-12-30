import { edge, equipmentFace, Mark, silver } from "../shared/drawing";

// Typical panel socket seen from the side: flange, body and three lugs.
export default equipmentFace(({ some }) => (
  <>
    {some("center", "sleeve", "switch").map((p) => <path key={p.id} d={`M118 ${p.y}H${p.x}`} stroke="#c9a14a" strokeWidth="6" />)}
    <rect x="4" y="2" width="21" height="72" rx="4" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <path d="M5 10H24M5 66H24" stroke="#718591" strokeWidth="5" />
    <rect x="25" y="13" width="95" height="50" rx="4" fill="#252c32" stroke={edge} strokeWidth="2" />
    {some("center", "sleeve", "switch").map(p =>
      <Mark key={p.id} x={133} y={p.y - 3} size={9}>{p.id === "center" ? "1" : p.id === "switch" ? "2" : "3"}</Mark>)}
    <rect x="6" y="26" width="12" height="24" rx="6" fill="#080b0e" />
    <path d="M6 38H17" stroke={silver} strokeWidth="3" />
    {some("center", "sleeve", "switch").map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="5" fill="#1a2631" stroke="#9aa5af" strokeWidth="2" />)}
    <Mark x={102} y={42} size={9}>2.5</Mark>
  </>
));
