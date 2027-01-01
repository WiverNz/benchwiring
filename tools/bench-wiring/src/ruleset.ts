import type { LocalText } from "./language.ts";

// Every electrical finding has one entry here. Codes are stable for agents and
// saved exclusions, so never rename or reuse one.
export const severities = ["error", "risk", "unknown", "note"] as const;
export type Severity = (typeof severities)[number];
// certain: every link it rests on has an electrical check.
// drawn: follows from the drawing, at least one link was never measured.
// unknown: depends on data, firmware or a setting the diagram does not hold.
export type Certainty = "certain" | "drawn" | "unknown";
export type Rule = {
  severity: Severity;
  about: string;
  // Highest certainty the rule can reach, even when every link is verified.
  limit?: "drawn" | "unknown";
  source?: string;
};
export type Finding = {
  code: string;
  severity: Severity;
  certainty: Certainty;
  message: LocalText;
  // Contacts of the parts involved, without breadboard holes and splices.
  contacts: string[];
  wires: string[];
  source?: string;
  // Number of the action whose own leads raise it. Absent for the whole step.
  action?: number;
  // Reason of a reviewed exclusion. The finding itself stays in the result.
  excluded?: LocalText;
};
export type Exclusion = { code: string; contacts: string[]; reason: LocalText };

const kit =
  "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html";
const boot =
  "https://docs.espressif.com/projects/esptool/en/latest/esp32c3/advanced-topics/boot-mode-selection.html";
const gpio =
  "https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/gpio.html";
const rs485 = "https://wiki.dfrobot.com/dfr0845/";
const soil = "https://wiki.dfrobot.com/sen0601/";
const pump = "https://wiki.dfrobot.com/dfr0523/";

export const rules: Record<string, Rule> = {
  // Physical contact
  "mount-misaligned": { severity: "error", about: "A mounted part does not line up with its holes" },
  "hole-conflict": { severity: "error", about: "Two leads use one breadboard hole" },
  "blocked-hole": { severity: "error", about: "A lead uses a hole covered by the controller board or its plug" },
  "not-on-board": { severity: "error", about: "A required part is not on the breadboard", limit: "drawn" },
  "inserted-pin": { severity: "error", about: "A wire ends on a pin that is already inserted" },
  "connector-fit": { severity: "risk", about: "A wire goes to a hole, pad, JST or FPC connector and its end is not stated", limit: "drawn" },
  "headers-missing": { severity: "risk", about: "A board that comes without soldered headers is plugged in and nobody recorded that they were soldered", limit: "drawn" },
  "antenna-near": { severity: "note", about: "A part stands in the free space recommended around a controller antenna", limit: "drawn", source: "https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c6/pcb-layout-design.html" },
  "connector-gender": { severity: "error", about: "A Dupont end does not fit its contact" },
  "housing-split": { severity: "error", about: "The ends of a cable that sit in one housing are drawn on pins that are not side by side" },
  "cord-overlap": { severity: "error", about: "Two pieces of one cut cable hold the same stretch of a conductor" },
  "cut-end-insulated": { severity: "error", about: "A wire or lead goes to a cut conductor end that is not stripped yet" },
  "barrel-mismatch": { severity: "error", about: "Barrel plug and jack differ or a single wire uses a barrel contact" },
  "ribbon-mismatch": { severity: "error", about: "A flat FPC cable or board-to-board plug goes to a socket of another kind, or a single wire uses such a connector" },
  "ribbon-supply": { severity: "risk", about: "The socket puts a voltage on a ribbon line outside the documented range of the module", limit: "unknown" },
  "usb-plug": { severity: "error", about: "A USB plug does not fit the port of a controller board", source: kit },
  // Soldered boards
  "joint-missing": { severity: "risk", about: "A lead or wire is in a hole of a soldered board without a joint", limit: "drawn" },
  "solder-short": { severity: "error", about: "Two nets that the intended circuit keeps apart are joined on a soldered board" },
  "bridge-gap": { severity: "error", about: "A solder bridge is drawn between holes that are not neighbours", limit: "drawn" },
  "bare-contact": { severity: "risk", about: "A bare wire crosses copper or another bare wire of a different net", limit: "drawn" },
  "pin-spacing": { severity: "error", about: "The pins of a part do not match the 2.54 mm holes of the soldered board", limit: "drawn" },
  "no-pad": { severity: "error", about: "A lead, wire or joint uses a hole whose copper was cut or drilled away", limit: "drawn" },
  "no-copper": { severity: "error", about: "A solder bridge lies on the side of the board without copper", limit: "drawn" },
  "mounting-hole": { severity: "risk", about: "A part or a link covers a mounting hole of the board", limit: "drawn" },
  "cut-unchecked": { severity: "risk", about: "A recorded cut is not verified, so the strip still counts as joined" },
  // Nets and supplies
  "required-net-open": { severity: "error", about: "Contacts that must be connected are not", limit: "drawn" },
  "required-net-swapped": { severity: "error", about: "Two required connections are exchanged", limit: "drawn" },
  "rail-short": { severity: "error", about: "Contacts with different supply voltages share a net" },
  "gpio-overvoltage": { severity: "error", about: "More than 3.3 V on a controller GPIO" },
  "signal-level": { severity: "risk", about: "An output or pull-up of a part can follow a supply above 3.3 V and reaches a controller GPIO", limit: "drawn" },
  "isolation-bypass": { severity: "error", about: "The isolated RS485 side is joined to logic, earth or PC ground" },
  "multiple-sources": { severity: "error", about: "Two sources feed one net" },
  "supply-range": { severity: "error", about: "A supply input gets a voltage outside its documented range" },
  "supply-unknown": { severity: "unknown", about: "A supply input is wired but its voltage is not in the data", limit: "unknown" },
  "output-conflict": { severity: "error", about: "Two outputs drive one net" },
  "power-budget": { severity: "error", about: "The documented currents on a supply add up to more than it can give" },
  "power-unknown": { severity: "unknown", about: "A supply has a documented limit, but a part on it has no recorded current", limit: "unknown" },
  "battery-reversed": { severity: "error", about: "A battery is drawn or recorded with + and - swapped against its charger", limit: "drawn" },
  "battery-polarity": { severity: "unknown", about: "Nobody checked the plug polarity of a battery against its charger", limit: "unknown" },
  "battery-facts": { severity: "unknown", about: "Chemistry, cells or charge current of a battery on a charger are not recorded", limit: "unknown" },
  "battery-chemistry": { severity: "error", about: "A charger is not made for the chemistry or number of cells of its battery", limit: "unknown" },
  "battery-charge-voltage": { severity: "error", about: "A charger ends above the charge voltage of its battery", limit: "unknown" },
  "battery-charge-current": { severity: "risk", about: "A charger can give more current than its battery takes", limit: "unknown" },
  "battery-discharge": { severity: "risk", about: "On battery a converter gives less than its rating, because of the battery's current limit", limit: "unknown" },
  "usb-power-state": { severity: "risk", about: "USB is marked on while the diagram requires power off", limit: "drawn" },
  // Controllers. Sources describe the ESP32-C3-DevKitM-1. Pins of other boards are in their modules.
  "esp-inputs": { severity: "error", about: "The board has more than one active power input", source: kit },
  "esp-second-supply": { severity: "risk", about: "Another supply is wired to a supply pin while the USB cable is attached. Error when USB is on", source: kit },
  "supply-direction": { severity: "risk", about: "A supply contact is used against the direction its maker states, or while it has no voltage" },
  "usb-charge-only": { severity: "note", about: "A USB cable without data lines is attached to a controller", limit: "drawn" },
  "gpio-joined": { severity: "risk", about: "Two GPIOs are joined. Firmware decides whether both drive", limit: "unknown", source: gpio },
  "gpio-shared": { severity: "error", about: "One GPIO has two jobs that exclude each other, for example a camera line and a pump control" },
  "gpio-onboard": { severity: "note", about: "A GPIO also serves an LED or button of the controller board", limit: "drawn" },
  "strap-low": { severity: "risk", about: "A pin that selects the boot mode is pulled low at reset. Which one matters depends on the chip", source: boot },
  "strap-load": { severity: "risk", about: "A pin that selects the boot mode is wired to another part", limit: "unknown", source: kit },
  "native-usb": { severity: "risk", about: "A native USB pin is used. It belongs to USB-JTAG until firmware changes them", limit: "unknown", source: gpio },
  "nc-pad": { severity: "risk", about: "A pad that the module maker marks as not connected is wired", limit: "drawn", source: "https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf" },
  // Protection parts
  "protection-reversed": { severity: "error", about: "A diode or unidirectional TVS conducts in normal operation, or blocks the supply it feeds", source: "https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf" },
  "rating-exceeded": { severity: "error", about: "The voltage across a diode, TVS or fuse is above its entered rating" },
  "rating-unknown": { severity: "unknown", about: "A connected diode, TVS or fuse has no entered rating", limit: "unknown" },
  // Bus settings
  "address-conflict": { severity: "error", about: "Two parts on one I²C or RS485 bus have the same address" },
  "address-unknown": { severity: "unknown", about: "Two parts on one bus share the address from the factory and nobody recorded another one", limit: "unknown" },
  "baud-mismatch": { severity: "error", about: "Two RS485 devices on one bus have different recorded baud rates" },
  "baud-unknown": { severity: "unknown", about: "Two RS485 devices on one bus differ in baud rate unless somebody changed the factory setting", limit: "unknown" },
  "pullup-strong": { severity: "risk", about: "The pull-ups of all parts on an I²C bus together are stronger than the 3 mA that a standard output can sink", limit: "drawn", source: "https://www.nxp.com/docs/en/user-guide/UM10204.pdf" },
  "pullup-unknown": { severity: "unknown", about: "No pull-up is recorded on an I²C bus", limit: "unknown", source: "https://www.nxp.com/docs/en/user-guide/UM10204.pdf" },
  "factory-jumper": { severity: "risk", about: "A contact is wired against a jumper that is closed when the board is delivered", limit: "unknown" },
  // RS485 chain
  "logic-supply": { severity: "error", about: "DFR0845 logic runs above 3.3 V with 3.3 V UART pins", source: rs485 },
  "uart-swapped": { severity: "risk", about: "DFR0845 T is on U0RXD or R is on U0TXD. Firmware can move UART pins", limit: "unknown", source: kit },
  "uart-direction": { severity: "unknown", about: "Firmware must send on the GPIO at T and receive on the GPIO at R", limit: "unknown", source: gpio },
  "bus-swapped": { severity: "error", about: "RS485 A of one part meets B of another", source: rs485 },
  "bus-short": { severity: "error", about: "RS485 A and B of one part are joined", source: rs485 },
  "bus-open": { severity: "risk", about: "Only one of the two RS485 lines is connected", limit: "drawn" },
  "bus-reference": { severity: "risk", about: "Sensor and transceiver have no common ground on the bus side", limit: "drawn", source: rs485 },
  "sensor-supply": { severity: "risk", about: "A sensor is on the bus without a drawn supply", limit: "drawn", source: soil },
  "sensor-ground": { severity: "error", about: "Sensor ground is on the logic side of the isolated transceiver", source: rs485 },
  "dual-feed": { severity: "note", about: "External and internal 12 V feed the same DFR0845 rail through its diode", source: rs485 },
  "termination-unknown": { severity: "unknown", about: "Position of the 120 Ω switch is not stored", limit: "unknown", source: rs485 },
  // Pump drivers
  "pump-supply": { severity: "error", about: "DFR0523 supply is outside 5 to 6 V", source: pump },
  "pump-path": { severity: "error", about: "Pump or load current runs through a breadboard, jumper or the controller" },
  "control-floating": { severity: "risk", about: "A driver input on a GPIO has no pull-down, so its level at reset is open", limit: "drawn" },
  "control-open": { severity: "risk", about: "A supplied driver has no drawn control signal or pull-down", limit: "drawn" },
  "pulldown-unknown": { severity: "unknown", about: "Resistance of the control pull-down is not recorded", limit: "unknown" },
  "control-reference": { severity: "risk", about: "Driver and controller have no common ground", limit: "drawn" },
  "load-rating": { severity: "unknown", about: "Current ratings of supply, wiring and load are not in the data", limit: "unknown" },
  // Instruments
  "clip-open": { severity: "risk", about: "A probe ground clip has no ground path", limit: "drawn" },
  "clip-ground": { severity: "risk", about: "A probe ground clip is on a contact that is not a safe ground" },
  "compensation-short": { severity: "error", about: "The scope compensation output is joined to earth" },
  "meter-powered": { severity: "error", about: "Resistance or continuity test with power on", limit: "drawn" },
  "meter-power-elsewhere": { severity: "risk", about: "Resistance or continuity test while power is on, with no drawn path from the probes to a supply", limit: "drawn" },
  "meter-sockets": { severity: "error", about: "Meter mode and the sockets of its drawn leads do not match", limit: "drawn" },
  "meter-short": { severity: "error", about: "A current input is connected between two different voltages" },
  "meter-current": { severity: "risk", about: "A current test needs a rated input in series", limit: "unknown" },
  // Text that belongs to the diagram or the part
  "author-warning": { severity: "note", about: "Warning written by the diagram author", limit: "unknown" },
  "part-note": { severity: "note", about: "Standing caution of a catalog part", limit: "unknown" },
};
