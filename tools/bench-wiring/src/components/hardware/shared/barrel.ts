import type { Model, Part, Pin, Polarity } from "./contract.ts";

// Contacts `center` and `sleeve` of a barrel connector whose maker states no
// polarity. The voltage of each is known only after somebody recorded it.
export function poled(part: Part, polarity: Polarity | undefined, live: Partial<Pin>, back: Partial<Pin>): Model | undefined {
  if (!polarity) return;
  const plus = polarity === "center-positive" ? "center" : "sleeve";
  const minus = plus === "center" ? "sleeve" : "center";
  const known = (p: Pin): Pin => {
    const { dir, ...rest } = p;
    return p.id === plus ? { ...rest, ...live } : p.id === minus ? { ...rest, ...back } : p;
  };
  return { ...part.model, pins: part.model.pins.map(known) };
}
