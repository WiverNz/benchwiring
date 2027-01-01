import { faces } from "./components/hardware/faces.ts";
import type { FaceProps } from "./components/hardware/shared/drawing";
import { ui, technical } from "./i18n.ts";
import type { Pin } from "./components/hardware/shared/contract.ts";
import { model } from "./model.ts";

// Every drawing belongs to its hardware module. Only the placeholder of a
// Wokwi import, which has no module, is drawn here.
export function Face(props: Omit<FaceProps, "model">) {
  const m = model(props.d);
  const Draw = faces[props.d.type];
  if (Draw && m.piece) return <Piece {...props} Draw={Draw} />;
  if (Draw) return <Draw {...props} model={m} />;
  const { w, h, pins } = m;
  return (
    <>
      <rect width={w} height={h} rx={10} fill="#30475d" stroke="#ffffff42" strokeWidth="2" />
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
}

// A piece of a cut cord: the ends it holds from the drawing of the whole part,
// then its jacket and a fan of conductors. An insulated end is closed with a
// cap, a stripped one shows copper.
function Piece({ Draw, ...props }: Omit<FaceProps, "model"> & { Draw: (typeof faces)[string] }) {
  const { piece } = model(props.d);
  const { span, conductors, stripped, ...whole } = props.d;
  const clip = "piece-" + props.d.id;
  const [ox, oy] = piece!.offset;
  return (
    <g transform={`translate(${-ox} ${-oy})`} data-piece={props.d.id}>
      {piece!.keep.length > 0 && (
        <>
          <clipPath id={clip}>
            {piece!.keep.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} />)}
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <Draw {...props} d={whole} model={model(whole)} />
          </g>
        </>
      )}
      {piece!.jackets.map(([a, b], i) => (
        <path key={i} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke="#1b2025" strokeWidth="16" strokeLinecap="round" />
      ))}
      {piece!.conductors.map(({ from, to, color, stripped, pin }, i) => {
        // A wired end continues as the wire, which draws its own bare tip.
        if (pin && props.wired?.includes(pin))
          return (
            <g key={i}>
              <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke="#0a1422" strokeWidth="8" />
              <path d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={props.colors?.[pin] ?? color} strokeWidth="5.5" />
            </g>
          );
        const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
        const tip: [number, number] = [to[0] - ((to[0] - from[0]) / d) * 10, to[1] - ((to[1] - from[1]) / d) * 10];
        return (
          <g key={i}>
            <path d={`M${from[0]} ${from[1]}L${tip[0]} ${tip[1]}`} stroke="#0a1422" strokeWidth="8" />
            <path d={`M${from[0]} ${from[1]}L${tip[0]} ${tip[1]}`} stroke={color} strokeWidth="5.5" />
            {stripped ? (
              <path d={`M${tip[0]} ${tip[1]}L${to[0]} ${to[1]}`} stroke="#c8873a" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <circle cx={tip[0]} cy={tip[1]} r="4" fill={color} stroke="#0a1422" strokeWidth="1.5" />
            )}
          </g>
        );
      })}
    </g>
  );
}

// Contacts that are part of the drawing, around their own middle. The canvas adds
// colors and click areas, src/pictures.tsx takes them as they are.
export const Hole = ({ color }: { color?: string }) => (
  <rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="0.8" fill={color || "#343737"} stroke={color ? "white" : "#c2c3bf"} strokeWidth="2" />
);
// Header pins of the first controller board, which has no pads in its drawing.
export const isPost = (type: string, p: Pin) => type === "esp" && p.id !== "USB";
export const Post = () => (
  <g>
    <circle r="8" fill="url(#metal)" stroke="#858a91" />
    <rect x="-3" y="-3" width="6" height="6" fill="#74777a" stroke="#f1f1ef" />
  </g>
);
