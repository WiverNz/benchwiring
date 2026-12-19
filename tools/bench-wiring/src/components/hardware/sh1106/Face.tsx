import type { FaceProps } from "../shared/drawing";

export default function Face({ model: { w, h, pins } }: FaceProps) {
  return (
    <>
      <rect width={w} height={h} rx={7} fill="#125398" stroke="#ffffff42" strokeWidth="2" />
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
}
