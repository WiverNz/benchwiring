# Rhizo Edge hardware coverage

Audit of the 2026-12-15 consolidated inventory, the hardware guides and the later bench snapshot. The inventory total says 36, but the table has 89 unique rows including TEST-04, the ORDER rows of the Rhizo Edge purchase and the PLAN rows of the lighting. Ordered parts are not confirmed as delivered, and an ORDER row can overlap an older row of the same type. Counts below follow the rows. Model and quantity are inventory facts. They do not establish which devices are currently wired.

Before this audit, 26 catalog types represented 28 inventory rows. The ReSpeaker, wide Micro-B, USB extension and cable gland types bring coverage to 68 rows with 117 catalog types. Cable variants share types. MB-102, the DC jack adapter, the terminal block, the DFR0845 cable, lever splice, hook lead, diode, TVS and fuse holder are additional catalog options without inventory claims, like the barrel connectors and the lamp stand parts, whose models are not selected. Generic dc5, post and loose are planning aids. The remaining 21 items have no supported low-voltage wiring role.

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
| SENSOR-01 | [DFRobot SEN0601](https://wiki.dfrobot.com/sen0601/) | 3 | `sen0601` | functional | schematic | Functional labels | Yes | Four stripped conductors at the end of its own 2 m cable. Connect them to screw terminals directly. Modbus RTU, 8N1, address 1 and 9600 baud from the factory. Assign distinct addresses separately. Verify conductor colors. |
| COMM-01 | [DFRobot DFR0845](https://wiki.dfrobot.com/dfr0845/) | 1 | `dfr0845` | physical | reference | Documented layout | Yes | T takes controller TX, R feeds controller RX. Both 12 V screw pairs share one isolated rail. Output up to 2 W, or external 12 V. Keep the isolated return separate. 120 Ω switch state is not modeled. No hot plug. |
| COMM-02 | [DFRobot FIT0737](https://www.dfrobot.com/product-2189.html) | 1 | `fit0737` | physical | reference | Documented layout | Yes | USB stick with a pluggable 4-way screw block. Check A/B on unit. 5V comes from the host. No assumed isolation. |
| MON-01 | [Adafruit INA260 #4226](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts) | 1 | `ina260` | physical | reference / breadboard | Documented layout | Yes | Use 3.3 V for ESP pull-ups, 10 kΩ on SDA and SCL. Alert has no pull-up on the board. VIN+ and VIN- are the series path through a 2 mΩ shunt, not a wire and not joined to GND. High side: supply to VIN+, load to VIN-. Low side: cut jumper VB, wire VBus to the load supply, load return to VIN+, supply return to VIN-. Address 0x40, bridge A0 for 0x41, A1 for 0x44, both for 0x45. The chip allows 0-36 V and 15 A. Terminal block, board copper and heat can allow less and no separate limit is published. No STEMMA QT connectors. |
| POWER-01 | [Adafruit #6091 (IC: TI BQ25185)](https://learn.adafruit.com/adafruit-bq25185-usb-dc-solar-lithium-ion-polymer-charger/pinouts) | 1 | `bq25185` | physical | reference / breadboard | Documented layout | Yes | Charger and power path board. One compatible cell. Verify polarity and charge setting. LOAD is not a regulated 3.3 V output. It is limited to 4.5 V and falls to about 3.0 V with a nearly empty cell. Battery not inventoried. |
| POWER-02 | [SparkFun COM-15208 (IC: TI TPS63070)](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all) | 1 | `tps63070` | physical | reference / breadboard | Documented layout | Yes | Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5-9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain. |
| ACT-01 | [DFRobot DFR0523](https://wiki.dfrobot.com/dfr0523/) | 1 | `dfr0523` | physical | reference | Documented layout | Yes | Pump and PPM driver together. No 12 V or breadboard supply. Verify D thresholds and startup before use. M± are motor outputs. |
| POWER-03 | [GlobTek TR9CB3000LCP-N(R6B)](https://www.digikey.ro/ro/products/detail/globtek-inc/TR9CB3000LCP-N-R6B/8598020) | 1 | `dc595` | partial | schematic | Partial, check unit | Yes | DC side only. 5.5 × 2.5 mm plug, does not match dcJackScrew. Verify polarity, voltage and rated wiring. |
| POWER-04 | [Seeed Studio 110061506](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html) | 1 | `dc12` | partial | schematic | Partial, check unit | Yes | DC side only. 5.5 × 2.1 mm plug, fits dcJackScrew. Verify polarity. Never feed ESP or DFR0523. |
| POWER-05 | [Voltaic / Adafruit P126 #5366](https://www.adafruit.com/product/5366) | 1 | `solar` | partial | schematic | Partial, check unit | Yes | Open circuit about 8.51 V. 3.5 × 1.1 mm plug. Verify polarity. No direct GPIO or pump. |
| LEVEL-01 | [Standex-Meder LS03-1A66-PA-500W](https://www.digikey.com/en/products/detail/standex-meder-electronics/LS03-1A66-PA-500W/385416) | 1 | `float` | functional | schematic | Functional labels | Yes | 1/2 denote the two leads. Check float orientation and contact state. No motor current. |
| ACT-02 | [DFRobot DFR0457](https://wiki.dfrobot.com/dfr0457/) | 1 | `dfr0457` | partial | schematic | Partial, check unit | Yes | High-side P-channel MOSFET: it switches VIN to VOUT, GND of the load runs through. The control input drives an optocoupler, so control GND and load GND are separate on the board. The controller GND goes to the Gravity connector, not to the load terminal. High switches on. PWM up to 1 kHz. Up to 20 A by the maker, heat sink above 10 A. No freewheel diode on the board, inductive loads need one. Not the pump driver. |
| LEAK-01 | [DFRobot SEN0454](https://www.dfrobot.com/product-2316.html) | 1 | `sen0454` | functional | schematic | Functional labels | Yes | Relay with COM, NO and NC, drawn after the DFRobot product page: blue COM, green NO, yellow NC. The Mouser overview of 2023-01-11 swaps green and yellow. The DFRobot sheet of 2021-08-12 at DigiKey has yellow COM, blue NC and white NO. Check every wire on the delivered unit. COM is not joined to GND here. Dry and wet states and fail-safe behavior are not modeled. |
| CASE-01 | [Adam Tech CG-P-M16](https://www.digikey.com/en/products/detail/adam-tech/CG-P-M16/17736937) | 3 | `cableGland` | mechanical | schematic | No contacts | Yes | Sealed entry for one cable of 4.5 to 8.5 mm. Outline is estimated. |
| CASE-02 | Amphenol LTW VENT-PS1NBK-N8002 | 1 | - | unsupported | - | - | No | Enclosure vent, no electrical interface. |
| UI-01 | [Binghe 1.3″ SH1106 128×64](https://www.ktron.in/wp-content/uploads/2024/08/1.3-Inch-I2C-IIC-Blue-1.pdf) | 3 | `sh1106` | partial | schematic / breadboard | Partial, check unit | Yes | Reported VCC-first variant. Optional four-hole breadboard mount or visual carrier. Verify PCB order and pitch. |
| AUDIO-01 | [Seeed Studio ReSpeaker XMOS XVF3800 with enclosure](https://wiki.seeedstudio.com/respeaker_xvf3800_introduction/) | 1 | `xvf3800` | partial | schematic | Partial, check unit | Yes | Check enclosure access and firmware. No assumed XIAO, I²S or I²C header. USB-C cable unconfirmed. |
| TEST-04 | [RIGOL DHO814](https://rigoltechnologies.com/wp-content/uploads/2026/07/DHO800_UserGuide_EN.pdf) | 1 | `scope` | physical | reference | Documented layout | Yes | Primary. BNC shells share protective earth. Low voltage only. No rear LAN or USB controls. |
| TEST-01 | [Pico Technology PicoScope 2205A](https://www.picotech.com/oscilloscope/2000/picoscope-2205a) | 1 | `pico` | physical | reference | Documented layout | Yes | Backup. Two inputs and AWG. Treat shells as common PC ground. No MSO, instrument controls or live capture. |
| TEST-02 | [PeakTech P 4390](https://media.pt-cdn.de/production/public/media/2d/35/cc/1631104109/PeakTech_4390_09-2021_DE-EN.pdf) | 1 | `meter` | physical | reference | Documented layout | Yes | Use COM and the mode-specific socket. No powered resistance tests. |
| TEST-03 | AUTOUTLET P6100 / minigrabber | 1 kit | `probe` | partial | schematic | Partial, check unit | Yes | Generic tip, BNC and clip. Check markings, rating and ratio. Kit count unknown. RIGOL lists the PVP3150 for the DHO814. |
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
| ORDER-01 | [DFRobot SEN0641](https://wiki.dfrobot.com/sen0641/) | 1 ordered | `sen0641` | functional | schematic | Functional labels | Yes | PPFD from 0 to 2500 µmol/(m²·s) between 400 and 700 nm. Modbus RTU, 8N1. PPFD in register 0x0000, address in 0x07D0, baud code 0, 1 or 2 in 0x07D1. Factory setting is address 1 at 4800 baud, a SEN0601 starts at 9600. A 20 cm cable with a round 4-pin connector is followed by a 70 cm adapter cable with stripped ends. Take off the white cap to measure. |
| ORDER-02 | [Adafruit 5665 (IC: Sensirion SHT45)](https://learn.adafruit.com/adafruit-sht40-temperature-humidity-sensor/pinouts) | 1 ordered | `sht45` | physical | reference / breadboard | Documented layout | Yes | I²C address 0x44, fixed. Two of them need separate buses or a multiplexer. 10 kΩ pull-ups go to VIN. Shipped with a loose header. Both STEMMA QT connectors and the header are the same nets. |
| ORDER-03 | [Adafruit 4162 (IC: Vishay VEML7700)](https://learn.adafruit.com/adafruit-veml7700/pinouts) | 1 ordered | `veml7700` | physical | reference / breadboard | Documented layout | Yes | I²C address 0x10, fixed. Two of them need separate buses or a multiplexer. Up to about 120 klux. Lux follows the human eye and does not replace a PPFD sensor. 4.7 kΩ pull-ups go to VIN. Drawn as sold since April 2022. Older units are smaller and have no STEMMA QT connectors. #5378 is the right-angle version. |
| ORDER-04 | [Adafruit INA260 #4226](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts) | 2 ordered | `ina260` | physical | reference / breadboard | Documented layout | Yes | Use 3.3 V for ESP pull-ups, 10 kΩ on SDA and SCL. Alert has no pull-up on the board. VIN+ and VIN- are the series path through a 2 mΩ shunt, not a wire and not joined to GND. High side: supply to VIN+, load to VIN-. Low side: cut jumper VB, wire VBus to the load supply, load return to VIN+, supply return to VIN-. Address 0x40, bridge A0 for 0x41, A1 for 0x44, both for 0x45. The chip allows 0-36 V and 15 A. Terminal block, board copper and heat can allow less and no separate limit is published. No STEMMA QT connectors. |
| ORDER-05 | [DFRobot DFR0457](https://wiki.dfrobot.com/dfr0457/) | 2 ordered | `dfr0457` | partial | schematic | Partial, check unit | Yes | High-side P-channel MOSFET: it switches VIN to VOUT, GND of the load runs through. The control input drives an optocoupler, so control GND and load GND are separate on the board. The controller GND goes to the Gravity connector, not to the load terminal. High switches on. PWM up to 1 kHz. Up to 20 A by the maker, heat sink above 10 A. No freewheel diode on the board, inductive loads need one. Not the pump driver. |
| ORDER-06 | [DFRobot SEN0454](https://www.dfrobot.com/product-2316.html) | 1 ordered | `sen0454` | functional | schematic | Functional labels | Yes | Relay with COM, NO and NC, drawn after the DFRobot product page: blue COM, green NO, yellow NC. The Mouser overview of 2023-01-11 swaps green and yellow. The DFRobot sheet of 2021-08-12 at DigiKey has yellow COM, blue NC and white NO. Check every wire on the delivered unit. COM is not joined to GND here. Dry and wet states and fail-safe behavior are not modeled. |
| ORDER-07 | [DFRobot SEN0368](https://wiki.dfrobot.com/sen0368/) | 2 ordered | `sen0368` | functional | schematic | Functional labels | Yes | One switching point, ±1.5 mm, for non-metallic walls of containers from 11 mm diameter. IO2 is the level signal, IO1 selects normal or inverted output. A slide switch marked 3V3, VOUT and VIN sets the sensor supply, two jumpers pull IO1 and IO2 up or down. The drawing does not store their positions. The level at IO2 for each position is not documented, measure it. Sensor head IP65, the adapter board is not protected. |
| ORDER-08 | [SparkFun PRT-12615](https://www.sparkfun.com/breadboard-full-size-bare.html) | 2 ordered | `prt12615` | physical | reference | Documented layout | Yes | Split rails. Opposing printed scales. Use physical hole IDs. |
| ORDER-09 | [Adafruit 1606](https://www.adafruit.com/product/1606) | 2 ordered | `permaProtoFull` | physical | reference | Documented layout | Yes | Strips and rails are joined as on a breadboard. No pump current. |
| ORDER-10 | Adafruit 5583, two 20-pin strips per pack | 4 packs ordered | `socketStrip` | physical | reference / breadboard | Documented layout | Yes | Set 20 ways for one strip of Adafruit 5583, two of them carry a Pico. Takes male pins and Dupont plugs. Not for pump current. |
| ORDER-11 | [Sullins PRPC040SAAN-RC, 40 pins](https://www.digikey.co.uk/en/products/detail/harwin-inc/M20-9994045/3921304) | 10 ordered | `pinHeader` | physical | reference / breadboard | Documented layout | Yes | Set 40 ways for a full strip such as Sullins PRPC040SAAN-RC, less for a cut piece. Lower ends fit a breadboard, upper ends take female Dupont sockets. No pump current. |
| ORDER-12 | [Würth 691210910002, 2-way](https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X) | 6 ordered | `terminal254` | physical | reference / breadboard | Documented layout | Yes | 2, 3 or 4 ways at 2.54 mm. 30-18 AWG, M1.6 screw, 0.15 Nm. Each way joins its solder pin and its wire, neighbours stay separate. Pins are 3.5 mm long. The board and its strips limit the current further. |
| ORDER-13 | [Würth 691210910003, 3-way](https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X) | 4 ordered | `terminal254` | physical | reference / breadboard | Documented layout | Yes | 2, 3 or 4 ways at 2.54 mm. 30-18 AWG, M1.6 screw, 0.15 Nm. Each way joins its solder pin and its wire, neighbours stay separate. Pins are 3.5 mm long. The board and its strips limit the current further. |
| ORDER-14 | [Würth 691210910004, 4-way](https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X) | 6 ordered | `terminal254` | physical | reference / breadboard | Documented layout | Yes | 2, 3 or 4 ways at 2.54 mm. 30-18 AWG, M1.6 screw, 0.15 Nm. Each way joins its solder pin and its wire, neighbours stay separate. Pins are 3.5 mm long. The board and its strips limit the current further. |
| ORDER-15 | Adafruit 1311 | 1 set ordered | - | unsupported | - | - | No | Wire set, not a device. Choose it as the conductor of a wire. |
| ORDER-16 | [Raspberry Pi Pico 2 W with headers, SC1634](https://datasheets.raspberrypi.com/picow/pico-2-w-datasheet.pdf) | 2 ordered | `rp2350w` | physical | reference / breadboard | Documented layout | Yes | Not the PicoScope of type pico. Use one supply, or add a diode as in the datasheet. Load 3V3(OUT) with less than 300 mA. Keep metal and copper away from the 14 x 9 mm antenna area opposite to USB. The headers are soldered at the factory and point down. The debug connector is JST SH with 1.0 mm pitch, drawn wider. It takes no Dupont wire and does not supply the board. Its pin order on this version is not printed by the maker, only derived. |
| ORDER-17 | [DFRobot DFR1075 FireBeetle 2 ESP32-C6](https://wiki.dfrobot.com/dfr1075/) | 1 ordered | `esp32c6firebeetle` | physical | reference / breadboard | Documented layout | Yes | VIN is an input, not a 5 V output, and USB switches it off. The charger takes up to 0.5 A. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. SDA and SCL repeat GPIO19 and GPIO20. GDI is an 18-pin FPC connector with 0.5 mm pitch, drawn larger, and shares its GPIOs with the headers. Two headers are packed loose, inferred from the packing list. The maker prints no distance between the rows. V1.0 and V1.1 have the same headers, no schematic of V1.2 was found. Battery polarity must be measured. |
| ORDER-18 | [Olimex ESP32-C6-DevKit-Lipo](https://github.com/OLIMEX/ESP32-C6-DevKit-Lipo) | 1 ordered | `esp32c6devkitlipo` | physical | reference / breadboard | Documented layout | Yes | Never feed EXT1.1 while USB is connected, and never more than 5 V. EXT1.1 has no voltage on battery power. 3.3 V is an output only. UART0 is only on USB-UART1, native USB only on USB-JTAG1. GPIO4, GPIO5, GPIO8, GPIO9 and GPIO15 are read at reset. UEXT is a keyed 2 x 5 boxed header and repeats header pins. GPIO6 and GPIO7 have 2.2 kΩ pull-ups on the board. The charger gives 100 mA. GPIO2 and GPIO3 measure supply and battery only after closing solder jumpers. Revision A has another regulator and calls the second port USB-C1. |
| ORDER-19 | [Seeed Studio XIAO ESP32C6](https://wiki.seeedstudio.com/xiao_esp32c6_getting_started/) | 1 ordered | `esp32c6xiao` | physical | reference / breadboard | Documented layout | Yes | Shipped without headers. They must be soldered before it fits a board. Use one input, 5V is joined to USB and has no voltage on battery power. An external 5 V source needs a diode. GPIO3 and GPIO14 switch the antenna and are on no pin. BAT, JTAG, EN and BOOT are solder pads on the underside, drawn as seen through the board. Solder their wires before the board is seated. BAT- is the pad near D8. |
| PLAN-01 | [Secret Jardin COP20FS](https://www.secretjardin.com/bulbs-power-supplies/) | 2 ordered | `cop20fs` | partial | schematic | Partial, check unit | Yes | EAN 5425030267455. Full spectrum, 2.85 µmol/J, 53 µmol/s, IP65, 0-40 °C. Dimming by switching the 24 V supply at 100 Hz to 3 kHz, never by more voltage or a constant-current driver. The socket size follows from the plug of the maker's supply. Neither the diagram nor a check shows brightness. |
| PLAN-02 | [Ordered as COM20R1](https://www.secretjardin.com/bulbs-power-supplies/) | 2 ordered | `com20` | partial | schematic | Partial, check unit | Yes | EAN 5425030266762. Low-voltage side only, the mains side is a closed adapter and has no contacts here. Not dimmable: switch or dim after it, between supply and lamp. Comes with pole clips for 16-25 mm. Its label in a maker picture reads COM20 R1.00, shops also list COM20R1. Compare the label of the delivered unit. |
| ORDER-24 | Weller WE1010 | 1 ordered | - | unsupported | - | - | No | Soldering station, no electrical interface. |
| ORDER-25 | Weller ET T0054104699 | 1 set ordered | - | unsupported | - | - | No | Soldering tips, no electrical interface. |
| ORDER-26 | Joy-IT DEBO USB-PD 4 | 1 ordered | - | unsupported | - | - | No | USB-PD trigger. No maker document names this model, so no contacts are drawn. Identify it on delivery. |
| ORDER-27 | Joy-IT DEBO USB-PD 3 | 1 ordered | - | unsupported | - | - | No | USB-PD trigger with USB-C input. No maker document names this model, so no contacts are drawn. Identify it on delivery. |
| ORDER-28 | [Ordered as Joy-IT DEBO BREAD POWER](https://joy-it.net/en/products/SBC-POW-BB) | 2 ordered | `breadPower` | partial | schematic | Partial, check unit | Yes | Breadboard supply, at most 700 mA. Each rail side gives 0, 3.3 or 5 V. 3.3 V, 5 V and GND also on pins. With the jack in use the USB-A port can feed another device. Seating on the breadboard, polarity of the jack and protections are not documented, so the drawing does not mount it. For dry rooms only. |
| ORDER-29 | Joy-IT DEBO DCDC DOWN 6 | 1 ordered | - | unsupported | - | - | No | Step-down converter. No maker document names this model, so no contacts are drawn. Identify it on delivery. |
| ORDER-30 | [Ordered as Joy-IT SBC-BUCK4](https://joy-it.net/en/products/SBC-Buck04-5V) | 1 ordered | `sbcBuck04` | functional | schematic | Functional labels | Yes | Step-down converter with a fixed 5 V output, up to 6 A and 30 W. IP64 housing with three leads of about 150 mm: red input +, yellow output +, black common for input and output. Not adjustable. Protection circuits not documented. |
| ORDER-31 | [Cliff Electronic Components FC681493](https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055) | 2 ordered | `dcPanelJack25` | functional | schematic | Functional labels | Yes | Panel socket for a 2.5 mm center pin with a switch contact, DC-13B series. Center and sleeve are separate conductors, the switch lug is drawn apart because its connection is not documented. A 5.5 × 2.1 mm plug does not fit reliably. |
| ORDER-32 | DG381 3,5-2, check the current rating | 4 ordered | `terminal350` | functional | schematic / breadboard | Functional labels | Yes | The pitch does not fit a 2.54 mm board. Choose a 5.08 mm terminal or solder wires to it. |
| ORDER-33 | [WAGO 221-412](https://www.wago.com/global/p/221-412) | 15 ordered | `leverSplice2` | physical | reference | Documented layout | Yes | Joins two stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1. |
| ORDER-34 | [WAGO 221-415](https://www.wago.com/global/p/221-415) | 2 ordered | `leverSplice5` | physical | reference | Documented layout | Yes | Joins five stripped wires. Solid and stranded wires from 0.2 to 4 mm², fine-stranded from 0.14 mm². 450 V and 32 A by IEC/EN 60664-1. |
| ORDER-35 | Stranded wire 4 × 0.50 mm², black, green, red, blue | 10 m ordered | - | unsupported | - | - | No | Wire, not a device. Choose it as the conductor of a wire. |
| ORDER-36 | [Delock 83043, 5 A, 0.5 m](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf) | 1 ordered | `usbCToC` | functional | schematic | Functional labels | Yes | Whole cable to device. USB 2.0 data and 5 V. The host gives 5 V only to a board with 5.1 kΩ on its CC contacts. No higher USB Power Delivery voltage is modeled. Confirm data support. No individual USB pins. |
| ORDER-37 | [IMAXX H7120](https://uk.rs-online.com/web/p/fuse-holders/2884496) | 2 ordered | `bladeFuseHolder` | functional | schematic | Functional labels | Yes | Inline holder for mini blade fuses, to be checked on the part. Standard ATO fuses such as Littelfuse 0297003.WXT do not fit. Enter the rating of the inserted fuse. Wire size and breaking capacity are not checked. |
| ORDER-38 | FK1 mini blade fuse 3 A | 5 ordered | - | unsupported | - | - | No | Fuse for the H7120 holder. Enter its rating on the holder. |
| ORDER-39 | Delock 86278 | 1 set ordered | - | unsupported | - | - | No | Heat-shrink assortment, no electrical interface. |
| ORDER-40 | ZD-153 | 1 ordered | - | unsupported | - | - | No | Fume extractor, no electrical interface. |
| ORDER-41 | [Tensility International 10-03671](https://www.digikey.com/en/products/detail/tensility-international-corp/10-03671/12342851) | 2 ordered | `dcJackCable25` | functional | schematic | Functional labels | Yes | Threaded M11 panel jack for 5.5 × 2.5 mm plugs on a flat 305 mm cable, 18 AWG, stripped and tinned ends. Red to center, black to sleeve. Panel 1.5-4.5 mm, cutout 10.9 mm. Two jacks never mate, so FC681493 and this cable need a 5.5 × 2.5 mm plug between them. |
| ORDER-42 | [Exact variant to confirm](https://learn.adafruit.com/adafruit-usb-type-c-power-delivery-switchable-breakout) | 2 ordered | `husb238Switch` | functional | schematic | Functional labels | Yes | HUSB238 sink with a six-way DIP switch for 5, 9, 12, 15, 18 or 20 V. All switches off requests the highest voltage the charger offers. Also set over I²C at address 0x08 through STEMMA QT. Green LED on the output, OFF pads for a switch. The charger must offer the requested voltage. Exact variant to confirm. |
| ORDER-43 | [Adafruit 5807](https://learn.adafruit.com/adafruit-husb238-usb-type-c-power-delivery-breakout) | 1 ordered | `husb238` | functional | schematic | Functional labels | Yes | HUSB238 sink. Requests 5 V and 1 A from the factory, 9-20 V and up to 3 A after changing jumpers or over I²C at address 0x08. The board has no regulator and no I²C pull-ups, so the controller needs its own supply and pull-ups. The charger must offer the requested voltage. Supplied with a header and a terminal block, not soldered. |
| ORDER-44 | [Adafruit 4090](https://www.adafruit.com/product/4090) | 2 ordered | `usbCBreakout` | physical | reference | Documented layout | Yes | Downstream USB-C receptacle with eight pads at 2.54 mm: CC2, SBU1, D+, D-, CC1, SBU2, VBUS, GND. 5.1 kΩ from CC1 and CC2 to GND ask the host for 5 V and up to 1.5 A, whether it gives that depends on the host. No regulator, fuse or Power Delivery. Horizontal variant, other variants have other order numbers. |
| ORDER-45 | [WAGO 221-413](https://www.wago.com/global/p/221-413_995-012) | 10 ordered | `leverSplice` | physical | reference | Documented layout | Yes | Joins three stripped wires. Use conductors from 0.2 to 4 mm². |
| ORDER-46 | Phoenix Contact 5442248, check the current rating | 4 ordered | `terminal350` | functional | schematic / breadboard | Functional labels | Yes | The pitch does not fit a 2.54 mm board. Choose a 5.08 mm terminal or solder wires to it. |
| ORDER-47 | Adafruit 4210 | 4 ordered | - | unsupported | - | - | No | STEMMA QT cable with a JST SH plug at each end. Wires have no JST SH end yet, so it is not drawn. |
| ORDER-48 | Littelfuse 0297003.WXT | 5 ordered | - | unsupported | - | - | No | Standard ATO blade fuse, 3 A. It does not fit the H7120 holder, and the catalog has no ATO holder. |
| ORDER-49 | [Second unit beside POWER-02](https://learn.sparkfun.com/tutorials/buck-boost-hookup-guide/all) | 1 ordered | `tps63070` | physical | reference / breadboard | Documented layout | Yes | Buck-boost converter board. Regulates VOUT to 3.3 V, 5 V or a custom 2.5-9 V, set by the switch. Check it before connecting a load. EN pulled toward VIN. PG open drain. |
| ORDER-50 | Chip Quik CQ4LF | 1 ordered | - | unsupported | - | - | No | Flux pen, no electrical interface. |
| ORDER-51 | Chip Quik SMDSWLF.020 | 1 ordered | - | unsupported | - | - | No | Lead-free solder wire 0.5 mm, no electrical interface. |
| ORDER-52 | Adafruit 3718 | 1 ordered | - | unsupported | - | - | No | PCB holder, no electrical interface. |
| ORDER-53 | DigiKey DKS-SLDCLN | 1 ordered | - | unsupported | - | - | No | Tip cleaner, no electrical interface. |
| ORDER-54 | Adafruit 3536 | 1 ordered | - | unsupported | - | - | No | Silicone work mat, no electrical interface. |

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
| `terminal254` | 5.48 × 6.5 | verified | Würth datasheet as quoted by distributors. The 4-way length of 10.56 mm is computed from the pitch |
| `sen0641` | 80 × 80 | verified | DFRobot dimension drawing V1.0, seen from above. 74 mm high with the cap. Both cables shortened |
| `sht45` | 25.4 × 17.78 | verified | Adafruit board file. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart |
| `veml7700` | 25.4 × 17.78 | verified | Adafruit board file, STEMMA QT version. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart |
| `sen0368` | 42 × 34.5 | verified | DFRobot dimension drawing of the sensing head. The size of the adapter board is not published and estimated here |
| `cop20fs` | 470 × 32 | verified | Secret Jardin datasheet COP of 2024-01-08: 47 × 3.2 × 1.6 cm, sold as 50 cm |
| `com20` | 90 × 42 | estimated | Housing size is not published. Proportions from the picture in the datasheet. Cables shortened from 60 and 180 cm |
| `dcPlug` | 28 × 10 | estimated | Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long |
| `dcJack` | 28 × 10 | estimated | Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long |
| `dcPlugScrew` | 45 × 14 | estimated | Typical part, the purchased model is not selected yet. The Cosmorrow plug is 5.5 × 2.1 mm and 10 mm long |
| `lampClamp` | 60 × 80 | estimated | Typical desk clamp, not a selected part |
| `lampPole` | 300 × 25 | estimated | 25 mm diameter, drawn as a 300 mm section. The real length is open |
| `poleElbow` | 55 × 55 | estimated | Typical elbow for 25 mm poles, not a selected part |
| `lampClip` | 32 × 48 | estimated | Shape after the picture in the Cosmorrow COM20 datasheet, size estimated |
| `sen0575` | 118 × 59 | verified | DFRobot wiki: gauge 118 × 59 × 80 mm, seen from above. Adapter 37 × 32 mm after its drawing |
| `esp32s3firebeetle` | 25.4 × 60 | verified | DFRobot dimension drawing V1.3. Without the USB port |
| `esp32s3xiao` | 17.8 × 21 | verified | Seeed wiki and board file. Without the USB port |
| `xiaoSenseCamera` | 15.3 × 17.8 | verified | Seeed drawing of the expansion board V1.2 |
| `arducamMini2mp` | 24.4 × 34.1 | verified | Arducam mechanical drawing |
| `spiCameraGeneric` | 24.4 × 34.1 | estimated | Outline of the Arducam Mini 2MP Plus. Measure the delivered board |
| `arducamMega3mp` | 33 × 33 | verified | Arducam product page: 33 × 33 × 17 mm. The cable is shortened |
| `arducamMega5mp` | 33 × 33 | verified | Arducam product page: 33 × 33 × 17 mm. The cable is shortened |
| `ov5640Breakout` | 22.86 × 35.56 | verified | Adafruit board file |
| `olimexOv2640` | 27 × 27 | estimated | Nominal 27 × 27 mm in the user manual. Compare the delivered board |
| `dvpOv2640` | 12.5 × 21 | estimated | Typical 21 mm module with an 8 mm head. The contact end follows the 24-pin sockets |
| `dvpOv3660` | 12.5 × 21.2 | verified | Seeed OV3660 module specification: head 8 × 8 mm, length 21.2 mm, contact end 12.5 mm |
| `dvpOv5640` | 12.5 × 70.5 | verified | Drawing of the autofocus module MJY5OAF-F3M-V1, 8.5 × 70.5 mm. Fixed-focus modules are often 21 mm long |
| `dvpGc2145` | 12.5 × 21 | estimated | Typical 21 mm module with an 8 mm head. DFRobot publishes no drawing of its camera |
| `husb238` | 24.5 × 20.2 | verified | Adafruit product page, 24.5 × 20.2 × 4.9 mm |
| `husb238Switch` | 29.1 × 20.3 | verified | Adafruit product page, 29.1 × 20.3 × 10.1 mm. Contacts drawn wider apart |
| `usbCBreakout` | 20.32 × 13.97 | verified | Adafruit board file rev B. The product page gives 20.4 × 14.2 mm |
| `breadPower` | 70 × 30 | verified | Joy-IT manual, about 70 × 15 × 30 mm |
| `sbcBuck04` | 34 × 67 | verified | Joy-IT data sheet, 34 × 67 × 22 mm. Leads of about 150 mm drawn shorter |
| `bladeFuseHolder` | 40 × 12 | estimated | Typical inline blade holder. Leads shortened |
| `leverSplice2` | 13.1 × 18.6 | verified | WAGO 221-412 data sheet, distributor copy |
| `leverSplice5` | 29.9 × 18.6 | verified | WAGO 221-415 data sheet, distributor copy |
| `dcPanelJack25` | 28 × 12 | estimated | Typical panel socket. No drawing of FC681493 was found |
| `dcJackCable25` | 20 × 13 | verified | Tensility drawing. Jack and nut 13 mm across, cable of 305 mm drawn shorter |
| `battery` | 50.5 × 14.5 | estimated | IEC 60086 maximum outline, no specific brand |
| `nau7802` | 25.4 × 22.86 | verified | Adafruit board file Rev C. STEMMA QT contacts drawn 2.54 mm instead of 1.0 mm apart |
| `kit0176` | 37 × 31 | verified | DFRobot board drawing V1.0, 37 × 31 mm. Gravity contacts drawn wider apart. The assembled kit is 120 × 100 × 30 mm |
| `loadCell4540` | 80 × 12.7 | verified | Adafruit product page, 80.0 × 12.7 × 12.7 mm. Cable shortened |
| `loadCell4541` | 75 × 12.7 | verified | Adafruit diagram, 75 × 12.7 × 12.7 mm. 200 mm cable shortened |
| `tal220b` | 55 × 12.7 | verified | TAL220B datasheet, 55 × 12.7 × 12.7 mm. 200 mm cable shortened |

## Connector facts

Every value names the document it was read in. A missing value is not documented and must not be assumed. The DFRobot cable and the Adafruit jack publish no current rating. Sources for the Pomona 3782 lead disagree on its voltage, so none is stored.

| Type | Connector | Contacts | Documented values |
|---|---|---|---|
| `esp` | Header J1 | `J1.1`, `J1.15` | contacts [15](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `esp` | Header J3 | `J3.1`, `J3.15` | contacts [15](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html) |
| `dfr0845` | Gravity socket | `T`, `R`, `-`, `+` | kind [PH2.0](https://wiki.dfrobot.com/dfr0845/), contacts [4](https://www.dfrobot.com/product-2392.html) |
| `gravityCable` | Gravity plug | `1`, `2`, `3`, `4` | kind [PH2.0](https://wiki.dfrobot.com/dfr0845/), contacts [4](https://www.dfrobot.com/product-2392.html) |
| `dfr0457` | Load terminals | `VIN`, `GND`, `VOUT` | contacts [3](https://wiki.dfrobot.com/dfr0457/) |
| `dfr0457` | Gravity connector | `control`, `signalVCC`, `signalGND` | contacts [3](https://wiki.dfrobot.com/dfr0457/), kind [PH2.0](https://wiki.dfrobot.com/dfr0457/) |
| `ina260` | Measured path | `VIN+`, `VIN-` | maxVolts [36](https://www.ti.com/lit/ds/symlink/ina260.pdf), maxAmps [15](https://www.ti.com/lit/ds/symlink/ina260.pdf) |
| `ina260` | Header holes | `VCC`, `VIN-2` | contacts [8](https://github.com/adafruit/Adafruit-INA260-PCB), pitchMm [2.54](https://github.com/adafruit/Adafruit-INA260-PCB) |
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
| `terminal254` | Screw terminal | `1b`, `2b` | pitchMm [2.54](https://www.we-online.com/components/products/datasheet/691210910002.pdf), maxVolts [150](https://www.we-online.com/components/products/datasheet/691210910002.pdf), maxAmps [6](https://www.we-online.com/components/products/datasheet/691210910002.pdf), holeMm [1.3](https://www.we-online.com/components/products/datasheet/691210910002.pdf) |
| `sen0641` | Mounting holes | - | holeMm [4.2](https://wiki.dfrobot.com/sen0641/docs/20338) |
| `sht45` | STEMMA QT | `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-SHT40-PCB), contacts [4](https://github.com/adafruit/Adafruit-SHT40-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-SHT40-PCB) |
| `sht45` | STEMMA QT | `QT2.GND`, `QT2.VIN`, `QT2.SDA`, `QT2.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-SHT40-PCB), contacts [4](https://github.com/adafruit/Adafruit-SHT40-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-SHT40-PCB) |
| `veml7700` | STEMMA QT | `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-VEML7700-PCB), contacts [4](https://github.com/adafruit/Adafruit-VEML7700-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-VEML7700-PCB) |
| `veml7700` | STEMMA QT | `QT2.GND`, `QT2.VIN`, `QT2.SDA`, `QT2.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-VEML7700-PCB), contacts [4](https://github.com/adafruit/Adafruit-VEML7700-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-VEML7700-PCB) |
| `sen0368` | Gravity connector | `IO2`, `IO1`, `GND`, `VIN` | contacts [4](https://wiki.dfrobot.com/sen0368/) |
| `sen0368` | Sensor terminals | `S-IO2`, `S-IO1`, `S-GND`, `S-VCC` | contacts [4](https://wiki.dfrobot.com/sen0368/) |
| `cop20fs` | Power socket | `jack` | kind [5.5x2.1](https://www.secretjardin.com/technical-data/), gender [jack](https://www.secretjardin.com/technical-data/), maxVolts [24](https://www.secretjardin.com/technical-data/) |
| `com20` | Barrel plug | `plug` | kind [5.5x2.1](https://www.secretjardin.com/technical-data/), gender [plug](https://www.secretjardin.com/technical-data/), maxVolts [24](https://www.secretjardin.com/technical-data/) |
| `dcPlug` | Barrel plug | `plug` | kind [5.5x2.1](https://www.secretjardin.com/technical-data/), gender [plug](https://www.secretjardin.com/technical-data/) |
| `dcJack` | Barrel jack | `jack` | kind [5.5x2.1](https://www.secretjardin.com/technical-data/), gender [jack](https://www.secretjardin.com/technical-data/) |
| `dcPlugScrew` | Barrel plug | `plug` | kind [5.5x2.1](https://www.secretjardin.com/technical-data/), gender [plug](https://www.secretjardin.com/technical-data/) |
| `sen0575` | Gravity connector | `SDA`, `SCL`, `GND`, `VCC` | kind [PH2.0](https://dfimg.dfrobot.com/wiki/19307/SEN0575_rainfall-sensor_dimension_1.0.pdf), contacts [4](https://dfimg.dfrobot.com/wiki/19307/SEN0575_rainfall-sensor_schematics_1.0.pdf) |
| `esp32s3firebeetle` | Header P3 | `P3.1`, `P3.14` | contacts [14](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_schematics_V1.3.zip) |
| `esp32s3firebeetle` | Header P4 | `P4.18`, `P4.1` | contacts [18](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_schematics_V1.3.zip) |
| `esp32s3firebeetle` | Camera socket | `CAM` | kind [FPC](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_schematics_V1.3.zip), pitchMm [0.5](https://wiki.dfrobot.com/dfr0975/) |
| `esp32s3firebeetle` | Display connector GDI | `GDI` | kind [FPC](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_schematics_V1.3.zip), pitchMm [0.5](https://wiki.dfrobot.com/dfr0975/) |
| `esp32s3xiao` | Pins 1-7 | `1`, `7` | contacts [7](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) |
| `esp32s3xiao` | Pins 8-14 | `14`, `8` | contacts [7](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) |
| `esp32s3xiao` | Sense connector | `B2B` | kind [B2B](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) |
| `xiaoSenseCamera` | Camera socket | `CAM` | kind [FPC](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) |
| `xiaoSenseCamera` | Card slot | `SD.CS`, `SD.SCK`, `SD.MISO`, `SD.MOSI` | kind [microSD](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/) |
| `arducamMini2mp` | Camera pins | `CS`, `SCL` | contacts [8](https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/), pitchMm [2.54](https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/) |
| `ov5640Breakout` | Header 2x9 | `3V`, `SCL`, `VS`, `PC`, `D9`, `D7`, `D5`, `D3`, `RT`, `H.GND`, `H.SDA`, `H.HS`, `H.XC`, `H.D8`, `H.D6`, `H.D4`, `H.D2`, `H.PD` | contacts [18](https://github.com/adafruit/Adafruit-OV5640-Camera-Breakout-PCB), pitchMm [2.54](https://github.com/adafruit/Adafruit-OV5640-Camera-Breakout-PCB) |
| `husb238` | Terminal block | `+`, `-` | contacts [2](https://www.adafruit.com/product/5807) |
| `husb238Switch` | Terminal block | `+`, `-` | contacts [2](https://learn.adafruit.com/adafruit-usb-type-c-power-delivery-switchable-breakout/pinouts) |
| `husb238Switch` | STEMMA QT | `QT.GND`, `QT.V`, `QT.SDA`, `QT.SCL` | kind [JST SH](https://www.adafruit.com/product/5991), contacts [4](https://learn.adafruit.com/adafruit-usb-type-c-power-delivery-switchable-breakout/pinouts) |
| `usbCBreakout` | Breakout pads | `CC2`, `SBU1`, `D+`, `D-`, `CC1`, `SBU2`, `VBUS`, `GND` | contacts [8](https://github.com/adafruit/Adafruit-USB-C-Downstream-Breakout), pitchMm [2.54](https://github.com/adafruit/Adafruit-USB-C-Downstream-Breakout) |
| `breadPower` | DC jack | `DC` | kind [5.5x2.1](https://joy-it.net/files/files/Produkte/SBC-POW-BB/SBC-POW-BB_Manual.pdf), gender [jack](https://joy-it.net/files/files/Produkte/SBC-POW-BB/SBC-POW-BB_Manual.pdf) |
| `sbcBuck04` | Connection cable | `IN+`, `GND`, `OUT+` | contacts [3](https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Datasheet_2022-05-31.pdf), maxVolts [40](https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Datasheet_2022-05-31.pdf), maxAmps [6](https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Datasheet_2022-05-31.pdf) |
| `leverSplice2` | Lever clamps | `1`, `2` | contacts [2](https://cdn.yesss.co.uk/documents/59447.pdf), maxVolts [450](https://cdn.yesss.co.uk/documents/59447.pdf), maxAmps [32](https://cdn.yesss.co.uk/documents/59447.pdf), wireMm2 [0.2 to 4](https://cdn.yesss.co.uk/documents/59447.pdf), stripMm [11](https://cdn.yesss.co.uk/documents/59447.pdf) |
| `leverSplice5` | Lever clamps | `1`, `2`, `3`, `4`, `5` | contacts [5](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf), maxVolts [450](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf), maxAmps [32](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf), wireMm2 [0.2 to 4](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf), stripMm [11](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf) |
| `dcPanelJack25` | Barrel jack | `jack` | kind [5.5x2.5](https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055), gender [jack](https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055), maxAmps [5](https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055), maxVolts [12](https://www.tme.eu/html/EN/connector-dc-supply-socket-manufacturer-cliff/ramka_8469_EN_pelny.html) |
| `dcJackCable25` | Barrel jack | `jack` | kind [5.5x2.5](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf), gender [jack](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf), maxVolts [48](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf), maxAmps [7.5](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf), holeMm [10.9](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf) |
| `nau7802` | Header holes | `VIN`, `AV`, `GND`, `SCL`, `SDA`, `DRDY` | contacts [6](https://github.com/adafruit/Adafruit-NAU7802-PCB), pitchMm [2.54](https://github.com/adafruit/Adafruit-NAU7802-PCB) |
| `nau7802` | Load cell terminal | `B+`, `B-`, `A+`, `A-`, `E-`, `E+` | contacts [6](https://github.com/adafruit/Adafruit-NAU7802-PCB), pitchMm [2.54](https://github.com/adafruit/Adafruit-NAU7802-PCB) |
| `nau7802` | STEMMA QT | `QT1.GND`, `QT1.VIN`, `QT1.SDA`, `QT1.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-NAU7802-PCB), contacts [4](https://github.com/adafruit/Adafruit-NAU7802-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-NAU7802-PCB) |
| `nau7802` | STEMMA QT | `QT2.GND`, `QT2.VIN`, `QT2.SDA`, `QT2.SCL` | kind [JST SH](https://github.com/adafruit/Adafruit-NAU7802-PCB), contacts [4](https://github.com/adafruit/Adafruit-NAU7802-PCB), pitchMm [1](https://github.com/adafruit/Adafruit-NAU7802-PCB) |
| `kit0176` | Gravity connector | `SDA`, `SCL`, `GND`, `VCC` | contacts [4](https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_schematics_v1.pdf) |
| `kit0176` | Load cell terminal | `S+`, `S-`, `E-`, `E+` | contacts [4](https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_schematics_v1.pdf) |
| `loadCell4541` | Load cell | `E+`, `E-`, `S+`, `S-` | contacts [4](https://cdn-shop.adafruit.com/product-files/4541/C14641+C14642+C14643+datasheet.png) |
| `tal220b` | Load cell | `E+`, `E-`, `S+`, `S-` | contacts [4](https://cdn.sparkfun.com/assets/e/5/f/5/6/TAL220B.pdf) |

## Artwork sources

Faces in `src/components/hardware/<type>/Face.tsx` are simplified drawings. Silhouette, connector type and contact order follow these manufacturer images. Small components and colors are decorative.

| Type | Reference | Drawn detail |
|---|---|---|
| `dfr0845` | [Dimension drawing](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_dimension_V1.0.pdf), [schematic](https://dfimg.dfrobot.com/wiki/17659/DFR0845_gravity-activate-isolated-rs485-to-uart-module_schematics_V1.0.pdf), [wiki](https://wiki.dfrobot.com/dfr0845/) | 47 × 37 mm board, six screws, Gravity UART socket, 120 Ω switch. Socket pitch is enlarged for selection. The switch position is not represented |
| `gravityCable` | [Product packing list](https://www.dfrobot.com/product-2392.html), [connection diagram](https://dfimg.dfrobot.com/enshop/image/data/DFR0845/Connection-Diagram_0x0.png.webp), owner photo of 2026-12-18 | White 4-pin plug, green, blue, black and red conductors, four female Dupont housings |
| `sen0601` | [DFRobot wiki](https://wiki.dfrobot.com/sen0601/), [dimensions](https://dfimg.dfrobot.com/wiki/20509/SEN0601_soil-temperature-humidity-and-ec-sensor_dimension_V1.0.jpg) | Three probes, 123 × 45 mm body, four stripped conductors |
| `fit0737` | [DFRobot product page](https://www.dfrobot.com/product-2189.html) | USB-A stick, TX/RX LEDs, pluggable block in the order GND, B-, A+, 5V |
| `dfr0523` | [DFRobot wiki](https://wiki.dfrobot.com/dfr0523/) | Pump head, motor and a separate rear view of the driver |
| `dfr0457` | [DFRobot wiki](https://wiki.dfrobot.com/dfr0457/), [pinout, schematic V1.0 and drawing](https://wiki.dfrobot.com/dfr0457/docs/18202) | Three-way barrier block, optocoupler, MOSFET and Gravity connector. The order of its contacts follows the D mark |
| `ina260` | [Adafruit pinout](https://learn.adafruit.com/adafruit-ina260-current-voltage-power-sensor-breakout/pinouts), [board file](https://github.com/adafruit/Adafruit-INA260-PCB) | Terminal block and eight header holes. Header positions from the board file |
| `dc12` | [Seeed product page](https://www.seeedstudio.com/Power-Adapter-12V-2A-EU-p-5732.html), [datasheet](https://files.seeedstudio.com/Bazaar/product_pdf/110061506.pdf) | White EU wall adapter, 1.5 m cable, 5.5 × 2.1 × 10 mm plug |
| `dc595` | [GlobTek specification](https://www.globtek.com/_0/TR9CB3000LCP-N(R6B%29/o) | Desktop brick, C14 inlet, ferrite, 5.5 × 2.5 × 11 mm center-positive plug. Drawn from text, no photo |
| `dcJackScrew` | [Adafruit 368](https://www.adafruit.com/product/368) | Female jack, ribbed body, two green screw terminals |
| `float` | [Standex LS03 series datasheet, distributor copy](https://www.triopak.fi/files/product/Meder/MLS31A-PP.pdf) | M16 stem, nut, hinged float and two stripped leads |
| `sen0454` | [DFRobot product page](https://www.dfrobot.com/product-2316.html) | 47 mm housing, two sensing pins, five stripped conductors. Relay colors after the product page, other documents differ |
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
| `terminal254` | [Würth WR-TBL 2109](https://www.we-online.com/en/components/products/TBL_2_54_2109_HORIZONTAL_ENTRY_69121091000X) | Seen from above: screws, wire openings at the front, solder pins below. The distance of the pins from the front is illustrative |
| `sen0641` | [DFRobot wiki](https://wiki.dfrobot.com/sen0641/), [registers](https://wiki.dfrobot.com/sen0641/docs/20337), [dimensions and wiring](https://wiki.dfrobot.com/sen0641/docs/20338) | 80 mm base with three outer and two 4.2 mm holes, bubble level, thumb screws, 46 mm body, cable gland, round connector between both cables |
| `sht45` | [Adafruit 5665](https://www.adafruit.com/product/5665), [board file](https://github.com/adafruit/Adafruit-SHT40-PCB) | Outline, holes, header and connector positions from `Adafruit SHT45.brd`. Sensor on its tongue in the middle. Small parts are illustrative |
| `veml7700` | [Adafruit 4162](https://www.adafruit.com/product/4162), [board file](https://github.com/adafruit/Adafruit-VEML7700-PCB) | Outline, holes, header and connector positions from `Adafruit VEML7700 STEMMA QT.brd`, clear sensor with its window at the upper edge. Small parts are illustrative |
| `sen0368` | [DFRobot wiki](https://wiki.dfrobot.com/sen0368/), [pinout](https://wiki.dfrobot.com/sen0368/docs/19133), [dimensions](https://wiki.dfrobot.com/sen0368/docs/19134) | White head on its adhesive plate with sensitivity knob and light, cable, lever terminals, supply switch, two jumpers and Gravity connector. The adapter is turned so that the connector points down |
| `cop20fs` | [Technical data](https://www.secretjardin.com/technical-data/), datasheet COP of 2024-01-08, [product page](https://www.secretjardin.com/bulbs-power-supplies/) | Amber end caps with one mounting hole each, power socket at one end, rows of white LEDs with single red ones. The number of LEDs is illustrative |
| `com20` | [Technical data](https://www.secretjardin.com/technical-data/), datasheet COM of 2024-01-09 | Black inline adapter, mains cable with a generic plug, DC cable with a barrel plug |
| `sen0575` | [DFRobot SEN0575](https://www.dfrobot.com/product-2689.html), [wiki](https://wiki.dfrobot.com/sen0575/), [adapter drawing](https://dfimg.dfrobot.com/wiki/19307/SEN0575_rainfall-sensor_dimension_1.0.pdf), [adapter schematic](https://dfimg.dfrobot.com/wiki/19307/SEN0575_rainfall-sensor_schematics_1.0.pdf), [library](https://github.com/DFRobot/DFRobot_RainfallSensor) | Rectangular collector over the tipping bucket at the published size. Adapter with cable socket, mode switch, four holes and Gravity connector after its drawing, turned so that the connector points down |
| `esp32s3firebeetle` | [DFRobot wiki](https://wiki.dfrobot.com/dfr0975/), [schematics V1.3](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_schematics_V1.3.zip), [dimension drawing V1.3](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_dimension_V1.3.zip), [datasheet](https://dfimg.dfrobot.com/wiki/20529/DFR0975_firebeetle-esp32-s3-ai-acceleration-board_datasheet_V1.0.zip) | Two rows of 18 and 14 pins, three buttons, battery connector, camera and GDI sockets placed after the drawing. Each flat socket is one contact. Component outlines are illustrative |
| `esp32s3xiao` | [Seeed wiki](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/), [pin functions](https://wiki.seeedstudio.com/xiao_esp32s3_pin_multiplexing/), [schematic](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/202003753_XIAO%20ESP32S3%20Sense_V1.51_SCH_260611.pdf), [board file](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/XIAO_ESP32S3-Sense_V1.51_SCH%26PCB_260611.zip), [datasheet](https://files.seeedstudio.com/wiki/XIAO/Seeed_Studio_XIAO_ESP32-S3_Series_Datasheet-26.11.3.pdf) | Outline, hole order, buttons, underside pads, antenna socket and board-to-board connector from the board file. Battery pads are moved apart by 0.6 mm so that each can be selected |
| `xiaoSenseCamera` | [Seeed wiki](https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/), [camera guide](https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/), [schematic](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/XIAO_ESP32S3_Exp_Board_v1.2_SCH_PDF_260810.pdf) | Outline from the drawing, nets from the schematic. Camera socket, card slot, microphone and the plug on the underside are placed after pictures |
| `arducamMini2mp` | [Arducam 2MP Plus](https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/), [Arduino library](https://github.com/ArduCAM/Arduino) | Outline, holes, pin row and pin order from the mechanical drawing. Lens, chips and small parts are illustrative |
| `spiCameraGeneric` | [Arducam 2MP Plus as the reference](https://docs.arducam.com/Arduino-SPI-camera/Legacy-SPI-camera/2MP-Plus/) | Outline and pin order of the Arducam original in a neutral color. The dashed lens block marks an unconfirmed part |
| `arducamMega3mp` | [Arducam Mega](https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-SPI-Camera/), [quick start](https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-Quick-Start-Guide/), [size](https://www.arducam.com/camera-for-any-microcontroller/), [SDK](https://github.com/ArduCAM/Arducam_Mega) | Square case with lens, name plate, side slots and six wires in the order and colors of the wiring picture |
| `arducamMega5mp` | [Arducam Mega](https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-SPI-Camera/), [quick start](https://docs.arducam.com/Arduino-SPI-camera/MEGA-SPI/MEGA-Quick-Start-Guide/), [size](https://www.arducam.com/camera-for-any-microcontroller/), [SDK](https://github.com/ArduCAM/Arducam_Mega) | Square case with lens, name plate, side slots and six wires in the order and colors of the wiring picture |
| `ov5640Breakout` | [Adafruit guide](https://learn.adafruit.com/adafruit-ov5640-camera-breakout), [board file](https://github.com/adafruit/Adafruit-OV5640-Camera-Breakout-PCB) | Outline, holes, header rows and pin names from the board file. Lens, regulators and jumper are placed after pictures |
| `olimexOv2640` | [Olimex product page](https://www.olimex.com/Products/Components/Camera/CAMERA-OV2640/), [user manual](https://www.olimex.com/Products/Components/Camera/CAMERA-OV2640/resources/CAMERA-OV2640-UM.pdf) | Pin order from the user manual. Outline is nominal, lens, holes and small parts are illustrative |
| `dvpOv2640` | [Seeed camera guide](https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/), [sensor datasheet](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/OV2640_datasheet.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera) | Head and cable at the scale of a typical module, contact end enlarged below. Lens and cable colors are illustrative |
| `dvpOv3660` | [Seeed camera guide](https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/), [module specification](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/OV3660_Camera_Module_Specification.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera) | Head and cable after the module specification, contact end enlarged below. Lens and cable colors are illustrative |
| `dvpOv5640` | [Seeed camera guide](https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/), [module specification](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/OV5640_Camera_Module_Specification.pdf), [ESP32 camera driver](https://github.com/espressif/esp32-camera) | Head and cable after the drawing of an autofocus module, contact end enlarged below. Lens and cable colors are illustrative |
| `dvpGc2145` | [DFRobot DFR0975 wiki](https://wiki.dfrobot.com/dfr0975/), [ESP32 camera driver](https://github.com/espressif/esp32-camera) | Head and cable at the scale of a typical module, contact end enlarged below. Lens and cable colors are illustrative |
| `husb238` | [Adafruit 5807](https://www.adafruit.com/product/5807), [pinouts](https://learn.adafruit.com/adafruit-husb238-usb-type-c-power-delivery-breakout/pinouts) | USB-C port, voltage and current jumpers, header pads and terminal block. Positions are illustrative |
| `husb238Switch` | [Adafruit 5991](https://www.adafruit.com/product/5991), [pinouts](https://learn.adafruit.com/adafruit-usb-type-c-power-delivery-switchable-breakout/pinouts) | USB-C port at the top, STEMMA QT at the left, DIP switch at the right, terminal block below. Positions are illustrative |
| `usbCBreakout` | [Adafruit 4090](https://www.adafruit.com/product/4090), [board file](https://github.com/adafruit/Adafruit-USB-C-Downstream-Breakout) | Outline, mounting holes, pad row and silkscreen from `Adafruit USB Type C Downstream Breakout rev B.brd` |
| `breadPower` | [Joy-IT SBC-POW-BB](https://joy-it.net/en/products/SBC-POW-BB), [manual](https://joy-it.net/files/files/Produkte/SBC-POW-BB/SBC-POW-BB_Manual.pdf) | Board with DC jack, USB-A and Micro-USB on one edge and rail pins at both ends. Positions are illustrative |
| `sbcBuck04` | [Joy-IT SBC-Buck04-5V](https://joy-it.net/en/products/SBC-Buck04-5V), [data sheet](https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Datasheet_2022-05-31.pdf), [manual](https://joy-it.net/files/files/Produkte/SBC-BUCK04-5V/SBC-Buck04-5V_Manual_2022-03-24.pdf) | Sealed housing with three leads leaving one side. Outline at the published size, leads shortened |
| `bladeFuseHolder` | [Distributor listing of iMaXX holders](https://uk.rs-online.com/web/p/fuse-holders/2884496) | Inline holder with a cap and two wire leads. Typical outline, not a drawing of this part |
| `leverSplice2` | [WAGO 221-412 data sheet, distributor copy](https://cdn.yesss.co.uk/documents/59447.pdf) | Transparent housing, two orange levers, common bar |
| `leverSplice5` | [WAGO 221-415 data sheet, distributor copy](https://netxl.com/netxl.com/docs/221-415-data-sheet.pdf) | Transparent housing, five orange levers, common bar |
| `dcPanelJack25` | [Farnell listing](https://uk.farnell.com/cliff-electronic-components/fc681493/socket-panel-dc-power-2-5mm/dp/2285055), [TME listing](https://www.tme.eu/html/EN/connector-dc-supply-socket-manufacturer-cliff/ramka_8469_EN_pelny.html) | Round panel socket with nut and three solder lugs. Typical outline, not a drawing of this part |
| `dcJackCable25` | [Tensility drawing](https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf), [DigiKey listing](https://www.digikey.com/en/products/detail/tensility-international-corp/10-03671/12342851) | Threaded jack with nut and a flat red and black cable to two tinned ends, cable shortened |
| `nau7802` | [Adafruit 4538](https://www.adafruit.com/product/4538), [pinouts](https://learn.adafruit.com/adafruit-nau7802-24-bit-adc-stemma-qt-qwiic/pinouts), [board file](https://github.com/adafruit/Adafruit-NAU7802-PCB) | Outline, holes, header, terminal and connector positions from `Adafruit NAU7802 Breakout Rev C.brd`. Small parts are illustrative |
| `kit0176` | [DFRobot KIT0176](https://www.dfrobot.com/product-2289.html), [wiki](https://wiki.dfrobot.com/kit0176), [board drawing](https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_schematics_v1.pdf), [schematic](https://dfimg.dfrobot.com/wiki/21077/KIT0176_weight-sensing-kit_dimension_v1.pdf), [library](https://github.com/DFRobot/DFRobot_HX711_I2C) | Signal board after the board drawing V1.0: terminal, Gravity connector, DIP switch, RST and CAL, both mounting holes and the HX711. Small parts are illustrative |
| `loadCell4540` | [Adafruit 4540](https://www.adafruit.com/product/4540) | Aluminium bar from above at true size. No holes drawn, their positions are not published. Cable shortened |
| `loadCell4541` | [Adafruit 4541](https://www.adafruit.com/product/4541), [diagram](https://cdn-shop.adafruit.com/product-files/4541/C14641+C14642+C14643+datasheet.png) | Aluminium bar from above at true size with four M4 holes after the diagram. Cable shortened |
| `tal220b` | [SparkFun SEN-14729](https://www.sparkfun.com/load-cell-5kg-straight-bar-tal220b.html), [TAL220B datasheet](https://cdn.sparkfun.com/assets/e/5/f/5/6/TAL220B.pdf) | Aluminium bar from above at true size, two M5 holes 40 mm apart and the gauge area after the datasheet drawing. Cable shortened |

Generated with the catalog tables by `node authoring-guide.mjs --write` in tools/bench-wiring. Update the inventory mapping when equipment changes.
