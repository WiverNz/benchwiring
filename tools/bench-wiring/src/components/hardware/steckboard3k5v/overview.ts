import type { Overview } from "../shared/contract.ts";

export const overview: Overview = {
  summary: [
    "A solderless board with three separate terminal blocks on an aluminium plate and four binding posts.",
    "Беспаечная плата с тремя отдельными контактными блоками и четырьмя клеммами на алюминиевом основании.",
    "Ein lötfreies Steckbrett mit drei getrennten Kontaktfeldern und vier Polklemmen auf einer Aluminiumplatte.",
    "Una placa sin soldadura con tres bloques de contactos y cuatro bornes sobre una base de aluminio.",
  ],
  works: [
    "Read aL1 as A in the left block at row 1. M is middle and R is right. Each row joins A-E separately from F-J. D1-D4 run downwards and D5 runs across the top.",
    "Адрес aL1 означает A в левом блоке в строке 1. M указывает на средний блок, R на правый. В строке отдельно соединены A-E и F-J. Шины D1-D4 идут вниз, D5 слева направо сверху.",
    "Bei aL1 liegt A links in Reihe 1. M ist die Mitte und R die rechte Seite. A-E und F-J sind je Reihe getrennte Gruppen. D1-D4 laufen nach unten und D5 oben nach rechts.",
    "En aL1, A está a la izquierda en la fila 1. M es el centro y R la derecha. A-E y F-J son grupos separados por fila. D1-D4 bajan y D5 va a la derecha por arriba.",
  ],
  uses: [
    "Keep the controller and sensor circuits in separate blocks and link them with jumpers.",
    "Разместите контроллер и датчики в разных блоках и соедините их перемычками.",
    "Den Controller und die Sensoren in getrennte Felder stecken und mit Brücken verbinden.",
    "Coloca el controlador y los sensores en bloques separados y únelos con puentes.",
  ],
  care: [
    "Check continuity with power off before using the rails. Wire each post explicitly. Keep pump current off the board.",
    "Без питания проверьте целостность шин. Клеммы соединяйте проводами. Не пропускайте ток насоса через плату.",
    "Die Schienen stromlos auf Durchgang prüfen. Die Klemmen einzeln verdrahten. Kein Pumpenstrom über die Platine.",
    "Comprueba la continuidad sin alimentación. Cablea cada borne por separado. Evita la corriente de la bomba en la placa.",
  ],
};
