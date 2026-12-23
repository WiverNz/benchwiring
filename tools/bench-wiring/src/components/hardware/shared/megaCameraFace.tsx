import { Mark, type FaceProps } from "./drawing";

const colors: Record<string, string> = { VCC: "#e01b24", GND: "#808588", SCK: "#f39c12", MISO: "#1d3f94", MOSI: "#7d4f24", CS: "#8fc31f" };
export function MegaCameraFace({ model: { pins }, title, lens }: FaceProps & { title: string; lens: number }) {
  return (
    <>
      {pins.map((p) => <path key={p.id} d={`M${p.x} 200V${p.y}`} stroke={colors[p.id]} strokeWidth="5" />)}
      <rect width="208" height="208" rx="14" fill="#4a4d50" stroke="#22262a" strokeWidth="2" />
      {[62, 82, 102, 122, 142].map((y) => <path key={y} d={`M0 ${y}h15M193 ${y}h15`} stroke="#15181b" strokeWidth="9" />)}
      <rect x="58" y="12" width="92" height="20" rx="3" fill="#1b1e21" />
      <Mark x={104} y={26} size={12} fill="#c7cdd2">ArduCam</Mark>
      <circle cx="104" cy="104" r="66" fill="#33373a" stroke="#1b1e21" strokeWidth="3" />
      <circle cx="104" cy="104" r={lens} fill="#14181b" stroke="#6b757e" strokeWidth="3" />
      <circle cx="104" cy="104" r="11" fill="#05080a" stroke="#55606a" />
      <circle cx="99" cy="99" r="4" fill="#7d92ab" />
      <rect x="52" y="176" width="104" height="18" rx="3" fill="#1b1e21" />
      <Mark x={104} y={189} size={10} fill="#c7cdd2">{title}</Mark>
      {pins.map((p, i) => (
        <g key={p.id}>
          <rect x={p.x - 5} y={p.y - 9} width="10" height="18" rx="1.5" fill="#15191d" stroke={colors[p.id]} strokeWidth="1.5" />
          <Mark x={p.x + 3} y={p.y - 12} size={7} turn={-90} anchor="start">{p.label}</Mark>
          {i === 0 && <path d={`M${p.x - 12} ${p.y - 5}l6 5l-6 5Z`} fill="#f3f6f8" />}
        </g>
      ))}
    </>
  );
}
