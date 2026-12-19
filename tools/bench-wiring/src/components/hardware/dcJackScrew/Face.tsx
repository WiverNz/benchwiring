import { edge, equipmentFace, Mark, ScrewBlock, silver } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <rect x="2" y="28" width="22" height="32" rx="3" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
    <path d="M16 22H74L84 18H142L150 4H194V84H150L142 70H84L74 66H16Z" fill="#1d2226" stroke={edge} strokeWidth="2" />
    <path d="M84 19V69M95 18V70M106 17V71M117 17V71M128 16V72M139 14V74" stroke="#48525b" strokeWidth="3.5" />
    <rect x="4" y="33" width="13" height="22" rx="6" fill="#080b0e" />
    <path d="M4 44H16" stroke={silver} strokeWidth="4" />
    <ScrewBlock pins={some("+", "-")} dir="right" fill="#55b98a" depth={48} pitch={32} />
    <Mark x={172} y={34} size={18}>+</Mark>
    <Mark x={172} y={65} size={18}>−</Mark>
    <Mark x={44} y={48} size={10} fill="#b9c4ce">5.5×2.1</Mark>
  </>
));
