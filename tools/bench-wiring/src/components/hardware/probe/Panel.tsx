import { ui } from "../../../i18n.ts";
import { txt, type PanelProps } from "../shared/panelDrawing";

export default function Panel({ d, s }: PanelProps) {
  const [x, y] = d.clipPosition || [152, 58];
  const ratio = s.ratio || (d.ratio || 10) + "X";
  return (
    <>
      <path
        d={`M4 24H181M112 24Q112 ${y} ${x - 26} ${y}`}
        stroke="#97adbb"
        strokeWidth="5"
        fill="none"
      />
      <path d="M140 21h34l14 3-14 3h-34Z" fill="#bac5cc" />
      <rect x="1" y="15" width="17" height="18" rx="2" fill="#c9d1d7" stroke="#66737e" />
      <path d="M4 19H13L10 24" stroke="#4d5861" strokeWidth="2" fill="none" />
      <rect x="17" y="12" width="13" height="24" rx="2" fill="#aab5bd" stroke="#66737e" />
      <path d="M21 13V35M24 13V35M27 13V35" stroke="#66737e" />
      <g transform={`translate(${x - 152} ${y - 58})`}>
        <path d="M132 52H154L159 55L145 58L159 61L154 64H132Z" fill="#bac5cc" />
        <rect
          x="121"
          y="51"
          width="18"
          height="14"
          rx="3"
          fill="#374a5a"
          stroke="#899eae"
        />
      </g>
      <path d="M34 12H145L166 24 145 36H34Z" fill="#455564" />
      <rect x="140" y="6" width="6" height="37" rx="2" fill="#a5b4bc" />
      <rect x="53" y="15" width="68" height="17" fill="#192534" rx="3" />
      {txt(64, 27, "1×", 10, "white")}
      {txt(110, 27, "10×", 10, "white")}
      <rect
        x={ratio === "10X" ? 87 : 75}
        y="17"
        width="12"
        height="13"
        rx="2"
        fill="#f5bc40"
      />
      {txt(x - 42, y + 4, ui("clip"), 9, "#8dacc2")}
    </>
  );
}
