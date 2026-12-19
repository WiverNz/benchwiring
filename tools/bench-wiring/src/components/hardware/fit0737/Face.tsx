import { edge, equipmentFace, Mark, ScrewBlock } from "../shared/drawing";

export default equipmentFace(({ some }) => (
  <>
    <rect x="2" y="38" width="62" height="52" fill="#d3d9de" stroke="#77828c" strokeWidth="2" />
    <path d="M22 46H34V57H22ZM22 71H34V82H22Z" fill="#2c343b" />
    <path d="M242 16H320V112H242Z" fill="#171b1f" stroke={edge} />
    <path d="M60 14Q60 6 70 6H238Q248 6 248 14V108L254 120H54L60 108Z" fill="#34322c" stroke="#77756b" strokeWidth="2" />
    <path d="M78 42H236V108H78Z" fill="#e8452c" />
    <path d="M92 18H236V42H78V32Z" fill="#14181c" />
    <Mark x={116} y={37} size={12}>TX</Mark>
    <Mark x={146} y={37} size={12}>RX</Mark>
    <circle cx="116" cy="23" r="3.5" fill="#6ce08b" />
    <circle cx="146" cy="23" r="3.5" fill="#ff6a58" />
    <Mark x={92} y={77} size={15} turn={90}>USB</Mark>
    <rect x="112" y="64" width="84" height="26" rx="13" fill="#14181c" />
    <path d="M116 77L136 68V86Z" fill="#e8452c" />
    <Mark x={166} y={82} size={14} fill="#ff6a50">485</Mark>
    {some("GND", "B", "A", "5V").map((p) => (
      <Mark key={p.id} x={234} y={p.y + (p.id === "B" ? 8 : p.id === "GND" ? 13 : p.id === "5V" ? -4 : 2)} size={12} anchor="end">{p.label}</Mark>
    ))}
    <path d="M254 36H304M254 64H304M254 92H304" stroke="#39424a" strokeWidth="2" />
    <ScrewBlock pins={some("GND", "B", "A", "5V")} dir="right" fill="#23282d" depth={72} pitch={28} />
  </>
));
