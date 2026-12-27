import type { ContactForm } from "./forms.ts";
import type { Variant } from "./contract.ts";

// What a rechargeable battery is, for the charger and converter rules. A part
// with the `rechargeable` trait turns the variant of a device into these specs.
// Each value says where it came from, so a finding can tell a recorded fact
// from a profile and from a typical value of the chemistry.

// Typical values per cell, not those of any one product: nominal voltage,
// charge end voltage of a CC/CV charger and a common discharge cut-off. NiMH
// has no fixed charge end voltage.
export const chemistries = {
  lipo: { name: "Li-Po", nominal: 3.7, full: 4.2, empty: 3.0 },
  "li-ion": { name: "Li-ion", nominal: 3.7, full: 4.2, empty: 3.0 },
  lihv: { name: "Li-HV", nominal: 3.85, full: 4.35, empty: 3.0 },
  lifepo4: { name: "LiFePO4", nominal: 3.2, full: 3.65, empty: 2.5 },
  nimh: { name: "NiMH", nominal: 1.2, full: undefined, empty: 1.0 },
} as const;
export type Chemistry = keyof typeof chemistries;

// Battery connectors and the contact form that the mating rules read. Bare
// leads have none.
export const connectors = {
  "jst-ph": { name: "JST-PH 2.0", form: "JST-2.0" },
  "jst-xh": { name: "JST-XH 2.5", form: "JST-XH" },
  "jst-sh": { name: "JST-SH 1.0", form: "JST-SH" },
  leads: { name: "Bare leads", form: undefined },
} as const satisfies Record<string, { name: string; form?: ContactForm }>;
export type Connector = keyof typeof connectors;

// recorded: entered for this unit. profile: from a product page named in the
// profile. typical: follows from the chemistry and the number of cells.
export type Basis = "recorded" | "profile" | "typical";
export type Spec<T> = { value: T; basis: Basis; source?: string };
export type BatterySpecs = {
  chemistry?: Spec<Chemistry>;
  cells?: Spec<number>;
  capacity?: Spec<number>;
  energy?: Spec<number>;
  nominalVolts?: Spec<number>;
  chargeVolts?: Spec<number>;
  cutoffVolts?: Spec<number>;
  chargeAmps?: Spec<number>;
  dischargeAmps?: Spec<number>;
  connector?: Spec<Connector>;
  polarity?: Spec<"checked" | "reversed">;
  protection?: Spec<"documented" | "none">;
  lengthMm?: Spec<number>;
  widthMm?: Spec<number>;
  thicknessMm?: Spec<number>;
};
// A product whose facts a device can take by naming it in `profile`.
export type Profile = { name: string; source: string; values: Variant };

// Recorded values win over the profile, the profile over typical values.
export function readSpecs(variant: Variant | undefined, profiles: Record<string, Profile>): BatterySpecs {
  const v = variant ?? {};
  const profile = typeof v.profile === "string" ? profiles[v.profile] : undefined;
  const get = <T,>(key: string): Spec<T> | undefined =>
    v[key] !== undefined
      ? { value: v[key] as T, basis: "recorded" }
      : profile?.values[key] !== undefined
        ? { value: profile.values[key] as T, basis: "profile", source: profile.source }
        : undefined;
  const out: BatterySpecs = {};
  for (const key of ["chemistry", "cells", "capacity", "energy", "nominalVolts", "chargeVolts", "cutoffVolts", "chargeAmps", "dischargeAmps", "connector", "polarity", "protection", "lengthMm", "widthMm", "thicknessMm"] as const) {
    const spec = get(key);
    if (spec) (out as Record<string, Spec<unknown>>)[key] = spec;
  }
  const chem = out.chemistry && chemistries[out.chemistry.value];
  const cells = out.cells?.value;
  const typical = (n: number | undefined): Spec<number> | undefined =>
    n === undefined || cells === undefined ? undefined : { value: +(n * cells).toFixed(3), basis: "typical" };
  out.nominalVolts ??= typical(chem?.nominal);
  out.chargeVolts ??= typical(chem?.full);
  out.cutoffVolts ??= typical(chem?.empty);
  return out;
}
// A value with its basis, for a message: "3 V (typical)".
export const said = (s: Spec<number>, unit: string) => s.value + " " + unit + (s.basis === "recorded" ? "" : " (" + s.basis + ")");
