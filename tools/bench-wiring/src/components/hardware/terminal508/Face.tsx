import { equipmentFace, Mark, Screw } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <rect x="1" y="1" width={some("P2")[0].x + some("P1")[0].x - 2} height="50" rx="2" fill="#2f7d46" stroke="#173d24" />
    {some("P1", "P2").map((p, i) => (
      <g key={p.id}>
        <circle cx={p.x} cy={p.y} r="4" fill="#c9d0d6" stroke="#4b555e" />
        <Screw x={p.x} y={31} r={6} />
        <rect x={p.x - 8} y="39" width="16" height="11" fill="#10161d" />
        <Mark x={p.x - 10} y={14} size={8}>{i + 1}</Mark>
      </g>
    ))}
  </>
));
