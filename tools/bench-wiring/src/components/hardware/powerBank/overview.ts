import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A rechargeable pack that gives 5 V on its USB ports. On the bench it runs a board away from the computer.",
    "Заряжаемый аккумуляторный блок, который выдаёт 5 В на свои USB-порты. На столе он питает плату вдали от компьютера.",
    "Ein aufladbarer Akkupack, der an seinen USB-Buchsen 5 V liefert. Am Arbeitsplatz versorgt er eine Platine fern vom Rechner.",
    "Un paquete recargable que da 5 V en sus puertos USB. En el banco alimenta una placa lejos del ordenador.",
  ],
  works: [
    "Inside are lithium cells and a converter that raises their voltage to 5 V. A charger with USB Power Delivery can ask some ports for a higher voltage, but a board with plain USB gets 5 V.",
    "Внутри литиевые элементы и преобразователь, который повышает их напряжение до 5 В. Зарядное устройство с USB Power Delivery может запросить у некоторых портов большее напряжение, но плата с обычным USB получает 5 В.",
    "Innen sitzen Lithiumzellen und ein Wandler, der ihre Spannung auf 5 V anhebt. Ein Gerät mit USB Power Delivery kann an manchen Buchsen eine höhere Spannung anfordern, eine Platine mit einfachem USB bekommt 5 V.",
    "Dentro hay celdas de litio y un convertidor que eleva su tensión a 5 V. Un aparato con USB Power Delivery puede pedir más tensión a algunos puertos, pero una placa con USB normal recibe 5 V.",
  ],
  uses: [
    "Running a sensor node outdoors or on a long test, charging phones and powering small boards without a mains adapter.",
    "Питание узла с датчиками на улице или в долгом тесте, зарядка телефонов и питание небольших плат без сетевого адаптера.",
    "Einen Sensorknoten draußen oder im Langzeittest betreiben, Telefone laden und kleine Platinen ohne Netzteil versorgen.",
    "Alimentar un nodo de sensores al aire libre o en una prueba larga, cargar teléfonos y alimentar placas pequeñas sin adaptador de red.",
  ],
  care: [
    "Many banks switch off when the load draws only a few milliamps, so a sleeping board can lose power. Read capacity and energy on the label, and never open, crush or heat the pack.",
    "Многие повербанки отключаются, когда нагрузка берёт всего несколько миллиампер, и спящая плата может остаться без питания. Ёмкость и энергию смотрите на этикетке; никогда не вскрывайте, не сдавливайте и не нагревайте блок.",
    "Viele Powerbanks schalten ab, wenn die Last nur wenige Milliampere zieht, eine schlafende Platine kann dann ohne Strom bleiben. Kapazität und Energie stehen auf dem Etikett; den Pack nie öffnen, quetschen oder erhitzen.",
    "Muchas baterías se apagan cuando la carga toma solo unos miliamperios, así que una placa en reposo puede quedarse sin alimentación. Lee la capacidad y la energía en la etiqueta, y nunca abras, aplastes ni calientes el paquete.",
  ],
};
