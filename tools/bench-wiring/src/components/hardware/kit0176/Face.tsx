import { Chip, cream, equipmentFace, gold, Mark, Parts, ScrewBlock, silver } from "../shared/drawing";

// Signal board after the DFRobot board drawing V1.0, 37 x 31 mm: two holes 30 mm
// apart, the terminal at the upper edge, the Gravity connector at the lower one,
// RST and CAL in the lower corners and the DIP switch for A1 and A0 at the left.
export default equipmentFace(({ pins }) => {
  const terminal = pins.filter((p) => p.contact === "screw");
  const gravity = pins.filter((p) => p.contact === "port");
  return (
    <>
      <rect x=".5" y=".5" width="232" height="194" rx="18" fill="#15191e" stroke="#ffffff45" />
      {[22, 211].map((x) => <circle key={x} cx={x} cy="21" r="14" fill="#22303c" stroke={gold} strokeWidth="4" />)}
      <ScrewBlock pins={terminal} dir="down" fill="#2f74c0" depth={40} pitch={22} />
      {terminal.map((p) => <Mark key={p.id} x={p.x} y={p.y + 52} size={8}>{p.label}</Mark>)}
      {/* DIP switch J1 */}
      <rect x="8" y="56" width="26" height="34" rx="2" fill="#e9ecee" stroke="#59636c" />
      <rect x="12" y="62" width="8" height="12" fill="#39434c" />
      <rect x="22" y="72" width="8" height="12" fill="#39434c" />
      <Mark x={16} y={100} size={7}>A1</Mark>
      <Mark x={28} y={100} size={7}>A0</Mark>
      <g transform="translate(74 90) scale(.85)"><Chip x={0} y={0} w={26} h={26} /></g>
      <Chip x={160} y={64} w={20} h={60} />
      <Mark x={170} y={136} size={8}>HX711</Mark>
      <Parts at={[[52, 70], [52, 84], [52, 98], [116, 72], [116, 88], [196, 70], [196, 86], [196, 102]]} />
      {[["RST", 28], ["CAL", 202]].map(([t, x]) => (
        <g key={t}>
          <rect x={+x - 14} y="160" width="28" height="28" rx="3" fill={silver} stroke="#59636c" />
          <circle cx={x} cy="174" r="8" fill="#2a3038" />
          <Mark x={+x} y={154} size={8}>{t}</Mark>
        </g>
      ))}
      <circle cx="174" cy="160" r="4" fill="#5fd36a" />
      <path d="M66 195V148H166V195H154V158H78V195Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
      {gravity.map((p) => <path key={p.id} d={`M${p.x} 162V192`} stroke="#a5afb8" strokeWidth="5" />)}
      {gravity.map((p) => <Mark key={p.id} x={p.x} y={142} size={7}>{p.label}</Mark>)}
    </>
  );
});
