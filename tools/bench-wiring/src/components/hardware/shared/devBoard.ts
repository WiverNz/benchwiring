import type { ContactForm } from "./forms.ts";
import { definePart, gpioOf, pin, unitsPerMm, type Interface, type Part, type PartInput, type Pin } from "./contract.ts";
import { entry, type Entry, type Help } from "./help.ts";
import { even } from "./solderBoard.ts";

// Controller boards with two header rows at 2.54 mm, drawn at true scale. Pin
// facts come from the maker. `esp` keeps its own v1 geometry.
type Kind = number | "GND" | "3V3" | "5V" | "NC" | "RST" | [signal: string, attrs?: Partial<Pin>];
export type HeaderPin = [id: string, label: string, kind: Kind];
type Row = { x: number; y: number; step?: 1 | -1; pins: HeaderPin[] };
type Extra = [...HeaderPin, x: number, y: number, form: ContactForm];
type Input = Omit<PartInput, "box" | "pins" | "size" | "mount" | "shade" | "mcu"> & {
  mm: [number, number];
  ref: string;
  // First contact of each row in canvas units from the upper left corner. The
  // first row is on the left. That side goes to the upper half of a breadboard.
  rows: [Row, Row];
  // `soldered` by the maker, or `loose`: then the contacts are bare holes until
  // the device records its headers.
  headers: "soldered" | "loose";
  // Contacts that no board takes: battery, debug or extension connectors.
  extra?: Extra[];
  // USB ports by the middle of their opening, all on one short edge. `contact`
  // moves the clickable point aside when a pad lies below the port.
  usb: { id: string; x: number; signal: string; contact?: number }[];
  usbForm: "Micro-B" | "USB-C";
  usbEdge: "top" | "bottom";
  // Part of the antenna that hangs over the edge, from the maker's board file.
  overhang?: [x: number, y: number, w: number, h: number];
  // Functions behind a GPIO number.
  functions?: Record<number, string>;
  // Breadboard rows that leave a free hole beside every contact.
  seats: RegExp;
  mcu: Omit<NonNullable<Part["mcu"]>, "usb">;
};
// Space for a USB plug. The same envelope as on the ESP board, taken from the
// bench cable. No maker of these boards states one.
export const plugSpace = { w: 64, reach: 78 };

const rail = (volts: number, group: string): Partial<Pin> => ({ volts, group, domain: "logic" });
function contact(id: string, label: string, kind: Kind, x: number, y: number, functions: Record<number, string>, form: ContactForm, port?: boolean): Pin {
  const [signal, attrs]: [string, Partial<Pin>?] =
    typeof kind === "number" ? [`GPIO${kind} · 3.3 V ${functions[kind] ?? "I/O"}`, { gpio: kind, group: "GPIO" + kind, domain: "logic", dir: "io" }]
    : Array.isArray(kind) ? kind
    : kind === "GND" ? ["Logic GND", rail(0, "GND")]
    : kind === "3V3" ? ["3.3 V rail", rail(3.3, "3V3")]
    : kind === "5V" ? ["5 V rail", rail(5, "5V")]
    : kind === "RST" ? ["Reset input", { group: "RST", domain: "logic", dir: "in" }]
    : ["Not connected on the board"];
  return pin(id, x, y, signal, label, { contact: port ? "port" : "pad", form, ...attrs });
}

export function defineDevBoard({ mm, ref, rows, extra = [], usb, usbForm, usbEdge, overhang, headers, functions = {}, seats, mcu, ...input }: Input): Part {
  const [w, h] = mm.map(even);
  const edge = usbEdge === "top" ? 0 : h;
  const plugs = usb.map((p) => ({ id: p.id, x: p.x - plugSpace.w / 2, y: usbEdge === "top" ? -plugSpace.reach : h, w: plugSpace.w, h: plugSpace.reach }));
  const within = (x: number, y: number, [l, t, width, height]: number[]) => x > l && x < l + width && y > t && y < t + height;
  const loose = headers === "loose";
  const part = definePart({
    ...input,
    box: [w, h],
    pins: [
      ...rows.flatMap(({ x, y, step = 1, pins }) => pins.map(([id, label, kind], i) => contact(id, label, kind, x, y + i * 16 * step, functions, loose ? "hole" : "header"))),
      ...extra.map(([id, label, kind, x, y, form]) => contact(id, label, kind, x, y, functions, form, true)),
      ...usb.map(({ id, x, signal, contact: at = x }) => pin(id, at, edge + (usbEdge === "top" ? 8 : -8), signal, id, { volts: 5, domain: "logic", contact: "port", usb: { form: usbForm, end: "port" } })),
    ],
    size: { mm, source: "verified", ref },
    mount: { pins: (p) => p.contact === "pad", choose: true, across: { rows: seats, reach: 26 } },
    shade(x, y, plugged, bodies) {
      if (overhang && within(x, y, overhang)) return "antenna";
      if (within(x, y, [0, 0, w, h])) return "pcb";
      const k = w / mm[0];
      const area = (p: (typeof plugs)[number]) => {
        const body = bodies?.[p.id]?.mm;
        if (!body) return [p.x, p.y, p.w, p.h];
        const [bw, reach] = [body[0] * k, body[1] * k];
        return [p.x + p.w / 2 - bw / 2, usbEdge === "top" ? -reach : h, bw, reach];
      };
      if (plugs.some((p) => plugged.includes(p.id) && within(x, y, area(p)))) return "usb";
    },
    descriptor: { placement: { clearance: { pcb: [0, 0, w, h], usbPlugs: plugs, ...(overhang && { antenna: overhang }) } } },
    mcu: { ...mcu, usb: usb.map((p) => p.id) },
    signalOnly: true,
    ruled: true,
  });
  if (!loose) return part;
  const fitted = { ...part.model, pins: part.model.pins.map((p) => (p.contact === "pad" ? { ...p, form: "header" as const } : p)) };
  return { ...part, looseHeaders: true, variant: (d) => (d.headers ? fitted : undefined) };
}
// Free space that Espressif recommends in every direction around the antenna of
// a module, 15 mm: PCB layout guidelines of the ESP32-C6.
export const espressifClearance = Math.round(15 * unitsPerMm);

// ESP32-C6 datasheet, tables 2-4, 3-1 and 3-3. GPIO9 low leaves the normal
// start, GPIO8 has to be high only for the download mode. MTMS, MTDI and GPIO15
// are sampled at reset too, but they do not select the boot mode.
export const esp32c6Pins = { boot: ["GPIO9"], download: ["GPIO8"], usbData: ["GPIO12", "GPIO13"] };
export const esp32c6Functions: Record<number, string> = {
  4: "strap / MTMS", 5: "strap / MTDI", 6: "MTCK", 7: "MTDO", 8: "strap", 9: "strap / BOOT", 15: "strap / LED", 16: "UART0 TX", 17: "UART0 RX",
};

const common: Record<string, Entry> = {
  USB: entry(0,
    "Supplies the board and connects it to the computer. Feed the board from one source at a time.",
    "Питает плату и связывает её с компьютером. Одновременно используйте только один источник питания.",
    "Versorgt die Platine und verbindet sie mit dem Rechner. Immer nur eine Versorgungsquelle nutzen.",
    "Alimenta la placa y la conecta al ordenador. Usa una sola fuente de alimentación a la vez."),
  GND: entry(0,
    "Common return and reference for the logic voltages. Check ground domains before connecting other equipment.",
    "Общий провод и точка отсчёта логических напряжений. Перед подключением приборов сверьте цепи земли.",
    "Gemeinsamer Rückleiter und Bezugspunkt der Logikspannungen. Vor dem Anschluss Massebereiche prüfen.",
    "Retorno común y referencia de las tensiones lógicas. Comprueba los dominios de masa antes de conectar equipos."),
  rail: entry(0,
    "Supply contact, not a GPIO. Read in the manual whether it is an input or an output. Do not feed it while USB is connected.",
    "Контакт питания, не GPIO. Вход это или выход, смотрите в руководстве. Не подавайте на него питание при подключённом USB.",
    "Versorgungskontakt, kein GPIO. Ob Eingang oder Ausgang, steht im Handbuch. Nicht einspeisen, solange USB angeschlossen ist.",
    "Contacto de alimentación, no GPIO. Consulta en el manual si es entrada o salida. No lo alimentes con el USB conectado."),
  gpio: entry(0,
    "Programmable input or output for 3.3 V. The program decides its function. The drawing does not show its level at start.",
    "Программируемый вход или выход на 3,3 В. Назначение задаёт программа. Уровень при старте по схеме не виден.",
    "Programmierbarer Ein- oder Ausgang für 3,3 V. Das Programm bestimmt die Funktion. Der Startpegel ist nicht aus der Zeichnung ersichtlich.",
    "Entrada o salida programable de 3,3 V. El programa decide su función. El esquema no muestra su nivel al arrancar."),
  strap: entry(0,
    "The chip reads this pin during reset. A circuit connected here can change how the chip starts.",
    "Чип считывает этот вывод при сбросе. Подключённая сюда цепь может изменить запуск.",
    "Der Chip liest diesen Pin beim Reset. Eine Schaltung daran kann den Start verändern.",
    "El chip lee este pin durante el reinicio. Un circuito conectado aquí puede cambiar el arranque."),
  reset: entry(0,
    "Low holds the controller in reset. Releasing it starts the program again. It is not a GPIO.",
    "Низкий уровень удерживает контроллер в сбросе. После отпускания программа запускается снова. Это не GPIO.",
    "Low hält den Controller im Reset. Nach dem Loslassen startet das Programm neu. Kein GPIO.",
    "Un nivel bajo mantiene el controlador en reinicio. Al soltarlo, el programa vuelve a empezar. No es un GPIO."),
  nc: entry(0,
    "The maker connects nothing to this pin. It only holds the board.",
    "Производитель ничего не подключил к этому выводу. Он только удерживает плату.",
    "Der Hersteller hat hier nichts angeschlossen. Der Pin hält nur die Platine.",
    "El fabricante no conecta nada a este pin. Solo sujeta la placa."),
  battery: entry(0,
    "Connection for a single lithium cell. Check the polarity with a meter first, because cable colors and plugs are not standardized.",
    "Подключение одного литиевого элемента. Сначала проверьте полярность мультиметром: цвета проводов и разъёмы не стандартизованы.",
    "Anschluss für eine einzelne Lithiumzelle. Zuerst die Polarität messen, denn Kabelfarben und Stecker sind nicht genormt.",
    "Conexión para una sola celda de litio. Mide antes la polaridad, porque los colores y conectores no están normalizados."),
  // Buttons of the ESP32-C6 boards.
  RST: entry(0,
    "Restarts the controller without unplugging USB. The program in flash stays.",
    "Перезапускает контроллер без отключения USB. Программа во флеш-памяти сохраняется.",
    "Startet den Controller neu, ohne USB zu trennen. Das Programm im Flash bleibt erhalten.",
    "Reinicia el controlador sin desconectar el USB. El programa en la memoria flash se conserva."),
  BOOT: entry(0,
    "Pulls GPIO9 low. Holding it during a reset or while connecting USB starts the download mode.",
    "Замыкает GPIO9 на землю. Если удерживать её при сбросе или подключении USB, включится режим загрузки.",
    "Zieht GPIO9 auf Low. Beim Reset oder beim Anstecken von USB gehalten, startet der Downloadmodus.",
    "Lleva GPIO9 a nivel bajo. Si se mantiene al reiniciar o al conectar el USB, arranca el modo de descarga."),
};
export const devBoardHelp = (source: string, more: Record<string, Entry> = {}): Help => ({
  source,
  texts: { ...common, ...more },
  topic(key, pin) {
    if (Object.hasOwn(more, key) || !pin) return key;
    if (/^USB/.test(pin.id)) return "USB";
    if (pin.signal === "Reset input") return "reset";
    if (pin.signal.startsWith("Not connected")) return "nc";
    if (pin.signal.startsWith("Battery")) return "battery";
    if (pin.volts !== undefined) return pin.volts ? "rail" : "GND";
    return pin.signal.includes("strap") ? "strap" : gpioOf(pin) ? "gpio" : "rail";
  },
});

// Peripherals of the chip. Firmware assigns most of them to free GPIOs.
const chipSheet = "https://documentation.espressif.com/esp32-c6_datasheet_en.pdf";
export const esp32c6Interfaces: Interface[] = [
  { name: "UART", note: "Two controllers and one low-power UART.", source: chipSheet },
  { name: "I2C", note: "One controller and one low-power I²C.", source: chipSheet },
  { name: "SPI", note: "One general purpose controller.", source: chipSheet },
  { name: "PWM", note: "LED PWM controller with up to 6 channels and a motor control PWM.", source: chipSheet },
  { name: "ADC", note: "One 12-bit converter with up to 7 channels.", source: chipSheet },
  { name: "USB", note: "Built-in USB Serial/JTAG on GPIO12 and GPIO13.", source: chipSheet },
];
