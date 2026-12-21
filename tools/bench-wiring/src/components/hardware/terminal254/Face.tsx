import { equipmentFace, Screw } from "../shared/drawing";

export default equipmentFace(({ pins }) => {
  const ways = pins.filter((p) => p.id.endsWith("b"));
  return (
    <>
      <rect x="-1" y=".5" width={ways.length * 16 + 2} height="40" rx="1.5" fill="#2f7d46" stroke="#173d24" />
      {ways.map((p) => (
        <g key={p.id}>
          <path d={`M${p.x + 8} 2V39`} stroke="#1f5a31" strokeWidth="1.2" />
          <circle cx={p.x} cy="11" r="2.6" fill="#c9d0d6" />
          <Screw x={p.x} y={21} r={5} />
          <rect x={p.x - 5.5} y="28" width="11" height="12" fill="#10161d" stroke="#8fc7a1" strokeWidth=".7" />
        </g>
      ))}
    </>
  );
});
