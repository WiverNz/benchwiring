import { edge, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <path d="M4 60Q4 4 60 4H342V186H206Q186 186 186 206V342H4Z" fill="#2a3037" stroke={edge} strokeWidth="3" />
    <path d="M300 4V186M4 300H186" stroke="#59636c" strokeWidth="10" />
    <path d="M40 330V84Q40 40 84 40H330" stroke="#59636c" strokeWidth="6" fill="none" />
    <circle cx="95" cy="95" r="20" fill="#aeb8c1" stroke="#39424a" strokeWidth="3" />
    <path d="M85 95H105M95 85V105" stroke="#48525b" strokeWidth="4" />
    <Mark x={236} y={110} size={24}>90°</Mark>
  </>
));
