import { Cable, equipmentFace, Mark, Plug, Poles } from "../shared/drawing";

export default equipmentFace(({ pin, pins }) => (
  <>
    <Cable color="#f1f3f5" w={20} d="M552 190C650 190 560 70 648 70" />
    {[70, 190].map((y) => (
      <g key={y}>
        <rect x="0" y={y - 12} width="104" height="24" rx="12" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2" />
        <rect x="0" y={y - 12} width="56" height="24" rx="12" fill="#b9c2ca" stroke="#77828c" strokeWidth="2" />
      </g>
    ))}
    <path d="M96 40H120V220H96L88 206V54Z" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2" />
    <rect x="118" y="0" width="437" height="261" rx="34" fill="#f1f3f5" stroke="#9aa5af" strokeWidth="2.5" />
    <path d="M124 222H549" stroke="#d3d9de" strokeWidth="3" />
    <Mark x={336} y={52} size={22} fill="#68737d">SWITCHING ADAPTER</Mark>
    <Mark x={336} y={122} size={58} fill="#39434c">12 V ⎓ 2 A</Mark>
    <Mark x={336} y={164} size={22} fill="#68737d">Seeed 110061506</Mark>
    <Mark x={336} y={200} size={24} fill="#68737d">CE</Mark>
    <Plug x={820} y={70} color="#f1f3f5" scale={1.75} />
    <Poles pins={pins} plug={pin("plug")} />
  </>
));
