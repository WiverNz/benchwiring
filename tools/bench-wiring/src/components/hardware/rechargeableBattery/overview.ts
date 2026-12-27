import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A rechargeable battery with two leads, such as a flat lithium polymer cell on a small plug. It is the usual battery for charger, UPS and controller boards.",
    "Аккумулятор с двумя выводами, например плоский литий-полимерный элемент с маленьким штекером. Это обычная батарея для плат зарядки, ИБП и контроллеров.",
    "Ein Akku mit zwei Leitungen, etwa eine flache Lithium-Polymer-Zelle mit kleinem Stecker. Er ist der übliche Akku für Lade-, USV- und Controllerplatinen.",
    "Una batería recargable con dos cables, como una celda plana de polímero de litio con un pequeño conector. Es la batería habitual de placas de carga, SAI y controladores.",
  ],
  works: [
    "The chemistry sets the voltage of each cell: lithium is full near 4.2 V and empty near 3 V, LiFePO4 runs lower. Cells in series add up. A small protection board often cuts the battery off when overcharged, empty or shorted.",
    "Химия задаёт напряжение элемента: литиевый заряжен около 4,2 В и разряжен около 3 В, LiFePO4 работает ниже. Последовательные элементы складываются. Плата защиты часто отключает аккумулятор при перезаряде, разряде или замыкании.",
    "Die Chemie bestimmt die Zellspannung: Lithium ist bei etwa 4,2 V voll und nahe 3 V leer, LiFePO4 liegt tiefer. Zellen in Reihe addieren sich. Eine Schutzplatine trennt den Akku oft bei Überladung, Tiefentladung oder Kurzschluss.",
    "La química fija la tensión de cada celda: el litio está lleno hacia 4,2 V y vacío cerca de 3 V, la LiFePO4 trabaja más baja. Las celdas en serie se suman. Una placa de protección suele cortarla si se sobrecarga, se vacía o se cortocircuita.",
  ],
  uses: [
    "Running a sensor node or a small controller board away from mains power, behind a charger or a UPS board that makes the voltage the circuit needs.",
    "Питание узла с датчиками или небольшой платы контроллера без сети, через плату зарядки или ИБП, которая выдаёт нужное схеме напряжение.",
    "Einen Sensorknoten oder eine kleine Controllerplatine ohne Netz betreiben, hinter einer Lade- oder USV-Platine, die die nötige Spannung erzeugt.",
    "Alimentar un nodo de sensores o una placa de controlador pequeña sin red, detrás de una placa de carga o SAI que da la tensión que necesita el circuito.",
  ],
  care: [
    "The same plug is sold with both pin orders, so measure + and - before plugging into a board. Charge only with a charger for its chemistry, never puncture or short it, and stop using it if it swells.",
    "Один и тот же штекер продаётся с обеими раскладками, поэтому измерьте + и - перед подключением к плате. Заряжайте только зарядным устройством для его химии, никогда не прокалывайте и не замыкайте его, а вздувшийся аккумулятор больше не используйте.",
    "Derselbe Stecker wird in beiden Belegungen verkauft, also + und - vor dem Einstecken in eine Platine messen. Nur mit einem Ladegerät für seine Chemie laden, nie durchstechen oder kurzschließen, und einen aufgeblähten Akku nicht weiter verwenden.",
    "El mismo conector se vende con ambas disposiciones de pines, así que mide + y - antes de enchufarlo a una placa. Cárgala solo con un cargador para su química, nunca la perfores ni la cortocircuites, y deja de usarla si se hincha.",
  ],
};
