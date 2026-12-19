import { Chip, edge, equipmentFace, Jst, Mark, Parts, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => {
  // Left: driver board seen from the rear of the motor. Right: side view.
  return (
    <>
      <path d="M112 86L236 82M112 254L236 258" stroke="#8fa0b0" strokeDasharray="5 5" />
      <g transform="translate(-292.2 29.3) scale(1.135)">
        <circle cx="342" cy="124" r="76" fill="#15191d" stroke="#d8ccb0" strokeWidth="4" />
        <circle cx="342" cy="124" r="29" fill="#a7b0b8" stroke="#59646d" strokeWidth="2" />
        <Chip x={330} y={163} w={24} h={22} />
        <Parts at={[[300, 96], [372, 96], [304, 162], [366, 162]]} />
      </g>
      <Jst pins={some("D", "+", "-")} up />
      {some("D", "+", "-").map((p) => (
        <Mark key={p.id} x={p.x} y={120} size={15}>{p.id === "-" ? "−" : p.id}</Mark>
      ))}
      {some("M+", "M-").map((p) => (
        <g key={p.id}>
          <rect x={p.x - 8} y={p.y - 16} width="16" height="32" rx="8" fill={silver} stroke="#efe23c" strokeWidth="3" />
          <Mark x={p.x + (p.id === "M+" ? 8 : -8)} y={p.y + 34} size={13}>{p.id}</Mark>
        </g>
      ))}
      {/* Motor 44 mm long and 29 mm wide, head 23.5 mm deep and 40.3 mm high */}
      <path d="M230 152H250V188H230Z" fill={silver} stroke="#59646d" />
      <rect x="248" y="79" width="262" height="183" rx="8" fill="#b9c1c8" stroke="#59646d" strokeWidth="2" />
      <path d="M252 98H506" stroke="#fff" strokeWidth="14" opacity=".6" />
      <path d="M286 80V261" stroke="#7c8790" strokeWidth="3" />
      <Mark x={398} y={156} size={26} fill="#262d33">DFROBOT</Mark>
      <Mark x={398} y={186} size={21} fill="#262d33">DFR0523</Mark>
      <Mark x={398} y={212} size={17} fill="#262d33">6V 5W</Mark>
      {[574, 606].map((x) => (
        <g key={x}>
          <path d={`M${x} 64V8`} stroke="#a98b4e" strokeWidth="28" />
          <path d={`M${x} 64V8`} stroke="#f3e3b3" strokeWidth="23" />
          <ellipse cx={x} cy="8" rx="9" ry="4" fill="#867447" />
        </g>
      ))}
      <path d="M532 56H636L655 78V262L636 284H532Z" fill="#24292e" stroke={edge} strokeWidth="2" />
      <rect x="507" y="43" width="26" height="254" rx="3" fill="#1d2226" stroke={edge} strokeWidth="2" />
      <path d="M560 60V280M628 74V266" stroke="#48525b" strokeWidth="4" />
      <rect x="578" y="150" width="34" height="42" rx="4" fill="#39424a" stroke={edge} />
      <path d="M636 100V240" stroke="#4d8f5b" strokeWidth="7" />
    </>
  );
});
