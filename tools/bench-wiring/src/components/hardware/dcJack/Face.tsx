import { edge, equipmentFace, Mark, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    {some("center", "sleeve").map((p) => <path key={p.id} d={`M110 ${p.y}H${p.x}`} stroke="#c9a14a" strokeWidth="6" />)}
    <path d="M22 8H92L122 14V50L92 56H22Z" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <rect x="4" y="10" width="24" height="44" rx="4" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <rect x="6" y="17" width="14" height="30" rx="7" fill="#080b0e" />
    <path d="M6 32H19" stroke={silver} strokeWidth="4" />
    <circle cx="140" cy="18" r="6" fill="#1a2631" stroke="#5d6b78" strokeWidth="2.5" /><circle cx="140" cy="18" r="2.4" fill="#fff" />
    <circle cx="140" cy="46" r="6" fill="#1a2631" stroke="#fff" strokeWidth="2.5" />
    <Mark x={64} y={36} size={10}>5.5×2.1</Mark>
  </>
));
