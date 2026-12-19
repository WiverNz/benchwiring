import { Board, equipmentFace, gold, ink, Mark, Parts, ScrewBlock, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => {
  // Placement follows the V1.0 dimension drawing, 47 × 37 mm. Silk near the
  // screws reads from the terminal edge, so it is upside down here too.
  return (
    <Board w={320} h={256} fill="#15191d" r={20}>
      <path d="M30 160V150H54V160M66 190V214L88 240H114M120 176H214V174H262" stroke="#39434d" strokeWidth="2" fill="none" />
      {[[24, 24], [296, 24], [24, 232], [296, 232]].map(([x, y]) => (
        <g key={x + "," + y} transform={`translate(${x} ${y})`}>
          <circle r="19" fill="#d8dcdd" stroke={gold} strokeWidth="1.5" />
          <path d="M-7 0H7M0 -7V7" stroke="#9aa2a6" strokeWidth="4" />
        </g>
      ))}
      <ScrewBlock pins={some("IN-", "IN+", "B", "A", "GND", "12V")} dir="up" fill="#4cb52f" depth={56} pitch={36} cross />
      {[70, 106, 142, 178, 214, 250].map((x) => (
        <path key={x} d={`M${x - 6} 50H${x + 6}V56H${x - 6}Z`} fill="#23561a" />
      ))}
      <path d="M124 2V58M196 2V58" stroke="#2c7a1c" strokeWidth="2.5" />
      {["GND", "12V", "B", "A", "GND", "12V"].map((t, i) => (
        <Mark key={i} x={70 + i * 36} y={64} size={11} turn={180}>{t}</Mark>
      ))}
      <path d="M52 60V84H64M112 84H124V60M124 84H172M228 84H268V60" stroke="#e8edf1" strokeWidth="1.5" fill="none" />
      <Mark x={88} y={79} size={12} turn={180}>12V-IN</Mark>
      <Mark x={200} y={79} size={12} turn={180}>RS485</Mark>
      <Mark x={23} y={62} size={11} turn={180}>120Ω</Mark>
      <path d="M0 101H12M0 114H12" stroke="#e8edf1" />
      <path d="M16 78V130M29 78V130M31 88H38M31 112H38M31 120H38" stroke={silver} strokeWidth="4" />
      <rect x="12" y="82" width="20" height="44" rx="2" fill="#c9cfd3" stroke="#68737d" />
      <Mark x={42} y={85} size={10} turn={90}>ON</Mark>
      <Mark x={42} y={124} size={10} turn={90}>OFF</Mark>
      <path d="M43 97V110M40 106L43 110M49 110V97M52 101L49 97" stroke="#e8edf1" strokeWidth="1.4" fill="none" />
      {/* Gas discharge tube between the two resettable fuses */}
      <rect x="140" y="94" width="46" height="30" rx="3" fill={silver} />
      <rect x="148" y="92" width="30" height="33" fill="#aeb4b7" stroke="#69737b" />
      {[122, 196].map((x) => (
        <g key={x}>
          <rect x={x} y="94" width="11" height="31" fill={silver} />
          <rect x={x} y="101" width="11" height="17" fill="#1a1f24" />
          <Mark x={x + 2} y={104} size={8} turn={90}>JN</Mark>
        </g>
      ))}
      {[95, 143, 191].map((x) => (
        <g key={x}>
          <rect x={x} y="132" width="42" height="16" rx="3" fill={silver} />
          <rect x={x + 5} y="129" width="32" height="20" fill="#262b30" stroke="#4b555e" />
        </g>
      ))}
      <Parts at={[[104, 110], [214, 110], [24, 160], [48, 160], [24, 202], [48, 202], [236, 190], [254, 190]]} />
      {[30, 54].map((x) => (
        <g key={x}>
          <path d={`M${x} 176V182M${x - 6} 192V199M${x + 6} 192V199`} stroke={silver} strokeWidth="4" />
          <rect x={x - 10} y="181" width="20" height="11" fill="#262b30" stroke="#4b555e" />
        </g>
      ))}
      {/* Isolated DC/DC converter */}
      <path d="M260 82H318V168H260Z" stroke="#e8edf1" fill="none" />
      <rect x="264" y="85" width="54" height="79" fill="#0c0f12" stroke="#4b555e" strokeWidth="1.5" />
      <path d="M267 88H315" stroke="#3a434b" strokeWidth="3" />
      <rect x="131" y="154" width="62" height="17" fill="#e9eef0" />
      <Mark x={162} y={167} size={14} fill={ink}>Gravity</Mark>
      {[74, 90].map((x, i) => (
        <g key={x}>
          <rect x={x - 5} y="192" width="10" height="20" fill={silver} />
          <rect x={x - 5} y="197" width="10" height="10" fill="#efe9c6" />
          <Mark x={x - 4} y={218} size={9} turn={90}>{["TX", "RX"][i]}</Mark>
        </g>
      ))}
      <rect x="97" y="198" width="13" height="46" fill="#e9eef0" />
      <Mark x={100} y={221} turn={90} size={12} fill={ink}>UART</Mark>
      <path d="M222 206V236M233 206V236M244 206V236" stroke={silver} strokeWidth="5" />
      <rect x="217" y="212" width="32" height="18" fill="#262b30" />
      <rect x="254" y="206" width="20" height="24" rx="4" fill="#59636c" stroke={silver} />
      {some("T", "R", "-", "+").map((p) => (
        <g key={p.id}>
          <Mark x={p.x} y={189} size={13}>{p.id === "-" ? "−" : p.id}</Mark>
          <path d={`M${p.x} 194V206`} stroke={silver} strokeWidth="6" />
        </g>
      ))}
      {/* Side-entry shell. Wires meet the contacts at the board edge. */}
      <path d="M114 202H122V205H202V202H210V254H202V250H122V254H114Z" fill="#c9b998" stroke="#857658" strokeWidth="1.5" />
      <path d="M128 216V234M196 216V234" stroke="#8d7f62" strokeWidth="6" />
      <path d="M124 250V236Q124 233 127 233H197Q200 233 200 236V250Z" fill="#4c4433" />
    </Board>
  );
});
