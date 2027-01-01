import { useState } from "react";
import { headerEnds, housingOf, housingWires, seatHousing } from "./housing.ts";
import { ui } from "./i18n.ts";
import type { Device, Diagram, Wire } from "./model.ts";

// Push the one housing of a cable onto a header, all conductors at once and in
// plug order. Turning it round is a choice, because the housing has no key.
export function HousingPanel({ d, x, apply }: { d: Diagram; x: Device; apply: (wires: Wire[], spare: string[]) => void }) {
  const n = housingWires(x, d.wires).length;
  const headers = d.devices.filter((b) => b.id !== x.id && headerEnds(b).length >= n);
  const [header, chooseHeader] = useState(headers[0]?.id ?? "");
  const [first, chooseFirst] = useState(0);
  const [reversed, turn] = useState(false);
  if (!housingOf(x.type) || !headers.length) return null;
  const b = headers.find((o) => o.id === header) ?? headers[0];
  const pins = headerEnds(b);
  return (
    <fieldset className="physical housing" data-housing={x.id}>
      <legend>{ui("Housing onto")}</legend>
      <select name="header" aria-label={ui("Housing onto")} value={b.id} onChange={(e) => { chooseHeader(e.target.value); chooseFirst(0); }}>
        {headers.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}
      </select>
      <label>
        {ui("From pin")}
        <select name="first" value={first} onChange={(e) => chooseFirst(Number(e.target.value))}>
          {pins.slice(0, pins.length - n + 1).map((k, i) => <option key={k} value={i}>{k.split(":")[1]}</option>)}
        </select>
      </label>
      <label>
        <input type="checkbox" name="reversed" checked={reversed} onChange={(e) => turn(e.target.checked)} />
        {ui("Turn the housing round")}
      </label>
      <button
        type="button"
        name="seat-housing"
        onClick={() => {
          const r = seatHousing(d, x.id, b.id, first, reversed);
          if (typeof r === "string") return alert(r);
          apply(r.wires, r.spare);
        }}
      >
        {ui("Push the housing on")}
      </button>
    </fieldset>
  );
}
