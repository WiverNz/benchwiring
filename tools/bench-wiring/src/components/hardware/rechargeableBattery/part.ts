import { definePart, ret, type Choice, type Model, type PartInput, type Terminal, type Variant } from "../shared/contract.ts";
import { chemistries, connectors, readSpecs, type Profile } from "../shared/battery.ts";
import { overview } from "./overview.ts";

// Any rechargeable battery with two leads: one cell or a pack, of any
// chemistry, on a plug or bare leads. One library entry: what the label or the
// seller states goes into the variant of the device, or a profile names a
// product whose facts it takes. Nothing is assumed beyond typical values of a
// recorded chemistry, and every finding says which kind a value is.
//
// The drawing is a pouch from above with a short cable to the plug on the
// right, 6.3 units per mm. Its outline follows the recorded length and width,
// 60 × 40 mm while they are unknown. The contacts keep their IDs in every size.
// Products a device can name in `profile` to take their documented facts.
// Every value comes from the page in `source`; what the page leaves out stays
// out. A recorded value of the device wins over the profile.
export const profiles: Record<string, Profile> = {
  // LaskaKit LiPol Battery 6060100 5000mAh 3.7V JST-PH 2.0, code LA123067.
  // Charge and discharge are 5 A and 2.5 A for a direct connection, 2 A each
  // through the fitted JST-PH plug, which is what a board socket uses. The
  // page gives no polarity and no wire colours.
  LA123067: {
    name: "LaskaKit 6060100 5000 mAh (LA123067)",
    source: "https://www.laskakit.cz/en/ehao-lipol-baterie-6060100-5000mah-3-7v/",
    values: {
      chemistry: "lipo", cells: 1, capacity: 5000, energy: 18.5, nominalVolts: 3.7, chargeVolts: 4.2, cutoffVolts: 3,
      chargeAmps: 2, dischargeAmps: 2, connector: "jst-ph", protection: "documented", lengthMm: 100, widthMm: 60, thicknessMm: 6,
    },
  },
};
export const specs = (variant?: Variant) => readSpecs(variant, profiles);
const chemistryKeys = Object.keys(chemistries) as (keyof typeof chemistries)[];
const connectorKeys = Object.keys(connectors) as (keyof typeof connectors)[];
const choices: Choice[] = [
  { key: "profile", label: "Product profile", values: Object.keys(profiles), labels: Object.values(profiles).map((p) => p.name), optional: true, absent: "None" },
  { key: "chemistry", label: "Chemistry", values: chemistryKeys, labels: chemistryKeys.map((k) => chemistries[k].name), optional: true, absent: "Not recorded" },
  { key: "cells", label: "Cells in series", number: { min: 1, max: 12, step: 1, unit: "S" }, absent: "Not recorded" },
  { key: "capacity", label: "Capacity", number: { min: 50, max: 100000, step: 1, unit: "mAh" }, absent: "Not recorded" },
  { key: "energy", label: "Energy", number: { min: 0.1, max: 2000, unit: "Wh" }, absent: "Not recorded" },
  { key: "nominalVolts", label: "Nominal voltage", number: { min: 1, max: 60, unit: "V" }, absent: "From chemistry and cells" },
  { key: "chargeVolts", label: "Charge end voltage", number: { min: 1, max: 60, unit: "V" }, absent: "From chemistry and cells" },
  { key: "cutoffVolts", label: "Discharge cut-off", number: { min: 0.5, max: 60, unit: "V" }, absent: "From chemistry and cells" },
  { key: "chargeAmps", label: "Most charging current", number: { min: 0.01, max: 50, unit: "A" }, absent: "Not recorded" },
  { key: "dischargeAmps", label: "Most discharge current", number: { min: 0.01, max: 200, unit: "A" }, absent: "Not recorded" },
  { key: "connector", label: "Connector", values: connectorKeys, labels: connectorKeys.map((k) => connectors[k].name), optional: true, absent: "Not recorded, drawn as JST-PH 2.0" },
  { key: "polarity", label: "Plug polarity", values: ["checked", "reversed"], labels: ["Checked with a meter against the board", "Reversed against the board"], optional: true, absent: "Not checked" },
  { key: "protection", label: "Protection circuit", values: ["documented", "none"], labels: ["Documented by the seller", "None"], optional: true, absent: "Not documented" },
  { key: "lengthMm", label: "Length", number: { min: 10, max: 300, unit: "mm" }, absent: "Not recorded" },
  { key: "widthMm", label: "Width", number: { min: 10, max: 200, unit: "mm" }, absent: "Not recorded" },
  { key: "thicknessMm", label: "Thickness", number: { min: 1, max: 100, unit: "mm" }, absent: "Not recorded" },
];

// Outline, contacts and size for the recorded facts.
function geometry(variant?: Variant) {
  const s = specs(variant);
  const [length, width] = [s.lengthMm?.value ?? 60, s.widthMm?.value ?? 40];
  const connector = connectors[s.connector?.value ?? "jst-ph"];
  const w = Math.round(length * 6.3), h = Math.max(Math.round(width * 6.3), 60);
  const y = Math.round(h / 2);
  const end = { contact: connector.form ? ("port" as const) : ("lead" as const), ...(connector.form && { form: connector.form }) };
  const terminals: Terminal[] = [
    ["+", w + 94, y - 10, end.contact, "Battery + · usually the red wire, check the plug", { volts: s.nominalVolts?.value ?? 3.7, domain: "battery", source: true, ...end }],
    ["-", w + 94, y + 10, end.contact, "Battery - · usually the black wire, check the plug", { ...ret("battery"), ...end }],
  ];
  const known = s.lengthMm && s.widthMm;
  return {
    grid: [w + 102, h] as [number, number],
    terminals,
    size: {
      mm: [length, width] as [number, number],
      source: known?.basis === "profile" || known?.basis === "recorded" ? ("verified" as const) : ("estimated" as const),
      ref: "Outline as recorded, 60 × 40 mm while unknown. Cable shortened",
      at: [0, 0, w, h] as [number, number, number, number],
    },
  };
}
const common: Omit<PartInput, "grid" | "terminals" | "size"> = {
  type: "rechargeableBattery",
  name: "Rechargeable battery",
  note: "Measure the plug polarity against the board's + and - before plugging in. Charge it only with a charger made for its chemistry and number of cells.",
  about: {
    manufacturer: "Generic",
    model: "Rechargeable battery, any chemistry",
    category: "power",
    level: "partial",
    supply: "Nominal voltage from chemistry and cells, 3.7 V while unknown",
    limitations: "One cell or a pack with two leads. Chemistry, cells, capacity, voltages, current limits, connector, polarity, size and protection are recorded per unit or taken from a product profile. Voltages that are not recorded follow from the chemistry as typical values. The drawn voltage is the nominal one; a real battery runs from its charge end voltage down to its cut-off.",
  },
  caption: "Rechargeable battery",
  overview,
};
const variants = new Map<string, Model>();
export default definePart({
  ...common,
  ...geometry(),
  similar: Object.values(profiles).map((p) => ({ manufacturer: p.name.split(" ")[0], mpn: Object.keys(profiles).find((k) => profiles[k] === p)!, source: p.source })),
  open: [
    "JST battery plugs are sold with both pin orders. Only a meter on the plug and the print on the board tell whether they match.",
    "Typical chemistry voltages are not those of one product. Record the values on the label, or pick a profile, before relying on a check.",
  ],
  prefix: "cell",
  roles: { "+": "Battery +", "-": "Battery -" },
  feed: true,
  choices,
  rechargeable: { plus: "+", minus: "-", specs },
  // The same contacts for every size, connector and voltage.
  variant: (d) => {
    if (!d.variant) return undefined;
    const g = geometry(d.variant);
    const key = JSON.stringify([g.grid, g.terminals]);
    if (!variants.has(key)) variants.set(key, definePart({ ...common, ...g }).model);
    return variants.get(key);
  },
  texts: {
    "Rechargeable battery": ["Аккумулятор", "Akku", "Batería recargable"],
    "Measure the plug polarity against the board's + and - before plugging in. Charge it only with a charger made for its chemistry and number of cells.": [
      "Перед подключением измерьте полярность штекера и сравните с + и - на плате. Заряжайте только зарядным устройством для его химии и числа элементов.",
      "Vor dem Einstecken die Polarität des Steckers gegen + und - der Platine messen. Nur mit einem Ladegerät für seine Chemie und Zellenzahl laden.",
      "Antes de enchufar, mide la polaridad del conector frente al + y - de la placa. Cárgala solo con un cargador para su química y número de celdas.",
    ],
    "Battery + · usually the red wire, check the plug": ["+ аккумулятора · обычно красный провод, проверьте штекер", "Akku + · meist der rote Draht, Stecker prüfen", "+ de la batería · suele ser el cable rojo, comprueba el conector"],
    "Battery - · usually the black wire, check the plug": ["- аккумулятора · обычно чёрный провод, проверьте штекер", "Akku - · meist der schwarze Draht, Stecker prüfen", "- de la batería · suele ser el cable negro, comprueba el conector"],
    "Outline as recorded, 60 × 40 mm while unknown. Cable shortened": ["Размеры по записи, 60 × 40 мм, пока неизвестны. Кабель укорочен", "Maße wie erfasst, 60 × 40 mm solange unbekannt. Kabel gekürzt", "Medidas según lo registrado, 60 × 40 mm mientras se desconocen. Cable acortado"],
    "Rechargeable battery, any chemistry": ["Аккумулятор любой химии", "Akku beliebiger Chemie", "Batería recargable de cualquier química"],
    "Nominal voltage from chemistry and cells, 3.7 V while unknown": ["Номинальное напряжение по химии и числу элементов, 3,7 В пока неизвестно", "Nennspannung aus Chemie und Zellenzahl, 3,7 V solange unbekannt", "Tensión nominal según química y celdas, 3,7 V mientras se desconoce"],
    "One cell or a pack with two leads. Chemistry, cells, capacity, voltages, current limits, connector, polarity, size and protection are recorded per unit or taken from a product profile. Voltages that are not recorded follow from the chemistry as typical values. The drawn voltage is the nominal one; a real battery runs from its charge end voltage down to its cut-off.": [
      "Один элемент или сборка с двумя выводами. Химия, число элементов, ёмкость, напряжения, пределы тока, разъём, полярность, размеры и защита записываются для каждого экземпляра или берутся из профиля изделия. Не записанные напряжения выводятся из химии как типичные значения. На схеме указано номинальное напряжение; реальный аккумулятор работает от напряжения конца заряда до напряжения отсечки.",
      "Eine Zelle oder ein Pack mit zwei Leitungen. Chemie, Zellenzahl, Kapazität, Spannungen, Stromgrenzen, Stecker, Polarität, Maße und Schutz werden je Gerät erfasst oder aus einem Produktprofil übernommen. Nicht erfasste Spannungen folgen als typische Werte aus der Chemie. Eingetragen ist die Nennspannung; ein echter Akku arbeitet von seiner Ladeschlussspannung bis zu seiner Abschaltspannung.",
      "Una celda o un paquete con dos cables. La química, las celdas, la capacidad, las tensiones, los límites de corriente, el conector, la polaridad, el tamaño y la protección se registran por unidad o se toman de un perfil de producto. Las tensiones no registradas salen de la química como valores típicos. La tensión dibujada es la nominal; una batería real va de su tensión de fin de carga a su tensión de corte.",
    ],
    "Product profile": ["Профиль изделия", "Produktprofil", "Perfil de producto"],
    "LaskaKit 6060100 5000 mAh (LA123067)": ["LaskaKit 6060100 5000 мА·ч (LA123067)", "LaskaKit 6060100 5000 mAh (LA123067)", "LaskaKit 6060100 5000 mAh (LA123067)"],
    "Chemistry": ["Химия", "Chemie", "Química"],
    "Li-Po": ["Li-Po", "Li-Po", "Li-Po"],
    "Li-ion": ["Li-ion", "Li-Ion", "Li-ion"],
    "Li-HV": ["Li-HV", "Li-HV", "Li-HV"],
    "LiFePO4": ["LiFePO4", "LiFePO4", "LiFePO4"],
    "NiMH": ["NiMH", "NiMH", "NiMH"],
    "Cells in series": ["Элементов последовательно", "Zellen in Reihe", "Celdas en serie"],
    "Nominal voltage": ["Номинальное напряжение", "Nennspannung", "Tensión nominal"],
    "Charge end voltage": ["Напряжение конца заряда", "Ladeschlussspannung", "Tensión de fin de carga"],
    "Discharge cut-off": ["Напряжение отсечки разряда", "Entladeschlussspannung", "Tensión de corte de descarga"],
    "From chemistry and cells": ["По химии и числу элементов", "Aus Chemie und Zellenzahl", "Según química y celdas"],
    "Most charging current": ["Наибольший зарядный ток", "Höchster Ladestrom", "Corriente de carga máxima"],
    "Most discharge current": ["Наибольший разрядный ток", "Höchster Entladestrom", "Corriente de descarga máxima"],
    "Connector": ["Разъём", "Stecker", "Conector"],
    "JST-PH 2.0": ["JST-PH 2.0", "JST-PH 2.0", "JST-PH 2.0"],
    "JST-XH 2.5": ["JST-XH 2.5", "JST-XH 2.5", "JST-XH 2.5"],
    "JST-SH 1.0": ["JST-SH 1.0", "JST-SH 1.0", "JST-SH 1.0"],
    "Bare leads": ["Голые провода", "Blanke Leitungen", "Cables pelados"],
    "Not recorded, drawn as JST-PH 2.0": ["Не записан, нарисован как JST-PH 2.0", "Nicht erfasst, als JST-PH 2.0 gezeichnet", "No registrado, dibujado como JST-PH 2.0"],
    "Plug polarity": ["Полярность штекера", "Polarität des Steckers", "Polaridad del conector"],
    "Checked with a meter against the board": ["Проверена мультиметром по плате", "Mit dem Messgerät gegen die Platine geprüft", "Comprobada con multímetro frente a la placa"],
    "Reversed against the board": ["Обратная относительно платы", "Gegenüber der Platine vertauscht", "Invertida respecto a la placa"],
    "Protection circuit": ["Схема защиты", "Schutzschaltung", "Circuito de protección"],
    "Documented by the seller": ["Указана продавцом", "Vom Verkäufer angegeben", "Indicado por el vendedor"],
    "Length": ["Длина", "Länge", "Longitud"],
    "Width": ["Ширина", "Breite", "Anchura"],
    "Thickness": ["Толщина", "Dicke", "Grosor"],
  },
});
