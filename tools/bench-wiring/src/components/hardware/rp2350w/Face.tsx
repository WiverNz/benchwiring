import { Chip, Mark, Parts, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  const debug = props.model.pins.filter((p) => /^SW/.test(p.id));
  return (
    <DevBoardFace {...props} fill="#0b6b3e" drills={[[30, 13, 6.6], [102, 13, 6.6], [30, 309, 6.6], [102, 309, 6.6]]}
      buttons={[{ id: "BOOTSEL", x: 45, y: 76, w: 18, h: 24 }]}>
      <Chip x={46} y={130} w={36} h={40} />
      <Parts at={[[64, 62], [64, 78], [48, 108], [64, 108]]} />
      <rect x="40" y="208" width="52" height="62" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      <Mark x={66} y={241} size={9} fill="#3c4247">Pico 2 W</Mark>
      <path d="M52 316V296H80V316" fill="none" stroke="#c9a14a" strokeWidth="2" />
      <path d="M22 321V264H110V321" fill="none" stroke="#ffffff70" strokeDasharray="4 3" />
      <path d={`M${debug[0].x - 10} ${debug[0].y - 9}h52v18h-8v-4h-36v4h-8z`} fill="#efe6cb" stroke="#8d8468" />
    </DevBoardFace>
  );
}
