import { Board, Cable, Chip, cream, edge, equipmentFace, ink, Mark, Parts, silver } from "../shared/drawing";

// Collector from above at true size, its cable and below it the adapter, 32 x 37 mm.
// The connector is enlarged to the contact pitch that saved diagrams use.
export default equipmentFace(() => (
  <>
    <Cable w={14} d="M372 -20V60Q372 120 300 120Q220 120 220 60Q220 0 300 0H440Q516 0 516 70V180" />
    <rect x="0" y="-390" width="743" height="372" rx="16" fill="#e9ecee" stroke={edge} strokeWidth="2" />
    <rect x="24" y="-366" width="695" height="324" rx="8" fill="#d3d8dc" stroke="#a4ada8" strokeWidth="2" />
    <path d="M24 -366L312 -230M719 -366L431 -230M24 -42L312 -178M719 -42L431 -178" stroke="#a4ada8" strokeWidth="4" />
    <rect x="312" y="-230" width="119" height="52" rx="5" fill="#39434c" />
    <Mark x={372} y={-66} size={24} fill="#39434c">SEN0575</Mark>
    <g transform="translate(415 171)">
      <Board w={202} h={233} fill="#15191e" r={19}>
        {[[22, 22], [180, 22], [22, 211], [180, 211]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="13" fill="#18222c" stroke="#d9a441" strokeWidth="6" />)}
        {/* Socket of the gauge cable */}
        <rect x="62" y="0" width="78" height="82" fill="#969ea9" stroke="#59636c" strokeWidth="1.5" />
        <Chip x={88} y={102} w={26} h={26} />
        <Parts at={[[56, 96], [56, 112], [130, 96], [130, 112], [94, 140]]} />
        {/* Mode switch at the right edge: UART above, I2C below */}
        <rect x="176" y="98" width="18" height="44" rx="3" fill={silver} stroke="#59636c" />
        <rect x="194" y="118" width="10" height="13" fill={ink} stroke="#59636c" />
        <Mark x={168} y={91} size={11}>UART</Mark>
        <Mark x={170} y={157} size={11}>I2C</Mark>
        {/* Gravity PH2.0 connector */}
        <path d="M43 233V188H159V233H147V198H55V233Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
        <path d="M65 178V230M89 178V230M113 178V230M137 178V230" stroke="#a5afb8" strokeWidth="5" />
        {["D/T", "C/R", "-", "+"].map((t, i) => <Mark key={t} x={65 + i * 24} y={172} size={10}>{t}</Mark>)}
      </Board>
    </g>
  </>
));
