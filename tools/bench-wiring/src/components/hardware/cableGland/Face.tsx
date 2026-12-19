import { edge, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <path d="M2 70H193" stroke="#3a444d" strokeWidth="40" opacity=".25" />
    <path d="M6 24H62V115H6Z" fill="#2a3037" stroke={edge} strokeWidth="2" />
    <path d="M14 24V115M22 24V115M30 24V115M38 24V115M46 24V115M54 24V115" stroke="#4e5963" strokeWidth="3" />
    <path d="M62 8H84V131H62Z" fill="#111519" stroke="#77828c" strokeWidth="2" />
    <path d="M84 3H116V136H84Z" fill="#2c333a" stroke={edge} strokeWidth="2" />
    <path d="M84 42H116M84 97H116" stroke="#56616b" strokeWidth="2" />
    <path d="M116 12H162Q186 18 190 40V99Q186 121 162 127H116Z" fill="#23292f" stroke={edge} strokeWidth="2" />
    <path d="M126 16V123M138 14V125M150 14V125" stroke="#48525b" strokeWidth="4" />
    <ellipse cx="189" cy="69.5" rx="4" ry="27" fill="#090c0f" />
    <Mark x={100} y={73} size={10} fill="#aeb9c3" turn={-90}>M16</Mark>
  </>
));
