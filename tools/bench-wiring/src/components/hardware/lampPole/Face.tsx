import { edge, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <rect x="1" y="1" width="1888" height="156" rx="10" fill="#aeb8c1" stroke={edge} strokeWidth="2" />
    <path d="M8 30H1882" stroke="#eef1f3" strokeWidth="16" opacity=".8" />
    <path d="M8 136H1882" stroke="#7d8790" strokeWidth="14" opacity=".7" />
    <path d="M1 1L24 40L6 79L24 118L1 157M1889 1L1866 40L1884 79L1866 118L1889 157" stroke="#39434c" strokeWidth="4" fill="none" />
    <Mark x={945} y={92} size={36} fill="#39434c">25 mm</Mark>
  </>
));
