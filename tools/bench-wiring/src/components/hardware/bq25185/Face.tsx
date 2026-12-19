import { Board, Chip, equipmentFace, Jst, Mark, Pad, Parts } from "../shared/drawing";

export default equipmentFace(({ pin, some }) => {
  return (
    <Board w={290} h={246} fill="#15191d" r={16} holes={[[24, 24], [266, 24], [24, 222], [266, 222]]}>
      <rect x="112" y="-4" width="68" height="54" rx="10" fill="#c7cdd2" stroke="#6b757e" strokeWidth="2" />
      <rect x="122" y="0" width="48" height="15" rx="7" fill="#0b0f13" />
      <Mark x={74} y={18} size={11}>CHRG</Mark>
      <Mark x={218} y={18} size={11}>FAULT</Mark>
      <rect x="68" y="24" width="14" height="9" fill="#ffb04e" />
      <rect x="210" y="24" width="14" height="9" fill="#ff6757" />
      {some("TH", "VS", "IS", "S1", "S2", "CE").map((p) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x + 12} y={p.y + 4} size={10} anchor="start">{p.id}</Mark>
        </g>
      ))}
      {some("GND", "DCIN", "GND2", "LOAD2", "GND3", "BATT2").map((p, i) => (
        <g key={p.id}>
          <Pad x={p.x} y={p.y} />
          <Mark x={p.x - 19} y={p.y + 5} size={14}>{i % 2 ? "+" : "−"}</Mark>
        </g>
      ))}
      {["DCIN", "LOAD2", "BATT2"].map((id) => (
        <g key={id}>
          <path d={`M232 ${pin(id).y - 33}H215V${pin(id).y + 9}H232`} fill="none" stroke="#e8edf1" />
          <Mark x={227} y={pin(id).y - 12} size={10} turn={-90}>{id.replace("2", "")}</Mark>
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
