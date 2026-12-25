import { useState } from "react";
import { ui, num } from "../../../i18n.ts";
import type { ChooserProps } from "../faces.ts";
import { bandCount, colorBands, decades, inSeries, series } from "../shared/colorCode.ts";

const fmt = (ohms: number) =>
  ohms >= 1e6 ? num(+(ohms / 1e6).toPrecision(6)) + " MΩ" : ohms >= 1e3 ? num(+(ohms / 1e3).toPrecision(6)) + " kΩ" : num(+ohms.toPrecision(6)) + " Ω";
// Ohms of significant figures in a decade: 47 and 1e3 give 4.7 kΩ.
const value = (figures: number, decade: number) => +((figures * decade) / (figures >= 100 ? 100 : 10)).toPrecision(6);
function nearest(figures: number[], ohms: number) {
  let best = [figures[0], 1e3];
  for (const f of figures)
    for (const m of decades)
      if (Math.abs(Math.log(value(f, m) / ohms)) < Math.abs(Math.log(value(best[0], best[1]) / ohms))) best = [f, m];
  return best;
}
// E24 at 5 % first: what a kit usually holds and what was drawn before anybody chose.
const order = ["E24", "E12", "E96", "E48"];

// The value from a standard series. Tolerance and bands are generic choices
// below it; choosing a series offers its usual tolerance and band count.
export default function Chooser({ draft, set }: ChooserProps) {
  const start = draft.ohms ?? 10000;
  const [name, setName] = useState(order.find((k) => inSeries(start, k)) ?? "E24");
  const s = series[name];
  const [figures, decade] = nearest(s.figures, start);
  const choose = (ohms: number, variant = draft.variant) => {
    // Three figures need five bands.
    const bands = bandCount(ohms, variant?.bands as number) === 5 && colorBands(ohms, 4).length === 0 ? 5 : variant?.bands;
    set({ ohms, variant: { ...variant, ...(bands !== undefined && { bands }) } });
  };
  const colors = colorBands(draft.ohms, draft.variant?.bands as number, draft.variant?.tolerance as number);
  return (
    <>
      <label>
        {ui("Series")}
        <select
          name="series"
          value={name}
          onChange={(e) => {
            const next = series[e.target.value];
            setName(e.target.value);
            const [f, m] = next.figures.includes(figures) ? [figures, decade] : nearest(next.figures, start);
            choose(value(f, m), { ...draft.variant, tolerance: next.tolerance, bands: next.bands });
          }}
        >
          {Object.keys(series).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <label>
        {ui("Value")}
        <select name="figures" value={figures} onChange={(e) => choose(value(Number(e.target.value), decade))}>
          {s.figures.map((f) => (
            <option key={f} value={f}>
              {fmt(value(f, decade))}
            </option>
          ))}
        </select>
      </label>
      <label>
        {ui("Range")}
        <select name="decade" value={decade} onChange={(e) => choose(value(figures, Number(e.target.value)))}>
          {decades.map((m) => (
            <option key={m} value={m}>
              {fmt(value(figures, m))}
            </option>
          ))}
        </select>
      </label>
      <p data-bands={colors.join(" ")}>
        {ui("Colour bands")}: {colors.length ? colors.map((c) => ui(c)).join(", ") : ui("No colour code")}
      </p>
    </>
  );
}
