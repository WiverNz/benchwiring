import { local, ui, technical, num } from "./i18n.ts";
import {
  ScopeScreen,
  MeterScreen,
  expectedText,
  criterion,
  rangeLabel,
  SoundMark,
  ContinuityIndicator,
} from "./Expected";
import {
  activeOutput,
  outputDevice,
  type Output,
  type Scope,
  type Reading,
} from "./outputs.ts";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useId, useState, useRef } from "react";
import {
  colors,
  control,
  dial,
  panels,
  type Settings,
  modeForDial,
} from "./controls.ts";
import type { Device, Mode, Step, Diagram } from "./model.ts";

const ink = "#162432";
function txt(
  x: number,
  y: number,
  text: string,
  size = 12,
  fill = ink,
  weight = 600,
) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={fill}
      fontSize={size}
      fontWeight={weight}
    >
      {text}
    </text>
  );
}
// One bold LCD line, shrunk to the 250-unit display width.
function fit(y: number, text: string, max: number, fill: string) {
  return txt(252, y, text, Math.min(max, 400 / Math.max(1, text.length)), fill, 800);
}
function knob(x: number, y: number, r: number, paint: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 2} cx="2" cy="4" fill="#758294" opacity=".55" />
      <circle r={r} fill={paint} stroke="#b0b7bc" />
      <circle
        r={r - 3}
        stroke="#c4cbd0"
        strokeDasharray="2 4"
        strokeWidth="5"
        fill="none"
      />
      <circle r={r - 6} fill={paint} stroke="white" />
    </g>
  );
}
const number = (n: string, size: number) =>
  n.length > size ? n.slice(0, size - 1) + "…" : n;
function Rigol({
  s,
  paint,
  output,
}: {
  s: Settings;
  paint: string;
  output?: Scope;
}) {
  const k = panels.scope.controls;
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
const dialMode: Record<Mode, string> = {
  off: "off",
  resistance: "ohms",
  continuity: "continuity",
  voltage: "dc",
  current: "",
  frequency: "hz",
};
// PeakTech 4390 front, after the 09/2021 manual and photographs of the bench
// unit: light cyan holster, grey plate, grey-green LCD with 62-segment bar
// graph, blue key cross, Range/Select, grey selector and 10A/µA mA/COM/VΩHz.
const lcd = "#c2c6bb",
  lcdInk = "#1f251f",
  dialBlue = "#1d63b4",
  dialBlack = "#1b1d20",
  dialSelected = "#d4480f";
const blueDetents = new Set(["dc", "ac", "ohms", "continuity", "uA", "mA", "10A"]);
const detentText: Record<string, string> = { ac: "V~" };
function Meter({
  d,
  s,
  paint,
  output,
  pending,
}: {
  d: Device;
  s: Settings;
  paint: string;
  output?: Reading;
  pending?: Reading;
}) {
  const selected = s.dial ?? dialMode[d.mode || "off"];
  const angle = dial.find((a) => a[0] === selected)?.[2];
  const label =
    (
      {
        off: "OFF",
        bottomOff: "OFF",
        dc: "V DC",
        ac: "V AC",
        ohms: "Ω",
        continuity: "• )))",
        cap: "F",
        temp: "TEMP",
        hz: "Hz",
      } as Settings
    )[selected] ||
    selected ||
    ui("CHECK A");
  const value = s.display || label;
  // Before the result stage the LCD keeps the mode and adds what to expect.
  const expect = !s.display ? pending : undefined;
  const ranging = rangeLabel(selected, s.range);
  return (
    <>
      <path
        d="M92 10 Q250 -4 407 10Q443 13 443 49L436 393L440 750Q439 778 403 788Q250 827 97 788Q60 779 60 750L64 392L60 49Q60 14 92 10"
        fill="#2a9be0"
        stroke="#1676bd"
        strokeWidth="5"
      />
      <path
        d="M92 45Q250 16 411 45L404 744Q250 766 96 744Z"
        stroke="#c4c8cc"
        strokeWidth="6"
        fill="#e3e5e7"
      />
      <path
        d="M97 49Q250 23 408 49L407 259H98Z"
        fill="#d3d6d9"
        stroke="#b9bdc1"
        strokeWidth="2"
      />
      <text
        x="112"
        y="72"
        fontSize="21"
        fontWeight="900"
        fontStyle="italic"
        fill="#1f5fae"
      >
        PeakTech®
      </text>
      {txt(328, 72, "4390 USB DMM", 18, "#2860a8", 700)}
      <rect
        x="117"
        y="78"
        width="270"
        height="169"
        rx="6"
        fill={lcd}
        stroke="#8b9187"
        strokeWidth="4"
      />
      {output ? (
        <g transform="translate(117 78)">
          <MeterScreen p={output} range={ranging} />
        </g>
      ) : (
        <>
          {ranging && (
            <text x="126" y="100" fontSize="14" fontWeight="800" fill={lcdInk}>
              {ranging}
            </text>
          )}
          <text
            x="379"
            y="100"
            fontSize="13"
            fontWeight="600"
            textAnchor="end"
            fill={lcdInk}
          >
            {s.display ? ui("EXPECTED · NOT LIVE") : ui("PREVIEW · SELECTOR")}
          </text>
          {selected === "continuity" && !s.display ? (
            <SoundMark
              x={229}
              y={expect ? 137 : 160}
              s={expect ? 2 : 2.8}
              color={lcdInk}
            />
          ) : (
            txt(
              252,
              expect ? 150 : 178,
              number(value, 17),
              Math.min(expect ? 40 : 64, 405 / value.length),
              lcdInk,
            )
          )}
          {expect ? (
            <>
              {fit(
                194,
                ui(
                  "Expected {0}",
                  (expect.state ? "" : "≈ ") + expectedText(expect),
                ),
                30,
                lcdInk,
              )}
              {fit(232, criterion(expect), 22, lcdInk)}
            </>
          ) : (
            txt(252, 207, s.display ? label : "", 20, lcdInk)
          )}
          {!expect &&
            Array.from({ length: 62 }, (_, i) => (
              <path
                key={i}
                d={`M${129 + i * 4} 230v-${i % 10 ? 5 : 12}`}
                stroke={lcdInk}
                strokeWidth="2"
              />
            ))}
          {!expect &&
            txt(
              252,
              244,
              "0         10         20         30         40         50         60",
              10,
              lcdInk,
            )}
        </>
      )}
      {["Hz/Duty", "Rel/USB", "Max/Min", "Hold/Light"].map((t, i) => {
        const [x, y] = [
          [179, 306],
          [217, 340],
          [179, 376],
          [140, 340],
        ][i];
        const [top, bottom] = t.split("/");
        return (
          <g key={t}>
            <path
              transform={`rotate(${i * 90} 179 340)`}
              d="M147 297Q179 270 211 297L183 326Q179 330 175 326Z"
              fill="#1f7fd1"
              stroke="#0f5ea8"
              strokeWidth="3"
            />
            {txt(x, y - 4, top, 12, "white")}
            <path d={`M${x - 13} ${y}h26`} stroke="white" strokeWidth="1.3" />
            {txt(x, y + 11, bottom, 12, "white")}
          </g>
        );
      })}
      {["Range", "Select"].map((t, i) => (
        <g key={t} transform={`translate(${286 + i * 72} 315) rotate(45)`}>
          <ellipse
            rx="27"
            ry="17"
            fill={i ? "#f6a314" : "#3a74d6"}
            stroke={i ? "#d9b57a" : "#9fb3d8"}
            strokeWidth="3"
          />
          <text
            y="5"
            textAnchor="middle"
            fontSize="14"
            fontStyle="italic"
            fill="white"
          >
            {t}
          </text>
        </g>
      ))}
      <circle cx="292" cy="513" r="97" fill="#b7bcc0" opacity=".55" />
      <circle
        cx="290"
        cy="510"
        r="93"
        fill="#e2e5e7"
        stroke="#aeb3b7"
        strokeWidth="3"
      />
      {dial.map(([id, text, a]) => {
        const p = panels.meter.controls["dial." + id];
        const color =
          selected === id
            ? dialSelected
            : blueDetents.has(id)
              ? dialBlue
              : dialBlack;
        if (id === "continuity")
          return (
            <g key={id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={selected === id ? 6 : 3.5}
                fill={color}
              />
              <SoundMark x={p.x - 54} y={p.y + 1} s={0.95} color={color} diode />
            </g>
          );
        return (
          <g key={id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={selected === id ? 6 : 3.5}
              fill={color}
            />
            <text
              x={p.x + (a < -15 ? -16 : 0)}
              y={p.y + (a < -140 ? 18 : a < -55 ? 5 : -13)}
              textAnchor={a < -15 ? "end" : "middle"}
              fontSize={id === "ohms" ? 19 : 14}
              fontWeight="bold"
              fontStyle={blueDetents.has(id) && id !== "ohms" ? "italic" : undefined}
              fill={color}
            >
              {detentText[id] ?? text}
              {["10A", "mA", "uA"].includes(id) ? " ≂" : ""}
            </text>
          </g>
        );
      })}
      {angle !== undefined && (
        <g transform={`rotate(${angle} 290 510)`}>
          <rect
            x="277"
            y="425"
            width="36"
            height="174"
            rx="14"
            fill="#6b737c"
            opacity=".3"
          />
          <rect
            x="274"
            y="421"
            width="32"
            height="178"
            rx="14"
            fill="#cfd3d6"
            stroke="#a1a8ae"
            strokeWidth="2"
          />
          <circle cx="290" cy="440" r="7" fill="#eceeef" stroke="#8b929a" strokeWidth="2" />
        </g>
      )}
      <text x="106" y="619" fontSize="15" fontWeight="bold" fill={dialBlack}>
        TRUE RMS
      </text>
      <text x="106" y="637" fontSize="12.5" fontWeight="bold" fill={dialBlack}>
        AUTO POWER OFF
      </text>
      {["10A", "µA/mA", "COM", "VΩHz⊣⊢"].map((id, i) => (
        <g key={id}>
          {txt(127 + i * 83, 657, id, 15, i === 3 ? "#d3222c" : dialBlack, 800)}
          <circle
            cx={127 + i * 83}
            cy="693"
            r="23"
            fill="#191c24"
            stroke={i === 2 ? "#131619" : "#c51f26"}
            strokeWidth="6"
          />
          <circle
            cx={127 + i * 83}
            cy="693"
            r="12"
            fill="black"
            stroke="#656975"
            strokeWidth="2"
          />
          {s[["10A", "mA", "COM", "VΩ"][i]] === "plugged" && (
            <g transform={`translate(${127 + i * 83} 693)`}>
              <path
                d="M0 0v107"
                stroke={i === 2 ? "#23232a" : "#e42b32"}
                strokeWidth="9"
              />
              <rect
                x="-14"
                y="-13"
                width="28"
                height="57"
                rx="11"
                fill={i === 2 ? "#222633" : "#cb1929"}
                stroke="#93969d"
                strokeWidth="2"
              />
            </g>
          )}
        </g>
      ))}
      {[
        [168, 690, "!"],
        [251, 690, "!"],
        [335, 668, "ϟ"],
        [335, 698, "!"],
      ].map(([x, y, mark]) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <path d="M0 -9L9 7H-9Z" fill="#f4d23c" stroke="#c0281f" strokeWidth="1.6" />
          {txt(0, 5, mark as string, 9, "#c0281f", 800)}
        </g>
      ))}
      {txt(258, 643, "+  [ T ]  −", 13, dialBlack)}
      {txt(128, 730, "FUSED", 11, dialBlack)}
      {txt(128, 742, "10A≂ MAX.", 10, dialBlack)}
      {txt(211, 730, "FUSED", 11, dialBlack)}
      {txt(211, 742, "600mA≂ MAX", 10, dialBlack)}
      {txt(345, 730, "600V≂ MAX", 11, dialBlack)}
      {txt(345, 742, "CAT III 600V", 10, dialBlack)}
    </>
  );
}
function Probe({
  ratio,
  clip = [152, 58],
}: {
  ratio: string;
  clip?: number[];
}) {
  const [x, y] = clip;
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
export function panelState(x: Device, d: Diagram, index: number, n: number) {
  const settings = { ...x.settings };
  const step = d.steps[index];
  if (!step) return { s: settings };
  // Each guide step can be opened directly. Replay scope/probe targets and explicit meter plugs,
  // never the leads or a previous meter reading.
  for (let i = 0; i <= index; i++) {
    const s = d.steps[i];
    if (i === index && x.type === "meter" && s.meter === x.id)
      settings.dial =
        x.settings?.dial && modeForDial(x.settings.dial) === s.mode
          ? x.settings.dial
          : dialMode[s.mode!];
    const actions = s.actions || [];
    for (const a of i === index ? actions.slice(0, n + 1) : actions) {
      if (
        a.device !== x.id ||
        (i < index && a.control === "screen" && s.preview)
      )
        continue;
      if (
        x.type === "meter" &&
        i < index &&
        !["10A", "mA", "COM", "VΩ"].includes(a.control)
      )
        continue;
      if (x.type === "scope" && a.control === "single")
        settings.runStop = "armed";
      if (a.control.startsWith("dial.")) settings.dial = a.control.slice(5);
      if (a.value) settings[a.control] = a.value;
    }
  }
  // Explicit local panel targets take precedence over settings replayed from earlier steps.
  const override = step.layout?.devices?.find((change) => change.id === x.id);
  if (override?.settings) Object.assign(settings, override.settings);
  if (override?.ratio) settings.ratio = override.ratio + "X";
  if (x.type === "meter") {
    if (step.meter === x.id && step.preview?.kind === "meter") {
      settings.dial = step.preview.dial;
      delete settings.display;
      const red =
        step.preview.dial === "10A"
          ? "10A"
          : step.mode === "current"
            ? "mA"
            : "VΩ";
      for (const pin of ["10A", "mA", "VΩ"])
        if (pin !== red) delete settings[pin];
    }
    for (const wire of d.wires.filter(
      (w) => w.kind === "circuit" || step.leads.includes(w.id),
    )) {
      for (const k of [wire.from, wire.to])
        if (k.startsWith(x.id + ":")) settings[k.split(":")[1]] = "plugged";
    }
  }
  const output =
    x.id === outputDevice(step) ? activeOutput(step, n) : undefined;
  if (!output && step.preview?.kind === "scope" && step.preview.device === x.id)
    delete settings.screen;

  if (output?.kind === "scope") {
    for (let i = 1; i <= 4; i++)
      settings["channel" + i] = output.channels.some((c) => c.channel === i)
        ? "on"
        : "off";
    for (const c of output.channels)
      settings["scale" + c.channel] = c.vDiv + " V/div";
    settings.timebase = output.timeDiv + " s/div";
    if (output.trigger) {
      settings.trigger = "CH" + output.trigger.source;
      settings.slope = output.trigger.edge;
      settings.level = output.trigger.level + " V";
    }
  }
  // Before its result stage, the step's meter still shows what to expect.
  const pending =
    !output && step.meter === x.id && step.preview?.kind === "meter"
      ? step.preview
      : undefined;
  return { s: settings, output, pending };
}
export function Instrument({
  d,
  s,
  output,
  pending,
  active,
}: {
  d: Device;
  s: Settings;
  output?: Output;
  pending?: Reading;
  active?: string;
}) {
  const panel = panels[d.type],
    id = useId(),
    paint = `url(#${id})`;
  const current = control(d.type, active || "");
  const moveClip = d.clipPosition
    ? `translate(${d.clipPosition[0] - 152} ${d.clipPosition[1] - 58})`
    : undefined;
  return (
    <g fontFamily="Arial,sans-serif">
      <defs>
        <linearGradient id={id} x1="0" x2="0.68" y1="0" y2="1">
          <stop stopColor="#fafafa" />
          <stop offset=".48" stopColor="#e9e9ea" />
          <stop offset=".75" stopColor="#fdfdfd" />
          <stop offset="1" stopColor="#b9c0c6" />
        </linearGradient>
      </defs>
      {d.type === "scope" ? (
        <Rigol
          output={output?.kind === "scope" ? output : undefined}
          s={s}
          paint={paint}
        />
      ) : d.type === "meter" ? (
        <Meter
          output={output?.kind === "meter" ? output : undefined}
          pending={pending}
          d={d}
          s={s}
          paint={paint}
        />
      ) : (
        <Probe clip={d.clipPosition} ratio={s.ratio || (d.ratio || 10) + "X"} />
      )}
      {Object.entries(panel.controls).map(([key, t]) =>
        /^scale\d$/.test(key) ? null : (
          <rect
            key={key}
            data-control={key}
            transform={key === "clip" ? moveClip : undefined}
            data-device={d.id}
            x={t.x - t.w / 2}
            y={t.y - t.h / 2}
            width={t.w}
            height={t.h}
            rx={4}
            fill="transparent"
          >
            <title>
              {technical(t.label)}
              {s[key] ? " · " + ui(s[key]) : ""}
            </title>
          </rect>
        ),
      )}
      {current &&
        [10, 5].map((w, i) => (
          <rect
            key={i}
            data-focus={active}
            transform={active === "clip" ? moveClip : undefined}
            pointerEvents="none"
            x={current.x - current.w / 2 - 4}
            y={current.y - current.h / 2 - 4}
            width={current.w + 8}
            height={current.h + 8}
            fill="none"
            stroke={i ? "#ff7b13" : "#652509"}
            strokeWidth={d.type === "probe" ? w / 3 : w}
            rx={8}
          />
        ))}
    </g>
  );
}
export function Lens({
  d,
  s,
  output,
  pending,
  active,
  choose,
  full = false,
}: {
  d: Device;
  s: Settings;
  output?: Output;
  pending?: Reading;
  active?: string;
  choose?: (key: string) => void;
  full?: boolean;
}) {
  const [toggle, set] = useState(false);
  const panel = panels[d.type],
    t = control(d.type, active || "");
  const detail = t && (full ? toggle : !toggle);
  const wholeDial = d.type === "meter" && !!active?.startsWith("dial");
  const w = wholeDial && detail
    ? 400
    : detail
    ? Math.min(
        panel.w,
        Math.max(
          d.type === "scope" ? 284 : d.type === "probe" ? 98 : 206,
          t.w * 1.35,
          t.h * 1.85,
        ),
      )
    : panel.w;
  const h = detail ? Math.min(panel.h, w * 0.66) : panel.h;
  const [fx, fy] = wholeDial ? [262, 505] : [t?.x ?? 0, t?.y ?? 0];
  const x = detail ? Math.max(0, Math.min(panel.w - w, fx - w / 2)) : 0;
  const y = detail ? Math.max(0, Math.min(panel.h - h, fy - h / 2)) : 0;
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, expand] = useState(false);
  const screen = (
    <svg
      className={choose ? "editable" : ""}
      key={String(!!detail)}
      viewBox={`${x - 4} ${y - 4} ${w + 8} ${h + 8}`}
      onClick={(e) => {
        const key = (e.target as SVGElement).dataset.control;
        if (key) choose?.(key);
      }}
    >
      <Instrument
        d={d.clipPosition ? { ...d, clipPosition: undefined } : d}
        s={s}
        output={output}
        pending={pending}
        active={active}
      />
    </svg>
  );
  return (
    <div className="lens" role="group" aria-label={ui("Instrument preview")}>
      <div className="line">
        <small>{ui("ILLUSTRATION · NOT LIVE")}</small>
        <div className="pair">
          {t && (
            <button onClick={() => set(!toggle)}>
              {detail ? ui("Full panel") : ui("Magnify")}
            </button>
          )}
          <button
            title={ui("Enlarge")}
            aria-label={ui("Enlarge")}
            aria-haspopup="dialog"
            onClick={() => {
              expand(true);
              dialog.current?.showModal();
            }}
          >
            <Maximize2 />
          </button>
        </div>
      </div>
      {screen}
      <dialog
        ref={dialog}
        className="instrumentZoom"
        aria-label={ui("Instrument preview")}
        onClose={() => expand(false)}
      >
        <div className="line">
          {ui("ILLUSTRATION · NOT LIVE")}
          <button onClick={() => dialog.current?.close()}>
            {ui("Close preview")}
          </button>
        </div>
        {large && screen}
      </dialog>
    </div>
  );
}
export function PanelEditor({
  d,
  active,
  choose,
  change,
}: {
  d: Device;
  active?: string;
  choose: (k: string) => void;
  change: (props: Partial<Device>) => void;
}) {
  const panel = panels[d.type];
  if (!panel) return null;
  const id = active || "",
    t = control(d.type, id);
  const field = id.startsWith("dial.") ? "dial" : id;
  const spec = control(d.type, field);
  const val = d.settings?.[field] || "";
  function update(v: string) {
    const settings = { ...d.settings };
    if (v.trim()) settings[field] = v;
    else delete settings[field];
    const props: Partial<Device> = { settings };
    if (field === "ratio") {
      props.ratio = v === "1X" ? 1 : 10;
      delete settings.ratio;
    }
    if (field === "dial") props.mode = modeForDial(v);
    change(props);
  }
  return (
    <div className="config">
      <strong>
        {d.id} · {ui("Intended controls")}
      </strong>
      <Lens
        key={id}
        d={d}
        s={d.settings || {}}
        active={id}
        choose={choose}
        full={!id}
      />
      {id === "verticalScale" && (
        <div className="pair">
          {[1, 2, 3, 4].map((i) => (
            <button key={i} onClick={() => choose("scale" + i)}>
              CH{i}
            </button>
          ))}
        </div>
      )}
      <select
        aria-label={ui("Panel control")}
        value={id}
        onChange={(e) => choose(e.target.value)}
      >
        <option value="">{ui("Click a control or choose one")}</option>
        {Object.entries(panel.controls).map(([k, a]) => (
          <option key={k} value={k}>
            {technical(a.label)}
          </option>
        ))}
      </select>
      {t && spec && (
        <>
          <label>
            {spec.options ? ui("Intended value") : ui("Setting or instruction")}
          </label>
          {spec.options ? (
            <select
              aria-label={ui("Intended value")}
              value={field === "ratio" ? (d.ratio || 10) + "X" : val}
              onChange={(e) => update(e.target.value)}
            >
              {field !== "ratio" && (
                <option value="">{ui("Unspecified")}</option>
              )}
              {spec.options.map((v) => (
                <option key={v} value={v}>
                  {ui(v)}
                </option>
              ))}
            </select>
          ) : (
            <input
              aria-label={ui("Setting or instruction")}
              placeholder={technical(t.label)}
              value={val}
              onChange={(e) => update(e.target.value)}
            />
          )}
          {id.startsWith("dial.") && (
            <button onClick={() => update(id.slice(5))}>
              {ui("Set selector to")} {t.label.split(" · ")[1]}
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function GuidePanel({
  children,
  diagram,
  index,
  n,
  go,
  choose,
}: {
  children: React.ReactNode;
  choose: (id: string, key: string) => void;
  diagram: Diagram;
  index: number;
  n: number;
  go: (n: number) => void;
}) {
  const step = diagram.steps[index],
    devices = diagram.devices;
  const actions = step.actions || [];
  const a = actions[n];
  if (!a) return children;
  const d = devices.find((x) => x.id === a.device)!;
  const spec = control(d.type, a.control)!;
  const s = panelState(d, diagram, index, n);
  return (
    <div className="guidePanel">
      <div className="line">
        <small>
          {ui("Action")} {n + 1} {ui("of")} {actions.length}
        </small>
        <div className="pair">
          <button
            disabled={!n}
            onClick={() => go(n - 1)}
            title={ui("Previous action")}
            aria-label={ui("Previous action")}
          >
            <ChevronLeft />
          </button>
          <button
            className="primary"
            title={ui("Next action")}
            aria-label={ui("Next action")}
            disabled={n === actions.length - 1}
            onClick={() => go(n + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <strong>
        {d.id} · {technical(spec.label)}
        {a.value ? " · " + ui(a.value) : ""}
      </strong>
      <p className="instruction" aria-live="polite">
        {local(a.instruction)}
        {step.mode === "continuity" && step.meter === a.device && a.control === "select" && (
          <ContinuityIndicator />
        )}
      </p>
      {children}
      <Lens
        key={index + "-" + n}
        d={d}
        {...s}
        active={a.control}
        choose={(key) => choose(d.id, key)}
        full={a.focus === "panel"}
      />
    </div>
  );
}
