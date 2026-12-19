import { Cable, edge, equipmentFace, Lead, LeadMark, Mark } from "../shared/drawing";

export default equipmentFace(({ pin }) => (
  <>
    <Cable w={22} d="M370 126H414" />
    <rect x="1" y="1" width="376" height="250" rx="20" fill="#1b2025" stroke={edge} strokeWidth="2.5" />
    <Mark x={188} y={130} size={62}>5 V ⎓</Mark>
    <Mark x={188} y={174} size={28} fill="#ffcf83">? A</Mark>
    <Lead from={[412, 122]} pin={pin("+")} color="#d73b3b" />
    <Lead from={[412, 130]} pin={pin("-")} color="#15181c" />
    <LeadMark pin={pin("+")}>+</LeadMark>
    <LeadMark pin={pin("-")} below>−</LeadMark>
  </>
));
