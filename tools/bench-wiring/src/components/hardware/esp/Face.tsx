import { espClearance } from "./part.ts";
import type { FaceProps } from "../shared/drawing";

export default function Face({ d, model: { w, pins }, active, plugged }: FaceProps) {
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
      {!!plugged?.length && (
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
}
