import { Cable, edge, equipmentFace } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <Cable w={9} color="#c22b23" d="M24 38H80" />
    <Cable w={9} color="#c22b23" d="M300 38H356" />
    <path d="M4 38H26M354 38H376" stroke="#e59a5f" strokeWidth="4" />
    <rect x="64" y="8" width="252" height="60" rx="16" fill="#1a1f24" stroke={edge} strokeWidth="2" />
    <rect x="112" y="20" width="156" height="36" rx="6" fill="#cfdde6" fillOpacity=".85" stroke="#7d8b97" />
    <path d="M112 20H138V56H112ZM242 20H268V56H242Z" fill="#b9c3cb" stroke="#76828c" />
    <path d="M138 38C160 30 170 46 190 38S222 30 242 38" fill="none" stroke="#5d6871" strokeWidth="2" />
    <path d="M88 10V66M98 10V66M282 10V66M292 10V66" stroke="#48525b" strokeWidth="3" />
  </>
));
