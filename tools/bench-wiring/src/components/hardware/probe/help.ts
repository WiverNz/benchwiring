import { entry, type Help } from "../shared/help.ts";

export const help: Help = {
  // The oscilloscope guide describes its probe.
  source: "https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf",
  texts: {
    BNC: entry(
      28,
      "The probe plug connects to the selected channel’s BNC input. Align the lugs and turn the locking ring clockwise.",
      "Разъём щупа соединяется с входом BNC выбранного канала. Совместите пазы с выступами и поверните фиксирующее кольцо по часовой стрелке.",
      "Der Tastkopfstecker gehört an den BNC-Eingang des gewählten Kanals. Aussparungen ausrichten und den Ring im Uhrzeigersinn verriegeln.",
      "El conector de la sonda va a la entrada BNC del canal elegido. Alinea las ranuras y gira el anillo en sentido horario.",
    ),
    ratio: entry(
      57,
      "Selects 1X or 10X attenuation at the probe. Set the same ratio in the channel’s Probe menu so voltage readings scale correctly.",
      "Переключает ослабление на самом щупе между 1X и 10X. В меню Probe соответствующего канала укажите тот же коэффициент для правильного отображения напряжения.",
      "Wählt 1X oder 10X am Tastkopf. Für korrekte Spannungswerte im Menü Probe des Kanals denselben Faktor einstellen.",
      "Selecciona la atenuación 1X o 10X en la sonda. Ajusta el mismo factor en el menú Probe del canal para ver la tensión correcta.",
    ),
    tip: entry(
      28,
      "Senses the signal voltage relative to the probe ground clip.",
      "Измерительный наконечник снимает напряжение сигнала относительно зажима земли щупа.",
      "Erfasst die Signalspannung relativ zur Masseklemme des Tastkopfs.",
      "Detecta la tensión de la señal respecto a la pinza de masa.",
    ),
    clip: entry(
      15,
      "The ground clip is earth referenced. Use only a verified earth-compatible ground. A signal or supply pin could be shorted.",
      "Зажим связан с защитной землёй. Используйте только проверенную общую точку, совместимую с заземлением. На сигнальном выводе или шине питания зажим может вызвать короткое замыкание.",
      "Die Masseklemme ist geerdet. Nur mit geprüfter, erdverträglicher Masse verbinden. An Signal oder Versorgung droht Kurzschluss.",
      "La pinza está conectada a tierra. Úsala solo en una masa compatible y verificada. Puede cortocircuitar una señal o alimentación.",
    ),
  },
};
