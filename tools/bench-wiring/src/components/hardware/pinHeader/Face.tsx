import { equipmentFace } from "../shared/drawing";

export default equipmentFace(({ pin }) => {
  return [1, 2, 3, 4].map((n) => {
    const x = pin(n + "a").x;
    return (
      <g key={n}>
        <path d={`M${x} 3V70`} stroke="#8f6a24" strokeWidth="6" />
        <path d={`M${x} 3V70`} stroke="#efc463" strokeWidth="3.6" />
        <path d={`M${x - 8} 37L${x - 5} 34H${x + 5}L${x + 8} 37V47L${x + 5} 50H${x - 5}L${x - 8} 47Z`} fill="#171b1f" stroke="#77828c" />
      </g>
    );
  });
});
