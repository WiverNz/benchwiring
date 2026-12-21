import { BarrelPoles, Cable, equipmentFace, Mark, Plug } from "../shared/drawing";

export default equipmentFace(({ pin, device }) => (
  <>
    <Cable w={18} d="M54 132H112" />
    {/* Generic mains plug, no contact in this diagram */}
    <path d="M4 112H24M4 152H24" stroke="#b9c2ca" strokeWidth="9" />
    <path d="M22 98H50L62 118V146L50 166H22Z" fill="#1d2226" stroke="#77828c" strokeWidth="2" />
    <Cable w={14} d="M676 132C740 132 700 76 770 76" />
    <rect x="111" y="1" width="565" height="263" rx="24" fill="#1a1e22" stroke="#77828c" strokeWidth="2.5" />
    <rect x="160" y="44" width="466" height="176" rx="8" fill="#eef1f3" />
    <Mark x={393} y={84} size={25} fill="#1c5b3c">COSMORROW</Mark>
    <Mark x={393} y={138} size={44} fill="#22303d">24 V ⎓ 20 W</Mark>
    <Mark x={393} y={176} size={22} fill="#54606b">COM20</Mark>
    <Mark x={393} y={206} size={15} fill="#54606b">100-220 V~</Mark>
    <Plug x={920} y={76} color="#1a1e22" scale={1.55} />
    <BarrelPoles center={pin("center")} sleeve={pin("sleeve")} polarity={device.polarity} to={pin("plug")} />
  </>
));
