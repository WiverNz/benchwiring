import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A switch that reacts to the liquid level. It tells a controller whether a tank is filled to the mounting height.",
    "Выключатель, который реагирует на уровень жидкости. Он сообщает контроллеру, наполнен ли бак до места установки.",
    "Ein Schalter, der auf den Flüssigkeitsstand reagiert. Er meldet einem Controller, ob ein Behälter bis zur Einbauhöhe gefüllt ist.",
    "Un interruptor que reacciona al nivel de líquido. Indica a un controlador si un depósito está lleno hasta la altura de montaje.",
  ],
  works: [
    "The float rises with the liquid and moves a magnet. The magnet operates a small reed contact inside the sealed stem.",
    "Поплавок поднимается вместе с жидкостью и перемещает магнит. Магнит переключает маленький геркон внутри герметичного корпуса.",
    "Der Schwimmer steigt mit der Flüssigkeit und bewegt einen Magneten. Dieser betätigt einen kleinen Reedkontakt im dichten Schaft.",
    "El flotador sube con el líquido y mueve un imán. El imán acciona un pequeño contacto reed dentro del cuerpo sellado.",
  ],
  uses: [
    "Protecting a pump from running dry, a warning at low or high level.",
    "Защита насоса от работы всухую, сигнал о низком или высоком уровне.",
    "Eine Pumpe vor Trockenlauf schützen, bei niedrigem oder hohem Stand warnen.",
    "Proteger una bomba del funcionamiento en seco o avisar de nivel bajo o alto.",
  ],
  care: [
    "The contact is only for small signal currents. Never switch a pump directly with it. The mounting direction decides whether it opens or closes when the level rises, so test it.",
    "Контакт рассчитан только на малый сигнальный ток. Никогда не включайте им насос напрямую. От положения при установке зависит, замкнётся он или разомкнётся при подъёме уровня, поэтому проверьте.",
    "Der Kontakt ist nur für kleine Signalströme gedacht. Nie eine Pumpe direkt damit schalten. Die Einbaulage bestimmt, ob er bei steigendem Stand öffnet oder schließt, deshalb testen.",
    "El contacto es solo para corrientes de señal pequeñas. Nunca conmutes una bomba directamente. La posición de montaje decide si abre o cierra al subir el nivel, así que pruébalo.",
  ],
};
