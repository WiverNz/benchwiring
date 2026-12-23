import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A rain gauge for outdoor plants. It counts how often a small bucket under its funnel fills and tips.",
    "Дождемер для растений на улице. Он считает, сколько раз маленький ковш под воронкой наполняется и опрокидывается.",
    "Ein Regenmesser für Pflanzen im Freien. Er zählt, wie oft eine kleine Wippe unter dem Trichter voll wird und kippt.",
    "Un pluviómetro para plantas al aire libre. Cuenta cuántas veces se llena y vuelca una pequeña cubeta bajo el embudo.",
  ],
  works: [
    "Rain runs through the funnel into one of two small buckets. A full bucket tips, empties and brings the other one under the funnel. Each tip is about 0.28 mm of rain. The adapter board counts tips and reports totals over I²C or UART.",
    "Дождь стекает через воронку в один из двух ковшей. Полный ковш опрокидывается, опорожняется и подставляет под воронку второй. Каждое опрокидывание соответствует примерно 0,28 мм осадков. Плата адаптера считает импульсы и передаёт итоги по I²C или UART.",
    "Regen läuft durch den Trichter in eine von zwei kleinen Schalen. Eine volle kippt, leert sich und bringt die andere unter den Trichter. Jede Kippung entspricht etwa 0,28 mm Regen. Die Adapterplatine zählt und meldet Summen über I²C oder UART.",
    "La lluvia baja por el embudo a una de dos cubetas. Una cubeta llena vuelca, se vacía y deja la otra bajo el embudo. Cada vuelco son unos 0,28 mm de lluvia. La placa adaptadora cuenta y envía totales por I²C o UART.",
  ],
  uses: [
    "Postponing automatic watering of balcony and garden plants while it rains, rain statistics.",
    "Отсрочка автоматического полива растений на балконе и в саду во время дождя, статистика осадков.",
    "Automatisches Gießen von Balkon- und Gartenpflanzen bei Regen verschieben, Regenstatistik.",
    "Aplazar el riego automático de plantas de balcón y jardín mientras llueve, estadísticas de lluvia.",
  ],
  care: [
    "Mount it level with free drainage and keep leaves and dirt out of the funnel. Keep the adapter board dry in a closed box. Check the calibration with a known amount of water poured slowly.",
    "Устанавливайте горизонтально со свободным стоком и не допускайте листьев и грязи в воронке. Плату адаптера держите сухой в закрытом корпусе. Калибровку проверьте известным объёмом воды, наливая его медленно.",
    "Waagerecht mit freiem Ablauf montieren, Laub und Schmutz aus dem Trichter halten. Die Adapterplatine trocken in einem geschlossenen Gehäuse halten. Die Kalibrierung mit einer bekannten, langsam eingegossenen Wassermenge prüfen.",
    "Móntalo nivelado con drenaje libre y mantén el embudo sin hojas ni suciedad. Guarda la placa adaptadora seca en una caja cerrada. Comprueba la calibración con una cantidad conocida de agua vertida despacio.",
  ],
};
