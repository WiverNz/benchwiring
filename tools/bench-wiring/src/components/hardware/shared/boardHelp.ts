import { entry, type Help } from "./help.ts";

export const boardHelp: Help = {
  topic: (key) => (/^[TB]/.test(key) ? "rail" : "strip"),
  texts: {
    strip: entry(
      0,
      "The five holes in this strip are internally connected. The center gap separates a-e from f-j.",
      "Пять отверстий этой группы соединены внутри. Центральная канавка разделяет группы a-e и f-j.",
      "Die fünf Kontakte dieser Reihe sind verbunden. Der Mittelsteg trennt a-e von f-j.",
      "Los cinco orificios del grupo están conectados. La ranura central separa a-e de f-j.",
    ),
    rail: entry(
      0,
      "Power distribution strip. Check continuity along the rail. The markings alone do not establish polarity or voltage.",
      "Шина для разводки питания. Проверьте её непрерывность. По одной маркировке нельзя определить фактическую полярность и напряжение.",
      "Stromschiene. Durchgang prüfen. Die Markierung allein belegt weder Polarität noch Spannung.",
      "Carril de alimentación. Comprueba su continuidad. La marca no garantiza la polaridad ni la tensión real.",
    ),
  },
};
