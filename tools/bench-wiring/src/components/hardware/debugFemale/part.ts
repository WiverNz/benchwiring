import { cable, debug } from "../shared/loom.ts";

export default cable("debugFemale", "Adafruit", "6376", "JST-SH debug female 200 mm",
  "https://www.adafruit.com/product/6376", debug, ["JST-SH","female"],
  "Pico debug order: white SWCLK/TX, red GND, black SWDIO/RX. Check UART direction at both ends. Red is ground.");
