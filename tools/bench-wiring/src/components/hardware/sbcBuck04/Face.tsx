import { Cable, edge, equipmentFace, Lead, LeadMark, Mark } from "../shared/drawing";

// Sealed housing at its published size with the three leads shortened.
export default equipmentFace(({ pin }) => (
  <>
    <Cable w={30} d="M306 215H180" />
    <Lead from={[180, 205]} pin={pin("IN+")} color="#d22f2a" />
    <Lead from={[180, 215]} pin={pin("GND")} color="#15181c" />
    <Lead from={[180, 225]} pin={pin("OUT+")} color="#e8c21c" />
    <LeadMark pin={pin("IN+")}>IN+</LeadMark>
    <LeadMark pin={pin("OUT+")} below>5V</LeadMark>
    <rect x="300" y="4" width="214" height="422" rx="16" fill="#23282d" stroke={edge} strokeWidth="2" />
    <rect x="324" y="34" width="166" height="362" rx="8" fill="#2c3238" stroke="#4b555e" />
    {[90, 130, 170, 210, 250, 290, 330].map((y) => <path key={y} d={`M340 ${y}H474`} stroke="#39434c" strokeWidth="8" />)}
    <Mark x={407} y={66} size={18} fill="#c7d0d8">DC-DC</Mark>
    <Mark x={407} y={378} size={16} fill="#c7d0d8">5V IP64</Mark>
  </>
));
