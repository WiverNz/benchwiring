import type { Overview } from "./contract.ts";

export function adapter(name: string, host: string, ports: string): Overview {
  return {
    summary: [
      `The ${name} brings the pins of a ${host} to connectors for ${ports}.`,
      `Плата ${name} выводит контакты контроллера ${host} на разъёмы для ${ports}.`,
      `Die Platine ${name} führt die Anschlüsse des ${host} zu Buchsen für ${ports}.`,
      `La placa ${name} lleva las señales del ${host} a conectores para ${ports}.`,
    ],
    works: [
      "Each row shows a connector in pin order. Repeated signal names share a net. Connect the host pins explicitly.",
      "Каждая строка показывает разъём по порядку контактов. Одинаковые имена означают общую цепь. Подключайте выводы контроллера явно.",
      "Jede Reihe zeigt einen Anschluss in Pinfolge. Gleiche Signalnamen sind verbunden. Die Pins des Controllers einzeln verbinden.",
      "Cada fila muestra un conector en orden de pin. Los nombres iguales comparten una red. Conecta cada pin del controlador.",
    ],
    uses: [
      "Plan a sensor harness and check for shared pins before inserting the controller.",
      "Спланируйте кабели датчиков и проверьте общие выводы до установки контроллера.",
      "Die Sensorleitungen planen und vor dem Einsetzen des Controllers gemeinsam genutzte Pins prüfen.",
      "Planifica el cableado de sensores y comprueba los pines compartidos antes de insertar el controlador.",
    ],
    care: [
      "Match the socket orientation and revision. A supply selector does not make the GPIO tolerant of a higher voltage.",
      "Проверьте ориентацию разъёма и ревизию. Выбор питания не повышает допустимое напряжение GPIO.",
      "Ausrichtung und Version prüfen. Der Spannungswahlschalter erhöht die zulässige Spannung der GPIOs nicht.",
      "Comprueba la orientación y la revisión. El selector de alimentación no aumenta la tensión permitida en los GPIO.",
    ],
  };
}

export function loom(name: string, ends: string): Overview {
  return {
    summary: [
      `The ${name} cable carries separate conductors between the two ends (${ends}).`,
      `В кабеле ${name} отдельные жилы соединяют соответствующие выводы с двух сторон (${ends}).`,
      `Das Kabel ${name} verbindet die beiden Enden mit getrennten Adern (${ends}).`,
      `El cable ${name} une los dos extremos mediante conductores independientes (${ends}).`,
    ],
    works: [
      "Follow a coloured line from end to end. Only the two contacts of that conductor share a net.",
      "Проследите цветную жилу от конца до конца. Соединены только два контакта одной жилы.",
      "Der Farbe von Ende zu Ende folgen. Nur die beiden Kontakte derselben Ader sind verbunden.",
      "Sigue el color de extremo a extremo. Solo los dos contactos de un mismo conductor están unidos.",
    ],
    uses: [
      "Show a detachable connection without losing the identity of each signal.",
      "Показывает разъёмное соединение с обозначением каждого сигнала.",
      "Eine lösbare Verbindung mit den einzelnen Signalen darstellen.",
      "Representa una conexión desmontable sin perder la identidad de cada señal.",
    ],
    care: [
      "Check the contact order with power off. A red wire is not always positive. The cable does not translate logic levels.",
      "Без питания проверьте порядок контактов. Красный провод не всегда плюс. Кабель не меняет уровни сигналов.",
      "Die Belegung stromlos prüfen. Rot ist nicht immer Plus. Das Kabel passt die Logikpegel nicht an.",
      "Comprueba los contactos sin alimentación. El rojo no siempre es positivo. El cable no adapta los niveles lógicos.",
    ],
  };
}

export function trigger(name: string): Overview {
  return {
    summary: [
      `The ${name} asks a USB Power Delivery source for a selected output voltage.`,
      `Модуль ${name} запрашивает у источника USB Power Delivery выбранное напряжение питания.`,
      `Das Modul ${name} fordert die gewählte Spannung von einer USB-Power-Delivery-Quelle an.`,
      `El módulo ${name} solicita la tensión seleccionada a una fuente USB Power Delivery.`,
    ],
    works: [
      "The button selects a profile. The source must accept it. Record the negotiated voltage in the diagram.",
      "Кнопка выбирает профиль. Источник должен его принять. Укажите согласованное напряжение на схеме.",
      "Die Taste wählt ein Profil. Die Quelle muss es annehmen. Die ausgehandelte Spannung im Plan eintragen.",
      "El botón selecciona un perfil. La fuente debe aceptarlo. Indica la tensión negociada en el diagrama.",
    ],
    uses: [
      "Power a suitable DC load from a compatible charger.",
      "Питание подходящей нагрузки от совместимого зарядного устройства.",
      "Eine passende Last aus einem kompatiblen Ladegerät versorgen.",
      "Alimenta una carga compatible desde un cargador adecuado.",
    ],
    care: [
      "Measure the unloaded output before attaching a load. Check the source, cable and pad ratings.",
      "Измерьте выход без нагрузки. Проверьте допустимый ток источника, кабеля и площадок.",
      "Den Ausgang ohne Last messen und die Grenzwerte für Quelle, Kabel und Pads prüfen.",
      "Mide la salida sin carga y comprueba los límites de la fuente, el cable y los contactos.",
    ],
  };
}
