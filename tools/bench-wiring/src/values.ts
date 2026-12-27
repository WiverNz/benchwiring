import { locale, translate } from "./i18n.ts";
import { partOf } from "./components/hardware/registry.ts";
import { choiceText } from "./components/hardware/shared/contract.ts";
import type { languages } from "./language.ts";
import type { Device } from "./model.ts";

// Bus settings and barrel polarity somebody entered. Factory values stay out.
export function settingText(x: Device, lang: Language = locale) {
  const part = partOf(x.type);
  return [
    x.address !== undefined && (part?.i2c ? hex(x.address) : "#" + x.address),
    x.baud !== undefined && x.baud + " Bd",
    x.polarity && translate(x.polarity, lang),
  ].filter(Boolean).join(" · ");
}
export const hex = (n: number) => "0x" + n.toString(16).toUpperCase().padStart(2, "0");
type Language = keyof typeof languages;
const scaled = (n: number, steps: [number, string][], lang: Language) => {
  const [unit, name] = steps.find(([u]) => n >= u) ?? steps.at(-1)!;
  return (+(n / unit).toPrecision(6)).toLocaleString(lang, { useGrouping: false, maximumFractionDigits: 12 }) + " " + name;
};
// Labels of chosen variant fields that belong after the value.
function chosen(x: Device, lang: Language) {
  return (partOf(x.type)?.choices ?? [])
    .filter((c) => c.inLabel && x.variant?.[c.key] !== undefined)
    .map((c) => " " + translate(choiceText(c, x.variant![c.key]), lang))
    .join("");
}
// Entered value of a resistor or capacitor. A missing one says so.
export function valueText(x: Device, lang: Language = locale) {
  const part = partOf(x.type);
  if (part?.resistive)
    return x.ohms == null
      ? translate("verify Ω", lang)
      : scaled(x.ohms, [[1e6, "MΩ"], [1e3, "kΩ"], [1, "Ω"]], lang) +
          chosen(x, lang);
  if (part?.ways && x.ways) return translate("{0} contacts", lang).replace("{0}", String(x.ways));
  if (part?.capacitive)
    return x.farads == null ? translate("value open", lang) : scaled(x.farads, [[1e-6, "µF"], [1e-9, "nF"], [1e-12, "pF"]], lang);
}
