import type { FaceProps } from "../shared/drawing";
import { railsSplit } from "../../../catalog.ts";
import { columnX, posts, railX, rowY, sections } from "./part.ts";

const signs = ["+", "-"];
const ink = ["#d04b39", "#3479ad"];
const letters = [..."ABCDEFGHIJ"];
const numbers = [1, ...Array.from({ length: 12 }, (_, i) => (i + 1) * 5), 64];

function Bus({ split, horizontal }: { split: boolean; horizontal?: boolean }) {
  return <>
    <rect x="-22" y="-55" width="60" height="1038" rx="3" fill="#fafaf6" stroke="#cbc9c2" />
    {signs.map((sign, i) => (
      <g key={sign} fill={ink[i]} transform={`translate(${i ? 30 : -14} 0)`}>
        <path stroke={ink[i]} strokeWidth="2" d={split ? "M0 -18V452 M0 476V946" : "M0 -18V946"} />
        {[-34, 962].map(y => <text key={y} fontSize="16" transform={`translate(0 ${y}) rotate(${horizontal ? -90 : 0})`} y="5">{sign}</text>)}
      </g>
    ))}
  </>;
}

export default function Face({ d, model: { pins, w, h } }: FaceProps) {
  const split = railsSplit(d);
  return <g data-board={d.type} fontFamily="sans-serif" textAnchor="middle" fill="#515451">
    <rect width={w} height={h} rx="29" fill="#252629" stroke="#45484b" strokeWidth="3" />
    <g fill="#f3bf3a" fontWeight="bold">
      <rect x="57" y="49" width="335" height="180" rx="4" fill="none" stroke="#f3bf3a" strokeWidth="6" />
      <text x="225" y="123" fontSize="43">E-CALL</text>
      <rect x="63" y="142" width="323" height="81" />
      <text x="225" y="198" fontSize="46" fill="#252629">EIC-406</text>
      {pins.slice(-posts.length).map(({ id, x, y }, i) => (
        <g key={id} transform={`translate(${x} ${y})`}>
          <circle cy="8" r="41" fill="#151618" />
          <circle r="35" fill={["#d94127", "#38393d", "#f7ce3d", "#129e65"][i]} stroke="#ffffff45" strokeWidth="7" strokeDasharray="7 5" />
          <circle r="19" fill="#69635a" stroke="#dbcdb4" strokeWidth="5" />
          {i === 3 ? <path d="M0 64V92 M-29 92H29 M-19 106H19 M-9 120H9" stroke="#f3bf3a" strokeWidth="7" /> :
            <text y="120" fontSize="51">{id}</text>}
        </g>
      ))}
    </g>
    <g transform="translate(1047 336) rotate(90)">
      <Bus split={split} horizontal />
    </g>
    {[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${railX(i)} 430)`}><Bus split={split} /></g>)}
    {sections.map((s, j) => {
      const x = columnX(j, 0);
      return <g key={s} fontSize="10">
        <rect x={x - 23} y="375" width="224" height="1038" rx="3" fill="#f5f5ef" stroke="#c7c7c1" />
        <rect x={x + 81} y="375" width="14" height="1038" fill="#dbdcd2" stroke="#cccdbf" />
        {letters.map((letter, i) => <g key={letter} transform={`translate(${columnX(j, i)} 0)`}>
          <text y="383">{letter}</text><text y="1411">{letter}</text>
        </g>)}
        {numbers.map(n => <g key={n} transform={`translate(0 ${rowY(n) + 3})`}>
          <text x={x - 14}>{n}</text><text x={x + 190}>{n}</text>
        </g>)}
        <text x={x + 88} y="1455" fill="#e1e3df" fontWeight="bold" fontSize="22">{s}</text>
      </g>;
    })}
  </g>;
}
