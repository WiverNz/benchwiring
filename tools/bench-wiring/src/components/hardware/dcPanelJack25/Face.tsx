import { edge, equipmentFace, Mark, silver } from "../shared/drawing";

// Typical panel socket seen from the side: face, thread, nut and three lugs.
export default equipmentFace(({ some }) => (
  <>
    {some("center", "sleeve", "switch").map((p) => <path key={p.id} d={`M118 ${p.y}H${p.x}`} stroke="#c9a14a" strokeWidth="6" />)}
    <rect x="4" y="10" width="20" height="56" rx="4" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <rect x="24" y="20" width="60" height="36" fill="#2b3137" stroke={edge} />
    <path d="M30 20V56M38 20V56M46 20V56M54 20V56" stroke="#48525b" strokeWidth="2" />
    <rect x="58" y="12" width="14" height="52" rx="2" fill="#b9c3cb" stroke="#6b757e" />
    <rect x="84" y="16" width="36" height="44" rx="4" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <rect x="6" y="26" width="12" height="24" rx="6" fill="#080b0e" />
    <path d="M6 38H17" stroke={silver} strokeWidth="3" />
    {some("center", "sleeve", "switch").map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="5" fill="#1a2631" stroke="#9aa5af" strokeWidth="2" />)}
    <Mark x={102} y={42} size={9}>2.5</Mark>
  </>
));
