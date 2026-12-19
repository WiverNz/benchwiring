import { definePcbPart, twoPads } from "../shared/pcb.ts";
import { overview } from "./overview.ts";

export default definePcbPart({
  type: "smdFuse",
  name: "SMD fuse",
  note: "Placeholder for a chosen fuse, drawn intact.",
  ...twoPads([3.2, 1.6], 3, ["1", "2"], ["Terminal 1", "Terminal 2"]),
  ref: "Typical package, not a selected part",
  about: {
    manufacturer: "Generic",
    model: "Chip fuse, 1206 size",
    category: "production",
    level: "functional",
    supply: "Passive",
    limitations: "Enter the rating of the chosen part. Time characteristic and breaking capacity are not checked.",
  },
  caption: "Fuse for a PCB",
  overview,
  prefix: "F",
  through: [["1", "2"]],
  series: true,
  ruled: true,
  protection: { ends: ["1", "2"], current: true },
  texts: {
    "SMD fuse": ["SMD-предохранитель", "SMD-Sicherung", "Fusible SMD"],
    "Fuse for a PCB": ["Предохранитель для платы", "Sicherung für eine Platine", "Fusible para una placa"],
  },
});
