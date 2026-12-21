import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "An electronic switch for strong DC loads. A weak signal from a microcontroller turns a lamp, motor or valve on and off.",
    "Электронный ключ для мощных нагрузок постоянного тока. Слабый сигнал микроконтроллера включает и выключает лампу, мотор или клапан.",
    "Ein elektronischer Schalter für kräftige Gleichstromlasten. Ein schwaches Signal vom Mikrocontroller schaltet Lampe, Motor oder Ventil.",
    "Un interruptor electrónico para cargas fuertes de corriente continua. Una señal débil del microcontrolador enciende y apaga una lámpara, un motor o una válvula.",
  ],
  works: [
    "A MOSFET transistor opens the path between VIN and VOUT when the control input is high. Fast switching up to 1 kHz also allows dimming.",
    "Транзистор MOSFET открывает путь от VIN к VOUT, когда на управляющем входе высокий уровень. Быстрое переключение до 1 кГц позволяет и плавно регулировать мощность.",
    "Ein MOSFET-Transistor verbindet VIN mit VOUT, sobald der Steuereingang High ist. Schnelles Schalten bis 1 kHz erlaubt auch Dimmen.",
    "Un transistor MOSFET abre el paso entre VIN y VOUT cuando la entrada de control está en alto. Conmutar rápido, hasta 1 kHz, también permite atenuar.",
  ],
  uses: [
    "Switching lamps, heaters, fans and solenoid valves from a separate 5 to 36 V supply.",
    "Включение ламп, нагревателей, вентиляторов и электромагнитных клапанов от отдельного источника от 5 до 36 В.",
    "Lampen, Heizungen, Lüfter und Magnetventile aus einer eigenen Versorgung mit 5 bis 36 V schalten.",
    "Conmutar lámparas, calefactores, ventiladores y electroválvulas desde una fuente aparte de 5 a 36 V.",
  ],
  care: [
    "Connect the controller ground to the small connector, not to the load terminal. Motors and valves need a freewheeling diode. Add a heat sink above 10 A, the maximum is 20 A. Keep load current off the breadboard.",
    "Землю контроллера подключайте к маленькому разъёму, а не к клемме нагрузки. Для моторов и клапанов нужен обратный диод. При токе выше 10 А ставьте радиатор, предел - 20 А. Не ведите ток нагрузки через макетную плату.",
    "Die Controllermasse gehört an den kleinen Stecker, nicht an die Lastklemme. Motoren und Ventile brauchen eine Freilaufdiode. Über 10 A einen Kühlkörper ergänzen, das Maximum sind 20 A. Laststrom nicht über das Steckbrett führen.",
    "Conecta la masa del controlador al conector pequeño, no al borne de carga. Motores y válvulas necesitan un diodo de rueda libre. Por encima de 10 A añade un disipador, el máximo es 20 A. No pases la corriente de carga por la placa de pruebas.",
  ],
};
