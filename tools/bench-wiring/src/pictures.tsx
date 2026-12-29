import { renderToStaticMarkup } from "react-dom/server";
import { catalog, isBoard } from "./catalog.ts";
import { Face, Hole, isPost, Post } from "./Faces.tsx";
import { Instrument } from "./Instruments.tsx";
import { standalone } from "./picture.ts";
import type { Device } from "./model.ts";

// The drawing of a part alone, for programs that show parts themselves. Rendered
// while building, because the server cannot load the drawings.
export function picture(type: string) {
  const m = catalog[type],
    d: Device = { id: type, type, x: 0, y: 0 };
  // Instruments are drawn on their front panel, contacts in the catalog box.
  const body = m.panel ? (
    <g transform={`scale(${m.w / m.panel.w} ${m.h / m.panel.h})`}><Instrument d={d} s={{}} /></g>
  ) : (
    <>
      <Face d={d} contacts={m.pins} />
      {m.pins.map((p) => ((isBoard(type) && !p.contact) || isPost(type, p)) && (
        <g key={p.id} transform={`translate(${p.x} ${p.y})`}>{isBoard(type) ? <Hole /> : <Post />}</g>
      ))}
    </>
  );
  return standalone(renderToStaticMarkup(<svg>{body}</svg>, { identifierPrefix: type }), type, m);
}
export const pictures = () => Object.keys(catalog).map((type) => ({ type, svg: picture(type) }));
