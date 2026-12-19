import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A holder for a small glass fuse in a supply line. The fuse melts when the current gets too high and so protects the wiring from fire.",
    "Держатель небольшого предохранителя в линии питания. При слишком большом токе предохранитель плавится и защищает проводку от возгорания.",
    "Ein Halter für eine kleine Feinsicherung in der Versorgungsleitung. Bei zu hohem Strom schmilzt sie und schützt die Leitungen vor Brand.",
    "Un portafusibles para una línea de alimentación. El fusible se funde si la corriente es demasiado alta y protege el cableado del fuego.",
  ],
  works: [
    "All of the current flows through a thin wire in the fuse. Above the rated current it heats up, melts and opens the circuit.",
    "Весь ток проходит через тонкую проволоку внутри предохранителя. Выше номинального тока она нагревается, плавится и размыкает цепь.",
    "Der gesamte Strom fließt durch einen dünnen Draht in der Sicherung. Über dem Nennstrom wird er heiß, schmilzt und öffnet den Stromkreis.",
    "Toda la corriente pasa por un hilo fino dentro del fusible. Por encima de la corriente nominal se calienta, se funde y abre el circuito.",
  ],
  uses: [
    "In the plus line right behind a battery or power supply, before pumps and longer cables.",
    "В плюсовом проводе сразу после батареи или блока питания, перед насосами и длинными кабелями.",
    "In der Plusleitung direkt hinter Akku oder Netzteil, vor Pumpen und längeren Kabeln.",
    "En el cable positivo justo después de la batería o la fuente, antes de bombas y cables largos.",
  ],
  care: [
    "Choose a fuse that blows before the thinnest wire gets too hot. Replace it only with the same rating and with the power off. It does not protect people from electric shock.",
    "Подберите предохранитель так, чтобы он сгорал раньше, чем перегреется самый тонкий провод. Меняйте только на такой же номинал и без питания. От удара током он не защищает.",
    "Die Sicherung so wählen, dass sie auslöst, bevor die dünnste Leitung zu heiß wird. Nur ohne Spannung und durch den gleichen Wert ersetzen. Vor einem Stromschlag schützt sie nicht.",
    "Elige un fusible que se funda antes de que el cable más fino se caliente demasiado. Cámbialo solo sin alimentación y por otro igual. No protege a las personas de una descarga.",
  ],
};
