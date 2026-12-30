import type { FourLanguages, Interface, Need, NeedResult, Neighbor, Pin } from "./contract.ts";

// Facts that both ESP32-C3 modules share. Read on 2026-12-19 in the module
// datasheets and the ESP Hardware Design Guidelines for ESP32-C3.
export const guidelines = "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c3/schematic-checklist.html";
const layout = "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c3/pcb-layout-design.html";
// Base board and other parts stay this far from the antenna, in mm.
export const antennaClearance = 15;

// Pins that select the boot mode and pins of the native USB port.
export const esp32c3Pins = { boot: ["GPIO2", "GPIO8", "GPIO9"], usbData: ["GPIO18", "GPIO19"] };
const extra: Record<number, string> = {
  2: "strap", 8: "strap", 9: "strap / BOOT", 18: "USB D−", 19: "USB D+", 20: "UART0 RX", 21: "UART0 TX", 5: "ADC2 / MTDI",
};
// Signal and data of a module pad from the name in the datasheet.
export function modulePad(label: string): [signal: string, attrs: Partial<Pin>] {
  if (label === "GND") return ["Logic GND", { volts: 0, domain: "logic", group: "GND" }];
  if (label === "3V3") return ["3.3 V supply input", { domain: "logic", range: [3, 3.6], group: "3V3" }];
  if (label === "EN") return ["Enable · must not float", { domain: "logic", dir: "in" }];
  if (label === "NC") return ["Not connected inside", {}];
  const gpio = { TXD: 21, RXD: 20 }[label] ?? Number(label.slice(2));
  return [`GPIO${gpio} · 3.3 V ${extra[gpio] || "I/O"}`, { gpio, domain: "logic", dir: "io" }];
}

const found = (list: Neighbor[]): NeedResult => (list.length ? { status: "drawn", contacts: list.map((e) => e.key) } : "open");
// A part between two nets. `fits` judges its value, which may be missing.
const valued = (list: { id: string }[], ok: boolean): NeedResult =>
  list.length ? { status: ok ? "drawn" : "value", contacts: list.map((x) => x.id + ":1") } : "open";
const isUsb = (e: Neighbor) => /^USB D[−+]/.test(e.pin.signal);
const need = (
  id: string, level: Need["level"], source: string, title: FourLanguages, why: FourLanguages, check?: Need["check"], devkit?: boolean,
): Need => ({ id, level, source, title, why, ...(check && { check }), ...(devkit && { devkit }) });

export const esp32c3Needs = (datasheet: string, ordering: Need): Need[] => [
  need("supply", "required", guidelines,
    ["3.3 V supply for at least 500 mA", "Питание 3,3 В не менее 500 мА", "3,3-V-Versorgung mit mindestens 500 mA", "Alimentación de 3,3 V con al menos 500 mA"],
    ["The module takes 3.0 to 3.6 V. Espressif asks for a supply of 500 mA or more.", "Модулю нужно от 3,0 до 3,6 В. Espressif требует источник на 500 мА или больше.", "Das Modul braucht 3,0 bis 3,6 V. Espressif verlangt eine Versorgung mit 500 mA oder mehr.", "El módulo admite de 3,0 a 3,6 V. Espressif pide una fuente de 500 mA o más."],
    (c) => {
      const feeds = c.net("3V3").filter((e) => e.pin.source || e.pin.dir === "supply");
      if (!feeds.length) return "open";
      const ok = feeds.some((e) => e.pin.volts !== undefined && e.pin.volts >= 3 && e.pin.volts <= 3.6 && (e.device.rating?.amps ?? 0) >= 0.5);
      return { status: ok ? "drawn" : "value", contacts: feeds.map((e) => e.key) };
    }, true),
  need("ground", "required", datasheet,
    ["Ground joined to the supply", "Земля соединена с источником питания", "Masse mit der Versorgung verbunden", "Masa unida a la alimentación"],
    ["All GND pads belong to one net. It has to reach the return of the supply.", "Все площадки GND - одна цепь. Она должна доходить до минуса источника.", "Alle GND-Pads bilden ein Netz. Es muss den Rückleiter der Versorgung erreichen.", "Todos los pads GND son una sola red. Debe llegar al retorno de la fuente."],
    (c) => found(c.net("GND").filter((e) => e.pin.volts === 0 && !e.part.idle)), true),
  need("enable", "required", datasheet,
    ["Pull-up resistor at EN", "Подтяжка EN к питанию", "Pull-up-Widerstand an EN", "Resistencia pull-up en EN"],
    ["EN must not float. Espressif starts with 10 kΩ to 3.3 V.", "EN нельзя оставлять висящим. Espressif начинает с 10 кОм к 3,3 В.", "EN darf nicht offen sein. Espressif beginnt mit 10 kΩ an 3,3 V.", "EN no debe quedar al aire. Espressif parte de 10 kΩ a 3,3 V."],
    (c) => { const r = c.between("EN", "3V3", "resistive"); return valued(r, r.some((x) => x.ohms != null)); }, true),
  need("delay", "required", datasheet,
    ["Capacitor at EN", "Конденсатор на EN", "Kondensator an EN", "Condensador en EN"],
    ["With the pull-up it delays the start until the supply is stable. Espressif starts with 1 µF. Adjust it to your supply.", "Вместе с подтяжкой задерживает запуск, пока питание не станет стабильным. Espressif начинает с 1 мкФ. Подберите под свой источник.", "Verzögert mit dem Pull-up den Start, bis die Versorgung stabil ist. Espressif beginnt mit 1 µF. An die eigene Versorgung anpassen.", "Con el pull-up retrasa el arranque hasta que la alimentación es estable. Espressif parte de 1 µF. Ajústalo a tu fuente."],
    (c) => { const x = c.between("EN", "GND", "capacitive"); return valued(x, x.some((v) => v.farads != null)); }, true),
  need("bulk", "required", guidelines,
    ["10 µF at the 3V3 pad", "10 мкФ у площадки 3V3", "10 µF am Pad 3V3", "10 µF en el pad 3V3"],
    ["Radio transmission draws short current peaks. The capacitor keeps the supply from dropping.", "При передаче по радио ток резко возрастает. Конденсатор не даёт питанию просесть.", "Beim Funken fließen kurze Stromspitzen. Der Kondensator verhindert einen Spannungseinbruch.", "Al transmitir hay picos cortos de corriente. El condensador evita que caiga la tensión."],
    (c) => { const x = c.between("3V3", "GND", "capacitive"); return x.some((v) => v.farads == null || v.farads >= 10e-6) ? valued(x.filter((v) => v.farads == null || v.farads >= 10e-6), x.some((v) => (v.farads ?? 0) >= 10e-6)) : "open"; }, true),
  need("decoupling", "required", guidelines,
    ["0.1 µF at the 3V3 pad", "0,1 мкФ у площадки 3V3", "0,1 µF am Pad 3V3", "0,1 µF en el pad 3V3"],
    ["It takes fast interference off the supply. Place it close to the pad.", "Убирает быстрые помехи в питании. Ставьте вплотную к площадке.", "Er nimmt schnelle Störungen von der Versorgung. Nahe am Pad platzieren.", "Elimina interferencias rápidas de la alimentación. Colócalo junto al pad."],
    (c) => { const x = c.between("3V3", "GND", "capacitive"); const small = x.filter((v) => v.farads != null && v.farads <= 1e-6); return small.length ? valued(small, true) : x.some((v) => v.farads == null) ? valued(x.filter((v) => v.farads == null), false) : "open"; }, true),
  need("io8", "required", datasheet,
    ["Pull-up resistor at IO8", "Подтяжка IO8 к питанию", "Pull-up-Widerstand an IO8", "Resistencia pull-up en IO8"],
    ["IO8 has no internal pull. It must be high to enter download mode. The typical circuit uses 10 kΩ.", "У IO8 нет внутренней подтяжки. Для входа в режим загрузки он должен быть высоким. В типовой схеме стоит 10 кОм.", "IO8 hat keinen internen Pull. Für den Downloadmodus muss er High sein. Die typische Schaltung nutzt 10 kΩ.", "IO8 no tiene pull interno. Debe estar en alto para el modo de descarga. El circuito típico usa 10 kΩ."],
    (c) => { const r = c.between("IO8", "3V3", "resistive"); return valued(r, r.some((x) => x.ohms != null)); }, true),
  need("io2", "required", datasheet,
    ["Pull-up resistor at IO2", "Подтяжка IO2 к питанию", "Pull-up-Widerstand an IO2", "Resistencia pull-up en IO2"],
    ["IO2 is read at start and can glitch. The typical circuit uses 10 kΩ.", "IO2 считывается при запуске и может дать ложный уровень. В типовой схеме стоит 10 кОм.", "IO2 wird beim Start gelesen und kann Störimpulse zeigen. Die typische Schaltung nutzt 10 kΩ.", "IO2 se lee al arrancar y puede dar un nivel falso. El circuito típico usa 10 kΩ."],
    (c) => { const r = c.between("IO2", "3V3", "resistive"); return valued(r, r.some((x) => x.ohms != null)); }, true),
  need("antenna", "required", layout,
    ["Antenna over the board edge with 15 mm free space", "Антенна за краем платы, вокруг свободно 15 мм", "Antenne über dem Platinenrand mit 15 mm Freiraum", "Antena fuera del borde con 15 mm libres"],
    ["Board material, copper and parts near the antenna reduce the range. Espressif recommends a board corner.", "Материал платы, медь и детали рядом с антенной уменьшают дальность. Espressif рекомендует угол платы.", "Platinenmaterial, Kupfer und Bauteile nahe der Antenne verringern die Reichweite. Espressif empfiehlt eine Ecke.", "El material de la placa, el cobre y los componentes cercanos reducen el alcance. Espressif recomienda una esquina."],
    (c) => c.antenna(), true),
  need("program", "design", guidelines,
    ["Access for programming", "Доступ для прошивки", "Zugang zum Programmieren", "Acceso para programar"],
    ["UART0 or USB on IO18 and IO19 has to be reachable in production and for repair.", "UART0 или USB на IO18 и IO19 должны быть доступны на производстве и при ремонте.", "UART0 oder USB an IO18 und IO19 muss in Fertigung und Reparatur erreichbar sein.", "UART0 o USB en IO18 e IO19 debe ser accesible en producción y reparación."],
    (c) => {
      const uart = ["TXD", "RXD"].map((l) => c.net(l).filter((e) => e.part.idle || e.part.splice || /UART/.test(e.pin.signal)));
      const usb = ["IO18", "IO19"].map((l) => c.reach(l).filter(isUsb));
      const both = [uart, usb].find((pair) => pair.every((l) => l.length));
      return both ? found(both.flat()) : "open";
    }, true),
  need("boot", "design", guidelines,
    ["Access to IO9 for download mode", "Доступ к IO9 для режима загрузки", "Zugang zu IO9 für den Downloadmodus", "Acceso a IO9 para el modo de descarga"],
    ["IO9 low during reset starts download mode. A button, a pad or the programming adapter can do this. No large capacitor here.", "Низкий уровень IO9 при сбросе включает режим загрузки. Подойдёт кнопка, площадка или программатор. Большой конденсатор сюда не ставят.", "IO9 auf Low beim Reset startet den Downloadmodus. Taster, Pad oder Programmieradapter genügt. Hier keinen großen Kondensator.", "IO9 en bajo durante el reinicio activa el modo de descarga. Sirve un botón, un pad o el programador. No pongas aquí un condensador grande."],
    (c) => found(c.net("IO9").filter((e) => e.part.idle)), true),
  need("usb", "design", guidelines,
    ["Protection of the USB lines", "Защита линий USB", "Schutz der USB-Leitungen", "Protección de las líneas USB"],
    ["Only with a USB connector. Plan ESD protection, reserve series resistors and route both lines as a 90 Ω pair.", "Только при наличии разъёма USB. Нужны защита от статики, место под последовательные резисторы и разводка парой 90 Ом.", "Nur mit USB-Anschluss. ESD-Schutz einplanen, Serienwiderstände vorsehen und beide Leitungen als 90-Ω-Paar führen.", "Solo con conector USB. Prevé protección ESD, resistencias en serie y un par diferencial de 90 Ω."],
    (c) => {
      const lines = ["IO18", "IO19"].map((l) => c.reach(l));
      if (!lines.some((l) => l.some(isUsb))) return "decide";
      return lines.every((l) => l.some((e) => /ESD/.test(e.pin.signal))) ? found(lines.flat().filter((e) => /ESD/.test(e.pin.signal))) : "open";
    }),
  need("entry", "design", guidelines,
    ["Protection at the power entry", "Защита на входе питания", "Schutz am Versorgungseingang", "Protección en la entrada de alimentación"],
    ["Espressif suggests an ESD diode and at least 10 µF where the supply enters. Fuse and reverse polarity protection depend on your supply.", "Espressif советует защитный диод и не менее 10 мкФ на входе питания. Предохранитель и защита от переполюсовки зависят от источника.", "Espressif empfiehlt eine ESD-Diode und mindestens 10 µF am Eingang. Sicherung und Verpolschutz hängen von der Versorgung ab.", "Espressif sugiere un diodo ESD y al menos 10 µF en la entrada. El fusible y la protección de polaridad dependen de tu fuente."]),
  need("supervisor", "design", guidelines,
    ["Reset with a slow or unstable supply", "Сброс при медленном или нестабильном питании", "Reset bei langsamer oder instabiler Versorgung", "Reinicio con una fuente lenta o inestable"],
    ["If the supply rises slowly, drops often or is switched quickly, the RC delay may not be enough. Espressif then wants a supervisor chip.", "Если питание нарастает медленно, часто проседает или быстро включается и выключается, задержки RC может не хватить. Тогда Espressif требует супервизор.", "Steigt die Versorgung langsam, bricht oft ein oder wird schnell geschaltet, reicht das RC-Glied womöglich nicht. Dann verlangt Espressif einen Überwachungschip.", "Si la alimentación sube despacio, cae a menudo o se conmuta rápido, el retardo RC puede no bastar. Espressif pide entonces un supervisor."]),
  need("enclosure", "design", layout,
    ["Antenna inside the housing and range test", "Антенна в корпусе и проверка дальности", "Antenne im Gehäuse und Reichweitentest", "Antena dentro de la caja y prueba de alcance"],
    ["Espressif recommends 15 mm free space in all directions inside the housing as well and a range test of the finished device.", "Espressif рекомендует 15 мм свободного места во все стороны и внутри корпуса, а также проверку дальности готового устройства.", "Espressif empfiehlt auch im Gehäuse 15 mm Freiraum in alle Richtungen und einen Reichweitentest am fertigen Gerät.", "Espressif recomienda 15 mm libres en todas direcciones también dentro de la caja y probar el alcance del equipo terminado."]),
  need("approval", "design", "https://www.espressif.com/en/support/documents/certificates",
    ["Approvals of the finished product", "Допуски готового изделия", "Zulassungen des fertigen Produkts", "Homologaciones del producto final"],
    ["The module has its own radio certificates. Find out which tests your product and markets still need.", "У модуля есть свои радиосертификаты. Узнайте, какие испытания ещё нужны вашему изделию и рынкам.", "Das Modul hat eigene Funkzertifikate. Klären, welche Prüfungen Produkt und Märkte noch verlangen.", "El módulo tiene sus propios certificados de radio. Averigua qué ensayos necesitan aún tu producto y tus mercados."]),
  ordering,
  need("reset", "optional", datasheet,
    ["Reset button or pad at EN", "Кнопка или площадка сброса на EN", "Reset-Taster oder Pad an EN", "Botón o pad de reinicio en EN"],
    ["Handy for service. The typical circuit adds 0.1 µF across the button.", "Удобно при обслуживании. В типовой схеме параллельно кнопке стоит 0,1 мкФ.", "Praktisch für den Service. Die typische Schaltung setzt 0,1 µF parallel zum Taster.", "Útil para el servicio. El circuito típico añade 0,1 µF en paralelo con el botón."],
    (c) => found(c.net("EN").filter((e) => e.part.idle)), true),
  need("io9", "optional", guidelines,
    ["Pull-up resistor at IO9", "Подтяжка IO9 к питанию", "Pull-up-Widerstand an IO9", "Resistencia pull-up en IO9"],
    ["IO9 has a weak internal pull-up. Espressif recommends an external one.", "У IO9 есть слабая внутренняя подтяжка. Espressif рекомендует внешнюю.", "IO9 hat einen schwachen internen Pull-up. Espressif empfiehlt einen externen.", "IO9 tiene un pull-up interno débil. Espressif recomienda uno externo."],
    (c) => { const r = c.between("IO9", "3V3", "resistive"); return valued(r, r.some((x) => x.ohms != null)); }),
  need("thermal", "optional", datasheet,
    ["Center pad soldered to ground", "Центральная площадка припаяна к земле", "Mittleres Pad an Masse gelötet", "Pad central soldado a masa"],
    ["Not a must, but it carries heat away. Too much solder paste lifts the module.", "Необязательно, но отводит тепло. Лишняя паста приподнимает модуль.", "Kein Muss, führt aber Wärme ab. Zu viel Lotpaste hebt das Modul an.", "No es obligatorio, pero disipa el calor. Demasiada pasta levanta el módulo."]),
];

// Peripherals of the chip. Firmware assigns most of them to free GPIOs.
const chipSheet = "https://documentation.espressif.com/esp32-c3_datasheet_en.pdf";
export const esp32c3Interfaces: Interface[] = [
  { name: "UART", note: "Two controllers.", source: chipSheet },
  { name: "I2C", note: "One controller.", source: chipSheet },
  { name: "SPI", note: "One general purpose controller, SPI2.", source: chipSheet },
  { name: "PWM", note: "LED PWM controller with up to 6 channels.", source: chipSheet },
  { name: "ADC", note: "Two 12-bit converters with up to 6 channels.", source: chipSheet },
  { name: "USB", note: "Built-in USB Serial/JTAG on GPIO18 and GPIO19.", source: chipSheet },
];
