import { Cable, edge, equipmentFace, ink, Mark, UsbA } from "./drawing";

// USB-A plug, shortened cable, then a wide Micro-B or another USB-A socket.
export const usbCable = (wide: boolean) => equipmentFace(() => (
  <>
    <Cable w={24} d={wide ? "M240 56C300 56 270 84 300 84S310 56 350 56" : "M240 56C300 56 264 84 295 84S290 56 350 56"} />
    <UsbA x={10} y={56} k={2.5} blue={wide} />
    {wide ? (
      <g transform="translate(488 56) scale(1.5)">
        <path d="M-78 -9L-96 -6V6L-78 9Z" fill={ink} stroke={edge} />
        <path d="M-78 -18L-66 -30H-26V30H-66L-78 18Z" fill={ink} stroke={edge} strokeWidth="1.5" />
        {/* Micro-B section and the separate SuperSpeed section */}
        <path d="M-26 -26H4V2L-2 6H-26ZM-26 10H4V26H-26Z" fill="#d3d9de" stroke="#77828c" />
        <path d="M-4 -21V-2M-4 14V22" stroke="#2c343b" strokeWidth="4" />
        <Mark x={-48} y={5} size={13} fill="#8fb9ee">SS</Mark>
      </g>
    ) : (
      <UsbA x={580} y={56} k={2.5} socket flip />
    )}
  </>
));
