import { partOf } from "./components/hardware/registry.ts";
import { control } from "./controls.ts";
import { model, type Device } from "./model.ts";
import { technical, ui, type Language } from "./i18n.ts";

const order = ["en", "ru", "de", "es"] as const;
// What the whole part is for. The Wokwi placeholder has no module and no text.
export function overviewFor(device: Device, language: Language) {
  const part = partOf(device.type);
  if (!part) return;
  const { summary, works, uses, care, source } = part.overview;
  const i = order.indexOf(language);
  return { summary: summary[i], works: works[i], uses: uses[i], care: care[i], source: source ?? part.help?.source ?? part.model.url };
}
// The texts belong to the hardware modules. Without one the part note is shown.
export function helpFor(device: Device, key: string, language: Language) {
  const m = model(device),
    pin = m.pins.find((p) => p.id === key);
  const title = control(device.type, key)?.label;
  const heading = title
    ? technical(title)
    : pin
      ? [pin.label, pin.id === pin.label ? "" : pin.id, technical(pin.signal)]
          .filter(Boolean)
          .join(" · ")
      : key;
  const help = partOf(device.type)?.help;
  const topic = help?.topic ? help.topic(key, pin) : key;
  const info = help && Object.hasOwn(help.texts, topic) ? help.texts[topic] : undefined;
  const source = help?.source ?? m.url;
  const text = info?.[language] || (m.note && ui(m.note));
  if (!text) return;
  return {
    heading,
    text,
    source: info?.page && source ? source + "#page=" + info.page : source,
  };
}
