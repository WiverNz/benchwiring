// Identification illustrations only. All connection targets remain in the
// separate terminal list so artwork never claims connector geometry.
export function EquipmentArt({ type }: { type: string }) {
  const silver = "#cbd5df",
    gold = "#eab552",
    pcb = "#186b61",
    dark = "#101c29";
  const body = (
    <rect
      x="7"
      y="12"
      width="70"
      height="53"
      rx="6"
      fill={pcb}
      stroke="#85c3af"
    />
  );
  const chip = (
    <>
      <rect x="29" y="27" width="26" height="22" rx="2" fill={dark} />
      <path
        d="M25 29v20M59 29v20"
        stroke={silver}
        strokeWidth="5"
        strokeDasharray="2 3"
      />
    </>
  );
  const leads = (
    <path
      d="M13 18H72M13 59H72"
      stroke={gold}
      strokeDasharray="4 5"
      strokeWidth="4"
    />
  );
  switch (type) {
    case "xvf3800":
      return (
        <>
          <circle
            cx="42"
            cy="39"
            r="36"
            fill="#141d27"
            stroke="#7194a1"
            strokeWidth="3"
          />
          <circle
            cx="42"
            cy="39"
            r="27"
            stroke="#75d1e4"
            strokeDasharray="3 11.14"
            strokeWidth="4"
            fill="none"
          />
          {[0, 1, 2, 3].map((i) => (
            <circle
              key={i}
              cx="42"
              cy="20"
              r="4"
              fill="#02070a"
              stroke="#55626a"
              transform={`rotate(${i * 90} 42 39)`}
            />
          ))}
          <circle cx="42" cy="39" r="9" stroke="#899ead" fill="#293340" />
        </>
      );
    case "pico":
      return (
        <>
          <rect x="3" y="16" width="78" height="45" fill={silver} rx="9" />
          <path d="M8 22H76V45H8Z" fill="#28719b" />
          <text x="42" y="38" textAnchor="middle" fontSize="11">
            PicoScope
          </text>
          {[20, 42, 64].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="55"
              r="6"
              stroke="#909eac"
              fill={dark}
              strokeWidth="3"
            />
          ))}
        </>
      );
    case "sen0601":
      return (
        <>
          <path d="M42 20V1" stroke={dark} strokeWidth="7" />
          <path
            d="M24 36V74M42 36V74M60 36V74"
            stroke={silver}
            strokeWidth="5"
          />
          <rect
            x="12"
            y="11"
            width="60"
            height="32"
            rx="6"
            fill="#1c252c"
            stroke="#748190"
          />
          <path d="M21 21H63M21 28H63" stroke="#5a656e" strokeWidth="3" />
        </>
      );
    case "sen0454":
      return (
        <>
          <path
            d="M42 26Q42 -2 79 5"
            stroke={dark}
            strokeWidth="6"
            fill="none"
          />
          <rect x="14" y="22" width="56" height="35" rx="6" fill="#bccdda" />
          <ellipse cx="42" cy="22" rx="28" ry="11" fill="white" />
          <ellipse cx="42" cy="57" rx="28" ry="10" fill={dark} />
          <circle cx="42" cy="24" r="4" fill="#db6660" />
        </>
      );
    case "float":
      return (
        <>
          <path d="M2 32H65V15" stroke={silver} strokeWidth="10" fill="none" />
          <rect x="14" y="16" width="9" height="34" fill="#9daebb" />
          <rect x="38" y="22" width="37" height="41" rx="10" fill="#eff3ea" />
          <path d="M38 43H75" stroke="#99a9b5" />
        </>
      );
    case "dfr0523":
      return (
        <>
          <path
            d="M2 70V33Q2 3 35 6Q65 6 65 34V70"
            stroke="#f8d59c"
            strokeWidth="6"
            fill="none"
          />
          <circle
            cx="34"
            cy="35"
            r="27"
            fill="#e1eced"
            stroke={silver}
            strokeWidth="3"
          />
          {[0, 120, 240].map((a) => (
            <circle
              key={a}
              cx="34"
              cy="21"
              r="7"
              fill="#648499"
              transform={`rotate(${a} 34 35)`}
            />
          ))}
          <rect x="49" y="44" width="34" height="28" rx="3" fill={pcb} />
          <rect x="56" y="51" width="14" height="14" fill={dark} />
        </>
      );
    case "solar":
      return (
        <>
          <rect
            x="5"
            y="7"
            width="74"
            height="64"
            rx="5"
            fill="#142d57"
            stroke={silver}
          />
          <path
            d="M23 7V71M42 7V71M61 7V71M5 23H79M5 39H79M5 55H79"
            stroke="#7eaad3"
          />
        </>
      );
    case "dc595":
    case "dc12":
    case "dc5":
      return (
        <>
          <path
            d="M40 43V58Q40 73 60 68H80"
            fill="none"
            stroke={dark}
            strokeWidth="6"
          />
          <rect x="7" y="10" width="66" height="45" fill={dark} rx="7" />
          <text x="40" y="37" fontSize="14" textAnchor="middle">
            {type === "dc12" ? "12" : type === "dc595" ? "5.95" : "5"} V
          </text>
        </>
      );
    case "fit0737":
      return (
        <>
          <rect x="1" y="29" width="25" height="19" fill={silver} />
          <rect x="20" y="21" width="55" height="35" rx="5" fill={dark} />
          <rect x="65" y="23" width="18" height="31" fill="#4ab48a" />
          <text x="26" y="43" fontSize="13">
            485
          </text>
        </>
      );
    case "jumper":
    case "usb3":
    case "usbExtension":
      return (
        <>
          <path
            d="M13 39C13 97 71 97 71 39"
            stroke={dark}
            fill="none"
            strokeWidth="7"
          />
          {[13, 71].map((x) => (
            <g key={x}>
              <rect
                x={x - 8}
                y="14"
                width="16"
                height="19"
                fill={type === "jumper" ? gold : silver}
              />
              <rect
                x={x - 11}
                y="24"
                width="22"
                height="22"
                rx="3"
                fill={dark}
              />
            </g>
          ))}
          {type === "usb3" && (
            <path d="M71 14V24" stroke={dark} strokeWidth="3" />
          )}
        </>
      );
    case "dfr0845":
      return (
        <>
          {body}
          {leads}
          <path d="M42 12V65" stroke="#ffdf94" strokeDasharray="3 3" />
          <rect x="15" y="26" width="18" height="24" fill={dark} />
          <rect x="51" y="26" width="18" height="24" fill={dark} />
        </>
      );
    case "ina260":
    case "dfr0457":
      return (
        <>
          {body}
          {chip}
          <rect
            x="18"
            y="9"
            width="48"
            height="17"
            rx="3"
            fill={type === "ina260" ? "#4a91d1" : "#61ac77"}
          />
          {[30, 54].map((x) => (
            <circle key={x} cx={x} cy="17" r="5" fill={silver} />
          ))}
          <path
            d="M17 57H67"
            stroke={gold}
            strokeDasharray="4 4"
            strokeWidth="4"
          />
        </>
      );
    case "tps63070":
      return (
        <>
          {body}
          {leads}
          <rect
            x="27"
            y="24"
            width="30"
            height="28"
            rx="4"
            fill="#596575"
            stroke={silver}
          />
          <text x="42" y="43" textAnchor="middle" fontSize="12">
            L
          </text>
        </>
      );
    case "bq25185":
      return (
        <>
          {body}
          {chip}
          <rect x="31" y="6" width="22" height="16" rx="4" fill={silver} />
          <path d="M11 53H35V68H11ZM49 53H73V68H49Z" fill="#fff5dc" />
        </>
      );
    default:
      return null;
  }
}
