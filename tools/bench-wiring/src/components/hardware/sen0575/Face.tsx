import { Board, Cable, Chip, cream, edge, equipmentFace, ink, Mark, silver } from "../shared/drawing";

// Drawn from the description, not from a picture: funnel, cable, adapter.
export default equipmentFace(() => (
  <>
    <Cable w={18} d="M300 200H340Q372 200 372 232V260" />
    {/* Funnel over the bucket housing, seen from above */}
    <circle cx="150" cy="200" r="148" fill="#e9ecee" stroke={edge} strokeWidth="2" />
    <circle cx="150" cy="200" r="126" fill="#d3d8dc" stroke="#a4ada8" strokeWidth="1.5" />
    <circle cx="150" cy="200" r="60" fill="#bcc3c8" stroke="#a4ada8" />
    <circle cx="150" cy="200" r="14" fill="#39434c" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path key={a} d="M150 200m0 -40v-60" stroke="#a4ada8" strokeWidth="3" transform={`rotate(${a} 150 200)`} />
    ))}
    <Mark x={150} y={300} size={14} fill="#39434c">SEN0575</Mark>
    <g transform="translate(372 260)">
      <Board w={256} h={144} fill="#16233a" r={12} holes={[[18, 18], [238, 18]]}>
        <Chip x={40} y={40} w={34} h={34} />
        {/* Mode switch */}
        <rect x="120" y="34" width="56" height="26" rx="3" fill={silver} stroke="#59636c" />
        <rect x="124" y="38" width="22" height="18" fill={ink} />
        <Mark x={124} y={76} size={9} anchor="start">I2C</Mark>
        <Mark x={172} y={76} size={9} anchor="end">UART</Mark>
        {/* Gravity PH2.0 connector */}
        <path d="M86 144V100H200V144H190V108H96V144Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
        <path d="M108 96V138M132 96V138M156 96V138M180 96V138" stroke="#a5afb8" strokeWidth="5" />
        {["D/T", "C/R", "-", "+"].map((t, i) => <Mark key={t} x={108 + i * 24} y={92} size={9}>{t}</Mark>)}
      </Board>
    </g>
  </>
));
