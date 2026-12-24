import { Cable, edge, equipmentFace } from "../shared/drawing";

// Typical inline holder for a mini blade fuse, leads shortened.
export default equipmentFace(() => (
  <>
    <Cable w={9} color="#c22b23" d="M24 38H96" />
    <Cable w={9} color="#c22b23" d="M284 38H356" />
    <path d="M4 38H26M354 38H376" stroke="#e59a5f" strokeWidth="4" />
    <rect x="64" y="10" width="252" height="56" rx="12" fill="#1a1f24" stroke={edge} strokeWidth="2" />
    <rect x="150" y="2" width="80" height="72" rx="8" fill="#2b3137" stroke={edge} strokeWidth="2" />
    <rect x="166" y="16" width="48" height="34" rx="3" fill="#e3c13b" stroke="#8a7216" />
    <path d="M178 50V62M202 50V62" stroke="#c9ced3" strokeWidth="5" />
  </>
));
