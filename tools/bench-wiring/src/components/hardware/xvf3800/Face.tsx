import { cream, edge, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <rect x="60" y="222" width="40" height="36" rx="5" fill="#c7cdd2" stroke="#6b757e" />
    <rect x="66" y="246" width="28" height="10" rx="5" fill="#0b0f13" />
    <rect x="108" y="230" width="32" height="40" rx="5" fill="#23282d" stroke={edge} strokeWidth="2" />
    <circle cx="124" cy="260" r="9" fill="#090c0f" stroke="#9aa5af" strokeWidth="2" />
    <g transform="rotate(-38 204 234)">
      <rect x="188" y="212" width="32" height="32" fill={cream} stroke="#8d8468" strokeDasharray="4 3" />
      <path d="M198 222V240M210 222V240" stroke="#a5afb8" strokeWidth="4" />
    </g>
    <circle cx="130" cy="124" r="118" fill="#171c21" stroke={edge} strokeWidth="3" />
    <circle cx="130" cy="124" r="98" fill="#0d1115" stroke="#69d7ee" strokeWidth="4" />
    <circle cx="130" cy="124" r="98" fill="none" stroke="#c8f6ff" strokeWidth="6" strokeDasharray="8 43.3" />
    {[0, 90, 180, 270].map((a) => (
      <circle key={a} cx="130" cy="42" r="4.5" fill="#000" stroke="#7a8791" strokeWidth="2" transform={`rotate(${a + 45} 130 124)`} />
    ))}
    <Mark x={130} y={118} size={17}>seeed studio</Mark>
    <Mark x={130} y={137} size={12} fill="#aeb9c3">reSpeaker XVF3800</Mark>
    <Mark x={84} y={198} size={10}>USB-C</Mark>
    <Mark x={126} y={208} size={10}>AUX</Mark>
    <Mark x={176} y={198} size={10}>SPK</Mark>
  </>
));
