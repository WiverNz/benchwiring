import { ui } from "../../../i18n.ts";
import { MeterScreen, expectedText, criterion, rangeLabel, SoundMark, ModeMark, lcdFlags, lcdUnit } from "../../../Expected";
import { txt, number, type PanelProps } from "../shared/panelDrawing";
import type { Settings } from "../../../controls.ts";
import { panel, dial, dialForMode } from "./panel.ts";

// One bold LCD line, shrunk to the 250-unit display width.
function fit(y: number, text: string, max: number, fill: string) {
  return txt(252, y, text, Math.min(max, 400 / Math.max(1, text.length)), fill, 800);
}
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
export default function Panel({ d, s, output: shown, pending }: PanelProps) {
  const output = shown?.kind === "meter" ? shown : undefined;
  const selected = s.dial ?? dialForMode[d.mode || "off"];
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
  // Annunciators the expected reading names stay lit before its stage.
  const flags = expect ? lcdFlags(expect, ranging).join("  ") : ranging;
  // A long row takes the whole top line; the label moves below it.
  const crowded = flags.length > 12;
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
          {flags && (
            <text x="126" y="100" fontSize={Math.min(14, 400 / flags.length)} fontWeight="800" fill={lcdInk} data-lcd="flags">
              {flags}
            </text>
          )}
          <text
            x="379"
            y={crowded ? 117 : 100}
            fontSize={crowded ? 11 : 13}
            fontWeight="600"
            textAnchor="end"
            fill={lcdInk}
          >
            {s.display ? ui("EXPECTED · NOT LIVE") : ui("PREVIEW · SELECTOR")}
          </text>
          {selected === "continuity" && !s.display ? (
            expect?.dial === "continuity" ? (
              <ModeMark
                p={expect}
                x={expect.function === "diode" ? 235 : 229}
                y={137}
                s={2}
                color={lcdInk}
              />
            ) : (
              // Without a result the position shows its default, continuity.
              <SoundMark x={229} y={expect ? 137 : 160} s={expect ? 2 : 2.8} color={lcdInk} />
            )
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
                  (expect.state ? "" : "≈ ") +
                    expectedText(expect) +
                    (expect.state === "OL" && lcdUnit(expect) ? " " + lcdUnit(expect) : ""),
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
        const p = panel.controls["dial." + id];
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
