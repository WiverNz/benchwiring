import type { Interface } from "./contract.ts";
import { devBoardHelp } from "./devBoard.ts";
import { entry } from "./help.ts";

// ESP32-S3 datasheet, chapters 2 to 4. GPIO0 low during reset starts the
// download mode. GPIO3 selects the source of the JTAG signals, GPIO45 the flash
// voltage and GPIO46 has to be low for the download mode.
export const esp32s3Pins = { boot: ["GPIO0"], usbData: ["GPIO19", "GPIO20"] };
export const esp32s3Functions: Record<number, string> = {
  0: "strap / BOOT", 3: "strap / JTAG source", 19: "USB D−", 20: "USB D+", 43: "UART0 TX", 44: "UART0 RX",
};
const sheet = "https://documentation.espressif.com/esp32-s3_datasheet_en.pdf";
export const esp32s3Interfaces: Interface[] = [
  { name: "UART", note: "Three controllers.", source: sheet },
  { name: "I2C", note: "Two controllers.", source: sheet },
  { name: "SPI", note: "Two general purpose controllers, SPI2 and SPI3.", source: sheet },
  { name: "PWM", note: "LED PWM controller with up to 8 channels and two motor control PWM units.", source: sheet },
  { name: "ADC", note: "Two 12-bit converters with up to 20 channels, on GPIO1 to GPIO20.", source: sheet },
  { name: "DVP", note: "LCD_CAM controller with an 8 to 16-bit parallel camera input on any free GPIOs.", source: sheet },
  { name: "USB", note: "USB OTG and USB Serial/JTAG share GPIO19 and GPIO20.", source: sheet },
];
export const esp32s3Help = (source: string, more = {}) => devBoardHelp(source, {
  BOOT: entry(0,
    "Pulls GPIO0 low. Holding it during a reset or while connecting USB starts the download mode.",
    "Замыкает GPIO0 на землю. Если удерживать её при сбросе или подключении USB, включится режим загрузки.",
    "Zieht GPIO0 auf Low. Beim Reset oder beim Anstecken von USB gehalten, startet der Downloadmodus.",
    "Lleva GPIO0 a nivel bajo. Si se mantiene al reiniciar o al conectar el USB, arranca el modo de descarga."),
  ...more,
});
