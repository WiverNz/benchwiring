import type { FaceProps } from "../shared/drawing";

export default function Ring({model:{pins}}:FaceProps) {
  return <g>
    <circle cx="206" cy="206" r="180" fill="none" stroke="#1b272d" strokeWidth="52"/>
    {Array.from({length:24},(_,i)=><g key={i} transform={`rotate(${i*15+7.5} 206 206)`}>
      <rect x="191" y="9" width="30" height="30" rx="4" fill="#dddfe2"/>
      <circle cx="206" cy="24" r="11" fill="#fffbed" stroke="#bfa88f"/>
      <path d="M197 21h5m8 6h5" stroke="#d7a148" strokeWidth="3"/>
    </g>)}
    {pins.map(p=><g key={p.id}><circle cx={p.x} cy={p.y} r="8" fill="#181818" stroke="#ffcd84"/>
      <text x={p.x} y={p.y+(p.y===367?-16:24)} fontSize="13" fill="white" stroke="#192932" strokeWidth="3" paintOrder="stroke" textAnchor="middle">{p.id}</text></g>)}
  </g>;
}
