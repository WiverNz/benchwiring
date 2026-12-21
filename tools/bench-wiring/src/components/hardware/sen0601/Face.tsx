import part from "./part.ts";
import { CableLeads, edge, equipmentFace, Mark, tailEnd } from "../shared/drawing";

export default equipmentFace(({ pin, pins, wired }) => {
  const { conductors } = part.tail!;
  const [u, v] = tailEnd(part, pins);
  const jacket = `M-14 68C66 68 206 58 206 130C206 190 106 190 106 130C106 66 ${u - 110} ${v} ${u} ${v}`;
  return (
    <>
      {/* 123 × 45 mm body at 83 percent. The 2 m cable is shortened to one loop. */}
      <path d={jacket} fill="none" stroke="#77838e" strokeWidth="22" />
      <path d={jacket} fill="none" stroke="#171b20" strokeWidth="19" />
      <path d={jacket} fill="none" stroke="#4a545e" strokeWidth="2.5" transform="translate(0 -5)" />
      <g transform="translate(-686.2 -83.5) scale(2.228)">
        {[40, 68, 96].map((y) => (
          <path key={y} d={`M152 ${y - 4}H24L2 ${y}L24 ${y + 4}H152Z`} fill="#c9cfd4" stroke="#7d8790" />
        ))}
        <path d="M24 38H150M24 66H150M24 94H150" stroke="#fff" opacity=".7" />
        <rect x="148" y="14" width="142" height="108" rx="16" fill="#20252a" stroke={edge} strokeWidth="2" />
        <rect x="162" y="27" width="112" height="82" rx="6" fill="#ef7d1a" />
        <Mark x={218} y={46} size={13}>Soil Sensor</Mark>
        <path d="M168 53H268" stroke="#fff" strokeDasharray="4 2" />
        <Mark x={168} y={68} size={9} anchor="start">POWER 5-30V</Mark>
        <Mark x={168} y={82} size={9} anchor="start">OUTPUT RS485</Mark>
        <Mark x={168} y={96} size={9} anchor="start">TEMP · HUM · EC</Mark>
      </g>
      <path d="M-42 42L-20 48L18 56V80L-20 88L-42 94Z" fill="#171b20" stroke={edge} strokeWidth="2" />
      <path d="M-22 50V86M-11 52V84M0 54V82" stroke="#4a545e" strokeWidth="3" />
      <CableLeads tail={[u, v]} conductors={conductors} pin={pin} wired={wired} labels={["VCC", "GND", "485-A", "485-B"]} />
    </>
  );
});
