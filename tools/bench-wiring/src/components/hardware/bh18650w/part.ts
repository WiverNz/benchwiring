import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type:"bh18650w",name:"MPD BH-18650-W",mpn:["BH-18650-W"], overview,
  url:"https://www.batteryholders.com/part.php?pn=BH-18650-W",caption:"Protected button-top cell holder",
  grid:[400,120], terminals:[
    ["cell+",330,60,"port","Positive cell contact",{group:"positive"}],
    ["cell-",55,60,"port","Negative cell contact",{group:"negative"}],
    ["+",390,34,"lead","Positive lead",{group:"positive"}],
    ["-",390,86,"lead","Negative lead",{group:"negative"}],
  ],
  plumbing:true, splice:true, through:[["cell+","+"],["cell-","-"]],
  size:{mm:[64,19],source:"compact",ref:"Shortened holder and wires"},
  about:{manufacturer:"MPD",model:"BH-18650-W",category:"power",level:"functional",supply:"Passive",
    limitations:"Protected button-top 18650 only. Connect a separate cell model. Check polarity, length and lead ratings."},
});
