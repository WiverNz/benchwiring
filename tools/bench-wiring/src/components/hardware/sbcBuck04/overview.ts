import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A sealed converter that turns 10-40 V from a larger supply into a steady 5 V for boards.",
    "Герметичный преобразователь, который делает из 10-40 В большого источника стабильные 5 В для плат.",
    "Ein dichter Wandler, der aus 10-40 V einer größeren Quelle stabile 5 V für Platinen macht.",
    "Un convertidor sellado que convierte 10-40 V de una fuente mayor en 5 V estables para placas.",
  ],
  works: [
    "A switching regulator inside lowers the input to 5 V with little heat. The housing keeps out dust and splashes, so the three leads come out of it already: red for the input, yellow for the output and black for both returns.",
    "Импульсный стабилизатор внутри понижает вход до 5 В с малым нагревом. Корпус защищён от пыли и брызг, поэтому из него выходят три провода: красный вход, жёлтый выход и чёрный общий.",
    "Ein Schaltregler im Inneren senkt den Eingang mit wenig Wärme auf 5 V. Das Gehäuse hält Staub und Spritzer ab, daher kommen drei Adern heraus: rot für den Eingang, gelb für den Ausgang und schwarz für beide Rückleiter.",
    "Un regulador conmutado interno baja la entrada a 5 V con poco calor. La carcasa impide el paso de polvo y salpicaduras, por eso salen tres cables: rojo de entrada, amarillo de salida y negro común.",
  ],
  uses: [
    "Powering a controller from the 12 V or 24 V supply of a pump or lamp.",
    "Питание контроллера от источника 12 В или 24 В, который питает насос или лампу.",
    "Einen Controller aus der 12-V- oder 24-V-Versorgung einer Pumpe oder Lampe speisen.",
    "Alimentar un controlador desde la fuente de 12 V o 24 V de una bomba o lámpara.",
  ],
  care: [
    "Keep the input between 10 and 40 V. Black is shared by input and output, so the load and the supply share a ground. Measure the yellow lead before you connect a board.",
    "Держите вход в пределах от 10 до 40 В. Чёрный провод общий для входа и выхода, поэтому у нагрузки и источника общая земля. Измерьте жёлтый провод, прежде чем подключать плату.",
    "Den Eingang zwischen 10 und 40 V halten. Schwarz gehört zu Ein- und Ausgang, Last und Quelle teilen also die Masse. Die gelbe Ader messen, bevor eine Platine angeschlossen wird.",
    "Mantén la entrada entre 10 y 40 V. El negro es común a entrada y salida, así que carga y fuente comparten masa. Mide el cable amarillo antes de conectar una placa.",
  ],
};
