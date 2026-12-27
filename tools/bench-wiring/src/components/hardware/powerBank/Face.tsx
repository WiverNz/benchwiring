import { equipmentFace, Mark, UsbA } from "../shared/drawing";

// A plain power bank from above, ports on the right edge: two USB-C slots and
// one USB-A socket, four charge LEDs and a button. No brand. The print shows
// only what somebody recorded for this unit, and nothing while it is unknown.
export default equipmentFace(({ pin, device }) => {
  const c1 = pin("C1"), c2 = pin("C2"), a = pin("A");
  const v = device.variant ?? {};
  const rated = [
    v.capacity !== undefined && v.capacity + " mAh" + (v.cellVolts !== undefined ? " / " + v.cellVolts + " V" : ""),
    v.energy !== undefined && v.energy + " Wh",
  ].filter(Boolean).join(" · ");
  const power = v.portWatts !== undefined ? "5V · " + v.portWatts + " W max" : "5V";
  const right = c1.x - 4;
  return (
    <>
      <rect x="0" y="5" width={right} height="410" rx="34" fill="#2b3036" stroke="#11151a" strokeWidth="2" />
      <rect x="18" y="23" width={right - 36} height="374" rx="22" fill="#353b42" />
      {[c1, c2].map((p) => (
        <g key={p.id}>
          <rect x={p.x - 16} y={p.y - 25} width="20" height="50" rx="9" fill="#aeb6bd" stroke="#5b6773" />
          <rect x={p.x - 11} y={p.y - 18} width="10" height="36" rx="5" fill="#0b0f13" />
          <Mark x={p.x - 44} y={p.y + 5} size={14}>USB-C</Mark>
        </g>
      ))}
      <UsbA x={a.x} y={a.y} socket flip k={0.7} />
      <Mark x={a.x - 100} y={a.y + 5} size={14}>USB-A</Mark>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={60 + 26 * i} cy="370" r="6" fill={i < 3 ? "#5fd6ff" : "#1b2026"} stroke="#11151a" />)}
      <circle cx="60" cy="60" r="16" fill="#20252b" stroke="#596470" strokeWidth="2" />
      <Mark x={270} y={215} size={30} fill="#c3cad1">POWER BANK</Mark>
      <Mark x={270} y={250} size={16} fill="#8c96a0">{power}</Mark>
      {rated && <Mark x={270} y={280} size={16} fill="#8c96a0">{rated}</Mark>}
    </>
  );
});
