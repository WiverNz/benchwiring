import type { FaceProps } from "../shared/drawing";

export default function Face({ d, tint }: FaceProps) {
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
}
