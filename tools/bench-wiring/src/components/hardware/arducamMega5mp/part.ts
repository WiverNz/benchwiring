import { defineMega } from "../shared/megaCamera.ts";
import { overview } from "./overview.ts";

export default defineMega("arducamMega5mp", "B0401", "Arducam Mega 5MP-AF",
  "5 megapixels with autofocus, field of view 68.75°. Pictures stay in the camera until they are read. Works on boards without a camera interface, also on the ESP32-C3. Made for single pictures, not for video. Large pictures take several seconds over SPI.",
  ["5 MP autofocus camera, SPI", "Камера 5 Мп с автофокусом, SPI", "5-MP-Autofokuskamera, SPI", "Cámara de 5 MP con autoenfoque, SPI"], overview);
