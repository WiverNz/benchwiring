import { Bnc, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <rect x="142" y="0" width="46" height="26" rx="3" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <path d="M152 4H178V20H172V24H158V20H152Z" fill="#0b0f13" />
    <path d="M34 18H296L316 170H14Z" fill="#2477b5" stroke="#9cc3df" strokeWidth="2" />
    {Array.from({ length: 5 }, (_, i) => (
      <path key={i} d={`M${99 + i * 33} 36V58M${95 + i * 35} 124V150`} stroke="#123f63" strokeWidth="11" strokeLinecap="round" />
    ))}
    <path d="M58 38L48 148M272 38L282 148" stroke="#123f63" strokeWidth="11" strokeLinecap="round" />
    <Mark x={165} y={96} size={30}>pico</Mark>
    <Mark x={165} y={112} size={10}>PicoScope 2205A</Mark>
    <rect x="8" y="166" width="314" height="58" rx="6" fill="#d6dce1" stroke="#77828c" strokeWidth="2" />
    {some("A", "B", "AWG").map((p) => (
      <g key={p.id}>
        <Bnc x={p.x} y={p.y} />
        <Mark x={p.x + 40} y={186} size={13} fill="#22303d">{p.id}</Mark>
      </g>
    ))}
    <circle cx="132" cy="205" r="5" fill="#ff6757" stroke="#59646d" />
    <path d="M92 205H104" stroke="#48525b" strokeWidth="4" />
    <rect x="97" y="200" width="14" height="16" rx="3" fill="#98a3ad" stroke="#48525b" />
  </>
));
