import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A water leak sensor. It switches a relay when water reaches its two metal pins and can so warn of a leak.",
    "Датчик протечки воды. Когда вода касается двух металлических электродов, он переключает реле и так предупреждает о протечке.",
    "Ein Wassermelder. Erreicht Wasser seine zwei Metallstifte, schaltet er ein Relais und warnt so vor einem Leck.",
    "Un detector de fugas de agua. Cuando el agua llega a sus dos puntas metálicas, conmuta un relé y avisa de la fuga.",
  ],
  works: [
    "Water closes a weak circuit between the pins. The relay then connects COM to the other output: NO closes and NC opens.",
    "Вода замыкает слабую цепь между электродами. Тогда реле соединяет COM с другим выходом: NO замыкается, а NC размыкается.",
    "Wasser schließt einen schwachen Stromkreis zwischen den Stiften. Das Relais verbindet COM dann mit dem anderen Ausgang: NO schließt, NC öffnet.",
    "El agua cierra un circuito débil entre las puntas. El relé une entonces COM con la otra salida: NO se cierra y NC se abre.",
  ],
  uses: [
    "Alarm or pump stop in a kitchen, cellar, greenhouse or beside a tank.",
    "Сигнал тревоги или остановка насоса на кухне, в подвале, теплице или рядом с баком.",
    "Alarm oder Pumpenstopp in Küche, Keller, Gewächshaus oder neben einem Tank.",
    "Alarma o parada de la bomba en cocina, sótano, invernadero o junto a un depósito.",
  ],
  care: [
    "Supply 7 to 18 V DC, so an ESP32 cannot power it. Use only the relay contacts for the controller input and check first that they carry no voltage.",
    "Питание от 7 до 18 В постоянного тока, ESP32 его не запитает. К входу контроллера подключайте только контакты реле и сначала убедитесь, что на них нет напряжения.",
    "Versorgung 7 bis 18 V DC, ein ESP32 kann ihn also nicht speisen. Für den Controllereingang nur die Relaiskontakte nutzen und vorher prüfen, dass sie spannungsfrei sind.",
    "Alimentación de 7 a 18 V CC, así que un ESP32 no puede alimentarlo. Usa solo los contactos del relé para la entrada del controlador y comprueba antes que no tienen tensión.",
  ],
};
