import type { Part, Port } from "./contract.ts";

export const facts = (p: Port) =>
  Object.fromEntries(
    Object.entries(p)
      .filter(([k]) => k !== "name" && k !== "pins")
      .map(([k, v]) => [k, { ...(v as { value: unknown; source: string }), status: "sourced" }]),
  );

export function documents(part: Part) {
  const found = new Map<string, { title: string; url: string }>();
  const add = (title: string, url?: string) => url && /^https?:/.test(url) && !found.has(url) && found.set(url, { title, url });
  // Links may hold brackets of their own.
  for (const s of [part.artwork?.source, part.breakout?.board, part.breakout?.chip])
    for (const [, title, url] of (s ?? "").matchAll(/\[([^\]]+)\]\((https?:(?:[^()\s]|\([^()\s]*\)|\)(?=[-\w%]))+)\)/g)) add(title, url);
  add("Product or manual page", part.model.url);
  for (const x of part.similar ?? []) add(`${x.manufacturer} ${x.mpn}`, x.source);
  add("Overview source", part.overview.source);
  add("Help source", part.help?.source);
  add("I²C address", part.i2c?.source);
  add("Modbus settings", part.modbus?.source);
  add("Printed board", part.board?.photo);
  for (const x of part.interfaces ?? []) add(x.name, x.source);
  for (const x of part.modes ?? []) add(x.name, x.source);
  for (const x of part.model.ports ?? []) for (const f of Object.values(facts(x))) add(x.name, f.source);
  for (const x of part.needs ?? []) add(x.title[0], x.source);
  return [...found.values()].map(({ title, url }) => {
    const s = title + " " + url;
    const kind = /kicad|board file|-PCB\b|\.brd|\.step|cad/i.test(s) ? "cad" : /schematic/i.test(s) ? "schematic" : /data ?sheet|specification|\/ds\//i.test(s) ? "datasheet" : /dimension|drawing/i.test(s) ? "drawing" : /\.(jpe?g|png|webp)$/i.test(url) ? "image" : "page";
    return { title, url, kind };
  });
}
