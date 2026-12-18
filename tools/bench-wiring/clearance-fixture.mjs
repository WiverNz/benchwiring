import { empty } from "./src/model.ts";
import { checked } from "./schema.mjs";

export function clearanceFixture() {
  return checked({
    ...empty({ en: "Antenna clearance test", ru: "Тест зоны антенны" }),
    devices: [
      { id: "board", type: "bb830", x: 0, y: 360, rotation: 180, reversedMarkings: true },
      { id: "esp", type: "esp", x: 101, y: 316, rotation: 90, mount: "board" },
      {
        id: "R1", type: "resistor", x: 540, y: 500, mount: "board",
        ohms: 4700, leadHoles: ["h31", "h27"],
      },
    ],
    wires: [{
      id: "jumper", kind: "circuit", from: "board:j53", to: "board:j31",
      color: "#29b783", evidence: "observed", via: [[184, 680], [544, 680]],
    }],
  });
}
