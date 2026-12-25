import { equipmentFace, Mark } from "../shared/drawing";

// The cell lying down: flat - end on the left, the + button on the right, a
// printed wrap with size, voltage and both signs. No brand colours.
export default equipmentFace(({ pin, device }) => {
  const plus = pin("+"), minus = pin("-");
  const size = device.variant?.size === "AAA" ? "AAA" : "AA";
  const top = 5, h = (plus.y - top) * 2, left = minus.x - 4, right = plus.x + 4;
  const button = Math.round(h * 0.38), cap = Math.max(5, Math.round(h * 0.09));
  const fill = "cell-" + device.id;
  return (
    <>
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f6a73" />
          <stop offset=".35" stopColor="#c7d0d6" />
          <stop offset="1" stopColor="#3a434a" />
        </linearGradient>
      </defs>
      <rect x={left} y={top} width={right - cap - left} height={h} rx="4" fill={"url(#" + fill + ")"} stroke="#2a3035" strokeWidth="1.5" />
      <rect x={left + h * 0.45} y={top} width={(right - left) * 0.5} height={h} fill="#1f5f8f" opacity=".85" />
      <rect x={right - cap} y={plus.y - button / 2} width={cap} height={button} rx="1.5" fill="#c7d0d6" stroke="#2a3035" />
      <Mark x={left + (right - left) * 0.5} y={plus.y + h * 0.12} size={Math.round(h * 0.32)}>{size + " · 1.5 V"}</Mark>
      <Mark x={right - cap - h * 0.3} y={plus.y + h * 0.17} size={Math.round(h * 0.5)} fill="#1b1f23">+</Mark>
      <Mark x={left + h * 0.2} y={plus.y + h * 0.17} size={Math.round(h * 0.5)} fill="#1b1f23">−</Mark>
    </>
  );
});
