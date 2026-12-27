import { Board, equipmentFace, Mark, silver } from "../shared/drawing";

// The HAT from above after the DFRobot dimension drawing: header along the top
// edge, four M2.5 holes 58 × 23 mm apart, charge LEDs, Micro-USB and the - +
// solder contacts along the bottom. The white PH2.0 socket sits at the left edge.
export default equipmentFace(({ pins, pin }) => {
  const mm = (n: number) => n * 6.3;
  const usb = pin("USB"), plus = pin("BAT+"), minus = pin("BAT-");
  return (
    <>
      <Board w={mm(65)} h={mm(30)} fill="#16191d" r={mm(3)} holes={[[mm(3.5), mm(3.5)], [mm(61.5), mm(3.5)], [mm(3.5), mm(26.5)], [mm(61.5), mm(26.5)]].map(([x, y]) => [x, y] as [number, number])}>
        <rect x={mm(7.4)} y={6} width={mm(50.2)} height={32} rx="2" fill="#0b0d10" />
        {pins.filter((p) => p.form === "header").map((p) => (
          <rect key={p.id} x={p.x - 3} y={p.y - 3} width="6" height="6" fill={silver} />
        ))}
        <Mark x={mm(32.5)} y={mm(15)} size={20}>DFROBOT</Mark>
        <Mark x={mm(32.5)} y={mm(18.5)} size={9}>UPS HAT for Raspberry Pi Zero</Mark>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={mm(21) + i * 12} y={mm(24.5)} width="8" height="12" rx="1" fill="#e8f1f6" stroke="#59646d" />)}
        <rect x={usb.x - 24} y={usb.y - 14} width="48" height="22" rx="3" fill="#c7cdd2" stroke="#6b757e" />
        <rect x={usb.x - 15} y={usb.y - 8} width="30" height="8" rx="2" fill="#0b0f13" />
        <circle cx={usb.x + 42} cy={usb.y - 6} r="4" fill="#ff5a4f" />
        <Mark x={usb.x + 42} y={usb.y - 14} size={7}>CHARGE</Mark>
        <rect x={mm(52)} y={mm(23)} width="22" height="14" rx="2" fill="#2d3238" stroke="#8a949c" />
        <rect x={0} y={plus.y - 18} width="24" height={minus.y - plus.y + 36} rx="2" fill="#f1efe8" stroke="#8a8778" />
        {[plus, minus].map((p) => <Mark key={p.id} x={p.x + 24} y={p.y + 4} size={11} fill="#f3f6f8">{p.label}</Mark>)}
        {[pin("PAD-"), pin("PAD+")].map((p) => (
          <g key={p.id}>
            <rect x={p.x - 7} y={p.y - 9} width="14" height="18" rx="2" fill="#d9a441" />
            <Mark x={p.x} y={p.y - 13} size={10}>{p.label}</Mark>
          </g>
        ))}
        <Mark x={mm(17.5)} y={mm(25)} size={7}>3.7V Li-ion</Mark>
      </Board>
    </>
  );
});
