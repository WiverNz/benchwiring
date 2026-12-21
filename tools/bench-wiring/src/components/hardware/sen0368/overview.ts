import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A sensor that notices liquid through the wall of a tank. It sticks to the outside and never touches the water.",
    "Датчик, который чувствует жидкость через стенку бака. Он крепится снаружи и не касается воды.",
    "Ein Sensor, der Flüssigkeit durch die Tankwand erkennt. Er klebt außen und berührt das Wasser nie.",
    "Un sensor que detecta líquido a través de la pared del depósito. Se pega por fuera y nunca toca el agua.",
  ],
  works: [
    "Liquid behind the wall changes an electric field in front of the sensor head. The output then switches between two levels. A small adapter board holds the cable, the supply switch and two jumpers.",
    "Жидкость за стенкой меняет электрическое поле перед датчиком. Тогда выход переключается между двумя уровнями. Кабель, переключатель питания и две перемычки находятся на маленькой плате.",
    "Flüssigkeit hinter der Wand ändert ein elektrisches Feld vor dem Sensorkopf. Der Ausgang wechselt dann zwischen zwei Pegeln. Eine kleine Adapterplatine trägt Kabel, Versorgungsschalter und zwei Steckbrücken.",
    "El líquido detrás de la pared cambia un campo eléctrico delante del sensor. La salida pasa entonces de un nivel a otro. Una pequeña placa lleva el cable, el conmutador de alimentación y dos puentes.",
  ],
  uses: [
    "Lowest and highest level of a water tank with two sensors, dry-run protection for a pump, refill alarm.",
    "Минимальный и максимальный уровень в баке с двумя датчиками, защита насоса от сухого хода, сигнал долива.",
    "Tiefster und höchster Stand eines Wassertanks mit zwei Sensoren, Trockenlaufschutz einer Pumpe, Nachfüllalarm.",
    "Nivel mínimo y máximo de un depósito con dos sensores, protección de una bomba contra marcha en seco, aviso de llenado.",
  ],
  care: [
    "Runs on 5 to 12 V, so its output can be too high for a 3.3 V input. Measure it first. Metal walls, thick walls and films of water disturb it. Set the sensitivity on the real tank and test dry and wet.",
    "Питание от 5 до 12 В, поэтому выход может быть слишком высоким для входа 3,3 В. Сначала измерьте его. Металлические и толстые стенки и плёнка воды мешают. Настройте чувствительность на своём баке, проверьте пустым и полным.",
    "Läuft mit 5 bis 12 V, der Ausgang kann also für einen 3,3-V-Eingang zu hoch sein. Zuerst messen. Metallwände, dicke Wände und Wasserfilme stören. Empfindlichkeit am echten Tank einstellen, leer und voll prüfen.",
    "Funciona con 5 a 12 V, así que su salida puede ser demasiado alta para una entrada de 3,3 V. Mídela antes. Molestan las paredes metálicas o gruesas y las películas de agua. Ajusta la sensibilidad en el depósito real.",
  ],
};
