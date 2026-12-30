import { banks } from "../shared/banks.ts";
import { overview } from "./overview.ts";

export default banks({
  type:"dfr0095", name:"DFRobot DFR0095 Gravity IR transmitter", mpn:["DFR0095"],
  url:"https://wiki.dfrobot.com/dfr0095/", overview, caption:"Digital infrared transmitter",
  banks:[["",["GND","VCC","D"]]],
  facts:{GND:{form:"JST-2.0"},VCC:{range:[3,5],form:"JST-2.0"},D:{dir:"in",form:"JST-2.0"}},
  about:{manufacturer:"DFRobot",model:"DFR0095",category:"actuator",level:"functional",
    supply:"3-5 V DC",limitations:"Active high. PH2.0 signal names, not socket orientation. No optical or carrier simulation."},
});
