import { Cable, edge, equipmentFace, Lead, LeadMark, Mark } from "../shared/drawing";

export default equipmentFace(({ pin }) => (
  <>
    <Cable w={22} d="M84 80H150" />
    <Lead from={[84, 75]} pin={pin("1")} color="#15181c" />
    <Lead from={[84, 85]} pin={pin("2")} color="#15181c" />
    <LeadMark pin={pin("1")}>1</LeadMark>
    <LeadMark pin={pin("2")} below>2</LeadMark>
    <g transform="translate(-76.1 -15.7) scale(1.84)">
    <rect x="112" y="32" width="62" height="40" fill="#23282d" stroke={edge} strokeWidth="2" />
    <path d="M120 32V72M128 32V72M136 32V72M144 32V72M152 32V72M160 32V72M168 32V72" stroke="#56616b" strokeWidth="3" />
    <rect x="132" y="11" width="20" height="82" rx="3" fill="#2c3238" stroke="#77828c" strokeWidth="2" />
    <path d="M132 42H152M132 62H152" stroke="#77828c" />
    <rect x="172" y="15" width="18" height="74" rx="3" fill="#2c3238" stroke="#77828c" strokeWidth="2" />
    <rect x="168" y="27" width="6" height="50" fill="#090c0f" />
    <path d="M190 38H246V48H276V58H232L224 66H190Z" fill="#23282d" stroke={edge} strokeWidth="2" />
    <path d="M256 34H292V28H390Q396 28 396 34V70Q396 76 390 76H292V64H268L256 58Z" fill="#1b2025" stroke="#77828c" strokeWidth="2" />
    <path d="M296 36H388" stroke="#5f6b76" strokeWidth="4" />
    <circle cx="264" cy="50" r="6" fill="#9aa5af" stroke="#39424a" strokeWidth="2" />
    <Mark x={342} y={59} size={12} fill="#aeb9c3">PA FLOAT</Mark>
    <Mark x={122} y={84} size={8} fill="#8fa0b0">M16</Mark>
    </g>
  </>
));
