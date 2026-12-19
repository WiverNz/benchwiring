import type { Overview } from "../shared/contract.ts";

// English, Russian, German, Spanish.
export const overview: Overview = {
  summary: [
    "A small waterproof solar panel. In sunlight it supplies a device outdoors or charges a battery through a charger.",
    "Небольшая водонепроницаемая солнечная панель. На солнце она питает устройство на улице или заряжает аккумулятор через зарядное устройство.",
    "Ein kleines wasserdichtes Solarmodul. Bei Sonne versorgt es ein Gerät im Freien oder lädt über einen Laderegler einen Akku.",
    "Un pequeño panel solar resistente al agua. Con sol alimenta un equipo al aire libre o carga una batería mediante un cargador.",
  ],
  works: [
    "The cells turn light into DC voltage. Voltage and current change constantly with sunlight, temperature and load.",
    "Элементы превращают свет в постоянное напряжение. Напряжение и ток всё время меняются вместе с освещением, температурой и нагрузкой.",
    "Die Zellen wandeln Licht in Gleichspannung. Spannung und Strom ändern sich ständig mit Sonne, Temperatur und Last.",
    "Las celdas convierten la luz en tensión continua. La tensión y la corriente cambian siempre con el sol, la temperatura y la carga.",
  ],
  uses: [
    "Garden and weather sensors together with a charger such as the Adafruit #6091.",
    "Садовые и погодные датчики вместе с зарядным устройством, например Adafruit #6091.",
    "Garten- und Wettersensoren zusammen mit einem Laderegler wie dem Adafruit #6091.",
    "Sensores de jardín y meteorológicos junto con un cargador como el Adafruit #6091.",
  ],
  care: [
    "The output is not regulated. Without a load it reaches about 8.5 V, although the panel is called 6 V. Never connect it directly to a controller or a pump.",
    "Выход не стабилизирован. Без нагрузки он достигает примерно 8,5 В, хотя панель называют 6 В. Никогда не подключайте её напрямую к контроллеру или насосу.",
    "Der Ausgang ist nicht geregelt. Ohne Last erreicht er etwa 8,5 V, obwohl das Modul als 6 V bezeichnet wird. Nie direkt an Controller oder Pumpe anschließen.",
    "La salida no está regulada. Sin carga llega a unos 8,5 V, aunque el panel se llame de 6 V. No la conectes nunca directamente a un controlador ni a una bomba.",
  ],
};
