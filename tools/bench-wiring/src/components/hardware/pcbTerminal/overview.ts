import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A connector that leads wires from outside onto the circuit board, for example to a supply or a sensor.",
    "Разъём, который подводит к печатной плате внешние провода, например от источника питания или датчика.",
    "Ein Anschluss, der Leitungen von außen auf die Platine führt, zum Beispiel zu Versorgung oder Sensor.",
    "Un conector que lleva cables externos a la placa, por ejemplo hacia una fuente o un sensor.",
  ],
  works: [
    "The numbered openings take stripped wires. Each one is joined inside to the board pad with the same number, such as 1 and P1.",
    "В пронумерованные гнёзда вставляют зачищенные провода. Каждое внутри соединено с площадкой платы с тем же номером, например 1 и P1.",
    "Die nummerierten Öffnungen nehmen abisolierte Drähte auf. Jede ist innen mit dem gleich nummerierten Platinenpad verbunden, etwa 1 und P1.",
    "Las aberturas numeradas reciben cables pelados. Cada una está unida por dentro al pad con el mismo número, como 1 y P1.",
  ],
  uses: [
    "Supply input, an RS485 sensor with four wires, outputs to other modules.",
    "Вход питания, датчик RS485 с четырьмя проводами, выходы к другим модулям.",
    "Versorgungseingang, ein RS485-Sensor mit vier Leitungen, Ausgänge zu anderen Modulen.",
    "Entrada de alimentación, un sensor RS485 de cuatro hilos o salidas a otros módulos.",
  ],
  care: [
    "Label plus and minus on the board and protect every line that leaves the housing. Outdoors choose a sealed connector.",
    "Подпишите на плате плюс и минус и защитите каждую линию, которая выходит из корпуса. Для улицы выберите герметичный разъём.",
    "Plus und Minus auf der Platine beschriften und jede Leitung schützen, die das Gehäuse verlässt. Im Freien einen dichten Stecker wählen.",
    "Marca el positivo y el negativo en la placa y protege cada línea que sale de la caja. En exteriores elige un conector estanco.",
  ],
};
