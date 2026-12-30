# Hardware reference for the Rhizo Edge parts

Manuals, drawings and open questions for the parts bought or planned for Rhizo Edge. Contacts, sizes and notes come from the modules in `tools/bench-wiring/src/components/hardware/` and are listed in [hardware coverage](HARDWARE_COVERAGE.md) and the [authoring guide](JSON_AUTHORING_GUIDE.md). This page keeps what those tables do not: which document says what, and what must be checked on the delivered part.

Three levels are used here:

- **Documented** - read in a maker document or board file.
- **Approximate** - drawn to be recognizable. Do not measure from it.
- **Check on delivery** - missing, contradictory or dependent on the revision.

Nothing here was measured on real hardware.

## Sensors and modules

### SEN0641 PAR sensor - `sen0641`

- Sources: [wiki](https://wiki.dfrobot.com/sen0641/), [registers](https://wiki.dfrobot.com/sen0641/docs/20337), [dimensions and wiring](https://wiki.dfrobot.com/sen0641/docs/20338), drawing V1.0.
- Documented: 5-30 V, below 10 mA. 80 mm base, 46 mm body, 74 mm high with the cap. PPFD in register 0x0000, address in 0x07D0, baud code 0, 1 or 2 (2400, 4800, 9600) in 0x07D1. Factory address 1 at 4800 baud, 8N1.
- **Shared bus:** a SEN0601 starts at address 1 and [9600 baud](https://wiki.dfrobot.com/sen0601/docs/21001). Both use the same address. Connect each sensor alone first, then set one common speed and separate addresses.
- Check on delivery: the table names the VCC wire brown, one maker picture shows orange.

### SHT45 breakout - `sht45`

- Sources: [Adafruit 5665](https://www.adafruit.com/product/5665), [guide](https://learn.adafruit.com/adafruit-sht40-temperature-humidity-sensor), [board file](https://github.com/adafruit/Adafruit-SHT40-PCB) `Adafruit SHT45.brd`.
- Documented: 25.4 x 17.78 mm. Board supply 3-5 V at VIN through a 3.3 V regulator. The bare chip has a lower range, so do not apply 5 V to `3Vo`. Address 0x44, fixed. 10 kΩ pull-ups to VIN. Header and both STEMMA QT connectors share their nets.
- Approximate: STEMMA QT contacts are 1.0 mm apart and drawn 2.54 mm apart.

### VEML7700 breakout - `veml7700`

- Sources: [Adafruit 4162](https://www.adafruit.com/product/4162), [guide](https://learn.adafruit.com/adafruit-veml7700), [board file](https://github.com/adafruit/Adafruit-VEML7700-PCB).
- Documented: 25.4 x 17.78 mm. Address 0x10, fixed. 4.7 kΩ pull-ups to VIN. Gives lux for the human eye. PPFD for plants comes from the SEN0641.
- Check on delivery: boards made before April 2022 have no STEMMA QT connectors.

### INA260 breakout - `ina260`

- Sources: [Adafruit 4226](https://www.adafruit.com/product/4226), [pinouts](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts), [board file](https://github.com/adafruit/Adafruit-INA260-PCB), [TI data sheet](https://www.ti.com/lit/ds/symlink/ina260.pdf).
- Documented: addresses 0x40 (no jumper), 0x41 (A0), 0x44 (A1), 0x45 (both). VCC 2.7-5.5 V. `VIN+` and `VIN-` are the ends of a 2 mΩ shunt, separate from logic GND. Alert is open drain without a pull-up on the board.
- **No STEMMA QT connectors.** The board file and the photos show a screw terminal and one 8-pin header only.
- High side: supply to `VIN+`, load to `VIN-`. Jumper VB joins `VBus` to `VIN+` from the factory, so the bus voltage is measured without another wire.
- Low side: cut VB, wire `VBus` to the load supply, load return to `VIN+`, supply return to `VIN-`.
- Limits: the chip allows 0-36 V (absolute 40 V) and 15 A. The board print repeats 36 V and 15 A. Limits of the screw terminal, copper and temperature are not published.

### DFR0457 MOSFET board - `dfr0457`

- Sources: [wiki](https://wiki.dfrobot.com/dfr0457/), [pinout, schematic and drawing](https://wiki.dfrobot.com/dfr0457/docs/18202), schematic V1.0 of 2016-09-02.
- Documented: a P-channel MOSFET switches the **high side**, from `VIN` to `VOUT`. Load GND runs through. The input drives an optocoupler, so control GND (`signalGND`) and load GND are not joined on the board. High switches on. VCC of the Gravity connector is not connected. 5-36 V load, 3.3-10 V input, PWM up to 1 kHz, 20 A with a heat sink, 10 A without.
- No freewheel diode. Pumps, fans and valves need one at the load.
- Cosmorrow lamps accept 100 Hz to 3 kHz, so the common range is 100 Hz to 1 kHz.
- Check on delivery: order of the three Gravity contacts against the D mark and the cable colors.

### SEN0454 leak sensor - `sen0454`

- Sources: [DFRobot page](https://www.dfrobot.com/product-2316.html), [Mouser overview](https://www.mouser.com/pdfDocs/Product-Overview-DFRobot-SEN0454.pdf).
- Documented: 7-18 V, relay with COM, NO and NC, 47 mm diameter, 30 mm high, IP66. Red is supply plus, black minus.
- **The relay colors contradict each other:**

| Document | COM | NO | NC |
| --- | --- | --- | --- |
| DFRobot product page, used here | blue | green | yellow |
| Mouser overview, 2023-01-11 | blue | yellow | green |
| DFRobot sheet at DigiKey, 2021-08-12 | yellow | white | blue |

- Check on delivery: supply the sensor alone, then find COM, NO and NC with a meter, dry and wet. Also check what the relay does without supply. No fail-safe behavior is claimed. Dry and wet states are not modeled.

### SEN0368 level sensor - `sen0368`

- Sources: [wiki](https://wiki.dfrobot.com/sen0368/), [pinout](https://wiki.dfrobot.com/sen0368/docs/19133), [dimensions](https://wiki.dfrobot.com/sen0368/docs/19134).
- Documented: 5-12 V. Sensor cable brown VCC, blue GND, black IO1, yellow IO2. Gravity cable red VIN, black GND, blue IO1, green IO2. IO2 is the level signal, IO1 selects normal or inverted output.
- Approximate: size of the adapter board, which is not published.
- Check on delivery: voltage at IO2 for each position of the supply switch and the pull jumpers. Until then treat it as up to VIN and use a divider or level shifter before a 3.3 V GPIO.

## Boards

### SparkFun PRT-12615 - `prt12615`

- Source: [product page](https://www.sparkfun.com/breadboard-full-size-bare.html).
- Documented: 165.1 x 54.29 x 9.68 mm, 830 contacts, 63 rows, two split power buses. The `bb830` has continuous rails.
- Check on delivery: rail break in the middle, with a meter.

### Adafruit 1606 Perma-Proto - `permaProtoFull`

- Sources: [product page](https://www.adafruit.com/product/1606), [board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB).
- Documented: 60 rows, two groups of five, four rails, 1.2 mm holes, three mounting holes. Hole positions and nets are tested against the board file. The solder side can be shown, see [soldered boards](SOLDERED_BOARDS.md).

## Headers, terminals and wire

| Part | Type | Documented | Check on delivery |
| --- | --- | --- | --- |
| [Adafruit 5583](https://www.adafruit.com/product/5583) | `socketStrip`, `ways: 20` | Two separate 20-pin strips per pack, 2.54 mm. Use `socketed: true` on the Pico | Fit in 1.2 mm holes |
| [Sullins PRPC040SAAN-RC](https://www.digikey.com/en/products/detail/sullins-connector-solutions/PRPC040SAAN-RC/2775214) | `pinHeader`, `ways: 40` or less | 5.84 mm mating side, 3.05 mm tail, 2.50 mm insulator, 3 A per contact | - |
| [Würth 6912109100xx](https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X) | `terminal254`, `ways: 2`, `3` or `4` | 2.54 mm, 30-18 AWG, 6 A, 150 V, 0.15 Nm | The maker asks for 1.3 mm holes, the 1606 has 1.2 mm. Try one before soldering |
| [Adafruit 1311](https://www.adafruit.com/product/1311) | Wire `gauge` | 22 AWG solid, six colors, 300 V, 80 °C | No current rating is stated here. It depends on length, bundling and terminals |

The Würth site refused automated downloads. Its values come from distributor excerpts of the data sheets, and the 4-way length of 10.56 mm is computed from the pitch. Compare them with the original sheet before a tight layout.

## Lighting

### Cosmorrow COP20FS and COM20 - `cop20fs`, `com20`

- Sources: [technical data](https://www.secretjardin.com/technical-data/), [products](https://www.secretjardin.com/bulbs-power-supplies/), [FAQ](https://www.secretjardin.com/faq/). Data sheet COP of 2024-01-08, COM of 2024-01-09.
- Documented: lamp 47 x 3.2 x 1.6 cm (sold as 50 cm), 24 V, 20 W, 2.85 umol/J, dimming at 100 Hz to 3 kHz. The supply itself cannot be dimmed. The MOSFET board belongs between supply and lamp.
- Approximate: LED count, housing size of the supply, mains plug.
- **Polarity is stated nowhere.** The contacts are therefore `center` and `sleeve`. Measure the supply without a load and record `polarity`.
- Check on delivery: revision. One maker picture reads COM20 R1.00, shops also list COM20R1. No document explains the difference. Also check 5.5 x 2.1 x 10 mm on the plug.

### Barrel connectors - `dcPlug`, `dcJack`, `dcPlugScrew`, `dcJackScrew`

Generic parts, 5.5 x 2.1 mm. The bought models are **not selected**, so size is estimated and no current rating is given. `dcJackScrew` existed before and keeps its printed `+` and `-`, which are right only for a center-positive supply. A cable version is a plug or jack with wires drawn from its solder lugs.

### Lamp stand - `lampClamp`, `lampPole`, `poleElbow`, `lampClip`

Placeholders without contacts for 25 mm poles. No product is selected. Only the 16-25 mm range of the clips supplied with the COM20 is documented.

## Controllers

Compared contact by contact. No definition had to change.

| Board | Type | Compared with | Check on delivery |
| --- | --- | --- | --- |
| Pico 2 WH SC1634 | `rp2350w` | [Data sheet](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), 21 x 51 mm and 40 pins | Order of the debug connector, which is derived and not printed |
| DFR1075 | `esp32c6firebeetle` | [Schematic V1.1](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_schematics_v1.zip), headers P1, P2 and GDI | Revision, V1.0 was not readable as text. Headers come loose |
| Olimex ESP32-C6-DevKit-Lipo | `esp32c6devkitlipo` | [Board file revision B](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/tree/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B) of 2025-10-17, EXT1, EXT2, UEXT and battery | Revision printed on the board |
| XIAO ESP32C6 113991254 | `esp32c6xiao` | [Schematic V1.0](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH_260114.pdf) and the Arduino pin file | Headers come loose |

## Part numbers looked up later

Read on 2026-12-21. Numbers of other parts come from their own sections or module sources.

| Type | Number | Read in |
| --- | --- | --- |
| `pico` | PP907, PP966 without probes | [Farnell](https://jp.farnell.com/en-JP/pico-technology/pp907/oscilloscope-pc-25mhz-with-awg/dp/2365426) and [dataTec](https://datatec.eu/de/en/pico-pp907-usb-oszilloskope) listings. The current [Pico data sheet](https://www.picotech.com/download/datasheets/picoscope-2000-series-data-sheet-en.pdf) orders by name and calls the second one 2205A-D2 |
| `xvf3800` | 114993701 | [Seeed product sheet](https://files.seeedstudio.com/Bazaar/product_pdf/114993701.pdf) of the version with case |
| `probe` | PVP3150 | [DHO800 user guide](https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf), accessories of the DHO814 |
| `jumper` | PRT-12794, PRT-12795, PRT-12796 | SparkFun product pages |
| `usb` | 102-1092-BL-00100, 102-1492-BL-F0100, 83901 | Inventory, found again at distributors and Delock |

The SH1106 board, the P6100 kit and the Dupont set have no number a maker confirms. Placeholders without a selected product have none either.

## What the electrical check covers

Equal I²C or Modbus addresses, different baud rates, unknown addresses on a shared bus, supply ranges, outputs that may exceed 3.3 V at a GPIO, the control return of the DFR0457 and a wire on `VBus` while jumper VB is assumed closed. It does not know jumper positions, currents, temperatures, brightness or relay states. A clean result is no proof of safe wiring.
