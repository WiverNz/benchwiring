import { definePart, pin, type PartInput, type Pin } from "./contract.ts";

// Connector rows in schematic order. A contact ID describes a physical
// endpoint. The signal name is the copper net, local to this one board.
export type Bank = [name: string, signals: string[], contact?: Pin["contact"], form?: Pin["form"]];
export function banks(info: Omit<PartInput, "size"> & { banks: Bank[]; facts?: Record<string, Partial<Pin>> }) {
  const { name, url, banks, facts, ...part } = info;
  const pins: Pin[] = [];
  const w = Math.max(212, 68 + Math.max(...banks.map(([, nets]) => nets.length)) * 27);
  const ports = banks.map(([port, nets, contact = "port", form], row) => {
    const ids = nets.flatMap((net, i) => {
      if (net === "NC") return [];
      const id = port ? port.split(" ")[0] + "." + (i + 1) : net;
      const ground = net === "GND";
      const attr = facts?.[net];
      pins.push(pin(id, 74 + 27 * i, 69 + row * 53, net, net, {
        contact, group: net, ...(form && { form }),
        ...(ground && { volts: 0, domain: "logic" }),
        ...(/^GP\d+$|^D\d+$/.test(net) && { range: [0, 3.3] as [number, number] }),
        ...attr,
      }));
      return id;
    });
    const fallback = contact === "screw" ? "Block" : contact === "pad" ? "Pads" : "Port";
    return { name: port || fallback, pins: ids };
  });
  const h = 88 + (banks.length - 1) * 53;
  return definePart({ ...part, name, url, pins, ports, box: [w, h],
    size: { mm: [Math.round(w * 2.54 / 16), Math.round(h * 2.54 / 16)], source: "compact",
      ref: "Functional connector map. Spacing and positions are illustrative." } });
}

export const pico = [
  "GP0 GP1 GND GP2 GP3 GP4 GP5 GND GP6 GP7 GP8 GP9 GND GP10 GP11 GP12 GP13 GND GP14 GP15".split(" "),
  "GP16 GP17 GND GP18 GP19 GP20 GP21 GND GP22 RUN GP26 GP27 AGND GP28 VREF 3V3 EN GND VSYS VBUS".split(" "),
];
export const xiao = ["D0 D1 D2 D3 D4 D5 D6".split(" "), "VBUS GND 3V3 D10 D9 D8 D7".split(" ")];
export const logic: Record<string, Partial<Pin>> = {
  "3V3": { range: [3, 3.3] }, VBUS: { range: [4.75, 5.25] },
  VSYS: { range: [1.8, 5.5] }, AGND: { volts: 0, domain: "analog" },
  EN: { range: [0, 3.3] }, RUN: { range: [0, 3.3] },
};
