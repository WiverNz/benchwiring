import { BarrelPoles, equipmentFace, Mark } from "../shared/drawing";

export default equipmentFace(({ pin, device }) => (
  <>
    <rect x="150" y="14" width="2690" height="174" rx="4" fill="#d3dae0" stroke="#8b959e" strokeWidth="2" />
    <rect x="196" y="26" width="2600" height="150" fill="#e6ebef" />
    {[58, 101, 144].map((y, row) =>
      Array.from({ length: 24 }, (_, i) => {
        const red = row === 1 ? i % 6 === 3 : i % 12 === 0;
        return <rect key={row + "," + i} x={236 + i * 108 + (row % 2) * 30} y={y - 10} width="28" height="20" rx="3" fill={red ? "#f0596a" : row ? "#fbfdff" : "#ffe48a"} stroke="#aeb7bf" />;
      }),
    )}
    {/* Amber end caps, the left one carries the power socket */}
    <path d="M10 6H196V196H10Q2 196 2 186V16Q2 6 10 6Z" fill="#d79a2b" stroke="#8a5f12" strokeWidth="2" />
    <path d="M2792 6H2952Q2960 6 2960 16V186Q2960 196 2952 196H2792Z" fill="#d79a2b" stroke="#8a5f12" strokeWidth="2" />
    <path d="M30 80H150V122H30Z" fill="#b87f1c" stroke="#8a5f12" />
    <circle cx="14" cy="101" r="17" fill="#15191d" stroke="#8a5f12" strokeWidth="3" />
    {[172, 2876].map((x) => <circle key={x} cx={x} cy="101" r="13" fill="#1a2631" stroke="#8a5f12" strokeWidth="3" />)}
    <Mark x={1496} y={87} size={20} fill="#54606b">COSMORROW COP20FS · 24 V DC · 20 W</Mark>
    <BarrelPoles center={pin("center")} sleeve={pin("sleeve")} polarity={device.polarity} />
  </>
));
