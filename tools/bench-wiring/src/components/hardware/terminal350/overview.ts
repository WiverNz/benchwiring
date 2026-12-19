import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A narrow block with two screws, common on ready-made modules. Its pins do not match the holes of a prototyping board.",
    "Узкая колодка с двумя винтами, часто стоит на готовых модулях. Её выводы не попадают в отверстия макетной платы.",
    "Ein schmaler Block mit zwei Schrauben, oft auf fertigen Modulen. Seine Stifte passen nicht in das Lochraster.",
    "Un bloque estrecho con dos tornillos, habitual en módulos. Sus pines no coinciden con los orificios de una placa de prototipos.",
  ],
  works: [
    "Two solder pins hold it on the board. Each screw clamps one wire and joins it to the pin of the same number.",
    "Два вывода удерживают клемму на плате. Каждый винт зажимает провод и соединяет его с выводом с тем же номером.",
    "Zwei Lötstifte halten sie auf der Platine. Jede Schraube klemmt einen Draht und verbindet ihn mit dem Stift gleicher Nummer.",
    "Dos pines la sujetan a la placa. Cada tornillo aprieta un cable y lo une al pin del mismo número.",
  ],
  uses: [
    "Custom boards with matching holes. On a prototyping board use the 5.08 mm version.",
    "Собственные платы с подходящими отверстиями. Для макетной платы берите вариант 5,08 мм.",
    "Eigene Platinen mit passenden Löchern. Auf Lochraster die Ausführung mit 5,08 mm nehmen.",
    "Placas propias con orificios adecuados. En una placa de prototipos usa la versión de 5,08 mm.",
  ],
  care: [
    "Do not bend the pins to make it fit. They break, and the force pulls off the pads.",
    "Не подгибайте выводы, чтобы они вошли. Они ломаются, а усилие отрывает площадки.",
    "Stifte nicht passend biegen. Sie brechen, und die Kraft reißt Pads ab.",
    "No dobles los pines para que entre. Se rompen y la fuerza arranca los pads.",
  ],
};
