import { equipmentFace, Mark, Plug } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    {some("center", "sleeve").map((p) => <path key={p.id} d={`M${p.x} ${p.y}H70`} stroke="#c9a14a" strokeWidth="6" />)}
    <Plug x={158} y={32} color="#1d2226" scale={1.35} />
    <circle cx="36" cy="18" r="6" fill="#1a2631" stroke="#5d6b78" strokeWidth="2.5" /><circle cx="36" cy="18" r="2.4" fill="#fff" />
    <circle cx="36" cy="46" r="6" fill="#1a2631" stroke="#fff" strokeWidth="2.5" />
    <Mark x={76} y={36} size={9}>5.5×2.1</Mark>
  </>
));
