import { gold, Mark, type FaceProps } from "./drawing";
import { DevBoardFace } from "./devBoardFace";

// Both versions of the Pico 2 W. Outline, holes and pins from figure 3 of the
// datasheet. Components where a photo of a Pico 2 WH taken from above shows them,
// in mm times 6.3. The debug contacts decide what is drawn there.
const dark = "#1d2126";
const tan = "#c99a5b";
// Ground pins are square pads on the board.
const ground = (label: string) => label === "GND" || label === "AGND";

export default function Pico2WFace(props: FaceProps) {
  const debug = props.model.pins.filter((p) => /^SW/.test(p.id));
  return (
    <DevBoardFace {...props} fill="#21863e" drills={[[30, 13, 6.6], [102, 13, 6.6], [30, 309, 6.6], [102, 309, 6.6]]}
      square={(p) => p.contact === "pad" && !/^SW/.test(p.id) && ground(p.label)}
      buttons={[{ id: "BOOTSEL", x: 46, y: 77, w: 22, h: 25 }]}>
      {/* Wide plated rings of the four mounting holes */}
      {[[30, 13], [102, 13], [30, 309], [102, 309]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="9" fill="none" stroke={gold} strokeWidth="4.5" />)}
      {/* Lighter copper-free zone of the antenna between the lower holes. */}
      <path d="M40 286H92L110 321H22Z" fill="#2f9a4c" />
      <path d="M22 321V264H110V321" fill="none" stroke="#ffffff70" strokeDasharray="4 3" />
      {/* LED and its test point beside the USB port */}
      <rect x="24" y="29" width="9" height="5" rx="1" fill="#efe9d6" stroke="#8f8a78" strokeWidth=".8" />
      <Mark x={29} y={41} size={4.5}>LED</Mark>
      <circle cx="30" cy="48" r="3.2" fill="none" stroke={tan} strokeWidth="2" />
      <Mark x={66} y={42} size={4.5}>USB</Mark>
      {/* Regulator, inductor and capacitors along the right side */}
      <rect x="97" y="32" width="12" height="13" rx="1" fill={dark} />
      <rect x="75" y="43" width="13" height="7" rx="1" fill={tan} />
      <rect x="71" y="58" width="26" height="19" rx="1.5" fill={dark} />
      <rect x="100" y="60" width="14" height="16" rx="1.5" fill={dark} />
      <rect x="72" y="86" width="13" height="7" rx="1" fill={tan} />
      <rect x="96" y="86" width="14" height="7" rx="1" fill={tan} />
      <rect x="75" y="97" width="13" height="11" rx="1" fill={dark} />
      {/* Flash memory under the button */}
      <rect x="34" y="97" width="21" height="13" rx="1" fill={dark} />
      {/* RP2350, 7 x 7 mm QFN */}
      <rect x="46" y="119" width="44" height="44" rx="2" fill={dark} stroke="#3b4148" />
      <path d="M50 117V121M56 117V121M62 117V121M68 117V121M74 117V121M80 117V121M86 117V121M50 161V165M56 161V165M62 161V165M68 161V165M74 161V165M80 161V165M86 161V165M44 123H48M44 129H48M44 135H48M44 141H48M44 147H48M44 153H48M44 159H48M88 123H92M88 129H92M88 135H92M88 141H92M88 147H92M88 153H92M88 159H92" stroke="#9aa3ab" strokeWidth="1.5" />
      <Mark x={68} y={146} size={6} fill="#8d959c">RP2350</Mark>
      <Mark x={40} y={145} size={8} turn={-90}>Pico 2 W</Mark>
      {/* Crystal */}
      <rect x="27" y="180" width="16" height="13" rx="2" fill="url(#metal)" stroke="#8b9299" />
      {/* Wireless module under its shield can */}
      <rect x="28" y="207" width="76" height="65" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      <Mark x={66} y={281} size={4.5}>FCC:2ABCB-PICO2W</Mark>
      <Mark x={66} y={288} size={4.5}>IC:20953-PICO2W</Mark>
      {debug[0].form === "hole"
        ? debug.map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="5" fill="#141b22" stroke={gold} strokeWidth="3" />)
        : <path d={`M${debug[0].x - 10} ${debug[0].y - 17}h52v26h-8v-4h-36v4h-8z`} fill="#efe6cb" stroke="#8d8468" />}
    </DevBoardFace>
  );
}
