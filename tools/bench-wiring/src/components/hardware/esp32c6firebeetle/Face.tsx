import { Chip, Mark, Parts, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  return (
    <DevBoardFace {...props} fill="#14181c" mark={(s) => s.split("/")[0]} drills={[[11, 11, 6], [149, 11, 6], [11, 367, 6], [149, 367, 6]]}
      buttons={[{ id: "RST", x: 16, y: 43, w: 16, h: 28 }, { id: "BOOT", x: 144, y: 43, w: 16, h: 28 }]}>
      <Mark x={32} y={46} size={8}>RST</Mark>
      <Mark x={125} y={46} size={8}>BOOT</Mark>
      {/* Battery connector, opening to the side. */}
      <path d="M160 66H112V117H160Z" fill="#efe6cb" stroke="#8d8468" />
      <Mark x={106} y={88} size={11}>-</Mark>
      <Mark x={106} y={104} size={11}>+</Mark>
      <Chip x={48} y={132} w={20} h={20} />
      <rect x="28" y="170" width="100" height="52" rx="3" fill="none" stroke="#e9e6da" strokeDasharray="4 3" />
      <rect x="39" y="190" width="83" height="13" rx="2" fill="#e9e6da" stroke="#777" />
      <Mark x={80} y={234} size={8}>GDI</Mark>
      <Chip x={63} y={252} w={34} h={34} />
      <Parts at={[[74, 82], [74, 98], [76, 136], [76, 152], [44, 244], [108, 244]]} />
      <path d="M44 366V348H58V360H72V348H86V360H100V348H116" fill="none" stroke="#3a444c" strokeWidth="4" />
    </DevBoardFace>
  );
}
