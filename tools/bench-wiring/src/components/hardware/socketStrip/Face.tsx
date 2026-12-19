import { equipmentFace } from "../shared/drawing";

export default equipmentFace(({ pins }) => {
  const [below, above] = ["a", "b"].map((end) => pins.filter((p) => p.id.endsWith(end)));
  return (
    <>
      <rect y="1" width={below.length * 16} height="19" rx="1.5" fill="#171b1f" stroke="#77828c" />
      {above.map((p) => <rect key={p.id} x={p.x - 4} y={p.y - 4} width="8" height="8" fill="#05080a" stroke="#c9a14a" />)}
      {below.map((p) => <path key={p.id} d={`M${p.x} 20V${p.y + 3}`} stroke="#cbd5df" strokeWidth="3.4" />)}
    </>
  );
});
