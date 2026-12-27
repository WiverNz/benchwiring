import { Chip, cream, equipmentFace, Mark, Parts, ScrewBlock, silver } from "../shared/drawing";

// Signal board at its published size, 31 x 37 mm. DFRobot gives no contact
// positions, so the terminal, the Gravity connector, the buttons and the LED
// are placed for a clear drawing.
export default equipmentFace(({ pins }) => {
  const terminal = pins.filter((p) => p.contact === "screw");
  const gravity = pins.filter((p) => p.contact === "port");
  return (
    <>
      <rect x=".5" y=".5" width="195" height="233" rx="12" fill="#15191e" stroke="#ffffff45" />
      <ScrewBlock pins={terminal} dir="down" fill="#2f74c0" depth={34} pitch={30} />
      {terminal.map((p) => <Mark key={p.id} x={p.x} y={p.y + 36} size={9}>{p.label}</Mark>)}
      <Chip x={60} y={84} w={30} h={30} />
      <Chip x={110} y={88} w={24} h={24} />
      <Mark x={98} y={134} size={10}>HX711 · I2C</Mark>
      <Parts at={[[40, 92], [40, 108], [150, 92], [150, 108]]} />
      {[["CAL", 46], ["RST", 150]].map(([t, x]) => (
        <g key={t}>
          <rect x={+x - 14} y="152" width="28" height="28" rx="3" fill={silver} stroke="#59636c" />
          <circle cx={x} cy="166" r="8" fill="#2a3038" />
          <Mark x={+x} y={146} size={9}>{t}</Mark>
        </g>
      ))}
      <circle cx="72" cy="166" r="4" fill="#5fd36a" />
      <path d="M42 233V196H154V233H142V206H54V233Z" fill={cream} stroke="#8d8468" strokeWidth="1.5" />
      {gravity.map((p) => <path key={p.id} d={`M${p.x} 200V230`} stroke="#a5afb8" strokeWidth="5" />)}
      {gravity.map((p) => <Mark key={p.id} x={p.x} y={p.y - 24} size={7}>{p.label}</Mark>)}
    </>
  );
});
