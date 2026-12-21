import { definePart, pin } from "../shared/contract.ts";
import { help } from "./help.ts";
import { panel } from "./panel.ts";
import { overview } from "./overview.ts";

export default definePart({
  type: "probe",
  mpn: ["PVP3150"],
  open: [
    "PVP3150 is the probe that RIGOL lists for the DHO814. The P6100 kit has no confirmed number of its own.",
  ],
  name: "Passive probe",
  box: [192, 64],
  // Positions come from the front panel.
  pins: [
    pin("BNC", 0, 0, "To scope channel"),
    pin("tip", 0, 0, "Signal tip"),
    pin("clip", 0, 0, "Ground clip · check scope reference", "clip", { domain: "probe", volts: 0 }),
  ],
  panel,
  help,
  instrument: true,
  section: "probe",
  unnamed: true,
  lens: 98,
  descriptor: { fields: { movableClip: true } },
  size: { mm: [130, 14], source: "compact", ref: "Scope accessory drawn at the oscilloscope's reduced scale" },
  about: {
    manufacturer: "AUTOUTLET / RIGOL",
    model: "P6100 kit / passive probe",
    category: "measurement",
    level: "partial",
    supply: "Passive",
    limitations: "Generic tip, BNC and clip. Check markings, rating and ratio. Kit count unknown. RIGOL lists the PVP3150 for the DHO814.",
  },
  caption: "Passive probe",
  overview,
  through: [["tip", "BNC"]],
  roles: { tip: "Probe tip", clip: "Ground clip", BNC: "Probe cable" },
  texts: {
    "Passive probe": ["Пассивный щуп", "Passiver Tastkopf", "Sonda pasiva"],
    "P6100 kit / passive probe": ["Набор P6100 / пассивный щуп", "P6100-Set / passiver Tastkopf", "Kit P6100 / sonda pasiva"],
    "To scope channel": ["К каналу осциллографа", "Zum Oszilloskopkanal", "Al canal del osciloscopio"],
    "Signal tip": ["Сигнальный наконечник", "Signalspitze", "Punta de señal"],
    "Ground clip · check scope reference": ["Зажим земли · проверьте общий провод осциллографа", "Masseklemme · Bezugsmasse prüfen", "Pinza · verifica la referencia del osciloscopio"],
    "BNC plug": ["Штекер BNC", "BNC-Stecker", "Conector BNC"],
    "Physical attenuation switch": ["Переключатель ослабления на щупе", "Teiler am Tastkopf", "Atenuador de la sonda"],
  },
});
