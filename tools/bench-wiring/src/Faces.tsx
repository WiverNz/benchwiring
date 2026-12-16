import { local, ui, technical, num } from "./i18n.ts";
import { model, type Device } from "./model.ts";
export function Face({ d, active }: { d: Device; active?: string }) {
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
          {box("#203339")}
          <path
            stroke="#b48b4e"
            strokeWidth="5"
            fill="none"
            d="M75 41V12h18v18h18V12h18v18h18V12h18v29"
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
    case "resistor":
      return (
        <>
          <path d="M21 4V114" stroke="#becadb" strokeWidth="5" />
          <rect x="6" y="21" width="30" height="74" rx="10" fill="#ebcf9f" />
          {d.ohms === 10000 &&
            ["#74311a", "#14151b", "#fd8428", "#c99e39"].map((c, i) => (
              <rect
                key={c}
                y={31 + i * 16}
                x="6"
                width="30"
                height="7"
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
          <text x="12" y="28">
            USB · 5 V
          </text>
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
          {[12, 45, 287, 321].map((y, i) => (
            <path
              key={y}
              d={"M32 " + y + (d.splitRails ? "h480m32 0h480" : "h992")}
              stroke={i % 2 ? "#27394f" : "#d24545"}
              strokeWidth="3"
            />
          ))}
          {[20, 36, 296, 312].map((y, i) => (
            <text key={y} x="35" y={y + 5} fill={i % 2 ? "#27394f" : "#d24545"}>
              {i % 2 ? "−" : "+"}
            </text>
          ))}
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
          {pins
            .filter((p) => p.id.startsWith("a"))
            .map((p, i) => (
              <text
                key={p.id}
                textAnchor="middle"
                fill="#233344"
                x={p.x}
                y="63"
                fontSize="11"
              >
                {i + 1}
              </text>
            ))}
          {pins
            .filter((p) => p.x === 32)
            .map((p) => (
              <text key={p.id} fill="#333" x="9" y={p.y + 4}>
                {p.id[0]}
              </text>
            ))}
        </>
      );
    default:
      return (
        <>
          {box("#30475d")}
          <text x="14" y="25" fill="#ffca78" fontSize="13">
            ⚠ {ui("VERIFY LABELS")}
          </text>
          {pins.map((p) => (
            <text key={p.id} x="28" y={p.y + 5} fontSize="14">
              {p.label} · {technical(p.signal)}
            </text>
          ))}
        </>
      );
  }
}
