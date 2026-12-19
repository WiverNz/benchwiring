import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small pump with its own driver board. It moves and doses liquid, and the liquid touches only the tube.",
    "Небольшой насос с собственной платой управления. Он перекачивает и дозирует жидкость, которая касается только трубки.",
    "Eine kleine Pumpe mit eigener Treiberplatine. Sie fördert und dosiert Flüssigkeit, die nur den Schlauch berührt.",
    "Una bomba pequeña con su propia placa de control. Mueve y dosifica líquido, que solo toca el tubo.",
  ],
  works: [
    "Rollers squeeze a soft tube and push the liquid forward. A control signal on D sets speed and direction, as with a model servo.",
    "Ролики пережимают мягкую трубку и проталкивают жидкость вперёд. Управляющий сигнал на D задаёт скорость и направление, как у модельного сервопривода.",
    "Rollen drücken einen weichen Schlauch zusammen und schieben die Flüssigkeit weiter. Ein Steuersignal an D bestimmt Drehzahl und Richtung wie bei einem Modellbau-Servo.",
    "Unos rodillos aprietan un tubo blando y empujan el líquido. Una señal de control en D fija la velocidad y el sentido, como en un servo de modelismo.",
  ],
  uses: [
    "Watering plants, hydroponics and dosing small amounts of liquid.",
    "Полив растений, гидропоника и дозирование небольших объёмов жидкости.",
    "Pflanzen bewässern, Hydroponik und kleine Flüssigkeitsmengen dosieren.",
    "Regar plantas, hidroponía y dosificar pequeñas cantidades de líquido.",
  ],
  care: [
    "Needs its own supply of 5 to 6 V with up to 2.5 A peak. Never power it from a breadboard or the ESP32. Make sure it stays still while the controller starts.",
    "Нужен отдельный источник от 5 до 6 В с пиковым током до 2,5 А. Не питайте насос от макетной платы или ESP32. Убедитесь, что он стоит, пока запускается контроллер.",
    "Braucht eine eigene Versorgung mit 5 bis 6 V und bis zu 2,5 A Spitze. Nie über Steckbrett oder ESP32 versorgen. Sicherstellen, dass sie beim Start des Controllers stillsteht.",
    "Necesita su propia fuente de 5 a 6 V con hasta 2,5 A de pico. No la alimentes desde una placa de pruebas ni desde el ESP32. Asegúrate de que no gira mientras arranca el controlador.",
  ],
};
