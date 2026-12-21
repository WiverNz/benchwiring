import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A slim lamp bar for plants. Many white and a few red LEDs give light for growth from a safe low voltage.",
    "Узкая лампа-планка для растений. Много белых и несколько красных светодиодов дают свет для роста от безопасного низкого напряжения.",
    "Eine schmale Leuchtleiste für Pflanzen. Viele weiße und einige rote LEDs geben Wachstumslicht aus sicherer Kleinspannung.",
    "Una barra de luz delgada para plantas. Muchos LED blancos y algunos rojos dan luz de crecimiento con una baja tensión segura.",
  ],
  works: [
    "The bar takes 24 V DC and sets its LED current itself. It is dimmed by switching the supply on and off quickly, between 100 Hz and 3 kHz.",
    "Планка питается от 24 В постоянного тока и сама задаёт ток светодиодов. Яркость меняют быстрым включением и выключением питания, от 100 Гц до 3 кГц.",
    "Die Leiste nimmt 24 V DC und stellt den LED-Strom selbst ein. Gedimmt wird durch schnelles Ein- und Ausschalten der Versorgung, zwischen 100 Hz und 3 kHz.",
    "La barra usa 24 V CC y regula ella misma la corriente de los LED. Se atenúa conmutando rápido la alimentación, entre 100 Hz y 3 kHz.",
  ],
  uses: [
    "Seedlings, shelves with several layers, small grow tents and test stands with a measured light level.",
    "Рассада, многоярусные полки, небольшие гроубоксы и стенды с измеряемой освещённостью.",
    "Sämlinge, Regale mit mehreren Ebenen, kleine Growzelte und Versuchsstände mit gemessenem Licht.",
    "Plántulas, estantes de varios niveles, carpas de cultivo pequeñas y bancos de prueba con luz medida.",
  ],
  care: [
    "Never feed more than 24 V and use no constant-current driver. The plug polarity is not documented, so measure it at the original supply. Do not look into the bright bar.",
    "Не подавайте больше 24 В и не используйте драйвер постоянного тока. Полярность штекера не указана, измерьте её на родном блоке питания. Не смотрите на включённую лампу.",
    "Nie mehr als 24 V anlegen und keinen Konstantstromtreiber verwenden. Die Steckerpolarität ist nicht dokumentiert, also am Originalnetzteil messen. Nicht in die helle Leiste schauen.",
    "No le des más de 24 V ni uses un driver de corriente constante. La polaridad no está documentada, mídela en la fuente original. No mires la barra encendida.",
  ],
};
