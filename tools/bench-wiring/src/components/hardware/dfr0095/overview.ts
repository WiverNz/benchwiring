import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "The DFR0095 transmits infrared commands from a digital controller output.",
    "Модуль DFR0095 передаёт инфракрасные команды с цифрового выхода контроллера.",
    "Der DFR0095 sendet Infrarotbefehle vom digitalen Ausgang eines Controllers.",
    "El DFR0095 emite órdenes infrarrojas desde una salida digital del controlador.",
  ],
  works: [
    "The input is active high. Check logic levels and share the signal ground.",
    "Вход активен при высоком уровне. Проверьте уровни и общий провод сигнала.",
    "Der Eingang ist aktiv bei High. Pegel prüfen und die Signalmasse verbinden.",
    "La entrada se activa en alto. Comprueba los niveles y conecta la masa común.",
  ],
  uses: [
    "Send remote control pulses to a compatible infrared receiver.",
    "Отправляйте импульсы команд на совместимый ИК-приёмник.",
    "Steuerimpulse an einen passenden Infrarotempfänger senden.",
    "Envía pulsos de control a un receptor de infrarrojos compatible.",
  ],
  care: [
    "With power off, match the contact labels to the part. The drawing shows functions, not a drilling template.",
    "Без питания сверьте маркировку контактов с деталью. Схема показывает функции, размеры условны.",
    "Die Anschlüsse stromlos mit dem Bauteil abgleichen. Die Zeichnung ist keine Bohrschablone.",
    "Sin alimentación, compara los contactos con la pieza. El dibujo no es una plantilla de montaje.",
  ],
};
