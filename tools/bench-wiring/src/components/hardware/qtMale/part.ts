import { cable, qt } from "../shared/loom.ts";

export default cable("qtMale", "Adafruit", "4209", "STEMMA QT to male 150 mm",
  "https://www.adafruit.com/product/4209", qt, ["JST-SH","male"],
  "Black GND, red VIN, blue SDA and yellow SCL. Check logic voltage.");
