import { edge, equipmentFace, Mark, Plug, ScrewBlock } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <Plug x={262} y={44} color="#1d2226" scale={1.55} />
    <path d="M46 4H134L142 18H176V70H142L134 84H46Z" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <path d="M146 19V69M156 18V70M166 18V70" stroke="#48525b" strokeWidth="3.5" />
    <ScrewBlock pins={some("center", "sleeve")} dir="left" fill="#55b98a" depth={48} pitch={32} />
    {/* Inner contact and ring instead of a printed polarity */}
    <circle cx="112" cy="28" r="7" fill="none" stroke="#5d6b78" strokeWidth="2.5" /><circle cx="112" cy="28" r="2.6" fill="#fff" />
    <circle cx="112" cy="60" r="7" fill="none" stroke="#fff" strokeWidth="2.5" />
    <Mark x={74} y={49} size={12}>?</Mark>
  </>
));
