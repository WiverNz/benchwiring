import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A wire end that is not connected to anything. It marks a cable whose other end is free or not yet known.",
    "Конец провода, который ни к чему не подключён. Он отмечает кабель, второй конец которого свободен или пока неизвестен.",
    "Ein Drahtende ohne Verbindung. Es steht für ein Kabel, dessen anderes Ende frei oder noch unbekannt ist.",
    "Un extremo de cable sin conectar. Representa un cable cuyo otro extremo está libre o aún no se conoce.",
  ],
  works: [
    "The drawing treats it as open. Nothing is connected until the wire is moved to a real contact.",
    "На схеме он считается разомкнутым. Соединения нет, пока провод не перенесут на настоящий контакт.",
    "Die Zeichnung behandelt es als offen. Erst auf einem echten Kontakt entsteht eine Verbindung.",
    "El dibujo lo trata como abierto. No hay conexión hasta que el cable se lleva a un contacto real.",
  ],
  uses: [
    "Recording a bench from a photo, planning a wire before its target is known.",
    "Запись стенда по фотографии, планирование провода, когда его цель ещё не выбрана.",
    "Einen Aufbau nach einem Foto erfassen, einen Draht planen, bevor sein Ziel feststeht.",
    "Registrar un montaje a partir de una foto o planear un cable antes de conocer su destino.",
  ],
  care: [
    "On a real bench a free end can touch something. Insulate it or unplug the other end before switching on.",
    "На реальном стенде свободный конец может чего-нибудь коснуться. Перед включением изолируйте его или отключите второй конец.",
    "Am echten Aufbau kann ein freies Ende etwas berühren. Vor dem Einschalten isolieren oder das andere Ende abziehen.",
    "En un montaje real un extremo libre puede tocar algo. Aíslalo o desconecta el otro extremo antes de encender.",
  ],
};
