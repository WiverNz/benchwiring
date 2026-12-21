import { Board, Cable, Chip, cream, edge, equipmentFace, gold, ink, Mark, silver } from "../shared/drawing";

const colors = ["#f2cf2c", "#161c27", "#2b6fd6", "#8a5630"];
export default equipmentFace(({ some }) => (
  <>
    <Cable w={20} d="M132 212V262Q132 318 200 318H262Q318 318 318 262V80Q318 30 368 30H400" />
    {some("S-IO2", "S-IO1", "S-GND", "S-VCC").map((p, i) => (
      <g key={p.id} fill="none">
        <path d={`M400 ${24 + i * 4}H${p.x - 14}Q${p.x} ${24 + i * 4} ${p.x} 48V84`} stroke="#8592a0" strokeWidth="8" />
        <path d={`M400 ${24 + i * 4}H${p.x - 14}Q${p.x} ${24 + i * 4} ${p.x} 48V84`} stroke={colors[i]} strokeWidth="6" />
      </g>
    ))}
    <rect x="392" y="18" width="14" height="24" fill="#0c0f12" stroke="#77838e" />
    {/* Sensing head, 13.6 x 34.5 mm, on its 42 x 17.2 mm adhesive plate */}
    <rect x="0" y="13" width="264.6" height="108.400" rx="3" fill="#20252a" stroke={edge} strokeWidth="1.5" />
    <rect x="89.500" y="0" width="85.700" height="217.300" rx="14" fill="#f4f5f3" stroke="#a4ada8" strokeWidth="2" />
    <circle cx="132" cy="137" r="8.500" fill="#e2463c" stroke="#8d8468" />
    <Mark x={126} y={62} turn={90} size={12} fill="#39434c">XKC-Y26-PNP</Mark>
    <Mark x={132} y={192} size={11} fill="#68737d">SEN0368</Mark>
    <g transform="translate(366 74)">
      <Board w={204} h={262} fill="#16233a" r={14} holes={[[22, 236], [182, 236]]}>
        <rect x="18" y="4" width="168" height="62" rx="4" fill="#808a92" stroke="#c9d0d6" />
        {[42, 82, 122, 162].map((x, i) => (
          <g key={x}>
            <rect x={x - 15} y="8" width="30" height="54" rx="3" fill="#a3acb3" stroke="#59636c" />
            <rect x={x - 9} y="29" width="18" height="18" rx="2" fill={ink} />
            <Mark x={x} y={81} size={10}>{["IO2", "IO1", "GND", "VOUT"][i]}</Mark>
          </g>
        ))}
        {/* Slide switch for the sensor supply */}
        <rect x="148" y="106" width="22" height="52" rx="2" fill={silver} stroke="#59636c" />
        <rect x="152" y="124" width="14" height="16" fill={ink} />
        {["3V3", "VOUT", "VIN"].map((t, i) => <Mark key={t} x={174} y={114 + i * 20} size={8} anchor="start">{t}</Mark>)}
        <Chip x={96} y={112} w={26} h={26} />
        {[0, 1].map((n) => (
          <g key={n} transform={`translate(${30 + n * 30} 108)`}>
            {[0, 14, 28].map((y) => <circle key={y} cx="0" cy={y} r="4.500" fill={gold} />)}
            <rect x="-7" y="-7" width="14" height="28" rx="2" fill={ink} stroke="#59636c" />
            <Mark x={0} y={48} size={9}>{["IO2", "IO1"][n]}</Mark>
          </g>
        ))}
        <Mark x={45} y={98} size={8}>UP</Mark>
        <Mark x={45} y={166} size={8}>DOWN</Mark>
        <path d="M50 262V214H154V262H144V222H60V262Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
        <path d="M66 204V246M90 204V246M114 204V246M138 204V246" stroke="#a5afb8" strokeWidth="5" />
        {["IO2", "IO1", "GND", "VIN"].map((t, i) => <Mark key={t} x={66 + i * 24} y={199} size={9}>{t}</Mark>)}
      </Board>
    </g>
  </>
));
