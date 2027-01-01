import { barrel, definePart, from } from "../shared/contract.ts";
import { overview } from "./overview.ts";

const sheet = "https://tensility.s3.us-west-2.amazonaws.com/uploads/pdffiles/10-03671.pdf";
const listing = "https://www.digikey.com/en/products/detail/tensility-international-corp/10-03671/12342851";
const data = from(sheet);

export default definePart({
  type: "dcJackCable25",
  mpn: ["10-03671"],
  open: [
    "The color code gives the conductors, not the polarity of a supply. Mark the polarity yourself.",
  ],
  name: "Tensility 10-03671 · panel jack 5.5 × 2.5 mm",
  url: "https://www.tensility.com/products/10-03671",
  note: "A jack, not a plug: it takes a 5.5 × 2.5 mm plug and does not mate with the FC681493 socket. Red goes to the center, black to the sleeve.",
  grid: [420, 96],
  terminals: [
    ["jack", 10, 48, "port", "5.5 × 2.5 mm barrel jack", barrel("5.5x2.5", "jack", "center", "sleeve")],
    ["center", 408, 30, "lead", "Red · socket center"],
    ["sleeve", 408, 66, "lead", "Black · sleeve"],
  ],
  size: { mm: [20, 13], source: "verified", ref: "Tensility drawing. Jack and nut 13 mm across, cable of 305 mm drawn shorter", at: [0, 7, 126, 82] },
  ports: [{ name: "Barrel jack", pins: ["jack"], kind: data("5.5x2.5"), gender: data("jack"), maxVolts: data(48), maxAmps: data(7.5), holeMm: data(10.9) }],
  about: {
    manufacturer: "Tensility International",
    model: "10-03671",
    category: "cable",
    level: "functional",
    supply: "Passive, 48 V and 7.5 A",
    limitations: "Threaded M11 panel jack for 5.5 × 2.5 mm plugs on a flat 305 mm cable, 18 AWG, stripped and tinned ends. Red to center, black to sleeve. Panel 1.5-4.5 mm, cutout 10.9 mm. Two jacks never mate, so FC681493 and this cable need a 5.5 × 2.5 mm plug between them.",
  },
  caption: "DC panel jack on a cable",
  overview,
  plumbing: true,
  cord: {
    conductors: [
      { id: "center", name: "Red · socket center", color: "#d22f2a", b: "center" },
      { id: "sleeve", name: "Black · sleeve", color: "#15181c", b: "sleeve" },
    ],
    a: { box: [0, 0, 132, 96], exit: [124, 48], dir: [1, 0] },
    b: { box: [292, 16, 128, 64], exit: [300, 48], dir: [-1, 0] },
  },
  artwork: {
    source: `[Tensility drawing](${sheet}), [DigiKey listing](${listing})`,
    detail: "Threaded jack with nut and a flat red and black cable to two tinned ends, cable shortened",
  },
  texts: {
    "Tensility 10-03671 · panel jack 5.5 × 2.5 mm": ["Tensility 10-03671 · панельное гнездо 5,5 × 2,5 мм", "Tensility 10-03671 · Einbaubuchse 5,5 × 2,5 mm", "Tensility 10-03671 · toma de panel 5,5 × 2,5 mm"],
    "A jack, not a plug: it takes a 5.5 × 2.5 mm plug and does not mate with the FC681493 socket. Red goes to the center, black to the sleeve.": ["Это гнездо, а не штекер: в него входит штекер 5,5 × 2,5 мм, с гнездом FC681493 оно не стыкуется. Красный идёт к центру, чёрный к гильзе.", "Eine Buchse, kein Stecker: sie nimmt einen 5,5 × 2,5-mm-Stecker und passt nicht zur Buchse FC681493. Rot führt zur Mitte, Schwarz zur Hülse.", "Es una toma, no un conector macho: admite un conector de 5,5 × 2,5 mm y no encaja con la toma FC681493. El rojo va al centro, el negro al manguito."],
    "Red · socket center": ["Красный · центр гнезда", "Rot · Mitte der Buchse", "Rojo · centro de la toma"],
    "Black · sleeve": ["Чёрный · гильза", "Schwarz · Hülse", "Negro · manguito"],
    "Tensility drawing. Jack and nut 13 mm across, cable of 305 mm drawn shorter": ["Чертёж Tensility. Гнездо с гайкой 13 мм, кабель 305 мм показан короче", "Tensility-Zeichnung. Buchse und Mutter 13 mm, Kabel von 305 mm kürzer gezeichnet", "Plano de Tensility. Toma y tuerca de 13 mm, cable de 305 mm dibujado más corto"],
    "Passive, 48 V and 7.5 A": ["Пассивный, 48 В и 7,5 А", "Passiv, 48 V und 7,5 A", "Pasivo, 48 V y 7,5 A"],
    "DC panel jack on a cable": ["Панельное гнездо DC на кабеле", "DC-Einbaubuchse am Kabel", "Toma DC de panel con cable"],
  },
});
