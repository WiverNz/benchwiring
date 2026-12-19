import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A handheld multimeter. It measures voltage, current and resistance and beeps when two points are connected.",
    "Ручной мультиметр. Он измеряет напряжение, ток и сопротивление и пищит, когда две точки соединены.",
    "Ein Handmultimeter. Es misst Spannung, Strom und Widerstand und piept, wenn zwei Punkte verbunden sind.",
    "Un multímetro de mano. Mide tensión, corriente y resistencia y pita cuando dos puntos están conectados.",
  ],
  works: [
    "The black lead stays in COM. The red lead goes into the socket for the chosen quantity. The dial selects what the display shows.",
    "Чёрный провод всегда в гнезде COM. Красный вставляют в гнездо для нужной величины. Поворотный переключатель выбирает, что показывает дисплей.",
    "Die schwarze Leitung bleibt in COM. Die rote kommt in die Buchse der gewünschten Messgröße. Der Drehschalter wählt, was das Display anzeigt.",
    "El cable negro se queda en COM. El rojo va en la toma de la magnitud elegida. El selector decide qué muestra la pantalla.",
  ],
  uses: [
    "Checking supplies before connecting a module, finding broken or swapped wires, reading a resistor value.",
    "Проверка питания перед подключением модуля, поиск обрывов и перепутанных проводов, измерение резистора.",
    "Versorgungen vor dem Anschluss prüfen, gebrochene oder vertauschte Leitungen finden, einen Widerstand bestimmen.",
    "Comprobar alimentaciones antes de conectar un módulo, buscar cables rotos o cambiados y medir resistencias.",
  ],
  care: [
    "Measure resistance and continuity only with the power off. Current is measured in series. Leads in a current socket across a supply cause a short circuit.",
    "Сопротивление и прозвонку измеряйте только без питания. Ток измеряют последовательно. Провода в гнезде тока, подключённые к источнику, устроят короткое замыкание.",
    "Widerstand und Durchgang nur ohne Spannung messen. Strom wird in Reihe gemessen. Leitungen in einer Strombuchse direkt an einer Versorgung verursachen einen Kurzschluss.",
    "Mide resistencia y continuidad solo sin alimentación. La corriente se mide en serie. Los cables en una toma de corriente conectados a una fuente causan un cortocircuito.",
  ],
};
