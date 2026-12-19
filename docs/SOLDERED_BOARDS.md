# Soldered prototyping boards

Bench Wiring plans a permanent prototype on a soldered board. It shows both sides, knows which holes the maker joined and treats every other connection as work somebody has to do. It does not route, simulate or replace PCB software.

## Boards

| Type | Board | Holes | Copper | Source |
|---|---|---|---|---|
| `perfboard` | Generic perfboard, entered size | 2.54 mm pitch, count entered | Every pad alone, plated through | [BusBoard PAD1](https://www.busboard.com/documents/datasheets/BPS-DAT-(PAD1)-Datasheet.pdf), [PAD3U](https://static.datasheets.com/doc/27440630-busboard-pad3u-ds.pdf) |
| `permaProtoHalf` | Adafruit Perma-Proto half-size, 1609 | 30 columns, 420 holes, 1.2 mm | Strips a-e and f-j per column, four rails over the full length | [Adafruit board files](https://github.com/adafruit/Adafruit-Perma-Proto-PCB) |
| `permaProtoFull` | Adafruit Perma-Proto full-size, 1606 | 60 columns, 840 holes, 1.2 mm | The same | The same |

Facts were read on 2026-12-19. Outline, hole positions, net of every hole, drill and pad diameter of the Perma-Proto boards come from the Eagle files in that repository, not from a photo. Seen from the labelled side the rows run J to A from top to bottom, and both rail pairs run blue (-) then red (+).

The number of holes of a perfboard does not follow from its size. PAD1 has 31 × 19 holes on 80 × 50 mm, PAD3U has 62 × 38 on 160 × 100 mm, although 39 rows would fit. So `outline` is the size in mm and `holes` the count. Without `holes` the largest grid that fits is used. Boards with pads on one side only exist too. There a joint on the labelled side is impossible. Check your board.

## Connection rules

One connection model remains. `analyze` and `drawn` read the same wires, mounts and contact groups as before, with one addition for these boards.

1. Holes of a perfboard are separate. Neighbours never join by position.
2. A lead in a hole touches nothing yet. It joins the pad only where the board lists a solder joint for that hole.
3. A wire end in a hole needs a joint as well.
4. A solder bridge is solder itself. It joins two neighbouring pads without further joints.
5. Copper of the maker joins holes as documented. On a Perma-Proto a joint connects a lead to its whole strip.
6. Nothing joins because two drawings overlap. A bare wire that passes over a foreign pad is reported as a risk and is not counted as a connection.

In a recorded bench state a joint counts for continuity only with evidence `verified`, like every wire. In a proposal a joint without evidence is planned and counts, like a planned wire. The mount of a part says where it sits. The joint says whether it is connected.

## Data

Optional fields in diagram version 1. Files without them mean the same as before.

| Field | On | Meaning |
|---|---|---|
| `outline: [80, 50]` | `perfboard` | Width and height in mm |
| `holes: [31, 19]` | `perfboard` | Columns and rows |
| `joints: [{"hole": "C7", "evidence": "observed"}]` | Soldered board | Solder joints. `evidence` is optional |
| `socketed: true` | Part on a soldered board | Sits in female headers that are soldered instead of the part |
| `side: "bottom"` | Wire between two holes of one soldered board | Lies on the solder side at the pads. It does not use up the holes |
| `link: "bare"` or `"bridge"` | The same | Uninsulated wire or a solder bridge. Without it a wire is insulated |

Perfboard holes are named by row and column, `A1` at the upper left of the component side. Perma-Proto holes use the printed names `a1` to `j30` and `T+1` to `B-30`.

## Two sides, one set of coordinates

Coordinates always belong to the component side. The solder side is the same board turned over like a page, so a hole at x appears at width minus x and its row stays. Only the drawing is mirrored. Hole names, JSON and nets never change. `sideX` in `src/solder.ts` is the only place with this rule.

## From breadboard to soldered board

A proposal is a new unsaved diagram. It keeps the parts and the wires between them, removes breadboards, jumpers, test points and instruments, and adds an empty soldered board. The nets of the breadboard become `requiredNets`. Parts are not placed, wires are not routed and no joint is made, because these are decisions. The open nets stay visible as errors until a person has drawn them.

The comparison lists each original net as open, drawn or verified and names contacts that are joined although the original keeps them apart. It shows both drawings side by side.

## Limits

No trace cutting, no autorouter, no current rating of solder or wire, no thermal or mechanical check. A checklist is not a test. Measure continuity and isolation on the real board with power off.

Tasks and their state are in [milestone 7](ROADMAP_IMPROVEMENTS.md#milestone-7--soldered-prototype).
