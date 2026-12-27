import { Chip, cream, equipmentFace, gold, Mark, Pad, Parts, ScrewBlock } from "../shared/drawing";

// Rev C from above: terminal along the upper edge, header along the lower one,
// a STEMMA QT connector at each side and four mounting holes.
export default equipmentFace(({ pins }) => {
  const terminal = pins.filter((p) => p.contact === "screw");
  return (
    <>
      <rect x=".5" y=".5" width="159" height="143" rx="14" fill="#15191d" stroke="#ffffff45" />
      {[[16, 16], [144, 16], [16, 128], [144, 128]].map(([x, y]) => (
        <circle key={x + "," + y} cx={x} cy={y} r="9.5" fill="#22303c" stroke={gold} strokeWidth="3.5" />
      ))}
      <ScrewBlock pins={terminal} dir="down" fill="#2f74c0" depth={30} pitch={16} />
      {terminal.map((p) => <Mark key={p.id} x={p.x} y={p.y + 30} size={6.5}>{p.label}</Mark>)}
      <g transform="translate(66 58) scale(.9)"><Chip x={0} y={0} w={30} h={22} /></g>
      <Mark x={80} y={92} size={10}>NAU7802</Mark>
      <g transform="translate(108 52) scale(.6)"><Parts at={[[0, 0], [0, 14], [18, 0], [18, 14]]} /></g>
      <g transform="translate(42 54) scale(.6)"><Parts at={[[0, 0], [0, 14], [0, 28]]} /></g>
      {[1, 141].map((x) => (
        <g key={x}>
          <rect x={x} y="41" width="18" height="62" rx="2" fill={cream} stroke="#8d8468" />
          <path d={`M${x === 1 ? 20 : 140} 48V96`} stroke="#cbd5df" strokeWidth="5" strokeDasharray="5 11" />
        </g>
      ))}
      {pins.filter((p) => p.contact === "pad").map((p, i) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x} y={i % 2 ? 116 : 141} size={6.5}>{p.label}</Mark>
        </g>
      ))}
      <Mark x={120} y={108} size={7}>0x2A</Mark>
    </>
  );
});
