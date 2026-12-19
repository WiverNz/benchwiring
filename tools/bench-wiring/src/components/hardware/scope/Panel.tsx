import { ui } from "../../../i18n.ts";
import { ScopeScreen } from "../../../Expected";
import { colors } from "../../../controls.ts";
import { ink, txt, knob, number, type PanelProps } from "../shared/panelDrawing";
import { panel } from "./panel.ts";

export default function Panel({ s, paint, output: shown }: PanelProps) {
  const output = shown?.kind === "scope" ? shown : undefined;
  const k = panel.controls;
  const key = (id: string, label: string, fill = paint) => {
    const { x, y, w, h } = k[id];
    return (
      <g key={id}>
        <rect
          x={x - w / 2}
          y={y - h / 2 + 2}
          width={w}
          height={h}
          rx="6"
          fill="#84919a"
        />
        <rect
          x={x - w / 2}
          y={y - h / 2}
          width={w}
          height={h}
          rx="6"
          fill={fill}
          stroke="#747f87"
          strokeWidth="1.6"
        />
        {label.split("/").map((l, i, a) => (
          <g key={i}>{txt(x, y + 4 + (i - (a.length - 1) / 2) * 12, l, 12)}</g>
        ))}
      </g>
    );
  };
  const source = s.trigger || "";
  const enabled = (i: number) => s["channel" + i] === "on";
  const run =
    s.runStop === "running"
      ? "#10854a"
      : s.runStop === "stopped"
        ? "#bd3434"
        : ink;
  return (
    <>
      <rect x="68" y="602" width="172" height="70" rx="8" fill={paint} />
      <rect x="872" y="602" width="172" height="70" rx="8" fill={paint} />
      <rect
        x="2"
        y="8"
        width="1120"
        height="621"
        rx="15"
        fill={paint}
        stroke="#bbc1c3"
        strokeWidth="4"
      />
      <rect
        x="16"
        y="18"
        width="595"
        height="34"
        rx="6"
        stroke="#bbc2c8"
        fill="#eee"
      />
      {txt(65, 44, "RIGOL", 25, "#12358a", 900)}
      {txt(167, 44, "DHO814", 24)}
      {txt(358, 44, "100 MHz   DIGITAL OSCILLOSCOPE   1.25GSa/s", 12)}
      {txt(540, 44, "12bit   UltraVision III", 12)}
      <rect x="17" y="60" width="730" height="428" rx="12" fill="#222729" />
      <rect
        x="50"
        y="83"
        width="664"
        height="369"
        fill="#0c121c"
        stroke="#46535a"
        strokeWidth="5"
      />
      {output ? (
        <g transform="translate(50 83)">
          <ScopeScreen p={output} s={s} />
        </g>
      ) : (
        <>
          <rect x="54" y="87" width="656" height="36" fill="#2b3844" />
          {txt(
            106,
            111,
            s.screen === "square" ? ui("EXPECTED") : ui("PREVIEW"),
            14,
            "#7cebd6",
          )}
          {txt(
            226,
            111,
            number(s.timebase || ui("Time / div"), 14),
            16,
            "white",
          )}
          {txt(
            433,
            111,
            number(
              [source, s.slope, s.level].filter(Boolean).join("  ") ||
                ui("Trigger"),
              26,
            ),
            16,
            "#fbdc87",
          )}
          {txt(632, 111, ui(s.runStop || "-").toUpperCase(), 17, "#9fefcb")}
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={`M${64 + i * 50} 139v240${i < 9 ? " M64 " + (139 + i * 30) + "h500" : ""}`}
              stroke="#334454"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
          ))}
          <path
            d="M64 259h500M314 139v240"
            stroke="#5d6871"
            strokeWidth="1.5"
          />
          {s.screen === "square" && (
            <path
              d="M64 329h42v-140h96v140h96v-140h96v140h96v-140h74"
              stroke={colors[0]}
              fill="none"
              strokeWidth="4"
            />
          )}
          <rect x="574" y="134" width="131" height="245" fill="#24313e" />
          {txt(640, 163, ui("TARGET"), 16, "#d1e0ee")}
          {colors.map((color, i) => (
            <g key={color}>
              {txt(
                639,
                196 + i * 35,
                "CH" + (i + 1) + "  " + (s["ratio" + (i + 1)] || "-"),
                17,
                color,
              )}
              <rect
                x={114 + i * 74}
                y="401"
                width="71"
                height="42"
                stroke={color}
                strokeWidth={enabled(i + 1) ? 3 : 1}
                fill="#253441"
              />
              {txt(
                149 + i * 74,
                416,
                i + 1 + "   " + ui(s["channel" + (i + 1)] || "-"),
                12,
                color,
              )}
              {txt(
                149 + i * 74,
                434,
                number(s["scale" + (i + 1)] || "-", 10),
                12,
                color,
              )}
            </g>
          ))}
          {txt(
            555,
            429,
            s.measure
              ? number(ui("Target") + " · " + s.measure, 26)
              : s.screen === "square"
                ? ui("EXPECTED · NOT LIVE")
                : ui("Illustration • no data"),
            16,
            "#bfd1dc",
          )}
        </>
      )}
      <g stroke="#8895a0" strokeWidth="2" fill="#ecf0f3">
        <rect x="761" y="23" width="86" height="152" rx="6" />
        <path d="M762 179H908V209L928 228V332L913 348V483H762Z" />
        <path d="M914 179H1040V326L1049 340V370L1035 382V483H915V382L905 366V344L933 325V227L914 207Z" />
        <rect x="1045" y="178" width="60" height="305" rx="6" />
      </g>
      {knob(813, 70, 23, paint)}
      {knob(813, 151, 23, paint)}
      {txt(772, 43, "1")}
      {txt(772, 122, "2")}
      {txt(814, 105, "Intensity", 10)}
      {key("measure", "Measure")}
      {key("cursor", "Cursor")}
      {key("analyse", "Analyse")}
      <g fill={paint} stroke="#82888e" strokeWidth="3">
        <path d="M915 89L940 36H986L962 89Z" />
        <path d="M1027 36H1075L1098 89H1051Z" />
        <path d="M986 61H1027L1044 93L1031 105H981L969 94Z" />
        <path d="M919 100H961L987 129H938Z" />
        <path d="M1049 100H1096L1076 129H1026Z" />
      </g>
      {txt(952, 65, "SINGLE", 12, s.runStop === "armed" ? "#088c58" : ink)}
      {txt(1063, 56, "RUN", 12, run)}
      {txt(1063, 70, "STOP", 12, run)}
      {txt(1006, 86, "AUTO", 13)}
      {txt(951, 118, "DEFAULT", 11)}
      {txt(1062, 118, "CLEAR", 11)}
      {key("lock", "Touch/Lock")}
      {key("quick", "Quick")}
      {txt(804, 202, "↕ POSITION", 11)}
      {txt(953, 195, "◁ POSITION ▷", 10)}
      {knob(885, 218, 23, paint)}
      {knob(983, 218, 23, paint)}
      {colors.map((color, i) => (
        <g key={i}>
          {key("channel" + (i + 1), "", enabled(i + 1) ? "#384148" : "#dadfe2")}
          {txt(
            810,
            242 + i * 40,
            String(i + 1),
            20,
            enabled(i + 1) ? color : ink,
          )}
        </g>
      ))}
      {key("math", "Math")}
      {key("ref", "Ref")}
      {key("menu", "Menu")}
      {key("navigate", "Navigate")}
      <g transform="translate(912 273) rotate(90)">
        {txt(0, 0, "Vertical", 14)}
      </g>
      <g transform="translate(1026 270) rotate(90)">
        {txt(0, 0, "Horizontal", 14)}
      </g>
      {["◀", "■", "▶"].map((t, i) => (
        <g key={t}>
          <circle
            cx={933 + i * 46}
            cy="355"
            r="18"
            stroke="#66717b"
            fill={paint}
          />
          {txt(933 + i * 46, 362, t, 18)}
        </g>
      ))}
      {txt(875, 437, "↕ SCALE", 11)}
      {txt(947, 395, "◁ SCALE ▷", 11)}
      {knob(813, 438, 34, paint)}
      {knob(983, 438, 34, paint)}
      {txt(812, 477, "V         mV")}
      {txt(983, 477, "s           ns")}
      {key("trigger", "Trigger")}
      {txt(1075, 262, "↕ LEVEL", 11)}
      {txt(1051, 278, "50%", 9)}
      {knob(1075, 295, 24, paint)}
      {txt(1074, 333, "V      mV", 10)}
      {key("slope", "Slope")}
      {key("force", "Force")}
      {txt(1074, 478, "Trigger", 15)}
      <rect
        x="104"
        y="498"
        width="1001"
        height="120"
        rx="8"
        fill="#e1e5e6"
        stroke="#abb4ba"
        strokeWidth="3"
      />
      <rect
        x="41"
        y="511"
        width="43"
        height="84"
        rx="13"
        fill="#7e8d96"
        stroke="#344653"
        strokeWidth="3"
      />
      <rect x="58" y="524" width="8" height="55" rx="4" fill="#55e4b7" />
      <rect
        x="123"
        y="526"
        width="21"
        height="51"
        fill="#27333d"
        stroke="#abb0b5"
        strokeWidth="4"
      />
      <path d="M136 532v38" stroke="#efefef" strokeWidth="5" />
      {txt(134, 602, "USB")}
      {Array.from({ length: 126 }, (_, i) => (
        <circle
          key={i}
          cx={176 + (i % 21) * 15}
          cy={517 + Math.floor(i / 21) * 16}
          r={7 - (i % 21) * 0.21}
          fill="#a5aeb4"
        />
      ))}
      {colors.map((color, i) => (
        <g key={color} transform={`translate(${562 + 145 * i} 558)`}>
          <path
            d="M-46 0L-34 -50H34L46 0L34 50H-34Z"
            fill={paint}
            stroke="#9fa9b1"
            strokeWidth="3"
          />
          <path d="M-66 -51h22l-5 41Z" fill={color} />
          {txt(-54, -36, "" + (i + 1), 15)}
          <circle r="23" fill={paint} stroke="#57636e" strokeWidth="4" />
          <circle r="15" fill="#fcfcf7" stroke="#8593a2" strokeWidth="3" />
          <circle r="5" fill="#b88038" />
        </g>
      ))}
      <rect x="1073" y="516" width="21" height="85" fill="#495560" />
      {[538, 578].map((y) => (
        <rect key={y} x="1080" y={y - 15} width="8" height="30" fill={paint} />
      ))}
      <path
        d="M1046 536h6v-10h8v10h6M1056 569v8m-10 0h20m-16 5h12m-9 5h6"
        stroke="#405061"
        fill="none"
        strokeWidth="2"
      />
    </>
  );
}
