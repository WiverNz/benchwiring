import assert from "node:assert/strict";
import { test } from "node:test";
import { checked } from "../../../fixtures/check.mjs";
import { coords } from "../../layout.ts";
import { inventory } from "../../equipment.ts";
import { analyze, empty, importFile, model, plugEnds } from "../../model.ts";
import { reviewElectrical } from "../../electrical.ts";
import { partOf } from "./registry.ts";

function fixture(devices, links = []) {
  const d = { ...empty({ en: "Parts", ru: "Детали" }), kind: "temporary",
    devices: devices.map((device, i) => ({ id: "p"+i, x: i*800, y: 0, ...device })),
    wires: links.map(([from,to], i) => ({ id: "w"+i, from, to, kind: "circuit", color: "#cc3333" })),
  };
  const saved = checked(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(importFile(saved), d);
  return saved;
}

test("Every December electrical order line has a placeable model with addressable pins", () => {
  const rows = inventory.filter(([id]) => /^ORDER-(2[0-36-9]|3[0-8]|4[1-9]|5[5-9]|6[0-9]|7[0-3])($|-)/.test(id));
  assert.equal(rows.length, 46);
  for (const [id,type,n] of rows) {
    assert.match(n,/ordered/);
    const part = partOf(type);
    assert.ok(part?.model.pins.length, id);
    const pin = part.model.pins[0];
    fixture([{type},{type:"pinHeader"}], [["p0:"+pin.id, "p1:1b"]]);
  }
});

test("Breakaway pins, wires and the cell holder keep separate paths, splices and fuse conduct", () => {
  const { net } = analyze(fixture([{type:"penglin",ways:40},{type:"leverSplice5"},{type:"miniFuse3A"},
    {type:"bh18650w"},{type:"qtCable"},{type:"debugFemale"},{type:"litze4"}]));
  for (const [i,n] of [[0,40],[4,4],[5,3],[6,4]]) {
    const paths = new Set();
    for (let k=1; k<=n; k++) {
      const a = net("p"+i+":"+(i ? "A."+k : k+"a"));
      assert.equal(a,net("p"+i+":"+(i ? "B."+k : k+"b")));
      paths.add(a);
    }
    assert.equal(paths.size,n);
  }
  assert.equal(net("p1:1"),net("p1:5"));
  assert.equal(net("p2:1"),net("p2:2"));
  assert.equal(net("p3:cell+"),net("p3:+"));
  assert.notEqual(net("p3:+"),net("p3:-"));
});

test("PCA9548 routes only the selected bus, including channel zero", () => {
  for (const channel of ["off",0,1,2,3,4,5,6,7]) {
    const { net } = analyze(fixture([{type:"pca9548",variant:{channel,vlogic:"VIN"}}]));
    for (let n=0;n<8;n++) {
      const port = "p0:QT"+n+".";
      assert.equal(net(port+"2"), net("p0:VIN"));
      assert.equal(net(port+"3") === net("p0:SDA"), channel === n);
      assert.equal(net(port+"4") === net("p0:SCL"), channel === n);
      assert.notEqual(net(port+"3"), net(port+"4"));
    }
    assert.equal(new Set(Array.from({length:8},(_,n)=>net("p0:QT"+n+".3"))).size,8);
  }
});

test("Negotiated voltage survives export and drives the electrical review", () => {
  for (const [type,pin] of [["zy12pdg","VBUS"],["zy12pdn","OUT+"],["husb238","V+"],["husb238Switch","+"]]) {
    assert.equal(model({type}).pins.find(p=>p.id===pin).volts,undefined);
    for (const pdVolts of [5,12]) {
      const d = fixture([{type,variant:{pdVolts}},{type:"neoPixel24"}],[["p0:"+pin,"p1:5V"]]);
      assert.equal(reviewElectrical(d).steps[0].findings.some(f=>f.code==="supply-range"),pdVolts===12,type);
    }
  }
});

test("Expansion sockets reach the documented host lines", () => {
  for (const [type,a,b,c] of [
    ["grovePico","Pico1.11","I2C0.2","I2C0.1"],["dfr0848","P4.1","P14.2","P14.1"],
    ["dfr0924","P3.1","J3.3","J3.4"],["groveXiao","XIAO.L.5","J4.2","J4.1"],
    ["xiaoExpansion","XIAO.L.5","J1.2","J1.1"],
  ]) {
    const {net} = analyze(fixture([{type}]));
    assert.equal(net("p0:"+a),net("p0:"+b),type);
    assert.notEqual(net("p0:"+a),net("p0:"+c),type);
  }
});

test("Penglin cut length and breadboard pitch survive reopening", () => {
  for (const ways of [1,7,40]) {
    const board = { type:"bb830", id:"bb", x:0, y:0 };
    const strip = { type:"penglin", id:"h", mount:"bb", ways, x:0, y:0 };
    const [u,v] = coords([board]).get("bb:a10");
    const [x,y] = coords([strip]).get("h:1a");
    const d = fixture([board,{...strip,x:u-x,y:v-y}]);
    assert.equal(model(d.devices[1]).pins.length,ways*2);
    assert.equal(analyze(d).mounts.get("h:"+ways+"a"),"bb:a"+(9+ways));
  }
  for (const ways of [0,41]) assert.throws(()=>fixture([{type:"penglin",ways}]));
});

test("Cliff break contact joins the sleeve only with plug explicitly removed", () => {
  for (const plug of ["Inserted","Removed"]) {
    const { net } = analyze(fixture([{ type:"dcPanelJack25",variant:{plug} }]));
    assert.equal(net("p0:switch") === net("p0:sleeve"), plug === "Removed");
    assert.notEqual(net("p0:center"),net("p0:sleeve"));
  }
});

test("Cable terminations and power settings survive a diagram round trip", () => {
  for (const [type,end] of [["qtMale","pin"],["debugMale","pin"],["debugFemale","socket"]]) {
    const d = fixture([{type},{type:"penglin",ways:1}], [["p0:B.1","p1:1b"]]);
    assert.equal(plugEnds(d.devices,d.wires[0]).to,end);
  }
  const d = fixture([{type:"breadPower",variant:{sideA:3.3,sideB:"Off"}},
    {type:"tps63070",variant:{vout:5}},{type:"delock83043"},{type:"husb238"}],
    [["p2:B.1","p3:USB"]]);
  const volts = (i,id) => model(d.devices[i]).pins.find(p=>p.id===id).volts;
  assert.equal(volts(0,"A+"),3.3);
  assert.equal(volts(0,"B+"),undefined);
  assert.equal(volts(1,"OUT2"),5);
  assert.equal(volts(2,"A.1"),undefined);
  const {net} = analyze(d);
  assert.equal(net("p2:A.1"),net("p3:USB"));
  assert.notEqual(net("p2:A.1"),net("p3:+"));
});
