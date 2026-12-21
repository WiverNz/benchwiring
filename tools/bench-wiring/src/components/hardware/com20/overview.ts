import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A plug-in power supply for one plant lamp. It turns mains voltage into 24 V DC at a round plug.",
    "Блок питания для одной лампы для растений. Превращает сетевое напряжение в 24 В постоянного тока на круглом штекере.",
    "Ein Steckernetzteil für eine Pflanzenlampe. Es macht aus Netzspannung 24 V DC an einem runden Stecker.",
    "Una fuente de alimentación para una lámpara de plantas. Convierte la red en 24 V CC en un conector redondo.",
  ],
  works: [
    "The closed housing separates the low voltage from the mains. The plug has two contacts, the inner center and the outer sleeve. Which one is positive is not stated by the maker.",
    "Закрытый корпус отделяет низкое напряжение от сети. У штекера два контакта: внутренний и внешний. Какой из них плюсовой, производитель не указывает.",
    "Das geschlossene Gehäuse trennt die Kleinspannung vom Netz. Der Stecker hat zwei Kontakte, innen und außen. Welcher positiv ist, nennt der Hersteller nicht.",
    "La carcasa cerrada separa la baja tensión de la red. El conector tiene dos contactos, el central y el exterior. El fabricante no dice cuál es el positivo.",
  ],
  uses: [
    "Feeding one 20 W Cosmorrow bar, directly or through a MOSFET switch and a current sensor.",
    "Питание одной планки Cosmorrow 20 Вт, напрямую или через ключ MOSFET и датчик тока.",
    "Eine 20-W-Cosmorrow-Leiste versorgen, direkt oder über einen MOSFET-Schalter und einen Stromsensor.",
    "Alimentar una barra Cosmorrow de 20 W, directamente o a través de un interruptor MOSFET y un sensor de corriente.",
  ],
  care: [
    "Do not open it. It cannot be dimmed itself, so the switch belongs on the 24 V side. Measure voltage and polarity before the first connection. One supply carries one 20 W bar.",
    "Не вскрывайте. Сам блок не диммируется, поэтому ключ ставят на стороне 24 В. Перед первым подключением измерьте напряжение и полярность. Один блок питает одну планку 20 Вт.",
    "Nicht öffnen. Das Netzteil selbst ist nicht dimmbar, der Schalter gehört auf die 24-V-Seite. Vor dem ersten Anschluss Spannung und Polarität messen. Ein Netzteil trägt eine 20-W-Leiste.",
    "No la abras. La fuente no se atenúa, el interruptor va en el lado de 24 V. Mide tensión y polaridad antes de la primera conexión. Una fuente alimenta una barra de 20 W.",
  ],
};
