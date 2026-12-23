import { gold, Mark, type FaceProps } from "./drawing";

// Camera head and flat cable at true scale, with an enlarged view of the contact
// end below. Contact 1 is marked in both.
export function DvpFace({ model: { w, pins, size }, sensor, head = 8, lens = 5 }: FaceProps & { sensor: string; head?: number; lens?: number }) {
  const u = 16 / 2.54, mid = w / 2;
  const [left, , width, end] = size!.at;
  const side = head * u, neck = 7 * u;
  const lines = pins.filter((p) => p.id !== "FPC"), y = lines[0].y;
  return (
    <>
      {/* Flat cable, wider at the contacts */}
      <path d={`M${mid - neck / 2} ${side - 4}V${end - 40}L${left} ${end - 28}V${end}H${left + width}V${end - 28}L${mid + neck / 2} ${end - 40}V${side - 4}Z`} fill="#c98a2b" stroke="#8a5a14" strokeWidth="1.2" />
      <path d={`M${mid - 14} ${side}V${end - 44}M${mid - 7} ${side}V${end - 44}M${mid} ${side}V${end - 44}M${mid + 7} ${side}V${end - 44}M${mid + 14} ${side}V${end - 44}`} stroke="#a96f1c" strokeWidth="1.5" />
      <rect x={left} y={end - 26} width={width} height="12" fill="#1f5fa8" opacity=".85" />
      {lines.map((p, i) => <rect key={p.id} x={mid + (i - 11.5) * 0.5 * u - 0.9} y={end - 13} width="1.8" height="13" fill="#f3d27a" />)}
      <path d={`M${left - 9} ${end - 12}l7 5l-7 5Z`} fill="#f3f6f8" />
      {/* Head */}
      <rect x={mid - side / 2} y="0" width={side} height={side} rx="3" fill="#1b2026" stroke="#7d8893" strokeWidth="1.5" />
      <circle cx={mid} cy={side / 2} r={(lens * u) / 2} fill="#2c343c" stroke="#8d979f" strokeWidth="1.5" />
      <circle cx={mid} cy={side / 2} r={lens * u * 0.27} fill="#0a0e13" stroke="#55606a" />
      <circle cx={mid - 3} cy={side / 2 - 3} r="2.4" fill="#6f8fb5" />
      <Mark x={mid + side / 2 + 8} y={side / 2 + 4} size={12} anchor="start" fill="#5b6b79">{sensor}</Mark>
      {/* Enlarged contact end */}
      <path d={`M${left} ${end + 2}L4 ${y - 44}M${left + width} ${end + 2}L${w - 4} ${y - 44}`} stroke="#8fa1b3" strokeWidth="1.2" strokeDasharray="5 4" />
      <rect x="4" y={y - 44} width={w - 8} height="80" rx="4" fill="#c98a2b" stroke="#8a5a14" strokeWidth="1.2" />
      {lines.map((p, i) => (
        <g key={p.id}>
          <rect x={p.x - 5} y={y - 10} width="10" height="46" fill={gold} stroke="#8a5a14" strokeWidth=".6" />
          <Mark x={p.x + 3} y={y - 13} size={7} turn={-90} anchor="start" fill="#14100a">{p.label}</Mark>
          {(i === 0 || i === 23) && <Mark x={p.x} y={y + 32} size={8} fill="#14100a">{i + 1}</Mark>}
        </g>
      ))}
      <path d={`M${lines[0].x - 6} ${y - 52}h12l-6 7Z`} fill="#f3f6f8" />
    </>
  );
}
