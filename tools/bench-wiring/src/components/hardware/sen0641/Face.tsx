import part from "./part.ts";
import { CableLeads, edge, equipmentFace, Mark, Screw, tailEnd } from "../shared/drawing";

export default equipmentFace(({ pin, pins, wired }) => {
  const [u, v] = tailEnd(part, pins);
  const jacket = `M660 252C${(660 + u) / 2} 252 ${(660 + u) / 2} ${v} ${u} ${v}`;
  return (
    <>
      <path d="M430 252H600" stroke="#77838e" strokeWidth="25" />
      <path d="M430 252H600" stroke="#171b20" strokeWidth="22" />
      <path d={jacket} fill="none" stroke="#77838e" strokeWidth="25" />
      <path d={jacket} fill="none" stroke="#171b20" strokeWidth="22" />
      {/* Round connector between the sensor cable and the adapter cable */}
      <rect x="566" y="222" width="50" height="60" rx="8" fill="#22282e" stroke={edge} strokeWidth="2" />
      <rect x="616" y="216" width="50" height="72" rx="10" fill="#171b20" stroke={edge} strokeWidth="2" />
      <path d="M626 218V286M638 218V286M650 218V286" stroke="#4a545e" strokeWidth="3" />
      <circle cx="252" cy="252" r="251" fill="#d5dade" stroke="#8b959e" strokeWidth="2" />
      <circle cx="252" cy="252" r="236" fill="none" stroke="#eef1f3" strokeWidth="3" />
      {/* 4.2 mm holes, 68 mm apart */}
      {[[38, 252], [466, 160], [80, 100], [424, 420], [80, 404]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="13" fill="#1a2631" stroke="#8b959e" strokeWidth="2" />)}
      {[[150, 60], [354, 60], [252, 462]].map(([x, y]) => <Screw key={x} x={x} y={y} r={24} />)}
      <circle cx="120" cy="420" r="30" fill="#d9f26a" stroke="#8b959e" strokeWidth="4" />
      <circle cx="120" cy="420" r="11" fill="#f2ffc4" stroke="#5e6f24" strokeWidth="2" />
      <rect x="386" y="224" width="68" height="56" rx="8" fill="#b9c2ca" stroke="#69737b" strokeWidth="2" />
      <path d="M402 226V278M420 226V278M438 226V278" stroke="#7d8790" strokeWidth="3" />
      <circle cx="252" cy="252" r="145" fill="#c1c8ce" stroke="#7d8790" strokeWidth="3" />
      <circle cx="252" cy="252" r="128" fill="#e4e8eb" stroke="#8b959e" strokeWidth="2" />
      <circle cx="252" cy="252" r="52" fill="#fbfcfd" stroke="#aeb7bf" strokeWidth="3" />
      <Mark x={252} y={180} size={24} fill="#39434c">SEN0641</Mark>
      <Mark x={252} y={346} size={17} fill="#39434c">PAR 400-700 nm</Mark>
      <CableLeads tail={[u, v]} conductors={part.tail!.conductors} pin={pin} wired={wired} labels={["VCC", "GND", "485-A", "485-B"]} />
    </>
  );
});
