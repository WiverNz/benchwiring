import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small fuse soldered onto the board. It opens the supply line when a fault draws too much current.",
    "Небольшой предохранитель, припаянный к плате. Он размыкает питание, если из-за неисправности ток становится слишком большим.",
    "Eine kleine, auf die Platine gelötete Sicherung. Sie unterbricht die Versorgung, wenn ein Fehler zu viel Strom zieht.",
    "Un fusible pequeño soldado a la placa. Abre la alimentación cuando un fallo consume demasiada corriente.",
  ],
  works: [
    "All of the supply current flows through it. Above its rating the thin conductor inside melts and the circuit is open for good.",
    "Через него проходит весь ток питания. Выше номинала тонкий проводник внутри плавится, и цепь остаётся разомкнутой.",
    "Der gesamte Versorgungsstrom fließt hindurch. Über dem Nennwert schmilzt der dünne Leiter innen und der Stromkreis bleibt offen.",
    "Toda la corriente de alimentación pasa por él. Por encima de su valor, el conductor interno se funde y el circuito queda abierto.",
  ],
  uses: [
    "Directly behind the power connector, before the regulator and all other parts.",
    "Сразу за разъёмом питания, перед стабилизатором и всеми остальными деталями.",
    "Direkt hinter dem Versorgungsstecker, vor dem Regler und allen anderen Teilen.",
    "Justo después del conector de alimentación, antes del regulador y de los demás componentes.",
  ],
  care: [
    "Choose it so that normal operation and switching on do not blow it. Enter voltage and current. A blown chip fuse has to be soldered out.",
    "Подберите так, чтобы он не сгорал при обычной работе и включении. Укажите напряжение и ток. Сгоревший предохранитель придётся выпаивать.",
    "So wählen, dass Normalbetrieb und Einschalten sie nicht auslösen. Spannung und Strom eintragen. Eine ausgelöste Chipsicherung muss ausgelötet werden.",
    "Elígelo para que el uso normal y el encendido no lo fundan. Introduce tensión y corriente. Un fusible fundido hay que desoldarlo.",
  ],
};
