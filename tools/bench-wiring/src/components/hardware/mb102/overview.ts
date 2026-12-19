import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A common full-size solderless breadboard sold under many names. It holds parts and wires for a test circuit without soldering.",
    "Распространённая полноразмерная беспаечная макетная плата, которую продают под разными именами. На ней собирают пробные схемы без пайки.",
    "Ein verbreitetes großes lötfreies Steckbrett, das unter vielen Namen verkauft wird. Darauf entstehen Testschaltungen ohne Löten.",
    "Una placa de pruebas sin soldadura de tamaño completo muy común, vendida con muchos nombres. Permite montar circuitos de prueba sin soldar.",
  ],
  works: [
    "Push in the leads of parts and jumper wires. The five holes a–e or f–j of one column are joined inside. The long rails at the edges distribute supply and ground.",
    "Вставьте выводы деталей и перемычки в отверстия. Пять отверстий a–e или f–j одной колонки соединены внутри. Длинные шины по краям разводят питание и землю.",
    "Bauteildrähte und Steckbrücken in die Löcher stecken. Die fünf Löcher a–e oder f–j einer Spalte sind innen verbunden. Die langen Schienen am Rand verteilen Versorgung und Masse.",
    "Inserta las patas de los componentes y los puentes. Los cinco orificios a–e o f–j de una columna están unidos por dentro. Los carriles largos del borde reparten alimentación y masa.",
  ],
  uses: [
    "First versions of a circuit, learning and tests, before anything is soldered.",
    "Первые варианты схемы, обучение и проверки, пока ничего не паяют.",
    "Erste Versionen einer Schaltung, Lernen und Tests, bevor gelötet wird.",
    "Primeras versiones de un circuito, aprendizaje y pruebas antes de soldar.",
  ],
  care: [
    "Versions differ. Check the printed labels and measure whether the rails are continuous before relying on them. Only for small currents.",
    "Исполнения отличаются. Сверьте надписи и прозвоните шины, прежде чем на них полагаться. Только для малых токов.",
    "Die Ausführungen unterscheiden sich. Beschriftung prüfen und messen, ob die Schienen durchgehen, bevor man sich darauf verlässt. Nur für kleine Ströme.",
    "Las versiones varían. Revisa las marcas y mide si los carriles son continuos antes de confiar en ellos. Solo para corrientes pequeñas.",
  ],
};
