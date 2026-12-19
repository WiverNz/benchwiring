import { useId } from "react";
import type { FaceProps } from "../shared/drawing";
import { mm } from "../shared/pcb.ts";

export default function Face({ model: { w, h, size } }: FaceProps) {
  const id = useId();
  return (
    <>
      <defs>
        <pattern id={id} width={mm(5)} height={mm(5)} patternUnits="userSpaceOnUse">
          <path d={`M${mm(5)} 0H0V${mm(5)}`} fill="none" stroke="#ffffff1f" />
        </pattern>
      </defs>
      <rect width={w} height={h} rx={mm(1)} fill="#1f5a40" stroke="#bfe3d0" strokeWidth="3" />
      <rect width={w} height={h} rx={mm(1)} fill={`url(#${id})`} />
      <text x={w - 12} y={h - 12} textAnchor="end" fontSize="18" fontWeight="bold" fill="#d9efe4">
        {size!.mm.join(" × ")} mm
      </text>
    </>
  );
}
