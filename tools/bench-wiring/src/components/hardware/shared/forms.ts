// Mechanical form of a contact and what goes on it. A net says nothing about
// that: a debug connector and a header may carry the same signal.
export type ContactForm = "header" | "hole" | "pad" | "JST-SH" | "JST-2.0" | "JST-XH" | "FPC" | "B2B" | "boxed";
type Form = {
  name: string;
  // Takes a single female Dupont contact.
  dupont?: boolean;
  misfit: string;
};
export const forms: Record<ContactForm, Form> = {
  header: { name: "Male header", dupont: true, misfit: "A male header needs a female socket." },
  hole: { name: "Hole without header", misfit: "No header is soldered in here. Solder a header or the wire first." },
  pad: { name: "Solder pad", misfit: "This is a solder pad. It takes no plug, only a soldered wire." },
  "JST-SH": { name: "JST SH, 1.0 mm", misfit: "This connector needs a JST SH plug with 1.0 mm pitch." },
  "JST-2.0": { name: "JST type, 2.0 mm", misfit: "This connector needs a JST type plug with 2.0 mm pitch." },
  "JST-XH": { name: "JST XH, 2.5 mm", misfit: "This connector needs a JST XH plug with 2.5 mm pitch." },
  FPC: { name: "FPC connector, 0.5 mm", misfit: "This connector needs a flat FPC cable with 0.5 mm pitch." },
  B2B: { name: "Board-to-board connector", misfit: "This connector takes only the matching board." },
  boxed: { name: "Boxed header, 2.54 mm", dupont: true, misfit: "A boxed header needs female contacts." },
};
