import { cable, debug } from "../shared/loom.ts";

export default cable("debugMale", "Adafruit", "6375", "JST-SH debug male 200 mm",
  "https://www.adafruit.com/product/6375", debug, ["JST-SH","male"],
  "Pico debug order: white SWCLK/TX, red GND, black SWDIO/RX. Check UART direction at both ends. Red is ground.");
