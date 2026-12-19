import { equipmentFace, Mark, Screw } from "../shared/drawing";

export default equipmentFace(({ pin }) => (
  <>
    <rect x="1" y="1" width="206" height="106" rx="5" fill="#dfe3df" stroke="#828c87" strokeWidth="2" />
    {[1, 2, 3, 4].map((n) => (
      <g key={n} transform={`translate(${pin(n + "a").x} 0)`}>
        <rect x="-21" y="3" width="42" height="102" rx="7" fill="#f4f6f3" stroke="#a4ada8" />
        <rect x="-12" y="4" width="24" height="19" rx="2" fill="#141a1f" />
        <rect x="-12" y="85" width="24" height="19" rx="2" fill="#141a1f" />
        <path d="M0 26V82" stroke="#b79a54" strokeWidth="16" />
        <Screw x={0} y={36} r={10} />
        <Screw x={0} y={72} r={10} />
        <Mark x={0} y={58} size={11} fill="#22303d">{n}</Mark>
      </g>
    ))}
  </>
));
