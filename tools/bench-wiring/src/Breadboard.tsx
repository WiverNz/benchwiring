import { breadboards, isBoard, railsSplit } from "./catalog.ts";
import { model, type Device } from "./model.ts";

export function Breadboard({ board }: { board: Device }) {
  if (!isBoard(board.type)) return null;
  const { w, h, pins } = model(board);
  const [length, width] = breadboards[board.type].dimensionsMm;
  const bodyW = (length * 16) / 2.54,
    bodyH = (width * 16) / 2.54;
  const spark = board.type === "prt12615",
    mb = board.type === "mb102";
  const reversed = !!board.reversedMarkings;
  const angle = mb ? 90 : reversed ? 180 : 0;
  const columns = pins.filter((p) => p.id.startsWith("a"));
  const rows = pins.filter((p) => /^[a-j]1$/.test(p.id));
  const split = railsSplit(board);
  return (
    <g
      data-board={board.type}
      fill="#22282d"
      textAnchor="middle"
      fontSize="11"
      fontWeight="600"
    >
      <rect
        x={(w - bodyW) / 2}
        y={(h - bodyH) / 2}
        width={bodyW}
        height={bodyH}
        fill="#f3f2ec"
        stroke="#cbc9c4"
        rx="5"
      />
      <path
        d={`M${w / 2 - bodyW / 2} ${h / 2}h${bodyW}`}
        stroke="#d3d2cb"
        strokeWidth="19"
      />
      <path
        d={`M${w / 2 - bodyW / 2} ${h / 2 - 9}h${bodyW}`}
        stroke="#b9b8b2"
        strokeWidth="2"
      />
      {pins
        .filter((p) => /^[TB][+-]1$/.test(p.id))
        .map((p) => {
          const plus = p.id[1] === "+";
          const color = plus ? "#bd2928" : spark || mb ? "#167ead" : "#1d2022";
          const above = plus !== reversed;
          const y = p.y + (above ? -12 : 12);
          const edge = p.x - (spark ? 12 : 16);
          return (
            <g key={p.id} data-rail={p.id.slice(0, 2)} fill={color}>
              <path
                d={
                  split
                    ? `M${edge} ${y}H${w / 2 - 16}M${w / 2 + 16} ${y}H${w - edge}`
                    : `M${edge} ${y}H${w - edge}`
                }
                stroke={color}
                strokeWidth="2.5"
              />
              {[edge - 14, w - edge + 14].map((x) => (
                <text
                  key={x}
                  transform={`translate(${x} ${p.y}) rotate(${spark || mb ? 90 : 0})`}
                  y="5"
                  fontSize="16"
                >
                  {plus ? "+" : "−"}
                </text>
              ))}
            </g>
          );
        })}
      {[false, true].map((bottom) => (
        <g key={String(bottom)} data-scale={bottom ? "bottom" : "top"}>
          {columns.map((p, index) => {
            // SparkFun's two legends read from opposite ends. Neither labels
            // the two outermost sockets. IDs always count from the left.
            const n = spark ? (bottom ? 61 - index : index - 1) : index + 1;
            if (spark ? n < 0 || n % 5 : n !== 1 && n % 5) return null;
            return (
              <text
                key={p.id}
                data-column={index + 1}
                transform={`translate(${p.x} ${h / 2 + (bottom ? 104 : -104)}) rotate(${spark && bottom ? 180 : angle})`}
                y="4"
              >
                {n}
              </text>
            );
          })}
        </g>
      ))}
      {[false, true].map((right) => {
        const x = w / 2 + (right ? 511 : -511);
        if (!mb && !spark && right === reversed)
          return ["BusBoard.com", "BB830"].map((text, i) => (
            <text
              key={text}
              fontSize="10"
              transform={`translate(${x} ${h / 2 + (i ? 56 : -56) * (reversed ? -1 : 1)}) rotate(${reversed ? -90 : 90})`}
              y="3"
            >
              {text}
            </text>
          ));
        return (
          <g key={String(right)} data-letters={right ? "right" : "left"}>
            {rows.map((p, i) => (
              <text
                key={p.id}
                transform={`translate(${x} ${p.y}) rotate(${spark && right ? 180 : angle})`}
                y="4"
              >
                {mb
                  ? p.id[0]
                  : (spark && right ? rows[9 - i] : p).id[0].toUpperCase()}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}
