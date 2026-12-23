import { Chip, Mark, Parts, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  return (
    <DevBoardFace {...props} fill="#14181c" mark={(s) => s.split("/")[0]} drills={[[11, 11, 6], [149, 11, 6], [11, 367, 6], [149, 367, 6]]}
      buttons={[{ id: "RST", x: 16, y: 43, w: 16, h: 28 }, { id: "KEY", x: 144, y: 43, w: 16, h: 28 }, { id: "BOOT", x: 73, y: 128, w: 24, h: 16 }]}>
      <Mark x={32} y={46} size={8}>RST</Mark>
      <Mark x={126} y={46} size={8}>D14</Mark>
      <Mark x={73} y={116} size={8}>BOOT</Mark>
      {/* Battery connector, opening to the side. */}
      <path d="M160 66H112V117H160Z" fill="#efe6cb" stroke="#8d8468" />
      <Mark x={106} y={88} size={11}>-</Mark>
      <Mark x={106} y={104} size={11}>+</Mark>
      <Chip x={48} y={84} w={20} h={20} />
      {/* Camera socket. The dot marks contact 1. */}
      <rect x="38" y="150" width="84" height="30" rx="2" fill="#e9e6da" stroke="#777" />
      <rect x="35" y="172" width="90" height="9" rx="2" fill="#2a2f35" stroke="#777" />
      <circle cx="117" cy="146" r="2.6" fill="#fff" />
      <Mark x={52} y={148} size={8}>CAM</Mark>
      <rect x="47" y="188" width="66" height="22" rx="2" fill="#e9e6da" stroke="#777" />
      <rect x="44" y="204" width="72" height="8" rx="2" fill="#2a2f35" stroke="#777" />
      <Mark x={80} y={221} size={7}>GDI</Mark>
      {/* Radio module with its antenna at the lower edge */}
      <rect x="40" y="226" width="80" height="152" rx="3" fill="#1f262c" stroke="#59636b" />
      <rect x="46" y="230" width="68" height="110" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      <Mark x={80} y={278} size={9} fill="#3c4247">ESP32-S3</Mark>
      <Mark x={80} y={291} size={8} fill="#3c4247">N16R8</Mark>
      <Parts at={[[74, 82], [74, 96]]} />
      <path d="M44 366V348H58V360H72V348H86V360H100V348H116" fill="none" stroke="#d9a441" strokeWidth="3" />
    </DevBoardFace>
  );
}
