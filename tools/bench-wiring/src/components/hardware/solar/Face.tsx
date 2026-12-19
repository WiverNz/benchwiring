import { Cable, equipmentFace, Mark, Plug, Poles } from "../shared/drawing";

export default equipmentFace(({ pin, pins }) => (
  <>
    <Cable color="#f0592a" w={22} d="M540 14C700 -20 690 110 790 110" />
    <g transform="translate(-8 -24.7) scale(4.1 4.16)">
    <rect x="2" y="6" width="172" height="206" rx="10" fill="#4a545c" stroke="#b4bec6" strokeWidth="1" />
    <rect x="14" y="28" width="148" height="170" fill="#152a48" />
    <path
      d="M14 40H162M14 52H162M14 64H162M14 76H162M14 88H162M14 100H162M14 112H162M14 124H162M14 136H162M14 148H162M14 160H162M14 172H162M14 184H162"
      stroke="#38577f"
    />
    <path d="M51 28V198M88 28V198M125 28V198" stroke="#7e99b8" strokeWidth="1.5" />
    <path d="M14 28H92L40 198H14Z" fill="#fff" opacity=".07" />
    <circle cx="15" cy="18" r="5" fill="#111a22" stroke="#b4bec6" />
    <circle cx="161" cy="18" r="5" fill="#111a22" stroke="#b4bec6" />
    <Mark x={88} y={208} size={9}>P126 · 6 V · 2 W</Mark>
    </g>
    <Plug x={894} y={110} color="#1b2025" scale={1.1} />
    <Poles pins={pins} plug={pin("plug")} verify />
  </>
));
