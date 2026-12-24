import { Board, Chip, equipmentFace, Mark, silver, UsbA } from "../shared/drawing";

// Breadboard supply from above. Connectors after the maker photo, pin positions illustrative.
export default equipmentFace(({ pin, some }) => (
  <>
    <Board w={446} h={196} fill="#1d5e9e" r={8}>
      <Chip x={120} y={80} w={26} h={20} />
      <Chip x={300} y={80} w={26} h={20} />
      {[["A", 60], ["B", 386]].map(([side, x]) => (
        <g key={side}>
          <rect x={Number(x) - 22} y="130" width="44" height="18" rx="3" fill="#f2c94c" stroke="#7a5d10" />
          <Mark x={Number(x)} y={164} size={9}>{`${side}: 0 / 3.3 / 5V`}</Mark>
        </g>
      ))}
      {some("A+", "A-", "B+", "B-", "3V3", "5V", "GND").map((p) => (
        <g key={p.id}>
          <rect x={p.x - 6} y={p.y - 6} width="12" height="12" fill="#11161b" />
          <circle cx={p.x} cy={p.y} r="3" fill={silver} />
        </g>
      ))}
      {some("3V3", "5V", "GND").map((p) => <Mark key={p.id} x={p.x} y={p.y - 12} size={8}>{p.label}</Mark>)}
    </Board>
    <rect x={pin("DC").x - 26} y="-6" width="52" height="56" rx="4" fill="#15191d" stroke="#6b757e" />
    <circle cx={pin("DC").x} cy={pin("DC").y + 8} r="12" fill="#080b0e" stroke="#9aa5af" strokeWidth="3" />
    <g transform={`rotate(90 ${pin("USB").x} ${pin("USB").y})`}>
      <UsbA x={pin("USB").x - 2} y={pin("USB").y} socket k={0.8} />
    </g>
    <rect x={pin("MICRO").x - 16} y="-2" width="32" height="18" rx="3" fill="#c7cdd2" stroke="#6b757e" />
    <rect x={pin("MICRO").x - 10} y="2" width="20" height="6" rx="2" fill="#0b0f13" />
  </>
));
