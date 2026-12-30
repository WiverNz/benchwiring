# From prototype to production hardware

Bench Wiring plans a custom board around a bare ESP32-C3 module. It does not design, route or verify one. Facts below were read in the Espressif documents on 2026-12-19. Check them again before a decision.

## Three different things

| | Development board | Production module | Complete PCB assembly |
| --- | --- | --- | --- |
| Example | ESP32-C3-DevKitM-1-N4X, type `esp` | ESP32-C3-MINI-1-N4X, type `esp32c3mini1` | Your own board with module, supply, connectors and protection |
| Contacts | Pin headers for a breadboard | SMD pads for soldering | Connectors for the product |
| Supply | USB, 5V or 3V3 pin, regulator on board | 3.0 to 3.6 V at one pad, supply of 500 mA or more | Designed for the product |
| Programming | Micro-USB and USB-to-UART bridge on board | Pads for UART0 or USB | Connector, test pads or fixture |
| Reset and boot | Two buttons on board | EN and strapping pads without parts | Pull-ups, capacitor, button or pads |
| Use | Trying out circuit and firmware | One component of a product | The product, after layout, tests and approvals |

The DevKitM-1-N4X carries a MINI-1 module. Its chip and GPIO numbers stay the same on the bare module. Everything around it does not.

## Module candidates

| | ESP32-C3-MINI-1-N4X | ESP32-C3-WROOM-02-N4 |
| --- | --- | --- |
| Datasheet | [v2.3, 2026-12-11](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf) | [v1.7, 2026-03-05](https://documentation.espressif.com/esp32-c3-wroom-02_datasheet_en.pdf) |
| Status | Marked as recommended | Listed without any mark |
| Chip revision | v1.1 | v0.4 |
| Flash | 4 MB in the chip package | 4 MB, separate chip in the module |
| Ambient temperature | -40 to 85 °C, H4X to 105 °C | -40 to 85 °C, H4 to 105 °C |
| Size | 13.2 × 16.6 × 2.4 mm | 18 × 20 × 3.2 mm |
| Pads | 53, pitch 0.8 mm, partly under the module | 19, pitch 1.5 mm, at the edge |
| GPIO | 15, the same ones | 15, the same ones |
| Antenna area | 5.4 mm, feed at the left | 6 mm, feed at the right |

**Recommended candidate: ESP32-C3-MINI-1-N4X.** It is the module of the development board in use, has the current chip revision and is the only one of the two that Espressif marks as recommended. Take H4X when the device can get hotter than 85 °C. WROOM-02 is easier to solder by hand and to inspect, but its datasheet lists no variant with chip revision v1.1. Ask Espressif about its future before choosing it. The older MINI-1-N4 and H4 without X are not recommended for new designs.

Espressif promises [at least 12 years](https://www.espressif.com/en/products/longevity-commitment) of supply for the ESP32-C3 series from January 2021. The promise names the series, not each ordering code.

## Geometry and scale

Pads are placed at the centers of the recommended land pattern. Parts of a custom board share one scale of 20 units per mm, about 3.2 times the breadboard scale. At breadboard scale the 0.8 mm pads could not be selected. Compare PCB parts with each other, not with the breadboard.

The red dashed area is the clearance of the Espressif guideline: 15 mm beside and in front of the antenna, without base board, copper or parts. The antenna reaches over the board edge. Espressif prefers a corner with the antenna feed near the edge. The check compares rectangles only. It knows neither cut-outs nor the housing, where 15 mm are recommended in all directions as well.

SMD parts have no breadboard contacts. They cannot be mounted on a BB830, and a Dupont end on a solder pad is reported and joins nothing.

## Connections are not traces

Parts on an outline use the ordinary wires and nets. Between two parts on the same board a wire is dashed and means that both pads belong to one net. Width, path, layer, ground area and impedance are not modeled. There is no routed state, because only PCB software can create and check one. A wire that leaves the board is an ordinary cable.

## Production check

**Production check** in the side panel and `POST /api/diagnostics/production` compare the drawing with the module documentation.

| Level | Meaning |
| --- | --- |
| Required | The maker demands it, or the typical circuit always shows it |
| Design-dependent | Depends on supply, housing, market and service. A person decides |
| Optional | Useful, the module works without it |

| State | Meaning |
| --- | --- |
| In the drawing | A fitting part is connected. Its distance to the pad and its quality are unknown |
| Value missing or too low | The part is there, but nobody chose it fully |
| Not drawn | Nothing suitable is connected |
| Needs a decision | The drawing cannot answer it |

Nothing is added automatically. Regulator, connectors, fuse, diode and TVS are placeholders without a manufacturer. Choose real parts and enter their limits.

**Compare pins with the recorded bench** lists every external contact with its GPIO on the prototype and on the new board. Firmware has to follow each moved pin. Supporting parts are left out, because the list above covers them. Entries marked *already on the DevKit* are parts that the prototype had without showing them.

The [example](../tools/bench-wiring/fixtures/production-esp32c3-mini.json) is a proposal with deliberate gaps. Do not order a board from it.

## Open work before a real product

- Choose supply voltage and current budget, then a regulator with its heat, dropout and capacitors. From 12 V a linear regulator is rarely suitable.
- Adjust the delay at EN to the real supply, and decide about a supervisor chip.
- Decide about USB, programming pads and the fixture for production.
- Define connectors, sealing, fuse, reverse polarity and surge protection for every line that leaves the housing.
- Draw the full schematic, route the board and check it against the [Espressif guidelines](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32c3/index.html).
- Test range, throughput and temperature in the final housing. Clarify approvals for each market.
- Test every firmware function on the bare module, including each moved GPIO.
