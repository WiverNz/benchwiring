import { gold, Mark, silver, type FaceProps } from "../shared/drawing";

export default function Face({ model: { w, h, pins } }: FaceProps) {
  const at = (id: string) => pins.find((p) => p.id === id)!;
  return (
    <>
      <rect width={w} height={h} rx="8" fill="#14181c" stroke="#ffffff45" strokeWidth="1.5" />
      {/* Camera socket with its latch. The triangle marks contact 1. */}
      <rect x="9" y="12" width="78" height="22" rx="2" fill="#e9e6da" stroke="#777" />
      <rect x="6" y="6" width="84" height="8" rx="2" fill="#2a2f35" stroke="#777" />
      <path d="M12 37l4 6h-8Z" fill="#fff" />
      <Mark x={56} y={44} size={7}>CAMERA</Mark>
      <rect x="14" y="47" width="68" height="34" rx="3" fill="url(#metal)" stroke="#d4d7da" />
      {["SD.CS", "SD.SCK", "SD.MISO", "SD.MOSI"].map((id) => <rect key={id} x={at(id).x - 5} y={at(id).y - 7} width="10" height="14" rx="1" fill={gold} />)}
      <Mark x={48} y={78} size={7} fill="#3c4247">microSD</Mark>
      {["D11", "D12"].map((id) => <circle key={id} cx={at(id).x} cy={at(id).y} r="5" fill="#141b22" stroke={gold} strokeWidth="3" />)}
      <circle cx="28" cy="89" r="4" fill={silver} stroke="#59636b" />
      <Mark x={40} y={91} size={6}>MIC</Mark>
      {/* The plug lies on the underside. */}
      <rect x="20" y="94" width="56" height="13" rx="2" fill="none" stroke={gold} strokeWidth="1.5" strokeDasharray="3 2" />
    </>
  );
}
