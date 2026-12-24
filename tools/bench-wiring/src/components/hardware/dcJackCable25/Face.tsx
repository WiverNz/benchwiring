import { Cable, edge, equipmentFace, Lead, Mark, silver } from "../shared/drawing";

// Threaded jack from the side with the flat cable shortened.
export default equipmentFace(({ pin }) => (
  <>
    <Cable w={22} d="M124 48H300" />
    <Lead from={[300, 44]} pin={pin("center")} color="#d22f2a" />
    <Lead from={[300, 52]} pin={pin("sleeve")} color="#15181c" />
    <rect x="2" y="16" width="14" height="64" rx="3" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <rect x="16" y="24" width="44" height="48" fill="#2b3137" stroke={edge} />
    <path d="M22 24V72M30 24V72M38 24V72M46 24V72" stroke="#48525b" strokeWidth="2" />
    <rect x="44" y="7" width="16" height="82" rx="2" fill="#b9c3cb" stroke="#6b757e" />
    <rect x="60" y="20" width="66" height="56" rx="8" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <rect x="4" y="36" width="10" height="24" rx="5" fill="#080b0e" />
    <path d="M4 48H13" stroke={silver} strokeWidth="3" />
    <Mark x={93} y={52} size={10}>5.5×2.5</Mark>
  </>
));
