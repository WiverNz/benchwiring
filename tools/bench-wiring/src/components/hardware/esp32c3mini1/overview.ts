import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A tiny Wi-Fi and Bluetooth LE module for products. It has the same chip family as the development board, but no USB socket, regulator or pins.",
    "Крошечный модуль Wi-Fi и Bluetooth LE для готовых изделий. Чип того же семейства, что на отладочной плате, но без разъёма USB, стабилизатора и штырей.",
    "Ein winziges Modul mit WLAN und Bluetooth LE für Produkte. Gleiche Chipfamilie wie auf der Entwicklerplatine, aber ohne USB-Buchse, Regler und Stifte.",
    "Un módulo diminuto con Wi-Fi y Bluetooth LE para productos. Usa la misma familia de chip que la placa de desarrollo, pero sin USB, regulador ni pines.",
  ],
  works: [
    "It is soldered flat onto a circuit board. The board supplies 3.3 V, starts the chip through EN and leads its pads to sensors and connectors.",
    "Его припаивают плашмя к печатной плате. Плата даёт 3,3 В, запускает чип через EN и выводит площадки к датчикам и разъёмам.",
    "Es wird flach auf eine Platine gelötet. Die Platine liefert 3,3 V, startet den Chip über EN und führt die Pads zu Sensoren und Steckern.",
    "Se suelda plano sobre una placa de circuito. La placa da 3,3 V, arranca el chip por EN y lleva los pads a sensores y conectores.",
  ],
  uses: [
    "Compact devices made in series, after the circuit has been tried with a development board.",
    "Компактные серийные устройства, когда схема уже проверена на отладочной плате.",
    "Kompakte Seriengeräte, nachdem die Schaltung mit einer Entwicklerplatine erprobt wurde.",
    "Equipos compactos fabricados en serie, una vez probado el circuito con una placa de desarrollo.",
  ],
  care: [
    "It does not fit a breadboard. The pads are only 0.8 mm apart and partly hidden, so it needs reflow soldering. Keep 15 mm around the antenna free.",
    "В макетную плату он не вставляется. Шаг площадок всего 0,8 мм, часть скрыта снизу, поэтому нужна пайка оплавлением. Вокруг антенны оставьте свободными 15 мм.",
    "Es passt nicht auf ein Steckbrett. Die Pads liegen nur 0,8 mm auseinander und teils verdeckt, nötig ist Reflow-Löten. Rund um die Antenne 15 mm frei lassen.",
    "No encaja en una placa de pruebas. Los pads están a solo 0,8 mm y algunos quedan ocultos, así que requiere soldadura por refusión. Deja 15 mm libres alrededor de la antena.",
  ],
};
