import { equipmentFace, gold } from "../shared/drawing";
import { defaultHarness, ends } from "../shared/harness.ts";

// End A on the left as drawn for its kind, the conductors leaving to the right.
export default equipmentFace(({ pins, device, plugged }) => {
  const h = device.harness ?? defaultHarness;
  const a = pins.filter((p) => p.id.startsWith("A."));
  const top = a[0].y - 8, bottom = a[a.length - 1].y + 8;
  const keyed = !!ends[h.a].keyed;
  return (
    <>
      {a.map((p, i) => (
        <g key={p.id}>
          <path d={`M22 ${p.y}H70`} stroke="#8592a0" strokeWidth="8" />
          <path d={`M22 ${p.y}H70`} stroke={h.colors[i]} strokeWidth="6" />
        </g>
      ))}
      {h.a === "bare" ? (
        a.map((p) => <path key={p.id} d={`M4 ${p.y}H22`} stroke="#c8873a" strokeWidth="3" />)
      ) : (
        <>
          <rect x="0" y={top} width="24" height={bottom - top} rx="2" fill={keyed ? "#f1f3f2" : "#1b2025"} stroke={keyed ? "#8d979d" : "#90a3b4"} strokeWidth="1.5" />
          {!plugged && a.map((p) => <rect key={p.id} x="3" y={p.y - 4} width="10" height="8" rx="1.5" fill="#23282d" stroke={gold} strokeWidth="1.2" />)}
        </>
      )}
    </>
  );
});
