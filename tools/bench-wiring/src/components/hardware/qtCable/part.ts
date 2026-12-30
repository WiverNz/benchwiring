import { cable, qt } from "../shared/loom.ts";

export default cable("qtCable", "Adafruit", "4210", "STEMMA QT 100 mm",
  "https://www.adafruit.com/product/4210", qt, ["JST-SH","JST-SH"],
  "Black GND, red VIN, blue SDA and yellow SCL. No level conversion.");
