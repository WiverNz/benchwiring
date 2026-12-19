import { Cable, equipmentFace } from "../shared/drawing";

export default equipmentFace(() => (
  <>
    <Cable w={14} color="#b3261e" d="M240 32C280 32 262 14 284 18S302 32 330 32" />
    <path d="M2 32H74" stroke="#8f9aa4" strokeWidth="23" />
    <path d="M10 24H70M10 40H70" stroke="#e6ecf1" strokeWidth="3" />
    <path d="M72 6H236L250 18V46L236 58H72Z" fill="#b3261e" stroke="#64120d" strokeWidth="2" />
    <path d="M196 10V54M208 10V54M220 10V54" stroke="#7d1812" strokeWidth="4" />
    <circle cx="120" cy="32" r="13" fill="#4d0f0b" stroke="#e0827b" />
    <path d="M328 20H520L600 27V37L520 44H328Z" fill="#b3261e" stroke="#64120d" strokeWidth="2" />
    <path d="M344 10H366V54H344Z" fill="#8e1e17" stroke="#64120d" />
    <path d="M600 32H628Q636 32 634 40Q628 46 622 40" fill="none" stroke="#d9a441" strokeWidth="4" />
  </>
));
