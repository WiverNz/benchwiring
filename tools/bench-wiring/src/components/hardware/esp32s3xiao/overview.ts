import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A thumb-sized controller board with much memory. The Sense version adds a small plug-in board with a camera.",
    "Плата контроллера размером с большой палец и с большой памятью. В версии Sense к ней добавлена съёмная плата с камерой.",
    "Eine daumengroße Controller-Platine mit viel Speicher. Die Ausführung Sense hat zusätzlich eine kleine Steckplatine mit Kamera.",
    "Una placa del tamaño de un pulgar con mucha memoria. La versión Sense añade una pequeña placa enchufable con cámara.",
  ],
  works: [
    "The camera board sits on a tiny connector and uses signals of its own. All pins at the edges stay free for sensors, only the memory card shares three of them. Radio works through the supplied stick-on antenna.",
    "Плата камеры садится на крошечный разъём и использует отдельные сигналы. Все контакты по краям остаются датчикам, лишь карта памяти делит с ними три линии. Радио работает через наклеиваемую антенну из комплекта.",
    "Die Kameraplatine sitzt auf einem winzigen Anschluss und nutzt eigene Signale. Alle Pins am Rand bleiben für Sensoren frei, nur die Speicherkarte teilt sich drei davon. Gefunkt wird über die beiliegende Klebeantenne.",
    "La placa de cámara se monta en un conector diminuto y usa señales propias. Los pines del borde quedan libres para sensores, solo la tarjeta de memoria comparte tres. La radio usa la antena adhesiva incluida.",
  ],
  uses: [
    "A very small plant node, or a camera that watches a plant beside a few sensors.",
    "Очень маленький узел для растения или камера наблюдения рядом с несколькими датчиками.",
    "Ein sehr kleiner Pflanzenknoten oder eine Kamera, die neben einigen Sensoren eine Pflanze beobachtet.",
    "Un nodo muy pequeño para plantas, o una cámara que vigila una planta junto a unos pocos sensores.",
  ],
  care: [
    "Attach the antenna before you use the radio. Solder the pins first. They take 3.3 V, never 5 V. The battery pads have no protection against wrong polarity. With the camera the board gets warm, leave air around it.",
    "Подключите антенну до использования радио. Сначала припаяйте выводы. Они рассчитаны на 3,3 В, а не на 5 В. Площадки батареи не защищены от неверной полярности. С камерой плата греется, оставьте вокруг неё воздух.",
    "Vor dem Funken die Antenne anschließen. Zuerst die Stifte einlöten. Sie vertragen 3,3 V, nie 5 V. Die Akkupads haben keinen Verpolschutz. Mit Kamera wird die Platine warm, also Luft um sie lassen.",
    "Conecta la antena antes de usar la radio. Suelda primero los pines. Admiten 3,3 V, nunca 5 V. Los pads de batería no tienen protección de polaridad. Con cámara la placa se calienta, deja aire alrededor.",
  ],
};
