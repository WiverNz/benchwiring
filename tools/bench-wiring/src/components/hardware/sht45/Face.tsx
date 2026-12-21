import { Chip, equipmentFace, Mark, Parts } from "../shared/drawing";
import { StemmaBoard } from "../shared/stemmaFace";

export default equipmentFace(({ pins }) => (
  <StemmaBoard pins={pins}>
    {/* Slots around the sensor keep the heat of the board away */}
    <path d="M65 45V33Q65 28 70 28H90Q95 28 95 33V58" stroke="#22303c" strokeWidth="5" fill="none" strokeLinecap="round" />
    <rect x="73" y="47" width="15" height="15" rx="1" fill="#e4e8eb" stroke="#8b959e" />
    <circle cx="80.500" cy="54.500" r="3.4" fill="#20262c" />
    <g transform="translate(34 46) scale(.55)"><Chip x={0} y={0} w={26} h={26} /></g>
    <g transform="translate(108 44) scale(.6)"><Parts at={[[0, 0], [0, 14], [0, 28]]} /></g>
    <Mark x={80} y={18} size={13}>SHT45</Mark>
    <Mark x={118} y={77} size={7}>0x44</Mark>
  </StemmaBoard>
));
