import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A light sensor board. It measures how bright the surroundings are for the human eye and reports the result in lux.",
    "Плата датчика света. Измеряет, насколько светло вокруг для человеческого глаза, и выдаёт результат в люксах.",
    "Eine Lichtsensorplatine. Sie misst, wie hell die Umgebung für das menschliche Auge ist, und liefert das Ergebnis in Lux.",
    "Una placa con sensor de luz. Mide lo clara que es la luz para el ojo humano y da el resultado en lux.",
  ],
  works: [
    "Light falls through the clear window onto a photodiode with an eye-like response. The chip answers over I²C at address 0x10. Gain and measuring time are set by the program.",
    "Свет через прозрачное окно попадает на фотодиод с чувствительностью как у глаза. Чип отвечает по I²C с адресом 0x10. Усиление и время измерения задаёт программа.",
    "Licht fällt durch das klare Fenster auf eine Fotodiode mit augenähnlicher Empfindlichkeit. Der Chip antwortet über I²C mit der Adresse 0x10. Verstärkung und Messzeit stellt das Programm ein.",
    "La luz entra por la ventana transparente a un fotodiodo con respuesta parecida al ojo. El chip responde por I²C en la dirección 0x10. El programa ajusta la ganancia y el tiempo de medida.",
  ],
  uses: [
    "Day and night detection, checking that a lamp is on, comparing the brightness of places.",
    "Определение дня и ночи, проверка включения лампы, сравнение освещённости разных мест.",
    "Tag und Nacht erkennen, prüfen, ob eine Lampe leuchtet, Helligkeit von Orten vergleichen.",
    "Detectar el día y la noche, comprobar si una lámpara está encendida, comparar la claridad de distintos lugares.",
  ],
  care: [
    "Lux says little about light for plants. A PAR sensor gives PPFD for that. Use 3.3 V at VIN with a 3.3 V controller. Do not cover the window and do not shade it with wires.",
    "Люксы мало говорят о свете для растений. Для этого нужен датчик PAR с результатом в PPFD. С контроллером на 3,3 В подавайте на VIN 3,3 В. Не закрывайте окно и не затеняйте его проводами.",
    "Lux sagt wenig über Pflanzenlicht aus. Dafür liefert ein PAR-Sensor PPFD. Mit einem 3,3-V-Controller 3,3 V an VIN nutzen. Das Fenster nicht abdecken und nicht mit Drähten beschatten.",
    "El lux dice poco sobre la luz para plantas. Para eso un sensor PAR da el PPFD. Con un controlador de 3,3 V usa 3,3 V en VIN. No tapes la ventana ni le hagas sombra con cables.",
  ],
};
