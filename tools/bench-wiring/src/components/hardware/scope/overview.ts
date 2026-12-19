import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A four-channel oscilloscope. It draws voltage over time, so you can see pulses, noise and timing that a multimeter cannot show.",
    "Четырёхканальный осциллограф. Он рисует напряжение во времени и показывает импульсы, помехи и задержки, которых не видно на мультиметре.",
    "Ein Vierkanal-Oszilloskop. Es zeichnet die Spannung über der Zeit und zeigt Impulse, Störungen und Abläufe, die ein Multimeter nicht erkennt.",
    "Un osciloscopio de cuatro canales. Dibuja la tensión en el tiempo y muestra pulsos, ruido y tiempos que un multímetro no puede ver.",
  ],
  works: [
    "Each input samples the voltage at its probe. The trigger decides when a picture starts, so a repeated or single event stands still on the screen.",
    "Каждый вход измеряет напряжение на своём щупе. Запуск определяет начало картинки, поэтому повторяющееся или одиночное событие стоит на экране неподвижно.",
    "Jeder Eingang tastet die Spannung an seinem Tastkopf ab. Der Trigger legt den Beginn des Bildes fest. So steht ein wiederkehrendes oder einmaliges Ereignis still.",
    "Cada entrada muestrea la tensión de su sonda. El disparo decide cuándo empieza la imagen, así un evento repetido o único queda quieto en la pantalla.",
  ],
  uses: [
    "Checking start-up behavior, UART and other digital signals, ripple on a supply. The DHO814 covers signals up to 100 MHz with 12-bit resolution.",
    "Проверка запуска схемы, UART и других цифровых сигналов, пульсаций питания. DHO814 работает с сигналами до 100 МГц с разрешением 12 бит.",
    "Einschaltverhalten, UART und andere digitale Signale sowie Welligkeit einer Versorgung prüfen. Das DHO814 erfasst Signale bis 100 MHz mit 12 Bit Auflösung.",
    "Comprobar el arranque, UART y otras señales digitales, y el rizado de una fuente. El DHO814 cubre señales de hasta 100 MHz con 12 bits de resolución.",
  ],
  care: [
    "All ground clips are joined inside and connected to protective earth. Clip them only to circuit ground, never to a live point or an isolated side.",
    "Все земляные зажимы соединены внутри прибора и подключены к защитному заземлению. Цепляйте их только к земле схемы, никогда к точке под напряжением или к изолированной стороне.",
    "Alle Masseklemmen sind im Gerät verbunden und liegen an Schutzerde. Nur an die Schaltungsmasse klemmen, nie an einen Punkt unter Spannung oder eine isolierte Seite.",
    "Todas las pinzas de masa están unidas por dentro y conectadas a tierra de protección. Conéctalas solo a la masa del circuito, nunca a un punto con tensión ni al lado aislado.",
  ],
};
