import { equipmentFace } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <path d="M128 18C150 18 146 36 170 36S192 18 212 18" stroke="#0a1422" strokeWidth="9" fill="none" />
    <path d="M128 18C150 18 146 36 170 36S192 18 212 18" stroke="#8b5cf6" strokeWidth="6.5" fill="none" />
    <path d="M4 18H48" stroke="#8f6a24" strokeWidth="5.5" />
    <path d="M4 18H48" stroke="#efc463" strokeWidth="3.5" />
    {[44, 208].map((x) => (
      <g key={x}>
        <rect x={x} y="10" width="88" height="16" rx="2" fill="#1b2025" stroke="#8795a2" strokeWidth="1.3" />
        <rect x={x + 30} y="14" width="16" height="8" fill="#d9a441" />
      </g>
    ))}
    <rect x="284" y="12" width="12" height="12" fill="#05080a" stroke="#d9a441" strokeWidth="2" />
  </>
));
