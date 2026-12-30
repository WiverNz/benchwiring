import type { FaceProps } from "./drawing";

export default function BankFace({ model: { pins, ports, w, h, name } }: FaceProps) {
  return <g fontFamily="sans-serif" fill="#ecf8ee">
    <rect width={w} height={h} rx="9" fill="#145351" stroke="#092e32" strokeWidth="2" />
    <text x="12" y="21" fontWeight="bold" fontSize={Math.min(15, (w-20)/name.length*1.52)}>{name}</text>
    {ports?.map((port, i) => <g key={port.name} transform={`translate(0 ${69 + 53*i})`}>
      <rect x="6" y="-35" width={w-12} height="48" rx="5" fill="#0b333b" />
      <text x="10" y="-7" fill="#ffda88" fontSize="11">{port.name}</text>
    </g>)}
    {pins.map(p => <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
      <text textAnchor="middle" y="-17" fontSize={p.label.length > 4 ? 7 : 9}>{p.label}</text>
      <rect x="-10" y="-10" width="20" height="20" rx="3"
        fill={p.contact === "screw" ? "#448bc3" : p.form?.startsWith("JST") ? "#eeeae0" : p.volts === 0 ? "#0f1015" : "#596566"}/>
      <circle r="7" fill={p.contact === "screw" ? "#b7c8ce" : "#151b1c"} stroke="#d3b77b" strokeWidth={p.contact === "pad" ? 4 : 1}/>
      {p.usb && <rect x="-12" y="-7" width="24" height="14" rx="6" fill="#141820" stroke="#c3d2db" strokeWidth="2"/>}
      {p.contact === "screw" && <path d="M-5 5L5 -5" stroke="#354254" strokeWidth="2"/>}
    </g>)}
  </g>;
}
