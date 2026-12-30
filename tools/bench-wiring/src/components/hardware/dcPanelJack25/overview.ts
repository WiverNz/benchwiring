import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A flange socket mounted in the wall of a box, where the plug of an external power adapter goes in.",
    "Фланцевое гнездо в стенке корпуса, в которое вставляется штекер внешнего блока питания.",
    "Eine Flanschbuchse in der Gehäusewand, in die der Stecker eines externen Netzteils gesteckt wird.",
    "Una toma con brida montada en la pared de una caja, donde entra el conector de un adaptador externo.",
  ],
  works: [
    "The plug touches a center pin and a spring for its outer sleeve. Wires soldered to the lugs inside carry both poles on. A third lug belongs to a switch contact that moves when a plug goes in.",
    "Штекер касается центрального штыря и пружины внешней гильзы. Провода, припаянные к выводам внутри, передают оба полюса дальше. Третий вывод относится к контакту, который сдвигается при вставке штекера.",
    "Der Stecker berührt einen Mittelstift und eine Feder für seine Hülse. Innen an die Lötfahnen gelötete Drähte führen beide Pole weiter. Eine dritte Fahne gehört zu einem Schaltkontakt, der sich beim Einstecken bewegt.",
    "El conector toca un pin central y un muelle para su manguito. Los cables soldados a los terminales llevan ambos polos. Un tercer terminal es un contacto que se mueve al entrar el conector.",
  ],
  uses: [
    "A sealed power inlet on the enclosure of a controller or pump box.",
    "Вход питания в корпусе контроллера или блока насоса.",
    "Ein Stromeingang am Gehäuse eines Controllers oder einer Pumpenbox.",
    "Una entrada de alimentación en la caja de un controlador o de una bomba.",
  ],
  care: [
    "Plug size must match exactly: this one takes a 2.5 mm center pin. Mark the polarity next to it, and check with a meter which lug is center before you solder.",
    "Размер штекера должен совпадать точно: здесь центральный штырь 2,5 мм. Подпишите полярность рядом и перед пайкой проверьте мультиметром, какой вывод центральный.",
    "Die Steckergröße muss genau passen: hier ein Mittelstift von 2,5 mm. Die Polarität daneben markieren und vor dem Löten mit dem Messgerät die Mittelfahne finden.",
    "El tamaño del conector debe coincidir exactamente: aquí el pin central es de 2,5 mm. Marca la polaridad al lado y comprueba con el multímetro qué terminal es el central antes de soldar.",
  ],
};
