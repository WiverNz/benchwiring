import part from "./part.ts";
import { edge, equipmentFace, LeadMark, Mark } from "../shared/drawing";

export default equipmentFace(({ pin, pins, wired }) => {
  // The contacts move with the jacket end, so it follows from one of them.
  const { tail, conductors } = part.tail!;
  const home = part.model.pins[0];
  const [u, v] = [tail[0] + pins[0].x - home.x, tail[1] + pins[0].y - home.y];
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
      {Object.entries(conductors).map(([id, color], i) => {
        const p = pin(id),
          used = wired?.includes(id),
          end = used ? p.x : p.x - 22;
        const d = `M${u - 4} ${v - 6 + i * 4}C${u + 44} ${v - 6 + i * 4} ${u + 42} ${p.y} ${end} ${p.y}`;
        return (
          <g key={id} data-conductor={id} data-wired={!!used} fill="none">
            {!used && (
              <>
                <path d={`M${end} ${p.y}H${p.x + 5}`} stroke="#8a4b22" strokeWidth="5" />
                <path d={`M${end} ${p.y}H${p.x + 5}`} stroke="#f0a96e" strokeWidth="3" strokeDasharray="3 1" />
              </>
            )}
            <path d={d} stroke={id === "GND" ? "#a0afc4" : "#0a1422"} strokeWidth="7" />
            <path d={d} stroke={color} strokeWidth="5" />
          </g>
        );
      })}
      <path d={`M${u - 16} ${v - 12}H${u + 2}V${v + 12}H${u - 16}Z`} fill="#0c0f12" stroke="#77838e" />
      {Object.keys(conductors).map((id, i) => (
        <LeadMark key={id} pin={pin(id)} below={i > 1}>{["VCC", "GND", "485-A", "485-B"][i]}</LeadMark>
      ))}
    </>
  );
});
