import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A solderless breadboard with 830 holes. Parts and wires are plugged in, so you can build and change a circuit without soldering.",
    "Беспаечная макетная плата на 830 отверстий. Детали и провода просто вставляют, поэтому схему можно собрать и изменить без пайки.",
    "Ein lötfreies Steckbrett mit 830 Löchern. Bauteile und Drähte werden nur gesteckt. So lässt sich eine Schaltung ohne Löten aufbauen und ändern.",
    "Una placa de pruebas sin soldadura con 830 orificios. Los componentes y cables se insertan, así puedes montar y cambiar un circuito sin soldar.",
  ],
  works: [
    "Push in the leads of parts and jumper wires. The five holes a-e or f-j of one column are joined inside. The long rails at the edges distribute supply and ground.",
    "Вставьте выводы деталей и перемычки в отверстия. Пять отверстий a-e или f-j одной колонки соединены внутри. Длинные шины по краям разводят питание и землю.",
    "Bauteildrähte und Steckbrücken in die Löcher stecken. Die fünf Löcher a-e oder f-j einer Spalte sind innen verbunden. Die langen Schienen am Rand verteilen Versorgung und Masse.",
    "Inserta las patas de los componentes y los puentes. Los cinco orificios a-e o f-j de una columna están unidos por dentro. Los carriles largos del borde reparten alimentación y masa.",
  ],
  uses: [
    "First versions of a circuit, learning and tests, before anything is soldered.",
    "Первые варианты схемы, обучение и проверки, пока ничего не паяют.",
    "Erste Versionen einer Schaltung, Lernen und Tests, bevor gelötet wird.",
    "Primeras versiones de un circuito, aprendizaje y pruebas antes de soldar.",
  ],
  care: [
    "Contacts are for small currents, not for pumps or motors. Check with a multimeter whether the rails run through, and which side is plus.",
    "Контакты рассчитаны на малые токи, не для насосов и моторов. Мультиметром проверьте, непрерывны ли шины и где плюс.",
    "Die Kontakte sind für kleine Ströme gedacht, nicht für Pumpen oder Motoren. Mit dem Multimeter prüfen, ob die Schienen durchgehen und wo Plus liegt.",
    "Los contactos son para corrientes pequeñas, no para bombas ni motores. Comprueba con un multímetro si los carriles son continuos y cuál es el positivo.",
  ],
};
