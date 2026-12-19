import { faces } from "./components/hardware/faces.ts";
import type { FaceProps } from "./components/hardware/shared/drawing";
import { ui, technical } from "./i18n.ts";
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
