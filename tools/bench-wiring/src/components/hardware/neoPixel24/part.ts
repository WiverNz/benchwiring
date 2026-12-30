import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type:"neoPixel24", name:"Adafruit NeoPixel Ring 24 #1586", mpn:["1586"], overview,
  url:"https://www.adafruit.com/product/1586", caption:"24 addressable RGB pixels",
  grid:[412,412], terminals:[
    ["5V",206,45,"pad","Supply",{range:[5,5]}],
    ["GND",206,367,"pad","Return",{volts:0,domain:"logic"}],
    ["DIN",45,206,"pad","Data input",{dir:"in"}],
    ["DOUT",367,206,"pad","Data output",{dir:"out",follows:"5V"}],
  ],
  size:{mm:[65.5,65.5],source:"verified",ref:"Adafruit #1586 outer diameter. Pad locations schematic."},
  about:{manufacturer:"Adafruit",model:"1586",category:"lighting",level:"functional",supply:"5 V DC",
    limitations:"One contact per function. Use a level shifter for 3.3 V data at 5 V supply. Share ground. Size supply and wiring for all pixels."},
  artwork:{source:"[Ring wiring](https://learn.adafruit.com/adafruit-neopixel-uberguide/neopixel-rings)",detail:"Signal direction and supply."},
});
