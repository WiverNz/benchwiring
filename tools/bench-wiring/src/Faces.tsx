import { localPoint } from "./layout.ts";
import { EquipmentArt } from "./EquipmentArt";
import { equipment } from "./equipment.ts";
import { local, ui, technical, num } from "./i18n.ts";
import { espClearance, type Pin } from "./catalog.ts";
import { model, type Device } from "./model.ts";
export function Face({
  d,
  active,
  contacts,
}: {
  d: Device;
  active?: string;
  contacts?: Pin[];
}) {
  const { w, h, name, pins } = model(d);
  const box = (fill: string, r = 10) => (
    <rect
      width={w}
      height={h}
      rx={r}
      fill={fill}
      stroke="#ffffff42"
      strokeWidth="2"
    />
  );
  switch (d.type) {
    case "esp":
      return (
        <>
          <rect
            y={espClearance.bodyStart}
            width={w}
            height={h - espClearance.bodyStart}
            rx={8}
            fill="#203339"
            stroke="#51636a"
          />
          <rect
            x={espClearance.antenna.x}
            y={espClearance.antenna.y}
            width={espClearance.antenna.w}
            height={espClearance.antenna.h + 16}
            rx={3}
            fill="#141b20"
          />
          <path
            stroke="#b48b4e"
            strokeWidth="5"
            fill="none"
            d="M75 40V-22h18v24h18v-24h18v24h18v-24h18v62"
          />
          <rect
            x="65"
            y="40"
            width="116"
            height="122"
            rx="5"
            fill="url(#metal)"
          />
          <g fill="#414954" textAnchor="middle">
            <text x="123" y="90" fontWeight="bold">
              ESPRESSIF
            </text>
            <text x="123" y="111" fontSize="12">
              ESP32-C3
            </text>
            <text x="123" y="126" fontSize="11">
              MINI-1
            </text>
          </g>
          <path
            stroke="#87999b"
            strokeWidth="8"
            strokeDasharray="3 4"
            d="M80 234h86M80 290h86M103 182v35M143 182v35"
          />
          <rect x="106" y="176" width="34" height="46" fill="#141922" />
          <rect x="89" y="236" width="68" height="52" fill="#10171c" />
          <text x="96" y="266" fontSize="12">
            CP2102N
          </text>
          <rect
            x="94"
            y="375"
            width="58"
            height="46"
            rx="4"
            fill="url(#metal)"
          />
          <rect x="100" y="405" width="46" height="9" fill="#111" />
          {[74, 172].map((x, i) => (
            <g key={x}>
              <text x={x} y="344" textAnchor="middle" fontSize="11">
                {i ? "RST" : "BOOT"}
              </text>
              <rect
                x={x - 15}
                y="353"
                width="30"
                height="40"
                rx="4"
                fill="#bec3c4"
              />
              <circle cx={x} cy="373" r="11" fill="#151a20" />
              <rect
                x={x - 21}
                y="329"
                width="42"
                height="67"
                rx="6"
                fill="transparent"
                data-control={i ? "RST" : "BOOT"}
                data-device={d.id}
                stroke={active === (i ? "RST" : "BOOT") ? "#ff962b" : "none"}
                strokeWidth={4}
              >
                <title>{i ? "RST" : "BOOT"}</title>
              </rect>
            </g>
          ))}
          {pins.slice(0, 30).map((p) => (
            <text
              key={p.id}
              x={p.x < 100 ? 26 : 220}
              y={p.y + 5}
              fontSize="14"
              fontWeight="bold"
              textAnchor={p.x < 100 ? "start" : "end"}
              fill={
                p.label === "IO5" ? "#64ffbc" : p.volts ? "#ffbb8b" : "#edf4ff"
              }
            >
              {p.label}
            </text>
          ))}
        </>
      );
    case "sh1106":
      return (
        <>
          {box("#125398", 7)}
          <rect
            x="3"
            y="3"
            width="218"
            height="206"
            fill="none"
            stroke="#508dd2"
            rx="5"
          />
          {[14, 210].flatMap((x) =>
            [14, 198].map((y) => (
              <circle
                key={x + "-" + y}
                cx={x}
                cy={y}
                r="8"
                fill="#17283c"
                stroke="#cdd4ce"
                strokeWidth="3"
              />
            )),
          )}
          <rect x="80" y="2" width="64" height="16" fill="#101620" rx="2" />
          {pins.map((p, i) => (
            <g key={p.id}>
              <path
                d={`M${p.x} 16 L${64 + i * 32} 24`}
                stroke="#9ccdfb"
                fill="none"
              />
              <text
                x={64 + i * 32}
                y="35"
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
                fill="#fff"
              >
                {p.label}
              </text>
            </g>
          ))}
          <rect
            x="9"
            y="43"
            width="206"
            height="138"
            rx="3"
            stroke="#8fa2b8"
            strokeWidth="2"
            fill="#111922"
          />
          <rect
            x="19"
            y="56"
            width="186"
            height="93"
            rx="2"
            fill="#061321"
            stroke="#203041"
          />
          <path d="M20 57H136L59 148H20Z" fill="#a2ccee" opacity=".045" />
          <path d="M66 159H158V190H66Z" fill="#935931" />
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              d={`M${70 + i * 4} 160v29`}
              stroke="#d89c55"
              strokeWidth="2"
            />
          ))}
          <rect x="58" y="167" width="108" height="13" fill="#17181c" />
          <text
            x="112"
            y="205"
            fill="#d2ebff"
            textAnchor="middle"
            fontSize="11"
          >
            1.3″ · SH1106
          </text>
        </>
      );
    case "loose":
      return (
        <>
          <rect x="0" y="0" width="18" height="46" fill="transparent" />
          {d.connector === "bare" ? (
            <path d="M9 5V24" stroke="#425c77" strokeWidth="8" />
          ) : (
            <rect
              x="1"
              y="6"
              width="16"
              height={d.connector === "socket" ? 37 : 23}
              rx="3"
              fill="#19222e"
              stroke="#8699ac"
              strokeWidth="1.5"
            />
          )}
          {d.connector === "clip" ? (
            <path d="M4 26L2 44L9 39L16 44L14 26Z" fill="url(#metal)" />
          ) : d.connector === "socket" ? (
            <rect
              x="5"
              y="35"
              width="8"
              height="7"
              stroke="#cb9d51"
              fill="#010915"
            />
          ) : d.connector === "pin" || d.connector === "tip" ? (
            <path d="M6 29H12L10 46H8Z" fill="url(#metal)" />
          ) : d.connector === "bare" ? (
            <path d="M9 24v21" stroke="#e1a56f" strokeWidth="4" />
          ) : (
            <text
              transform={`rotate(${-(d.rotation || 0)} 9 19)`}
              x="9"
              y="24"
              fontWeight="bold"
              fontSize="15"
              fill="#ffd47a"
              textAnchor="middle"
            >
              ?
            </text>
          )}
        </>
      );
    case "resistor":
      return (
        <>
          {(contacts || pins).map((p, i) => {
            const route = (d.leadVia?.[i] || []).map((pt) => localPoint(d, pt));
            const path = `M21 ${i ? 79 : 41} V${i ? 86 : 34} L${[...route, [p.x, p.y]].join(" L")}`;
            return (
              <g
                key={p.id}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={path} stroke="#526372" strokeWidth="4" />
                <path d={path} stroke="#c3cdd5" strokeWidth="2" />
              </g>
            );
          })}
          <rect
            x="13"
            y="40"
            width="16"
            height="40"
            rx="6"
            fill="#ebcf9f"
            stroke="#986c42"
          />
          {d.ohms === 10000 &&
            ["#74311a", "#14151b", "#fd8428", "#c99e39"].map((c, i) => (
              <rect
                key={c}
                y={45 + i * 8}
                x="13"
                width="16"
                height="4"
                fill={c}
              />
            ))}
        </>
      );
    case "usb":
      return (
        <>
          {box("#374456")}
          <rect x="116" y="9" width="29" height="26" fill="url(#metal)" />
          <text x="10" y="17" fontSize="13">
            USB · 5 V
          </text>
          <g
            data-usb-power={d.usbPower || "unknown"}
            style={{ cursor: "pointer" }}
          >
            <title>{ui("USB power · manual")}</title>
            <rect
              x="5"
              y="21"
              width="103"
              height="21"
              rx="6"
              fill={
                d.usbPower === "on"
                  ? "#047b59"
                  : d.usbPower === "off"
                    ? "#192433"
                    : "#814413"
              }
            />
            <circle
              cx={d.usbPower === "on" ? 97 : 16}
              cy="31"
              r="7"
              fill={d.usbPower === "on" ? "#65ffbd" : "#eee"}
            />
            <text
              x="56"
              y="36"
              textAnchor="middle"
              fill="white"
              fontWeight="bold"
              fontSize="14"
            >
              {d.usbPower === "on"
                ? ui("ON")
                : d.usbPower === "off"
                  ? ui("OFF")
                  : "?"}
            </text>
          </g>
        </>
      );
    case "post":
      return (
        <>
          <path d="M8 4V28" stroke="#bc8531" strokeWidth="5" />
          <rect x="2" y="10" width="12" height="13" fill="#193647" rx="2" />
        </>
      );
    case "bb830":
      return (
        <>
          {box("#e7e8e7")}
          {[20, 36, 296, 312].map((y, i) => {
            const plus = !!(i % 2) === !!d.reversedMarkings;
            const color = plus ? "#c13638" : "#26394e";
            return (
              <g key={y} fill={color}>
                <path
                  d={
                    "M32 " +
                    [12, 45, 287, 321][i] +
                    (d.splitRails ? "h480m32 0h480" : "h992")
                  }
                  stroke={color}
                  strokeWidth="3"
                />
                {[36, w - 36].map((x) => (
                  <text
                    key={x}
                    textAnchor="middle"
                    x={x}
                    y={y + 5}
                    fontSize={16}
                    fontWeight="bold"
                  >
                    {plus ? "+" : "−"}
                  </text>
                ))}
              </g>
            );
          })}
          {pins
            .filter((p) => p.id.startsWith("a"))
            .map((p) => (
              <path
                key={p.id}
                stroke="#c2ced5"
                strokeWidth="11"
                strokeLinecap="round"
                d={"M" + p.x + " 78v64m0 48v64"}
              />
            ))}
          <path d="M10 166h1036" stroke="#bbc1c6" strokeWidth="18" />
          <g
            textAnchor="middle"
            fill="#24394d"
            fontSize="11"
            pointerEvents="none"
          >
            {pins
              .filter((p) => p.id.startsWith("a"))
              .map((p, i) => (
                <g
                  key={p.id}
                  fontWeight={i === 0 || (i + 1) % 5 === 0 ? 700 : 400}
                >
                  <text
                    x={p.x}
                    y={64}
                    transform={
                      d.reversedMarkings ? `rotate(180 ${p.x} 60)` : undefined
                    }
                  >
                    {i + 1}
                  </text>
                  <text
                    x={p.x}
                    y={276}
                    transform={
                      d.reversedMarkings ? `rotate(180 ${p.x} 272)` : undefined
                    }
                  >
                    {i + 1}
                  </text>
                </g>
              ))}
          </g>
          {/* Keep the row index outside the footprint even with the ESP at column 1. */}
          {[-10, w + 10].map((x) => (
            <g
              key={x}
              transform={`translate(${x} 0)`}
              pointerEvents="none"
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
            >
              {[68, 180].map((y) => (
                <rect
                  key={y}
                  x={-9}
                  y={y}
                  width={18}
                  height={84}
                  rx={4}
                  fill="#dbe4ea"
                  stroke="#718494"
                />
              ))}
              {pins
                .filter((p) => p.x === 32)
                .map((p) => (
                  <text
                    key={p.id}
                    x={0}
                    y={p.y + 4.5}
                    transform={
                      d.reversedMarkings ? `rotate(180 0 ${p.y})` : undefined
                    }
                    fill="#182d40"
                  >
                    {p.id[0].toUpperCase()}
                  </text>
                ))}
            </g>
          ))}
        </>
      );
    default:
      return (
        <>
          {box("#30475d")}
          <text x="12" y="22" fill="#ffcf83" fontWeight="bold" fontSize="12">
            ⚠{" "}
            {ui(
              equipment[d.type]?.level === "functional"
                ? "Schematic"
                : "Verify layout",
            )}
          </text>
          {d.type !== "unknown" && (
            <g
              transform={`translate(162 ${(h - 80) / 2})`}
              pointerEvents="none"
            >
              <EquipmentArt type={d.type} />
            </g>
          )}
          {pins.map((p) => {
            const signal = technical(p.signal);
            return (
              <g key={p.id}>
                <text x="25" y={p.y} fontWeight="bold" fontSize="14">
                  {p.label}
                </text>
                <text x="25" y={p.y + 11} fontSize="10" fill="#d2e3f2">
                  {signal.length > 25 ? signal.slice(0, 24) + "…" : signal}
                  <title>{signal}</title>
                </text>
              </g>
            );
          })}
        </>
      );
  }
}
