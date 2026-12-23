import { gold, Mark, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  return (
    <DevBoardFace {...props} fill="#14181c" buttons={[{ id: "RST", x: 19, y: 7, w: 10, h: 9 }, { id: "BOOT", x: 93, y: 7, w: 10, h: 9 }]} portX={56}>
      <rect x="36" y="44" width="48" height="54" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      <Mark x={60} y={86} size={7} fill="#3c4247">ESP32-S3</Mark>
      {/* Antenna socket and the connector for the camera board */}
      <circle cx="26" cy="121" r="6" fill="#c7cdd2" stroke={gold} strokeWidth="2" />
      <circle cx="26" cy="121" r="1.8" fill={gold} />
      <rect x="44" y="113" width="56" height="16" rx="2" fill="#2a2f35" stroke="#8d979f" />
      <path d="M48 116H96M48 126H96" stroke={gold} strokeWidth="2.5" strokeDasharray="1.8 1.5" />
      <path d="M20 41H36V57H20ZM20 57H36V73H20Z" fill="none" stroke={gold} strokeDasharray="3 2" />
    </DevBoardFace>
  );
}
