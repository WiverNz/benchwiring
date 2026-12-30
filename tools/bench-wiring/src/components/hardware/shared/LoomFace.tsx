import type { FaceProps } from "./drawing";
import { colours } from "./loom";

export default function LoomFace({model:{name,pins,h,ports}}:FaceProps) {
  const isDebug = pins.some(p => p.signal === "CLK/TX");
  return <g fontFamily="sans-serif" fontSize="11" fill="#192b3c">
    <rect width="260" height={h} fill="#e1e9ed" rx="8"/>
    <text x="130" y="16" textAnchor="middle" fontSize={Math.min(12,390/name.length)}>{name}</text>
    {ports?.map((port,i)=><g key={port.name}>
      <text x={i?225:35} y="32" textAnchor="middle">{port.name}</text>
      <rect x={i?236:0} y="36" width="24" height={h-41} rx="4" fill="#536579"/>
    </g>)}
    {pins.slice(0,pins.length/2).map(p=><g key={p.id} transform={`translate(0 ${p.y})`}>
      <path d="M12 0H248" stroke={isDebug && p.signal === "GND" ? colours.Red : colours[p.signal]} strokeWidth="6"/>
      <rect x="98" y="-9" width="64" height="18" rx="5" fill="#fff"/>
      <text x="130" y="4" textAnchor="middle">{p.label}</text>
      {[12,248].map(x=><circle key={x} cx={x} r="7" stroke="#fab945" fill="#132436"/>)}
    </g>)}
  </g>;
}
