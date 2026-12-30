# Soldered prototyping boards

Bench Wiring plans a permanent prototype on a soldered board. It shows both sides, knows which holes the maker joined and treats every other connection as work somebody has to do. It does not route, simulate or replace PCB software.

## Boards

| Type | Board | Holes | Copper | Source |
| --- | --- | --- | --- | --- |
| `perfboard` | Generic perfboard, entered size | 2.54 mm pitch, count entered | Every pad alone, plated through | [BusBoard PAD1](https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf), [PAD3U](https://static.datasheets.com/doc/27440630-busboard-pad3u-ds.pdf) |
| `permaProtoHalf` | Adafruit Perma-Proto half-size, 1609 | 30 columns, 420 holes, 1.2 mm | Strips a-e and f-j per column, four rails over the full length | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) |
| `permaProtoFull` | Adafruit Perma-Proto full-size, 1606 | 60 columns, 840 holes, 1.2 mm | The same | The same |
| `permaProtoQuarter` | Adafruit Perma-Proto quarter-size, 1608 | 15 columns, 210 holes | The same | The same |
| `permaProtoMint` | Adafruit Perma-Proto for a mint tin, 723 | 30 columns, 484 holes | Strips per column, four rails from column 3 to 28, 80 single holes at the ends | The same |
| `permaProtoSmall` | Adafruit Perma-Proto for a small tin, 1214 | 15 columns, 228 holes | Strips per column, two rails in the middle, 48 single holes at the ends | The same |
| `permaProtoHat` | Adafruit Perma-Proto HAT, 2310 | 23 columns, 362 contacts | Strips per column, 3.3 V, 5 V and ground rails joined to the 40-pin header, one hole per signal except GPIO26 | [Adafruit HAT files](https://github.com/adafruit/Adafruit-Perma-Proto-HAT-PCB) |
| `stripboard` | Generic stripboard, entered size | 2.54 mm pitch, count entered | One strip per row, below only | [BusBoard ST1](https://www.busboard.com/documents/datasheets/BPS-DAT-(ST1)-Datasheet.pdf) |

Facts were read on 2026-12-19. Outline, hole positions, net of every hole, drill and pad diameter of the Perma-Proto boards come from the Eagle files in that repository, not from a photo. Seen from the labelled side the rows run J to A from top to bottom, and both rail pairs run blue (-) then red (+).

The number of holes of a perfboard does not follow from its size. PAD1 has 31 × 19 holes on 80 × 50 mm, PAD3U has 62 × 38 on 160 × 100 mm, although 39 rows would fit. So `outline` is the size in mm and `holes` the count. Without `holes` the largest grid that fits is used. Boards with pads on one side only exist too. There a joint on the labelled side is impossible. Check your board.

Names that are not printed on the real board: rows and single holes of both tin boards (`LA1` is left, upper row, next to the field) and all names of the HAT (`P1` to `P40` are the contacts of the Pi header). The EEPROM pads of the HAT are not drawn. The strip width of stripboard is typical, no maker document states it.

## Connection rules

One connection model remains. `analyze` and `drawn` read the same wires, mounts and contact groups as before, with one addition for these boards.

1. Holes of a perfboard are separate. Neighbours never join by position.
2. A lead in a hole touches nothing yet. It joins the pad only where the board lists a solder joint for that hole.
3. A wire end in a hole needs a joint as well.
4. A solder bridge is solder itself. It joins two neighbouring pads without further joints.
5. Copper of the maker joins holes as documented. On a Perma-Proto a joint connects a lead to its whole strip.
6. A cut separates the strip exactly there and joins nothing. It needs two neighbouring holes of one straight strip, or on stripboard the hole itself, which loses its pad.
7. Copper that branches, such as the supply nets of the HAT, cannot be cut in the plan, because the holes do not show what a cut would separate.
8. A mounting hole takes away every hole it touches. It also parts a strip when it is wider than the strip.
9. Nothing joins because two drawings overlap. A bare wire that passes over a foreign pad is reported as a risk and is not counted as a connection.

In a recorded bench state a joint counts for continuity only with evidence `verified`, like every wire. In a proposal a joint without evidence is planned and counts, like a planned wire. A recorded cut separates only once it is `verified`. Until then the strip counts as joined and `cut-unchecked` asks for a measurement. The mount of a part says where it sits. The joint says whether it is connected.

## Data

Optional fields in diagram version 1. Files without them mean the same as before.

| Field | On | Meaning |
| --- | --- | --- |
| `outline: [80, 50]` | `perfboard`, `stripboard` | Width and height in mm |
| `holes: [31, 19]` | `perfboard`, `stripboard` | Columns and rows |
| `joints: [{"hole": "C7", "evidence": "observed"}]` | Soldered board | Solder joints. `evidence` is optional |
| `cuts: [{"between": ["T+12", "T+13"]}, {"hole": "C7"}]` | Soldered board with strips | Cut copper. `hole` only on `stripboard`. `evidence` is optional |
| `drills: [[4.4, 4.7, 3.2]]` | `perfboard`, `stripboard` | Mounting holes: x, y from the upper left corner and diameter in mm |
| `ways: 15` | `pinHeader`, `socketStrip`, `terminal254` | Number of contacts, 1 to 40, default 4. The terminal has 2 to 4, default 2 |
| `socketed: true` | Part on a soldered board | Sits in female headers that are soldered instead of the part |
| `side: "bottom"` | Wire between two holes of one soldered board | Lies on the solder side at the pads. It does not use up the holes |
| `link: "bare"` or `"bridge"` | The same | Uninsulated wire or a solder bridge. Without it a wire is insulated |

Perfboard holes are named by row and column, `A1` at the upper left of the component side. Perma-Proto holes use the printed names `a1` to `j30` and `T+1` to `B-30`.

## Two sides, one set of coordinates

Coordinates always belong to the component side. The solder side is the same board turned over like a page, so a hole at x appears at width minus x and its row stays. Only the drawing is mirrored. Hole names, JSON and nets never change. `sideX` in `src/solder.ts` is the only place with this rule.

## Modules on the board

A module sits on a soldered board only when the maker's board file gives the place of its header. The screw terminals and connectors of these modules do not fit the 2.54 mm grid and stay above it.

| Module | Header | Board file |
| --- | --- | --- |
| `ina260` | 8 holes in one row. The last two repeat VIN+ and VIN- | [Adafruit-INA260-PCB](https://github.com/adafruit/Adafruit-INA260-PCB) |
| `tps63070` | 7 holes in one row | [sparkfun/Buck-Boost](https://github.com/sparkfun/Buck-Boost) |
| `bq25185` | Two rows of 6 holes, 25.4 mm apart | [Adafruit-bq25185-Charger-Breakout-PCB](https://github.com/adafruit/Adafruit-bq25185-Charger-Breakout-PCB) |

The right row of the `bq25185` has 0.8 mm holes in that file. A square 0.64 mm pin is 0.9 mm across the corners, so try your header first. Select the module and enter the hole of its first contact. Other modules, such as the DFRobot boards, have no matching header and stay beside the board on wires.

## Removable controller boards

`rp2350w`, `rp2350wBare`, `esp32c6firebeetle`, `esp32c6xiao` and `esp32c6devkitlipo` fit the perfboard and the Perma-Proto boards where the board is large enough. Select **In female headers, removable** and the part list names the strips to solder. The headers are part of the seat and need no `socketStrip`. The Pico 2 W without headers, the XIAO and the FireBeetle come without male headers. Soldered straight onto the board they need none. For female headers, solder male ones first and select **Headers are soldered**.

| Board | Female headers | Between the rows |
| --- | --- | --- |
| `rp2350w` | 2 of 20 contacts | 17.78 mm |
| `esp32c6firebeetle` | 1 of 18 and 1 of 14 | 22.86 mm, measured in the maker's drawing. Try your headers first |
| `esp32c6xiao` | 2 of 7 | 15.24 mm |
| `esp32c6devkitlipo` | 2 of 11 | 22.86 mm |

To draw the strips on their own, add a `socketStrip` and set its contacts, 1 to 40. IDs `1a` to `4b` stay the same at every length. A strip and a seated board cannot share holes.

A part or link over a mounting hole is reported, because a screw needs the room. The check knows the hole, not the size of the screw head.

## From breadboard to soldered board

A proposal is a new unsaved diagram. It keeps the parts and the wires between them, removes breadboards, jumpers, test points and instruments, and adds an empty soldered board. The nets of the breadboard become `requiredNets`. Parts are not placed, wires are not routed and no joint is made, because these are decisions. The open nets stay visible as errors until a person has drawn them.

The comparison lists each original net as open, drawn or verified and names contacts that are joined although the original keeps them apart. It shows both drawings side by side.

## Limits

No autorouter, no current rating of solder or wire, no thermal or mechanical check. A checklist is not a test. Measure continuity and isolation on the real board with power off.

Tasks and their state are in [milestone 7](ROADMAP_IMPROVEMENTS.md#milestone-7--soldered-prototype).
