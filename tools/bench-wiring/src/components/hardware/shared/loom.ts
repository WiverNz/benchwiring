import { definePart, pin, type Pin } from "./contract.ts";
import { loom } from "./kitOverview.ts";

export const qt = ["GND","VIN","SDA","SCL"];
export const debug = ["CLK/TX","GND","DIO/RX"];
export const colours: Record<string,string> = {
  GND:"#212730", VIN:"#d43739", SDA:"#237ae2", SCL:"#ffcb26",
  Black:"#212730", Green:"#198865", Red:"#d43739", Blue:"#237ae2",
  "CLK/TX":"#fff", "DIO/RX":"#212730", USB:"#343948",
};

type End = "JST-SH" | "USB-C" | "male" | "female" | "wire";
export function cable(type:string, manufacturer:string, sku:string, title:string, url:string,
  lines:string[], ends:[End,End], limitations:string) {
  const name = manufacturer+" "+sku+" "+title;
  const h = 47 + 24*lines.length;
  const pins:Pin[] = [];
  const ports = ends.map((end,i) => {
    const side = i ? "B" : "A";
    return { name: side+" "+end, pins:lines.map((signal,j) => {
      const id = side+"."+(j+1);
      pins.push(pin(id,i ? 248 : 12, 49+j*24, signal, signal, {
        group:signal, contact:end==="wire" ? "lead":"port",
        ...(end==="JST-SH" && { form:end }),
        ...(end==="male" && { wireEnd:"pin" }),
        ...(end==="female" && { wireEnd:"socket" }),
        ...(end==="USB-C" && { usb:{ form:end, end:"plug" } }),
      }));
      return id;
    }) };
  });
  return definePart({ type, name, url, mpn:[sku], pins, ports, box:[260,h],
    size:{mm:[41, Math.round(h*2.54/16)],source:"compact",ref:"Cable shortened for clarity"},
    caption:title, overview:loom(sku,ends.join(" / ")),
    about:{manufacturer, model:sku+" "+title, category:"cable",level:"functional",
      supply:"Passive",limitations}, plumbing:true, splice:true,
    through:lines.map((_,j)=>["A."+(j+1),"B."+(j+1)]),
    cord:{
      conductors:lines.map((signal,j)=>({ id:String(j+1), name:signal, color:colours[signal] ?? "#8997a8", a:"A."+(j+1), b:"B."+(j+1) })),
      a:{ box:[0,0,56,h], exit:[56,h/2], dir:[1,0] },
      b:{ box:[204,0,56,h], exit:[204,h/2], dir:[-1,0] },
    },
  });
}
