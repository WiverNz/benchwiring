import { defineMega } from "../shared/megaCamera.ts";
import { overview } from "./overview.ts";

export default defineMega("arducamMega3mp", "B0400", "Arducam Mega 3MP",
  "3 megapixels with a fixed focus, field of view 68.75°. Pictures stay in the camera until they are read. Works on boards without a camera interface, also on the ESP32-C3. Made for single pictures, not for video.",
  ["3 MP camera with buffer, SPI", "Камера 3 Мп с буфером, SPI", "3-MP-Kamera mit Puffer, SPI", "Cámara de 3 MP con búfer, SPI"], overview);
