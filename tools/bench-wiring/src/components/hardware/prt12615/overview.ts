import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A full-size solderless breadboard from SparkFun. Its supply rails are split in the middle, so the left and right halves are separate.",
    "Полноразмерная беспаечная макетная плата SparkFun. Её шины питания разделены посередине, левая и правая половины не соединены.",
    "Ein großes lötfreies Steckbrett von SparkFun. Seine Versorgungsschienen sind in der Mitte getrennt, linke und rechte Hälfte sind also unabhängig.",
    "Una placa de pruebas sin soldadura de tamaño completo de SparkFun. Sus carriles están partidos en el centro, así que las dos mitades son independientes.",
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
    "Bridge the rails in the middle if both halves need the same supply. The two printed scales run in opposite directions, so count the holes. Only for small currents.",
    "Если обеим половинам нужно одно питание, соедините шины посередине перемычками. Две печатные шкалы идут навстречу друг другу, поэтому считайте отверстия. Только для малых токов.",
    "Brauchen beide Hälften dieselbe Versorgung, die Schienen in der Mitte überbrücken. Die zwei Skalen laufen gegeneinander, deshalb die Löcher zählen. Nur für kleine Ströme.",
    "Si ambas mitades necesitan la misma alimentación, puentea los carriles en el centro. Las dos escalas impresas van en sentidos opuestos, así que cuenta los orificios. Solo para corrientes pequeñas.",
  ],
};
