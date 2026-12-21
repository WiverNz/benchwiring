import { Chip, equipmentFace, Mark, Parts } from "../shared/drawing";
import { StemmaBoard } from "../shared/stemmaFace";

export default equipmentFace(({ pins }) => (
  <StemmaBoard pins={pins}>
    <rect x="58" y="3" width="44" height="33" fill="none" stroke="#f3f6f8" strokeWidth="1.3" />
    <rect x="60" y="14" width="40" height="19" rx="2" fill="#dfe7ea" fillOpacity=".75" stroke="#f3f6f8" />
    <path d="M66 14V9M74 14V9M86 14V9M94 14V9" stroke="#cbd5df" strokeWidth="3.4" />
    <rect x="76" y="21" width="9" height="9" fill="#5b4a72" stroke="#c9a14a" />
    <circle cx="97" cy="8" r="2.4" fill="none" stroke="#f3f6f8" />
    <g transform="translate(36 42) scale(.55)"><Parts at={[[0, 0], [0, 16], [0, 32]]} /></g>
    <g transform="translate(66 44) scale(.55)"><Chip x={0} y={0} w={24} h={24} /></g>
    <g transform="translate(104 42) scale(.55)"><Chip x={0} y={0} w={26} h={26} /></g>
    <Mark x={80} y={73} size={10}>VEML7700</Mark>
  </StemmaBoard>
));
