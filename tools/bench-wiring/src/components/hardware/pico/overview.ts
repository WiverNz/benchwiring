import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A compact oscilloscope that uses a computer as its screen. It shows two signals over time and can also generate a test signal.",
    "Компактный осциллограф, экраном которому служит компьютер. Он показывает два сигнала во времени и умеет выдавать тестовый сигнал.",
    "Ein kompaktes Oszilloskop, das einen Computer als Bildschirm nutzt. Es zeigt zwei Signale über der Zeit und kann auch ein Testsignal erzeugen.",
    "Un osciloscopio compacto que usa el ordenador como pantalla. Muestra dos señales en el tiempo y también puede generar una señal de prueba.",
  ],
  works: [
    "Inputs A and B sample the voltage at the probes and send it over USB. Software on the computer draws the curve. AWG is an output.",
    "Входы A и B измеряют напряжение на щупах и передают его по USB. Кривую рисует программа на компьютере. AWG - это выход.",
    "Die Eingänge A und B tasten die Spannung an den Tastköpfen ab und senden sie über USB. Software am Computer zeichnet die Kurve. AWG ist ein Ausgang.",
    "Las entradas A y B muestrean la tensión de las sondas y la envían por USB. Un programa del ordenador dibuja la curva. AWG es una salida.",
  ],
  uses: [
    "Measuring at a desk with little space, saving and sharing captures from the PC.",
    "Измерения там, где мало места, сохранение осциллограмм на ПК и обмен ими.",
    "Messen bei wenig Platz, Aufzeichnungen am PC speichern und weitergeben.",
    "Medir con poco espacio, guardar capturas en el PC y compartirlas.",
  ],
  care: [
    "The outer shells of the sockets are joined with the ground of the computer. Connect the ground clips only to circuit ground. Keep signals away from the AWG output.",
    "Внешние части разъёмов соединены с землёй компьютера. Земляные зажимы цепляйте только к земле схемы. Не подавайте сигналы на выход AWG.",
    "Die Außenkontakte der Buchsen sind mit der Masse des Computers verbunden. Masseklemmen nur an die Schaltungsmasse legen. Kein Signal auf den Ausgang AWG geben.",
    "La parte exterior de los conectores está unida a la masa del ordenador. Conecta las pinzas de masa solo a la masa del circuito. No apliques señales a la salida AWG.",
  ],
};
