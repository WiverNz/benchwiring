import { Mark, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  return (
    <DevBoardFace {...props} fill="#14181c" buttons={[{ id: "RST", x: 15, y: 6, w: 10, h: 9 }, { id: "BOOT", x: 97, y: 6, w: 10, h: 9 }]} portX={56}>
      <rect x="33" y="44" width="46" height="46" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      <Mark x={56} y={76} size={8} fill="#3c4247">XIAO</Mark>
      <Mark x={56} y={86} size={8} fill="#3c4247">ESP32-C6</Mark>
      <circle cx="29" cy="122" r="6" fill="#d9a441" />
      <rect x="59" y="118" width="33" height="12" rx="1" fill="#8f979d" stroke="#d4d7da" />
      <path d="M37 93H53V109H37ZM54 93H70V109H54Z" fill="none" stroke="#d9a441" strokeDasharray="3 2" />
    </DevBoardFace>
  );
}
