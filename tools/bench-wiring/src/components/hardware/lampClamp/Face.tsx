import { edge, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <circle cx="112" cy="78" r="74" fill="#2a3037" stroke={edge} strokeWidth="3" />
    <circle cx="112" cy="78" r="50" fill="#141b22" stroke="#59636c" strokeWidth="3" />
    <path d="M70 140H154V232H360V276H110Q70 276 70 236Z" fill="#2a3037" stroke={edge} strokeWidth="3" />
    <path d="M70 230V396Q70 416 90 416H360V372H116V230Z" fill="#20262c" stroke={edge} strokeWidth="3" />
    <path d="M280 334V486" stroke="#aeb8c1" strokeWidth="22" />
    <path d="M268 350L292 360M268 430L292 440M268 446L292 456" stroke="#59636c" strokeWidth="3" />
    <rect x="232" y="318" width="96" height="18" rx="4" fill="#c7cdd2" stroke="#59636c" />
    <rect x="224" y="476" width="112" height="22" rx="10" fill="#15191d" stroke={edge} />
    <Mark x={112} y={84} size={20}>25</Mark>
  </>
));
