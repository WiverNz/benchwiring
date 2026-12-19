import { Board, Chip, equipmentFace, Jst, Mark, Pad, Parts } from "../shared/drawing";

export default equipmentFace(({ some }) => {
  const right = ["−", "+", "−", "+", "−", "+"];
  return (
    <Board w={290} h={246} fill="#15191d" r={16} holes={[[24, 24], [266, 24], [24, 222], [266, 222]]}>
      <rect x="112" y="-4" width="68" height="54" rx="10" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
      <rect x="122" y="0" width="48" height="15" rx="7" fill="#0b0f13" />
      <Mark x={74} y={18} size={11}>CHRG</Mark>
      <Mark x={218} y={18} size={11}>FAULT</Mark>
      <rect x="68" y="24" width="14" height="9" fill="#ffb04e" />
      <rect x="210" y="24" width="14" height="9" fill="#ff6757" />
      {["TH", "VS", "IS", "S1", "S2", "CE"].map((t, i) => (
        <g key={t}>
          <Pad x={18} y={56 + i * 26} />
          <Mark x={30} y={60 + i * 26} size={10} anchor="start">{t}</Mark>
        </g>
      ))}
      {right.map((t, i) => (
        <g key={i}>
          <Pad x={270} y={56 + i * 26} />
          <Mark x={251} y={61 + i * 26} size={14}>{t}</Mark>
        </g>
      ))}
      {["DCIN", "LOAD", "BATT"].map((t, i) => (
        <g key={t}>
          <path d={`M241 ${46 + i * 52}H224V${92 + i * 52}H241`} fill="none" stroke="#e8edf1" />
          <Mark x={236} y={69 + i * 52} size={10} turn={-90}>{t}</Mark>
        </g>
      ))}
      <Chip x={131} y={92} w={28} h={28} />
      <Parts at={[[80, 92], [80, 108], [176, 92], [176, 108], [100, 134], [186, 134]]} />
      <Mark x={102} y={160} size={13}>BATT</Mark>
      <Mark x={190} y={160} size={13}>LOAD</Mark>
      <Jst pins={some("BATT", "BATT-")} />
      <Jst pins={some("LOAD", "LOAD-")} />
      {some("BATT", "BATT-", "LOAD", "LOAD-").map((p, i) => (
        <Mark key={p.id} x={p.x} y={188} size={15}>{i % 2 ? "−" : "+"}</Mark>
      ))}
    </Board>
  );
});
