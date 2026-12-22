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
