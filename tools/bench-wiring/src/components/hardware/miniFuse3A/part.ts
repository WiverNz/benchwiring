import { definePart } from "../shared/contract.ts";
import { overview } from "./overview.ts";

export default definePart({
  type:"miniFuse3A",name:"MINI 3 A · Littelfuse 0297003.WXT / FK1 3A",mpn:["0297003.WXT","FK1 3A"],overview,
  url:"https://www.littelfuse.com/assetdocs/littelfuse_datasheet_297_mini32v.pdf?assetguid=42c9dd21-a88e-4328-8e67-2f832444faf1",
  choices: [{ key: "sku", label: "Model", values: ["0297003.WXT", "FK1 3A"], optional: true, inLabel: true }],
  caption:"Mini blade fuse in series",
  grid:[84,100],terminals:[
    ["1",18,89,"lead","Blade",{group:"link"}],["2",66,89,"lead","Blade",{group:"link"}],
  ],
  size:{mm:[13,16],source:"compact",ref:"Enlarged blades"},
  through:[["1","2"]], ruled:true, series:true, protection:{ends:["1","2"],current:true},
  about:{manufacturer:"Littelfuse / FK1",model:"0297003.WXT / FK1 3A",category:"passive",level:"functional",
    supply:"3 A, Littelfuse 297 MINI 32 V DC",limitations:"Intact fuse only. Confirm FK1 voltage and holder fit. H7120 already includes its inserted fuse in the diagram."},
  artwork:{source:"[FK1 listing](https://www.reichelt.de/de/de/shop/produkt/fks-flachsicherung_mini_3a_violett-6905)",detail:"Mini blade form."},
});
