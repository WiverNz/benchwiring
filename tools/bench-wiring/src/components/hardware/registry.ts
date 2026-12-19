import esp from "./esp/part.ts";
import meter from "./meter/part.ts";
import scope from "./scope/part.ts";
import probe from "./probe/part.ts";
import resistor from "./resistor/part.ts";
import usb from "./usb/part.ts";
import bb830 from "./bb830/part.ts";
import prt12615 from "./prt12615/part.ts";
import mb102 from "./mb102/part.ts";
import dfr0845 from "./dfr0845/part.ts";
import gravityCable from "./gravityCable/part.ts";
import sen0601 from "./sen0601/part.ts";
import fit0737 from "./fit0737/part.ts";
import dfr0523 from "./dfr0523/part.ts";
import dfr0457 from "./dfr0457/part.ts";
import ina260 from "./ina260/part.ts";
import sh1106 from "./sh1106/part.ts";
import loose from "./loose/part.ts";
import dc12 from "./dc12/part.ts";
import dc595 from "./dc595/part.ts";
import dc5 from "./dc5/part.ts";
import dcJackScrew from "./dcJackScrew/part.ts";
import terminalBlock from "./terminalBlock/part.ts";
import float from "./float/part.ts";
import jumper from "./jumper/part.ts";
import sen0454 from "./sen0454/part.ts";
import tps63070 from "./tps63070/part.ts";
import bq25185 from "./bq25185/part.ts";
import solar from "./solar/part.ts";
import pico from "./pico/part.ts";
import xvf3800 from "./xvf3800/part.ts";
import usb3 from "./usb3/part.ts";
import usbExtension from "./usbExtension/part.ts";
import pinHeader from "./pinHeader/part.ts";
import leverSplice from "./leverSplice/part.ts";
import hookLead from "./hookLead/part.ts";
import cableGland from "./cableGland/part.ts";
import diode from "./diode/part.ts";
import tvs from "./tvs/part.ts";
import fuse from "./fuse/part.ts";
import post from "./post/part.ts";
import type { Part } from "./shared/contract.ts";

// Library order. Add a new part here and nowhere else.
export const registry: Part[] = [
  esp, meter, scope, probe, resistor, usb, bb830, prt12615,
  mb102, dfr0845, gravityCable, sen0601, fit0737, dfr0523, dfr0457, ina260,
  sh1106, loose, dc12, dc595, dc5, dcJackScrew, terminalBlock, float,
  jumper, sen0454, tps63070, bq25185, solar, pico, xvf3800, usb3,
  usbExtension, pinHeader, leverSplice, hookLead, cableGland, diode, tvs, fuse,
  post,
];
const byType = new Map(registry.map((p) => [p.type, p]));
if (byType.size !== registry.length) throw Error("A hardware type is registered twice");

// Undefined for the placeholder `unknown` and for text that is no type.
export const partOf = (type?: string) => byType.get(type!);
// Types that declare a trait, in library order.
export const typesWith = (trait: keyof Part) => registry.filter((p) => p[trait]).map((p) => p.type);
// One value per type that declares it.
export const collect = <K extends keyof Part>(trait: K) =>
  Object.fromEntries(registry.flatMap((p) => (p[trait] === undefined ? [] : [[p.type, p[trait]]]))) as Record<string, NonNullable<Part[K]>>;
