import { Mark, Parts, type FaceProps } from "../shared/drawing";
import { DevBoardFace } from "../shared/devBoardFace";

export default function Face(props: FaceProps) {
  return (
    <>
      {/* Antenna end of the module, past the edge of the board. */}
      <rect x="38" y="-33" width="84" height="40" rx="2" fill="#14171d" stroke="#55595d" />
      <path d="M46 -4V-24H60V-10H74V-24H88V-10H102V-24H114V-4" fill="none" stroke="#b89960" strokeWidth="2.5" />
      <DevBoardFace {...props} fill="#b3211f" mark={(s) => s.replace("ESP_", "").replace(/^IO/, "")} buttons={[{ id: "BOOT", x: 146, y: 196, w: 18, h: 20 }]}>
        <rect x="40" y="0" width="80" height="70" rx="3" fill="url(#metal)" stroke="#d4d7da" />
        <Mark x={80} y={36} size={8} fill="#3c4247">ESP32-C6-MINI-1</Mark>
        <rect x="26" y="100" width="108" height="56" rx="2" fill="#777d82" stroke="#b9bec2" strokeWidth="4" />
        <path d="M70 156H90" stroke="#b3211f" strokeWidth="7" />
        <Mark x={80} y={95} size={8}>UEXT</Mark>
        <rect x="2" y="183" width="42" height="29" rx="2" fill="#efeee8" stroke="#8d8468" />
        <Mark x={50} y={195} size={10}>-</Mark>
        <Mark x={50} y={208} size={10}>+</Mark>
        <Parts at={[[66, 178], [88, 178], [66, 200], [96, 200], [66, 216], [96, 216]]} />
        <Mark x={40} y={234} size={7}>USB-JTAG1</Mark>
        <Mark x={120} y={234} size={7}>USB-UART1</Mark>
      </DevBoardFace>
    </>
  );
}
