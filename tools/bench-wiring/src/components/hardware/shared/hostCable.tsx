import { UsbA, type FaceProps } from "./drawing";
import { ui } from "../../../i18n.ts";

// Host plug, USB-A or USB-C, shortened cable, manual power switch and the plug for the board.
export const hostCable = (usbC: boolean, hostC = false) => function Face({ d }: FaceProps) {
  return (
    <>
      {/* Only the contact and the switch keep their v1 place. */}
      <path d="M-90 22H60" stroke="#6f7d8a" strokeWidth="26" />
      <path d="M-90 22H60" stroke="#161b21" strokeWidth="23" />
      {hostC ? (
        <>
          <rect x="-322" y="3" width="62" height="38" rx="14" fill="url(#metal)" stroke="#77828c" />
          <rect x="-262" y="-6" width="172" height="56" rx="10" fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
        </>
      ) : (
        <UsbA x={-312} y={22} k={2.5} />
      )}
      <path d="M6 -12H92L112 -6V50L92 56H6L-4 44V0Z" fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
      {usbC
        ? <rect x="110" y="6" width="38" height="32" rx="7" fill="url(#metal)" stroke="#77828c" />
        : <path d="M110 1H142L148 8V36L142 43H110Z" fill="url(#metal)" stroke="#77828c" />}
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
};
