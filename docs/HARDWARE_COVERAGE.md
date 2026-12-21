# Rhizo Edge hardware coverage

Audit of the 2026-12-15 consolidated inventory, the hardware guides and the later bench snapshot. The inventory total says 36, but the table has 37 unique rows including TEST-04. Counts below follow the rows. Model and quantity are inventory facts. They do not establish which devices are currently wired.

Before this audit, 26 catalog types represented 28 inventory rows. The ReSpeaker, wide Micro-B, USB extension and cable gland types bring coverage to 33 rows with 73 catalog types. Cable variants share types. PRT-12615, MB-102, the DC jack adapter, the terminal block, the DFR0845 cable, the pin header, lever splice, hook lead, diode, TVS and fuse holder are additional catalog options without inventory claims. Generic dc5, post and loose are planning aids. The remaining 4 items have no supported low-voltage wiring role.

- `physical` - Documented contact geometry or front-panel layout. Dimensions are illustrative.
- `functional` - Documented terminal functions with schematic positions.
- `partial` - Only the listed functions are represented. Verify variant, plug or markings.
- `mechanical` - No electrical contact. Drawn for space and cable routing only.
- `unsupported` - No native device type. Do not invent endpoints.

Physical sizes and their basis are listed below. Reference means documented contact order or panel placement, without a claim of mechanical accuracy. All native types support rotation, JSON, snapshots, wires and guide steps. Only the listed mount contacts engage holes. See the [authoring guide](JSON_AUTHORING_GUIDE.md) for all IDs and proposed examples.

| Inventory | Model | Owned | Type | Level | Physical representation | Terminal status | JSON | Limitations |
|---|---|---|---|---|---|---|---|---|
| MCU-01 | [Espressif ESP32-C3-DevKitM-1-N4X](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) | 2 | `esp` | physical | reference / breadboard | Documented layout | Yes | Use one input. Check strap pins. GPIO5 reserved for pump control. |
| PROTO-01 | [BusBoard Prototype Systems BB830](https://www.busboard.com/documents/datasheets/BPS-DAT-%28BB830%29-Datasheet.pdf) | 1 | `bb830` | physical | reference | Documented layout | Yes | Check rail splits. No pump current. |
| SENSOR-01 | [DFRobot SEN0601](https://wiki.dfrobot.com/sen0601/) | 3 | `sen0601` | functional | schematic | Functional labels | Yes | Four stripped conductors at the end of its own 2 m cable. Connect them to screw terminals directly. Modbus RTU. Assign distinct addresses separately. Verify conductor colors. |
| COMM-01 | [DFRobot DFR0845](https://wiki.dfrobot.com/dfr0845/) | 1 | `dfr0845` | physical | reference | Documented layout | Yes | T takes controller TX, R feeds controller RX. Both 12 V screw pairs share one isolated rail. Output up to 2 W, or external 12 V. Keep the isolated return separate. 120 Ω switch state is not modeled. No hot plug. |
| COMM-02 | [DFRobot FIT0737](https://www.dfrobot.com/product-2189.html) | 1 | `fit0737` | physical | reference | Documented layout | Yes | USB stick with a pluggable 4-way screw block. Check A/B on unit. 5V comes from the host. No assumed isolation. |
| MON-01 | [Adafruit INA260 #4226](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts) | 1 | `ina260` | physical | reference / breadboard | Documented layout | Yes | Use 3.3 V for ESP pull-ups. VIN± is the series path. Verify VBus jumper and current rating. |
| POWER-01 | [Adafruit #6091 (IC: TI BQ25185)](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts) | 1 | `bq25185` | physical | reference / breadboard | Documented layout | Yes | Charger and power path board. One compatible cell. Verify polarity and charge setting. LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Battery not inventoried. |
| POWER-02 | [SparkFun COM-15208 (IC: TI TPS63070)](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all) | 1 | `tps63070` | physical | reference / breadboard | Documented layout | Yes | Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5-9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain. |
| ACT-01 | [DFRobot DFR0523](https://wiki.dfrobot.com/dfr0523/) | 1 | `dfr0523` | physical | reference | Documented layout | Yes | Pump and PPM driver together. No 12 V or breadboard supply. Verify D thresholds and startup before use. M± are motor outputs. |
| POWER-03 | [GlobTek TR9CB3000LCP-N(R6B)](https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020) | 1 | `dc595` | partial | schematic | Partial, check unit | Yes | DC side only. 5.5 × 2.5 mm plug, does not match dcJackScrew. Verify polarity, voltage and rated wiring. |
| POWER-04 | [Seeed Studio 110061506](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html) | 1 | `dc12` | partial | schematic | Partial, check unit | Yes | DC side only. 5.5 × 2.1 mm plug, fits dcJackScrew. Verify polarity. Never feed ESP or DFR0523. |
| POWER-05 | [Voltaic / Adafruit P126 #5366](https://www.adafruit.com/product/5366) | 1 | `solar` | partial | schematic | Partial, check unit | Yes | Open circuit about 8.51 V. 3.5 × 1.1 mm plug. Verify polarity. No direct GPIO or pump. |
| LEVEL-01 | [Standex-Meder LS03-1A66-PA-500W](https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416) | 1 | `float` | functional | schematic | Functional labels | Yes | 1/2 denote the two leads. Check float orientation and contact state. No motor current. |
| ACT-02 | [DFRobot DFR0457](https://wiki.dfrobot.com/dfr0457/) | 1 | `dfr0457` | partial | schematic | Partial, check unit | Yes | Separate switched load. Gravity control is logical only. Check return and protection. Not the pump driver. |
| LEAK-01 | [DFRobot SEN0454](https://www.dfrobot.com/product-2316.html) | 1 | `sen0454` | functional | schematic | Functional labels | Yes | Verify dry contacts before logic use. No relay switching modeled. |
| CASE-01 | [Adam Tech CG-P-M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937) | 3 | `cableGland` | mechanical | schematic | No contacts | Yes | Sealed entry for one cable of 4.5 to 8.5 mm. Outline is estimated. |
| CASE-02 | Amphenol LTW VENT-PS1NBK-N8002 | 1 | - | unsupported | - | - | No | Enclosure vent, no electrical interface. |
| UI-01 | [Binghe 1.3″ SH1106 128×64](https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf) | 3 | `sh1106` | partial | schematic / breadboard | Partial, check unit | Yes | Reported VCC-first variant. Optional four-hole breadboard mount or visual carrier. Verify PCB order and pitch. |
| AUDIO-01 | [Seeed Studio ReSpeaker XMOS XVF3800 with enclosure](https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/) | 1 | `xvf3800` | partial | schematic | Partial, check unit | Yes | Check enclosure access and firmware. No assumed XIAO, I²S or I²C header. USB-C cable unconfirmed. |
| TEST-04 | [RIGOL DHO814](https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf) | 1 | `scope` | physical | reference | Documented layout | Yes | Primary. BNC shells share protective earth. Low voltage only. No rear LAN or USB controls. |
| TEST-01 | [Pico Technology PicoScope 2205A](https://www.picotech.com/oscilloscope/2000/picoscope-2205a) | 1 | `pico` | physical | reference | Documented layout | Yes | Backup. Two inputs and AWG. Treat shells as common PC ground. No MSO, instrument controls or live capture. |
| TEST-02 | [PeakTech P 4390](https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf) | 1 | `meter` | physical | reference | Documented layout | Yes | Use COM and the mode-specific socket. No powered resistance tests. |
| TEST-03 | AUTOUTLET P6100 / minigrabber | 1 kit | `probe` | partial | schematic | Partial, check unit | Yes | Generic tip, BNC and clip. Check markings, rating and ratio. Kit count and RIGOL probe model unknown. |
| PROTO-02 | SparkFun COM-10969 assortment | 1 kit of 500 | `resistor` | functional | schematic / breadboard | Functional labels | Yes | Check resistance. Independent axial leads. Reach warning is illustrative. |
| WIRE-01 | SparkFun 12794 M/F | 20 | `jumper` | functional | schematic | Functional labels | Yes | Signal only. Drawn as male to female. Check gender and continuity. |
| WIRE-02 | SparkFun 12795 M/M | 20 | `jumper` | functional | schematic | Functional labels | Yes | Signal only. Drawn as male to female. Check gender and continuity. |
| WIRE-03 | SparkFun 12796 F/F | 20 | `jumper` | functional | schematic | Functional labels | Yes | Signal only. Drawn as male to female. Check gender and continuity. |
| WIRE-04 | Dupont F/F set | 160 | `jumper` | functional | schematic | Functional labels | Yes | Signal only. Drawn as male to female. Check gender and continuity. |
| USB-01 | [SparkFun CAB-14724](https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html) | 2 | `usb3` | functional | schematic | Functional labels | Yes | Wide USB 3.0 Micro-B. Incompatible with DevKitM-1 Micro-B socket. |
| USB-02 | CNC Tech 102-1092-BL-00100 | 1 | `usb` | functional | schematic | Functional labels | Yes | Whole cable to device. Confirm data support. No individual USB pins. |
| USB-03 | CNC Tech 102-1492-BL-F0100 | 2 | `usb` | functional | schematic | Functional labels | Yes | Whole cable to device. Confirm data support. No individual USB pins. |
| USB-04 | Delock 83901 | 1 | `usb` | functional | schematic | Functional labels | Yes | Whole cable to device. Confirm data support. No individual USB pins. |
| USB-05 | Delock 83881 | 1 | `usbExtension` | functional | schematic | Functional labels | Yes | A male to A female. No separate supply or pin breakout. |
| USB-06 | Delock 83883 | 1 | `usbExtension` | functional | schematic | Functional labels | Yes | A male to A female. No separate supply or pin breakout. |
| MAINS-01 | Schurter 6004.0225 | 1 | - | unsupported | - | - | No | IEC C13 mains cord outside low-voltage scope. |
| SOLDER-01 | ELL STA 2,5 | 1 | - | unsupported | - | - | No | Desoldering braid, rework only. |
| SOLDER-02 | ELP METALL | 1 | - | unsupported | - | - | No | Desoldering pump, rework only. |

## Scope and evidence

The DHO814 is primary. A RIGOL passive probe is documented in the later compensation check. Use probe for this accessory too, without assuming its SKU, kit size or interchangeability with the P6100 kit. PicoScope is the backup. Meter leads use lead wires. The supplemental equipment list in the hardware roadmap is a procurement plan, not ownership evidence.

No compatible cell, solar plug adapter, rated pump harness, separate power inhibit, I²C multiplexer or USB-C data cable was confirmed by the inventory. No quantity is inferred for those items. Connector packs, terminations and board variants need inspection. No mains terminals are exposed.

## Boards named after their chip

The catalog keeps the product number of a board apart from the chip it carries. `model` is the board and `ic` the chip. Both are searchable. The type IDs `bq25185` and `tps63070` stay as they are, because saved diagrams use them.

| Type | Breakout board | IC on it | 3.3 V output |
|---|---|---|---|
| `bq25185` | [Adafruit #6091](https://www.adafruit.com/product/6091) | [TI BQ25185](https://www.ti.com/product/BQ25185), linear charger with power path | No. `LOAD` is limited to 4.5 V and can fall to 3.0 V with a nearly empty cell. Add a regulator for a 3.3 V rail |
| `tps63070` | [SparkFun COM-15208](https://www.sparkfun.com/sparkfun-buck-boost-converter.html) | [TI TPS63070](https://www.ti.com/product/TPS63070), buck-boost converter | Yes. `OUT` is regulated to 3.3 V, 5 V or a custom value by the [switch](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), from a 3 to 16 V input |

The chip alone does not identify a board. Adafruit also sells the bq25185 [with a 3.3 V buck converter](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-charger-with-3-3v-buck-board) and [with a 5 V boost converter](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-charger-with-5v-boost-board). Neither is #6091. The diagram does not store the switch position of the COM-15208, so the electrical check still reports its output voltage as unknown.

## Physical size

Sixteen canvas units are 2.54 mm, the breadboard pitch. Every part except the compact ones is drawn at that scale, so parts can be compared by eye. `verified` follows a maker's drawing or specification. `estimated` follows a photo or a typical part and needs a ruler before any mechanical use. `compact` is deliberately not to scale. Cables are shortened everywhere.

| Type | Real size, mm | Basis | Source or reason |
|---|---|---|---|
| `esp` | 25.4 × 38.91 | verified | Espressif dimension drawing V1 |
| `meter` | 90 × 187 | compact | Reduced by design |
| `scope` | 265 × 161 | compact | Reduced by design |
| `probe` | 130 × 14 | compact | Scope accessory drawn at the oscilloscope's reduced scale |
| `resistor` | 2.4 × 6.3 | estimated | Typical 1/4 W axial body |
| `usb` | 38 × 17 | estimated | Typical USB-A plug with overmold. Cable shortened |
| `bb830` | 165.1 × 54.6 | verified | BusBoard BB830 datasheet |
| `prt12615` | 165.1 × 54.29 | verified | SparkFun PRT-12615 page |
| `mb102` | 165 × 55 | estimated | Representative MB-102 drawing |
| `dfr0845` | 47 × 37 | verified | DFRobot dimension drawing V1.0. Gravity socket pitch enlarged |
| `gravityCable` | 9.9 × 6 | compact | PH2.0 plug enlarged about 1.6 times so its contacts can be selected |
| `sen0601` | 123 × 45 | compact | DFRobot dimension drawing V1.0, drawn at 83 percent to leave room for its cable. 2 m cable shortened |
| `fit0737` | 83 × 26 | verified | DFRobot product page |
| `dfr0523` | 67.5 × 40.3 | verified | DFRobot pump drawing. Driver 27.4 × 28.7 mm shown separately |
| `dfr0457` | 44 × 32 | verified | DFRobot wiki |
| `ina260` | 22.9 × 22.8 | verified | Adafruit INA260 pinout sheet |
| `sh1106` | 35.4 × 33.5 | estimated | DisplayModule DM-OLED13-637, same format. Actual PCB maker unconfirmed |
| `loose` | 2.54 × 14 | compact | Dupont housing shortened to keep nearby holes visible |
| `dc12` | 69.3 × 41.45 | verified | Seeed product page |
| `dc595` | 80.6 × 50 | verified | GlobTek specification |
| `dc5` | 60 × 40 | estimated | Generic supply, no specific part |
| `dcJackScrew` | 38 × 14 | estimated | Measured from the Adafruit 368 photo with a US quarter |
| `terminalBlock` | 33 × 17 | estimated | Typical 8 mm pitch strip |
| `float` | 83 × 24 | verified | Standex LS03 series datasheet, distributor copy |
| `jumper` | 14 × 2.54 | estimated | Typical Dupont housing. Cable shortened |
| `sen0454` | 47 × 47 | verified | DFRobot product page |
| `tps63070` | 31.75 × 31.75 | verified | SparkFun board file |
| `bq25185` | 32 × 26.3 | verified | Adafruit product page |
| `solar` | 112 × 136 | verified | Adafruit product page |
| `pico` | 142 × 92 | verified | PicoScope 2200A guide, including connectors |
| `xvf3800` | 102 × 102 | verified | Seeed product page, version with case |
| `usb3` | 38 × 17 | estimated | Typical USB-A plug with overmold. Cable shortened |
| `usbExtension` | 38 × 17 | estimated | Typical USB-A plug with overmold. Cable shortened |
| `pinHeader` | 10.16 × 11.5 | estimated | Four positions at 2.54 mm. Pin length typical, depends on the series |
| `leverSplice` | 18.7 × 18.6 | verified | WAGO 221-413 data sheet |
| `hookLead` | 40 × 9 | estimated | Typical banana plug with sleeve. Hook typical, cable shortened |
| `cableGland` | 31 × 22 | estimated | Typical M16 polyamide gland. Only thread, hole and cable range are documented |
| `diode` | 4.65 × 2.35 | verified | Middle of the DO-41 limits in the Vishay 1N5817 to 1N5819 data sheet |
| `tvs` | 6.4 × 3.24 | verified | Typical DO-15 values in the ST P6KE data sheet |
| `fuse` | 40 × 12 | estimated | Typical inline holder. Cable shortened |
| `post` | 2.54 × 14 | compact | Dupont housing shortened to keep nearby holes visible |
| `rp2350w` | 21 × 51 | verified | Datasheet, figure 3. Without the USB port, which stands 1.3 mm out |
| `rp2350wBare` | 21 × 51 | verified | Datasheet, figure 3. Without the USB port, which stands 1.3 mm out |
| `esp32c6firebeetle` | 25.4 × 60 | verified | DFRobot dimension drawing V1.1.0. Without the USB port |
| `esp32c6xiao` | 17.8 × 21 | verified | Seeed wiki and board file V1.0. Without the USB port |
| `esp32c6devkitlipo` | 25.4 × 44.45 | verified | Olimex board file, revision B. Without the USB ports and the overhanging antenna |
| `usbCCable` | 38 × 17 | estimated | Typical USB-A plug with overmold. Cable shortened |
| `usbCToC` | 38 × 17 | estimated | Typical USB-C plug with overmold. Cable shortened |
| `pcbOutline` | 60 × 40 | pcb | Entered outline |
| `esp32c3mini1` | 13.2 × 16.6 | pcb | Espressif datasheet v2.3, figures 10-1 and 11-1 |
| `esp32c3wroom02` | 18 × 20 | pcb | Espressif datasheet v1.7, figures 10-1 and 11-1 |
| `ldo33` | 2.9 × 1.6 | pcb | Typical SOT-23-5 package, not a selected part |
| `smdCapacitor` | 1.6 × 0.8 | pcb | Typical package, not a selected part |
| `smdResistor` | 1.6 × 0.8 | pcb | Typical package, not a selected part |
| `tactSwitch` | 4.2 × 3.2 | pcb | Typical small SMD button, not a selected part |
| `progPads` | 15.1 × 2.8 | pcb | Six pads at 2.54 mm, own proposal without a standard |
| `usbC` | 8.94 × 7.3 | pcb | Typical USB 2.0 receptacle, not a selected part |
| `usbEsd` | 1.6 × 2.9 | pcb | ST datasheet DS4260 rev 7, SOT23-6L package |
| `pcbTerminal` | 20.3 × 10 | pcb | Typical 5.08 mm screw terminal, not a selected part |
| `smdFuse` | 3.2 × 1.6 | pcb | Typical package, not a selected part |
| `smdDiode` | 4.3 × 2.6 | pcb | Typical package, not a selected part |
| `smdTvs` | 4.3 × 2.6 | pcb | Typical package, not a selected part |
| `perfboard` | 80 × 50 | estimated | Entered size. Starts with the BusBoard PAD1, 80 × 50 mm and 31 × 19 holes |
| `permaProtoHalf` | 81.28 × 50.8 | verified | Board outline in the Adafruit Eagle file |
| `permaProtoFull` | 157.48 × 50.8 | verified | Board outline in the Adafruit Eagle file |
| `stripboard` | 80 × 50 | estimated | Entered size. Starts with the BusBoard ST1, 80 × 50 mm and 31 × 19 holes |
| `permaProtoQuarter` | 43.18 × 50.8 | verified | Board outline in the Adafruit Eagle file |
| `permaProtoMint` | 91.44 × 56.896 | verified | Board outline in the Adafruit Eagle file |
| `permaProtoSmall` | 53.34 × 33.02 | verified | Board outline in the Adafruit Eagle file |
| `permaProtoHat` | 65 × 56.5 | verified | Board outline in the Adafruit Eagle file |
| `socketStrip` | 10.16 × 6 | estimated | Four positions at 2.54 mm, seen at an angle |
| `terminal508` | 10.2 × 8 | estimated | Typical 5.08 mm screw terminal, not a selected part |
| `terminal350` | 7 × 8 | estimated | Typical 3.50 mm screw terminal, not a selected part |

## Connector facts

Every value names the document it was read in. A missing value is not documented and must not be assumed. The DFRobot cable and the Adafruit jack publish no current rating. Sources for the Pomona 3782 lead disagree on its voltage, so none is stored.

| Type | Connector | Contacts | Documented values |
|---|---|---|---|
| `esp` | Header J1 | `J1.1`, `J1.15` | contacts [15](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `esp` | Header J3 | `J3.1`, `J3.15` | contacts [15](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `dfr0845` | Gravity socket | `T`, `R`, `-`, `+` | kind [PH2.0](https://wiki.dfrobot.com/dfr0845/), contacts [4](https://www.dfrobot.com/product-2392.html) |
| `gravityCable` | Gravity plug | `1`, `2`, `3`, `4` | kind [PH2.0](https://wiki.dfrobot.com/dfr0845/), contacts [4](https://www.dfrobot.com/product-2392.html) |
| `dc12` | Barrel plug | `plug` | kind [5.5x2.1](https://www.digikey.com.mx/en/products/detail/seeed-technology-co-ltd/110061506/21526008), gender [plug](https://www.digikey.com.mx/en/products/detail/seeed-technology-co-ltd/110061506/21526008), maxVolts [12](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf), maxAmps [2](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf) |
| `dc595` | Barrel plug | `plug` | kind [5.5x2.5](https://cdn.eicom.ru/media/PDF/8145345.pdf), gender [plug](https://cdn.eicom.ru/media/PDF/8145345.pdf), polarity [center-positive](https://cdn.eicom.ru/media/PDF/8145345.pdf), maxVolts [5.95](https://cdn.eicom.ru/media/PDF/8145345.pdf), maxAmps [3](https://cdn.eicom.ru/media/PDF/8145345.pdf) |
| `dcJackScrew` | Barrel jack | `jack` | kind [5.5x2.1](https://thepihut.com/collections/adafruit-breakout-boards/products/female-dc-power-adapter-2-1mm-jack-to-screw-terminal-block), gender [jack](https://www.adafruit.com/product/368), polarity [center-positive](https://www.adafruit.com/product/368) |
| `solar` | Barrel plug | `plug` | kind [3.5x1.1](https://www.adafruit.com/product/5366), gender [plug](https://www.adafruit.com/product/5366) |
| `pinHeader` | Pin header | `1a`, `4a` | pitchMm [2.54](https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304), maxAmps [3](https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304) |
| `leverSplice` | Lever clamps | `1`, `2`, `3` | contacts [3](https://cdn.yesss.co.uk/documents/59435.pdf), maxVolts [450](https://cdn.yesss.co.uk/documents/59435.pdf), maxAmps [32](https://cdn.yesss.co.uk/documents/59435.pdf), wireMm2 [0.2 to 4](https://cdn.yesss.co.uk/documents/59435.pdf), stripMm [11](https://cdn.yesss.co.uk/documents/59435.pdf) |
| `hookLead` | Banana plug | `banana` | gender [plug](https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257), maxAmps [5](https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257) |
| `cableGland` | Cable entry | - | thread [M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937), threadMm [9](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937), cableMm [4.5 to 8.5](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937), holeMm [16.3](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937) |
| `diode` | Leads | `K`, `A` | polarity [band-cathode](https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf) |
| `tvs` | Leads | `K`, `A` | polarity [band-cathode](https://st.com/resource/en/datasheet/p6ke18a.pdf) |
| `fuse` | Fuse holder | `1`, `2` | kind [5 × 20 mm](https://uk.rs-online.com/web/p/fuse-holders/8783882), maxVolts [250](https://uk.rs-online.com/web/p/fuse-holders/8783882), maxAmps [10](https://uk.rs-online.com/web/p/fuse-holders/8783882) |
| `rp2350w` | Pins 1-20 | `1`, `20` | contacts [20](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), pitchMm [2.54](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) |
| `rp2350w` | Pins 21-40 | `40`, `21` | contacts [20](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), pitchMm [2.54](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) |
| `rp2350wBare` | Pins 1-20 | `1`, `20` | contacts [20](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), pitchMm [2.54](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) |
| `rp2350wBare` | Pins 21-40 | `40`, `21` | contacts [20](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), pitchMm [2.54](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) |
| `esp32c6firebeetle` | Header P1 | `P1.1`, `P1.14` | contacts [14](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_schematics_v1.zip) |
| `esp32c6firebeetle` | Header P2 | `P2.1`, `P2.18` | contacts [18](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_schematics_v1.zip) |
| `esp32c6firebeetle` | Display connector GDI | `P3.1`, `P3.2`, `P3.3`, `P3.4`, `P3.5`, `P3.6`, `P3.7`, `P3.8`, `P3.9`, `P3.10`, `P3.11`, `P3.12`, `P3.13`, `P3.14`, `P3.15`, `P3.16`, `P3.17`, `P3.18` | contacts [18](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_schematics_v1.zip), pitchMm [0.5](https://wiki.dfrobot.com/dfr1075/) |
| `esp32c6xiao` | Pins 1-7 | `1`, `7` | contacts [7](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH_260114.pdf) |
| `esp32c6xiao` | Pins 8-14 | `14`, `8` | contacts [7](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH_260114.pdf) |
| `esp32c6devkitlipo` | Header EXT1 | `EXT1.1`, `EXT1.11` | contacts [11](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb), pitchMm [2.54](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb) |
| `esp32c6devkitlipo` | Header EXT2 | `EXT2.1`, `EXT2.11` | contacts [11](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb), pitchMm [2.54](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb) |
| `esp32c6devkitlipo` | Connector UEXT | `UEXT1.1`, `UEXT1.2`, `UEXT1.3`, `UEXT1.4`, `UEXT1.5`, `UEXT1.6`, `UEXT1.7`, `UEXT1.8`, `UEXT1.9`, `UEXT1.10` | contacts [10](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb), pitchMm [2.54](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb) |

## Artwork sources

Faces in `src/components/hardware/<type>/Face.tsx` are simplified drawings. Silhouette, connector type and contact order follow these manufacturer images. Small components and colors are decorative.

| Type | Reference | Drawn detail |
|---|---|---|
| `dfr0845` | [Dimension drawing](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_dimension_V1.0.pdf), [schematic](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_schematics_V1.0.pdf), [wiki](https://wiki.dfrobot.com/dfr0845/) | 47 × 37 mm board, six screws, Gravity UART socket, 120 Ω switch. Socket pitch is enlarged for selection. The switch position is not represented |
| `gravityCable` | [Product packing list](https://www.dfrobot.com/product-2392.html), [connection diagram](https://dfimg.dfrobot.com/enshop/image/data/DFR0845/Connection-Diagram_0x0.png.webp), owner photo of 2026-12-18 | White 4-pin plug, green, blue, black and red conductors, four female Dupont housings |
| `sen0601` | [DFRobot wiki](https://wiki.dfrobot.com/sen0601/), [dimensions](https://dfimg.dfrobot.com/wiki/20509/SEN0601_soil-temperature-humidity-and-ec-sensor_dimension_V1.0.jpg) | Three probes, 123 × 45 mm body, four stripped conductors |
| `fit0737` | [DFRobot product page](https://www.dfrobot.com/product-2189.html) | USB-A stick, TX/RX LEDs, pluggable block in the order GND, B-, A+, 5V |
| `dfr0523` | [DFRobot wiki](https://wiki.dfrobot.com/dfr0523/) | Pump head, motor and a separate rear view of the driver |
| `dfr0457` | [DFRobot wiki](https://wiki.dfrobot.com/dfr0457/) | Three-way barrier block and Gravity connector |
| `ina260` | [Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts), [board file](https://github.com/adafruit/Adafruit-INA260-PCB) | Terminal block and eight header holes. Header positions from the board file |
| `dc12` | [Seeed product page](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html), [datasheet](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf) | White EU wall adapter, 1.5 m cable, 5.5 × 2.1 × 10 mm plug |
| `dc595` | [GlobTek specification](https://www.globtek.com/_0/TR9CB3000LCP-N(R6B%29/o) | Desktop brick, C14 inlet, ferrite, 5.5 × 2.5 × 11 mm center-positive plug. Drawn from text, no photo |
| `dcJackScrew` | [Adafruit 368](https://www.adafruit.com/product/368) | Female jack, ribbed body, two green screw terminals |
| `float` | [Standex LS03 series datasheet, distributor copy](https://www.triopak.fi/files/product/Meder/MLS31A-PP.pdf) | M16 stem, nut, hinged float and two stripped leads |
| `sen0454` | [DFRobot product page](https://www.dfrobot.com/product-2316.html) | 47 mm housing, two sensing pins, five stripped conductors. Distributor listings give other relay colors |
| `tps63070` | [SparkFun hookup guide](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all), [board file](https://github.com/sparkfun/Buck-Boost) | Power pads, seven-hole header and voltage switch. Header positions from the board file |
| `bq25185` | [Adafruit pinout](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts), [board file](https://github.com/adafruit/Adafruit-bq25185-Charger-Breakout-PCB) | USB-C, two JST-PH connectors and two header rows. Header positions from the board file |
| `solar` | [Adafruit 5366](https://www.adafruit.com/product/5366) | ETFE panel, orange cable, 3.5 × 1.1 mm plug. Polarity not stated |
| `pico` | [PicoScope 2200A guide, page 11](https://res.cloudinary.com/iwh/image/upload/q_auto,g_center/assets/1/26/PicoScope_2200A_Series_Oscilloscope_Users_Guide.pdf) | Front A, B and AWG BNCs, LED and rear USB |
| `xvf3800` | [Seeed wiki](https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/) | Round enclosure, light ring and edge ports. Speaker access through the enclosure is unconfirmed |
| `usb3` | [SparkFun CAB-14724](https://www.sparkfun.com/usb-3-0-micro-b-cable-1m.html) | Blue USB-A tongue and two-part wide Micro-B |
| `leverSplice` | [WAGO 221-413 data sheet, distributor copy](https://cdn.yesss.co.uk/documents/59435.pdf) | Transparent housing, three orange levers, common bar |
| `hookLead` | [Pomona 3782 listing](https://nz.element14.com/pomona/3782-36-0/test-lead-blk-914-4mm-60v-5a/dp/3704257) | Stackable banana plug and spring hook. Drawn from text, no measured outline |
| `cableGland` | [DigiKey, Adam Tech CG-P-M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937) | Thread, seal, hexagon and dome nut. Typical outline |
| `diode` | [Vishay 1N5817 to 1N5819](https://assets.rs-online.com/v1698969091/Datasheets/fe1de7e418d9e2aa1e78ce0f2b832763.pdf) | DO-41 body with cathode band |
| `tvs` | [ST P6KE series](https://st.com/resource/en/datasheet/p6ke18a.pdf) | DO-15 body with cathode band |
| `fuse` | [Littelfuse 150 series listing](https://uk.rs-online.com/web/p/fuse-holders/8783882) | Inline holder with wire leads. Typical outline |
| `rp2350w` | [Pico 2 W datasheet](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf), [variants with headers](https://github.com/raspberrypi/documentation/blob/master/documentation/asciidoc/microcontrollers/pico-series/about_pico.adoc) | Outline, 17.78 mm between the rows and pin order from figures 2 and 3. Debug connector by the [specification](https://pip.raspberrypi.com/documents/RP-008189-DS), its place measured in an official photo. Component outlines are illustrative |
| `rp2350wBare` | [Pico 2 W datasheet](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) | Outline, 17.78 mm between the rows, pin order and debug holes from figures 2 to 4. Component outlines are illustrative |
| `esp32c6firebeetle` | [DFRobot wiki](https://wiki.dfrobot.com/dfr1075/), [schematics](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_schematics_v1.zip), [dimension drawing](https://dfimg.dfrobot.com/wiki/20576/DFR1075_firebeetle-esp32-c6-microcontroller_dimension_v1.pdf) | Two rows of 18 and 14 pins, buttons, battery connector and GDI placed after the drawing. GDI contacts are spread out so that each can be selected. Component outlines are illustrative |
| `esp32c6xiao` | [Seeed wiki](https://wiki.seeedstudio.com/xiao_esp32c6_getting_started/), [schematic](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH_260114.pdf), [board file](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO_ESP32_C6_v1.0_SCH%26PCB_260114.zip) | Outline, 15.24 mm between the rows, hole order and battery, JTAG, EN and BOOT pads from the board file. The pads lie on the underside and are drawn as seen through the board |
| `esp32c6devkitlipo` | [Olimex board file](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.kicad_pcb), [schematic](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/HARDWARE/ESP32-C6-DevKit-Lipo.Rev.B/ESP32-C6-DevKit-Lipo_Rev_B.pdf), [user manual](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo/blob/main/DOCUMENTS/ESP32-C6-DevKit-Lipo-user-manual.pdf) | Outline, 22.86 mm between the rows, connectors and antenna overhang from the board file. Battery contacts are drawn 2.54 mm apart, on the board they are 2 mm apart. Component outlines are illustrative |
| `usbCCable` | [USB Type-C specification 2.0, section 3.5.2](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) | One USB-A and one USB-C plug on a shortened cable. Housing outlines are illustrative |
| `usbCToC` | [USB Type-C specification 2.0, section 3.4.2](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) | Two USB-C plugs on a shortened cable. Housing outlines are illustrative |
| `pcbOutline` | Rectangle from the entered size | Outline and a 5 mm grid. Nothing else is claimed |
| `esp32c3mini1` | [Datasheet v2.3](https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf) | Land pattern with 48 edge pads at 0.8 mm, four corner pads and nine center fields. The shield is drawn smaller so that the pads stay visible |
| `esp32c3wroom02` | [Datasheet v1.7](https://documentation.espressif.com/esp32-c3-wroom-02_datasheet_en.pdf) | 18 castellated pads at 1.5 mm and nine center fields. The shield is drawn smaller so that the pads stay visible |
| `usbEsd` | [ST datasheet](https://www.st.com/resource/en/datasheet/usblc6-2.pdf) | SOT23-6L with the pin order of the functional diagram |
| `perfboard` | [BusBoard PAD1](https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf) | Pitch, hole diameter and pads on both sides. Pad diameter is typical |
| `permaProtoHalf` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) | Outline, holes, copper and print from the board file |
| `permaProtoFull` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) | Outline, holes, copper and print from the board file |
| `stripboard` | [BusBoard ST1](https://www.busboard.com/documents/datasheets/BPS-DAT-(ST1)-Datasheet.pdf) | Pitch, hole diameter, strips along the length, copper on one side and mounting holes. Strip width is typical |
| `permaProtoQuarter` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) | Outline, holes, copper and print from the board file |
| `permaProtoMint` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) | Outline, holes, copper and print from the board file |
| `permaProtoSmall` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) | Outline, holes, copper and print from the board file |
| `permaProtoHat` | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-HAT-PCB) | Outline, holes, copper and print from the board file |

Generated with the catalog tables by `node authoring-guide.mjs --write` in tools/bench-wiring. Update the inventory mapping when equipment changes.
