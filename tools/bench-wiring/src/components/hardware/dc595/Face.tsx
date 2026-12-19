import { Cable, edge, equipmentFace, Mark, Plug, Poles, silver } from "../shared/drawing";

export default equipmentFace(({ pin, pins }) => (
  <>
    <Cable w={20} d="M524 158C560 158 540 90 590 90H790" />
    <path d="M8 70H26V246H8L0 230V86Z" fill="#0a0e12" stroke={edge} strokeWidth="2" />
    <path d="M4 118H18M4 158H18M4 198H18" stroke={silver} strokeWidth="9" />
    <rect x="20" y="0" width="508" height="315" rx="22" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
    {Array.from({ length: 7 }, (_, i) => (
      <path key={i} d={`M${62 + i * 18} 30V66M${62 + i * 18} 250V286`} stroke="#0a0d10" strokeWidth="7" strokeLinecap="round" />
    ))}
    <rect x="86" y="84" width="376" height="148" rx="8" fill="#dfe4e8" />
    <Mark x={274} y={122} size={28} fill="#22303d">GlobTek</Mark>
    <Mark x={274} y={176} size={46} fill="#22303d">5.95 V ⎓ 3 A</Mark>
    <Mark x={274} y={214} size={20} fill="#22303d">TR9CB3000LCP-N</Mark>
    {/* Ferrite 28.5 × 14.2 mm */}
    <rect x="574" y="45" width="180" height="90" rx="16" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
    <path d="M582 90H746" stroke="#3a434b" strokeWidth="3" />
    <Plug x={952} y={90} color="#1b2025" scale={1.75} />
    <Poles pins={pins} plug={pin("plug")} />
  </>
));
