import { UsbA, type FaceProps } from "./drawing";
import type { Part } from "./contract.ts";
import { ui } from "../../../i18n.ts";

// Host plug, USB-A or USB-C, shortened cable, manual power switch and the plug for the board.
// The computer plug is drawn to meet the cable at `hostEnd`. The part's
// `farPlug` may put it elsewhere, and a device moves it with `cableEnd`.
export const hostEnd: [number, number] = [-90, 22];
// Drawing units per mm.
const k = 16 / 2.54;

export const hostCable = (usbC: boolean, hostC = false, part?: Pick<Part, "farPlug" | "plugBody">) => function Face({ d }: FaceProps) {
  const [u, v] = d.cableEnd ?? part?.farPlug?.at ?? hostEnd;
  // A measured plug body starts its strain relief `reach` mm before the board edge, near x 112.
  const reach = part?.plugBody?.mm[1];
  const s = reach ? Math.round(112 - reach * k) : 6;
  // The cable leaves both plugs along their axis.
  const bend = Math.max(0, Math.min(160, Math.hypot(u - s, v - 22) / 3));
  const cable = `M60 22H${s}C${s - bend} 22 ${u + bend} ${v} ${u} ${v}`;
  return (
    <>
      {/* Only the contact and the switch keep their v1 place. */}
      <path d={cable} fill="none" stroke="#6f7d8a" strokeWidth="26" />
      <path d={cable} fill="none" stroke="#161b21" strokeWidth="23" />
      <g transform={`translate(${u - hostEnd[0]} ${v - hostEnd[1]})`}>
        {hostC ? (
          <>
            <rect x="-322" y="3" width="62" height="38" rx="14" fill="url(#metal)" stroke="#77828c" />
            <rect x="-262" y="-6" width="172" height="56" rx="10" fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
          </>
        ) : (
          <UsbA x={-312} y={22} k={2.5} />
        )}
      </g>
      {reach ? (
        <>
          {/* Strain relief, neck and grip, from the plug on the bench. */}
          <path d={`M${s} -3H${s + 63}L${s + 100} -13.5H92L112 -6V50L92 57.5H${s + 100}L${s + 63} 47H${s}Z`} fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
          <path d={[12, 24, 36, 48].map((x) => `M${s + x} 1V43`).join("")} stroke="#3a434c" strokeWidth="3" />
        </>
      ) : (
        <path d="M6 -12H92L112 -6V50L92 56H6L-4 44V0Z" fill="#161b21" stroke="#6f7d8a" strokeWidth="1.5" />
      )}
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
