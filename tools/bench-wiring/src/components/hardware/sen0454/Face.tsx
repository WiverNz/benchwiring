import { Cable, equipmentFace, Lead, LeadMark } from "../shared/drawing";

export default equipmentFace(({ pin }) => (
  <>
    <Cable w={28} d="M270 150H346" />
    <g transform="translate(-8.2 -14.4) scale(2.055)">
    <circle cx="76" cy="80" r="72" fill="#edeadf" stroke="#a7a393" strokeWidth="2" />
    {[45, 135, 225, 315].map((a) => (
      <path key={a} d="M-9 -72H9L7 -58H-7Z" fill="#c7c3b4" transform={`translate(76 80) rotate(${a})`} />
    ))}
    <circle cx="76" cy="17" r="4" fill="#8e8a7b" />
    <circle cx="76" cy="143" r="4" fill="#8e8a7b" />
    <circle cx="76" cy="80" r="47" fill="#14181c" stroke="#8a744a" strokeWidth="3" />
    <path d="M44 62Q54 44 74 42" stroke="#59646d" strokeWidth="5" fill="none" strokeLinecap="round" />
    {[58, 94].map((x) => (
      <g key={x}>
        <circle cx={x} cy="82" r="11" fill="#252b31" stroke="#48525b" />
        <circle cx={x} cy="82" r="6.5" fill="#d8dde1" stroke="#77828c" />
      </g>
    ))}
    </g>
    {(["V+", "GND", "COM", "NO", "NC"] as const).map((id, i) => (
      <g key={id}>
        <Lead from={[346, 140 + i * 5]} pin={pin(id)} color={["#d73b3b", "#15181c", "#2b6fd6", "#2fa65a", "#f2cf2c"][i]} />
      </g>
    ))}
    {(["V+", "GND", "COM", "NO", "NC"] as const).map((id, i) => (
      <LeadMark key={id} pin={pin(id)} below={i > 2}>{id}</LeadMark>
    ))}
  </>
));
