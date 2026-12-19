import { equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(({ pins }) => (
  <>
    <rect x="1" y="30" width="116" height="86" rx="6" fill="#dfe8ee" fillOpacity=".75" stroke="#7d8b97" strokeWidth="2" />
    <path d="M8 60H110" stroke="#c98b4b" strokeWidth="9" />
    {pins.map((p) => (
      <g key={p.id}>
        <path d={`M${p.x - 15} 4H${p.x + 15}V50L${p.x + 11} 56H${p.x - 11}L${p.x - 15} 50Z`} fill="#ef7a1a" stroke="#8d430a" strokeWidth="1.5" />
        <path d={`M${p.x - 9} 12H${p.x + 9}`} stroke="#ffc08a" strokeWidth="3" />
        <path d={`M${p.x} 62V96`} stroke="#98a5b0" strokeWidth="5" strokeDasharray="4 3" />
        <circle cx={p.x} cy={p.y} r="10" fill="#141a1f" />
      </g>
    ))}
    <Mark x={59} y={80} size={10} fill="#31404d">WAGO 221-413</Mark>
  </>
));
