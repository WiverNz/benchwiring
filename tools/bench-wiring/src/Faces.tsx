import { Breadboard } from "./Breadboard";
import { localPoint } from "./layout.ts";
import { EquipmentArt, UsbA } from "./EquipmentArt";
import { local, ui, technical, num } from "./i18n.ts";
import { espClearance, type Pin } from "./catalog.ts";
import { model, type Device } from "./model.ts";
// Four-band code with gold 5% tolerance, only for values it can represent.
const bandColors = [
  "#14151b", "#74311a", "#d13438", "#fd8428", "#f4d03f",
  "#2f9e44", "#2463c9", "#8445b8", "#8a8f96", "#f5f5f2",
];
export function bands(ohms?: number) {
  if (!ohms) return [];
  const power = Math.floor(Math.log10(ohms) + 1e-9) - 1;
  const digits = Math.round(ohms / 10 ** power);
  if (power < -2 || power > 9 || digits > 99 || Math.abs(digits * 10 ** power - ohms) > ohms * 1e-9)
    return [];
  const multiplier = power < 0 ? ["#c99e39", "#b8bec4"][-power - 1] : bandColors[power];
  return [bandColors[Math.floor(digits / 10)], bandColors[digits % 10], multiplier, "#c99e39"];
}
export function Face({
  d,
  active,
  contacts,
  plugged,
  wired,
  tint,
}: {
  d: Device;
  active?: string;
  contacts?: Pin[];
  plugged?: boolean;
  wired?: string[];
  // Insulation of the wire that ends in a loose connector.
  tint?: string;
}) {
  const { w, h, pins } = model(d);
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
            height={espClearance.bodyEnd - espClearance.bodyStart}
            rx="8"
            fill="#21242a"
            stroke="#525961"
          />
          {/* Espressif DevKitM-1 V1 top silk, PCB drawing sheet 5.
              Component outlines are illustrative. Electrical seats use catalog coordinates. */}
          <rect
            x={espClearance.antenna.x}
            y={espClearance.antenna.y}
            width={espClearance.antenna.w}
            height="176"
            rx="3"
            fill="#14171d"
            stroke="#55595d"
          />
          <path stroke="#b89960" strokeWidth="3" strokeDasharray="3 4"
            d="M59 29v103M187 29v103M72 141h102" />
          <rect x="61" y="24" width="124" height="114" rx="4"
            fill="url(#metal)" stroke="#d4d7da" strokeWidth="2" />
          <g fill="#4a4b4d" fontSize="10">
            <text x="68" y="43" fontWeight="bold">ESPRESSIF</text>
            <text x="68" y="57">ESP32-C3-MINI-1</text>
            <text x="68" y="116" fontSize="16" fontWeight="bold">CE</text>
            <circle cx="71" cy="127" r="3" />
          </g>
          <g fill="none" stroke="#42454b" strokeWidth="1.5">
            <path d="M36 115H48L72 139V158M41 137L59 155V225H42M39 234H68L80 246V270M204 224H186L156 254V280M210 155H190L149 196V233M37 307H67L92 332H152L172 312H211" />
            <path stroke="#e0e1df" d="M70 166h86v67H70zM160 166h42v58h-42zM170 244h32v67h-32z"/>
          </g>
          {/* Regulator, RGB package and USB-to-UART bridge. */}
          <path stroke="#bfc2c3" strokeWidth="11" d="M90 173v52M122 198h28" />
          <rect x="91" y="169" width="41" height="59" rx="2" fill="#121416" />
          <rect x="163" y="168" width="36" height="35" rx="2" fill="#efeee8" />
          <circle cx="181" cy="185" r="12" fill="#d9d9cf" />
          <text x="181" y="233" fill="#fafafa" fontSize="9" textAnchor="middle">RGB@IO8</text>
          <rect x="77" y="245" width="50" height="50" rx="2" fill="#121416"
            stroke="#b9b9b8" strokeWidth="4" strokeDasharray="3 3" />
          <circle cx="84" cy="252" r="2" fill="#777" />
          <rect x="179" y="249" width="19" height="55" rx="2" fill="#141517" />
          <rect x="71" y="306" width="16" height="9" fill="#f3f1df" />
          <g stroke="#c6c7c7" strokeWidth="7" strokeDasharray="3 6">
            <path d="M50 170v46M61 170v46M50 245v68M61 246v66M137 244v68M149 244v67M161 263v44M172 267v39M98 301v17M109 301v17M121 301v17" />
          </g>
          <rect
            x="85"
            y="327"
            width="76"
            height="69"
            rx="4"
            fill="url(#metal)"
            stroke="#87999b"
          />
          <path
            d="M92 342h12m38 0h12M92 373h12m38 0h12"
            stroke="#525961"
            strokeWidth="5"
          />
          <rect x="90" y="389" width="66" height="8" fill="#111" />
          {plugged && (
            <g pointerEvents="none">
              <rect
                x={espClearance.usbNeck.x}
                y={espClearance.usbNeck.y}
                width={espClearance.usbNeck.w}
                height={espClearance.usbNeck.h}
                fill="url(#metal)"
              />
              <rect
                x={espClearance.usbGrip.x}
                y={espClearance.usbGrip.y}
                width={espClearance.usbGrip.w}
                height={espClearance.usbGrip.h}
                rx="10"
                fill="#96a6b6"
                stroke="#536779"
                strokeWidth="2"
              />
              <rect
                x="87"
                y="423"
                width="72"
                height="77"
                rx="12"
                fill="#627284"
                stroke="#b8c5ce"
                strokeWidth="3"
              />
              <path
                d={`M${espClearance.usbGrip.x + 5} 422h${espClearance.usbGrip.w - 10}m0 76h-${espClearance.usbGrip.w - 10}`}
                stroke="#d1dce4"
                strokeWidth="3"
              />
            </g>
          )}
          {[52, 194].map((x, i) => (
            <g key={x}>
              <text x={x} y="331" textAnchor="middle" fontSize="11" fill="#fafafa">
                {i ? "RST" : "Boot"}
              </text>
              <rect
                x={x - 11}
                y="337"
                width="22"
                height="40"
                rx="4"
                fill="#bec3c4"
              />
              <circle cx={x} cy="357" r="9" fill="#151a20" />
              <rect
                x={x - 21}
                y="314"
                width="42"
                height="68"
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
              data-esp-mark={p.id}
              transform={`translate(${p.x < w / 2 ? 32 : w - 32} ${p.y}) rotate(-90)`}
              fontSize="10.5"
              fontWeight="600"
              textAnchor="middle"
              fill="#f7f7f3"
            >
              {p.label.replace(/^IO(?=\d)/, "")}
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
            <>
              <path d="M9 5V24" stroke="#8592a0" strokeWidth={tint ? 7 : 8} />
              <path d="M9 5V24" stroke={tint || "#425c77"} strokeWidth={tint ? 5 : 8} />
            </>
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
          {bands(d.ohms).map((c, i) => (
            <rect key={i} y={45 + i * 8} x="13" width="16" height="4" fill={c} />
          ))}
        </>
      );
    case "usb":
      return (
        <>
          {/* Only the contact and the switch keep their v1 place. */}
          <path d="M-90 22H60" stroke="#6f7d8a" strokeWidth="26" />
          <path d="M-90 22H60" stroke="#161b21" strokeWidth="23" />
          <UsbA x={-312} y={22} k={2.5} />
          <path d="M6 -12H92L112 -6V50L92 56H6L-4 44V0Z" fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
          <path d="M110 1H142L148 8V36L142 43H110Z" fill="url(#metal)" stroke="#77828c" />
          <g
            data-usb-power={d.usbPower || "unknown"}
            style={{ cursor: "pointer" }}
          >
            <title>{ui("USB power · manual")}</title>
            <rect
              x="22"
              y="11"
              width="62"
              height="22"
              rx="11"
              fill={
                d.usbPower === "on"
                  ? "#047b59"
                  : d.usbPower === "off"
                    ? "#192433"
                    : "#814413"
              }
            />
            <circle
              cx={d.usbPower === "on" ? 73 : 33}
              cy="22"
              r="7"
              fill={d.usbPower === "on" ? "#65ffbd" : "#eee"}
            />
            <text
              x={d.usbPower === "on" ? 46 : 59}
              y="27"
              textAnchor="middle"
              fill="white"
              fontWeight="bold"
              fontSize="13"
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
    case "prt12615":
    case "mb102":
      return <Breadboard board={d} />;
    case "unknown":
      return (
        <>
          {box("#30475d")}
          <text x="12" y="22" fill="#ffcf83" fontWeight="bold" fontSize="12">
            ⚠ {ui("Verify layout")}
          </text>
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
    default:
      return (
        <>
          <rect width={w} height={h} fill="transparent" />
          <EquipmentArt
            type={d.type}
            pins={(d.cableEnd && contacts) || pins}
            plugged={!!d.mount}
            wired={wired}
          />
        </>
      );
  }
}
