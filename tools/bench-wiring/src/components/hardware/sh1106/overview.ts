import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small graphic display with 128 × 64 pixels. It shows text, values and simple graphics from a microcontroller.",
    "Небольшой графический дисплей 128 × 64 точки. Он показывает текст, значения и простую графику с микроконтроллера.",
    "Ein kleines Grafikdisplay mit 128 × 64 Punkten. Es zeigt Texte, Werte und einfache Grafiken eines Mikrocontrollers.",
    "Una pantalla gráfica pequeña de 128 × 64 píxeles. Muestra texto, valores y gráficos sencillos de un microcontrolador.",
  ],
  works: [
    "Each OLED pixel lights up by itself, so no backlight is needed. The controller sends the picture over the two I²C lines SCL and SDA.",
    "Каждая точка OLED светится сама, поэтому подсветка не нужна. Контроллер передаёт картинку по двум линиям I²C: SCL и SDA.",
    "Jeder OLED-Bildpunkt leuchtet selbst, eine Hintergrundbeleuchtung entfällt. Der Controller sendet das Bild über die zwei I²C-Leitungen SCL und SDA.",
    "Cada píxel OLED se ilumina solo, así que no hace falta retroiluminación. El controlador envía la imagen por las dos líneas I²C, SCL y SDA.",
  ],
  uses: [
    "Showing sensor readings, menus and status messages on a device without a computer.",
    "Показ данных датчиков, меню и состояния устройства без компьютера.",
    "Messwerte, Menüs und Statusmeldungen an einem Gerät ohne Computer anzeigen.",
    "Mostrar lecturas de sensores, menús y mensajes de estado en un aparato sin ordenador.",
  ],
  care: [
    "The pin order differs between makers. Read the labels, because swapped VCC and GND can destroy the display. Check the supply voltage of your board.",
    "Порядок контактов у разных производителей отличается. Читайте подписи: перепутанные VCC и GND могут погубить дисплей. Проверьте напряжение питания своей платы.",
    "Die Reihenfolge der Pins ist je nach Hersteller verschieden. Beschriftung lesen, denn vertauschtes VCC und GND kann das Display zerstören. Versorgungsspannung der eigenen Platine prüfen.",
    "El orden de los pines cambia según el fabricante. Lee las marcas, porque invertir VCC y GND puede destruir la pantalla. Comprueba la tensión de alimentación de tu placa.",
  ],
};
