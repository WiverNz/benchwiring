import { entry, type Help } from "./help.ts";

export const boardHelp: Help = {
  topic: (key) => (/^[TB][+-]/.test(key) ? "rail" : /^[a-j]/.test(key) ? "strip" : /^[LR][A-Z]/.test(key) ? "pad" : "pi"),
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
    pad: entry(
      0,
      "This hole stands alone. It needs a wire or a solder bridge to reach another one.",
      "Это отверстие ни с чем не соединено. К другому его подключают проводом или перемычкой из припоя.",
      "Dieses Loch steht allein. Zu einem anderen führt erst ein Draht oder eine Lötbrücke.",
      "Este orificio está separado. Para llegar a otro hace falta un cable o un puente de estaño.",
    ),
    pi: entry(
      0,
      "Copper of the board leads from here to the Raspberry Pi. Signals take 3.3 V only.",
      "Отсюда медь платы ведёт к Raspberry Pi. Сигналы рассчитаны только на 3,3 В.",
      "Von hier führt Kupfer der Platine zum Raspberry Pi. Signale vertragen nur 3,3 V.",
      "Desde aquí el cobre de la placa llega a la Raspberry Pi. Las señales solo admiten 3,3 V.",
    ),
  },
};
