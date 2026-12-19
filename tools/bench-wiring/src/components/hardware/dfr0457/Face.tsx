import { Board, Chip, cream, edge, equipmentFace, ink, Mark, Parts, Screw, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <Board w={300} h={222} fill="#15191d" r={14} holes={[[142, 24], [276, 24], [142, 198], [276, 198]]}>
    <rect x="0" y="20" width="102" height="182" fill="#202428" stroke={edge} />
    {some("VIN", "GND", "VOUT").map((p) => (
      <g key={p.id}>
        <rect x="2" y={p.y - 24} width="98" height="48" fill="#0c1014" />
        <path d={`M2 ${p.y - 27}H100M2 ${p.y + 27}H100`} stroke="#3a424a" strokeWidth="5" />
        <rect x="6" y={p.y - 17} width="72" height="34" fill="#bcc5cd" />
        <Screw x={50} y={p.y} r={15} />
        <Mark x={114} y={p.y} turn={90} size={13}>{p.label}</Mark>
      </g>
    ))}
    <rect x="152" y="112" width="44" height="42" fill="#30363c" stroke={edge} />
    <rect x="158" y="154" width="32" height="9" fill={silver} />
    <path d="M162 98V112M186 98V112" stroke={silver} strokeWidth="6" />
    <Chip x={196} y={44} w={26} h={26} />
    <Parts at={[[154, 60], [172, 60], [212, 96], [212, 124]]} />
    <rect x="212" y="109" width="13" height="8" fill="#e6ff8a" />
    <path d="M254 74H298V82H291V140H298V148H254Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
    <path d="M240 93H254M240 111H254M240 129H254M262 93H286M262 111H274M262 129H286" stroke="#a5afb8" strokeWidth="5" />
    <rect x="246" y="48" width="18" height="18" fill="#f3f6f8" />
    <Mark x={255} y={62} size={14} fill={ink}>D</Mark>
    <rect x="164" y="170" width="46" height="14" fill="#39e24a" />
    <Mark x={187} y={181} size={11} fill={ink}>Gravity</Mark>
    <Mark x={209} y={197} size={9} fill="#f0bd3e">MOSFET Power</Mark>
    <Mark x={209} y={209} size={9} fill="#f0bd3e">Controller</Mark>
  </Board>
));
