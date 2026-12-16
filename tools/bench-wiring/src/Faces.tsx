import { model, type Device } from "./model.ts";
export function Face({ d }: { d: Device }) {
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
    case "meter":
      return (
        <>
          {box("#2467ae", 23)}
          <rect x="11" y="10" width="194" height="318" rx="17" fill="#d9e1eb" />
          <text x="24" y="33" fill="#17539a" fontWeight="bold">
            PeakTech®
          </text>
          <text x="145" y="33" fill="#253549">
            4390
          </text>
          <rect
            x="22"
            y="43"
            width="172"
            height="70"
            rx="5"
            fill="#a2c6e4"
            stroke="#647994"
            strokeWidth="4"
          />
          <text
            x="108"
            y="87"
            fill="#142643"
            textAnchor="middle"
            fontSize="24"
            fontFamily="monospace"
          >
            {
              {
                resistance: "Ω",
                continuity: "• )))",
                off: "OFF",
                current: "A",
                voltage: "V",
              }[d.mode || "off"]
            }
          </text>
          {[38, 72, 106, 140, 174].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="136"
              r="11"
              fill={x === 174 ? "#ef941a" : "#3274ba"}
            />
          ))}
          <circle
            cx="124"
            cy="219"
            r="57"
            fill="#b9c5d2"
            stroke="#728498"
            strokeWidth="3"
          />
          <rect
            x="111"
            y="165"
            width="26"
            height="108"
            rx="11"
            fill="url(#metal)"
            transform={
              "rotate(" +
              {
                resistance: -52,
                continuity: -82,
                voltage: -15,
                current: -135,
                off: 14,
              }[d.mode || "off"] +
              " 124 219)"
            }
          />
          <text x="29" y="224" fill="#36506b" fontSize="14">
            Ω / V
          </text>
          {pins.map((p) => (
            <g key={p.id}>
              <text
                x={p.x}
                y="294"
                fill="#20334b"
                textAnchor="middle"
                fontWeight="bold"
                fontSize="14"
              >
                {p.id}
              </text>
              <circle
                cx={p.x}
                cy={p.y}
                r="14"
                fill={p.id === "COM" ? "#121920" : "#be323c"}
              />
            </g>
          ))}
        </>
      );
    case "scope":
      return (
        <>
          {box("#364451", 15)}
          <text x="16" y="26" fontWeight="bold" fill="#ffdb31">
            RIGOL
          </text>
          <text x="145" y="26">
            DHO814
          </text>
          <rect x="13" y="35" width="216" height="111" rx="4" fill="#08111c" />
          <rect x="19" y="42" width="204" height="98" fill="url(#grid)" />
          <path stroke="#ffda40" d="M19 93h204" strokeDasharray="4 4" />
          <path stroke="#47cfe8" d="M19 115h204" strokeDasharray="4 4" />
          {Array.from({ length: 12 }, (_, i) => (
            <circle
              key={i}
              cx={256 + (i % 2) * 41}
              cy={24 + Math.floor(i / 2) * 31}
              r={i < 4 ? 12 : 9}
              fill="#19212d"
              stroke="#8895a4"
              strokeWidth="3"
            />
          ))}
          {pins.map((p, i) => (
            <g key={p.id}>
              <text
                x={p.x}
                y="161"
                fill={["#ffdb42", "#60e7ff", "#ff99bd", "#9ac5ff"][i]}
                textAnchor="middle"
                fontSize="13"
              >
                {p.id}
              </text>
              <circle cx={p.x} cy={p.y} r="14" fill="url(#metal)" />
            </g>
          ))}
        </>
      );
    case "probe":
      return (
        <>
          <path
            d="M4 24H188M112 24Q112 58 152 58"
            stroke="#96a5b6"
            strokeWidth="6"
            fill="none"
          />
          <rect x="33" y="10" width="112" height="28" rx="9" fill="#48596c" />
          <path d="M137 5v38" stroke="#9faeba" strokeWidth="8" />
          <text x="47" y="29">
            {d.id} · {d.ratio || 10}×
          </text>
          <text x="87" y="62" fontSize="12">
            clip
          </text>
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
            ⚠ VERIFY LABELS
          </text>
          {pins.map((p) => (
            <text key={p.id} x="28" y={p.y + 5} fontSize="14">
              {p.label} · {p.signal}
            </text>
          ))}
        </>
      );
  }
}
