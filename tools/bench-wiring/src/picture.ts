// Turns the static markup of a drawing into a standalone SVG. There is no
// browser while building, so the drawn area is calculated from the markup.
type Matrix = [a: number, b: number, c: number, d: number, e: number, f: number];
type Box = { w: number; h: number };
type Attributes = Record<string, string>;

const times = ([a, b, c, d, e, f]: Matrix, [g, h, i, j, k, l]: Matrix): Matrix =>
  [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const numbers = (s = "") => (s.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);

function matrix(text = ""): Matrix {
  let m: Matrix = [1, 0, 0, 1, 0, 0];
  for (const [, name, list] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [p, q, r = 0] = numbers(list);
    if (name === "translate") m = times(m, [1, 0, 0, 1, p, q ?? 0]);
    else if (name === "scale") m = times(m, [p, 0, 0, q ?? p, 0, 0]);
    else if (name === "rotate") {
      const [s, c] = [Math.sin((p * Math.PI) / 180), Math.cos((p * Math.PI) / 180)], x = q ?? 0;
      m = times(times(times(m, [1, 0, 0, 1, x, r]), [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -x, -r]);
    } else throw Error("Unknown transform " + name);
  }
  return m;
}

// Points around a path. Control points and the full reach of an arc are
// included, so the area is never too small.
export function pathPoints(d: string) {
  const points: number[][] = [];
  const size: Record<string, number> = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7 };
  let [x, y, sx, sy] = [0, 0, 0, 0];
  for (const [, letter, rest] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const kind = letter.toUpperCase(), relative = letter !== kind;
    if (kind === "Z") {
      [x, y] = [sx, sy];
      continue;
    }
    // Flags of an arc may stand without a space: "a5 5 0 0110 0".
    const list = kind === "A"
      ? [...rest.matchAll(/([-+.\d]+)[\s,]+([-+.\d]+)[\s,]+([-+.\d]+)[\s,]+([01])[\s,]*([01])[\s,]*([-+]?[.\d]+)[\s,]*([-+]?[.\d]+)/g)].flatMap((m) => m.slice(1).map(Number))
      : numbers(rest);
    const n = size[kind];
    if (!n || !list.length || list.length % n) throw Error("Unknown path " + letter + rest);
    for (let i = 0; i < list.length; i += n) {
      const v = list.slice(i, i + n), [ox, oy] = relative ? [x, y] : [0, 0];
      if (kind === "H") x = ox + v[0];
      else if (kind === "V") y = oy + v[0];
      else if (kind === "A") {
        const from = [x, y];
        [x, y] = [ox + v[5], oy + v[6]];
        const chord = Math.hypot(x - from[0], y - from[1]) / 2;
        // A half circle at most, unless the large arc is asked for.
        const reach = v[3] ? 2 * Math.max(v[0], v[1], chord) : Math.min(Math.max(v[0], v[1], chord), chord * Math.max(1, Math.max(v[0], v[1]) / Math.min(v[0], v[1])));
        const mid = [(x + from[0]) / 2, (y + from[1]) / 2];
        points.push([mid[0] - reach, mid[1] - reach], [mid[0] + reach, mid[1] + reach]);
      } else {
        for (let k = 0; k < n; k += 2) points.push([ox + v[k], oy + v[k + 1]]);
        [x, y] = [ox + v[n - 2], oy + v[n - 1]];
      }
      points.push([x, y]);
      if (kind === "M" && !i) [sx, sy] = [x, y];
    }
  }
  return points;
}

const plain = (s: string) => s.replace(/&[^;]+;/g, "x");
function outline(tag: string, a: Attributes, text: string, font: number): number[][] {
  const n = (key: string) => Number(a[key] ?? 0);
  const corners = (x: number, y: number, w: number, h: number) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
  if (tag === "rect") return corners(n("x"), n("y"), n("width"), n("height"));
  if (tag === "circle") return corners(n("cx") - n("r"), n("cy") - n("r"), 2 * n("r"), 2 * n("r"));
  if (tag === "ellipse") return corners(n("cx") - n("rx"), n("cy") - n("ry"), 2 * n("rx"), 2 * n("ry"));
  if (tag === "path") return pathPoints(a.d);
  if (tag === "text") {
    // No font is known here. Bold capitals of Arial are about 0.7 em wide.
    const w = [...plain(text)].reduce((sum, c) => sum + (/[A-ZА-Я0-9MW]/.test(c) ? 0.72 : 0.58), 0) * font;
    const x = n("x") - (a["text-anchor"] === "middle" ? w / 2 : a["text-anchor"] === "end" ? w : 0);
    return corners(x, n("y") - font, w, font * 1.3);
  }
  throw Error("Unknown drawing element " + tag);
}

// `box` is the catalog box, which stays inside the picture.
export function standalone(markup: string, type: string, box: Box) {
  const out: string[] = [];
  const area = [0, 0, box.w, box.h];
  const stack: { tag: string; m: Matrix; a: Attributes; hidden: boolean; defs: boolean; at?: number }[] = [];
  const inherited = ["font-size", "text-anchor", "stroke", "stroke-width"];
  let texts = "";
  for (const [token, close, tag, list] of markup.matchAll(/<(\/?)([A-Za-z]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>|[^<]+/g)) {
    const top = stack.at(-1);
    if (!tag) {
      if (top?.hidden) continue;
      texts += token;
      out.push(token);
      continue;
    }
    if (close) {
      const { a, m, hidden, defs } = stack.pop()!;
      if (hidden) continue;
      if (stack.length) out.push(token);
      if (defs || ["svg", "g", "defs"].includes(tag)) continue;
      const wide = a.stroke && a.stroke !== "none" ? Number(a["stroke-width"] ?? 1) / 2 : 0;
      const reach = wide * Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
      for (const [x, y] of outline(tag, a, texts, Number(a["font-size"] ?? 14))) {
        const [u, v] = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
        area[0] = Math.min(area[0], u - reach);
        area[1] = Math.min(area[1], v - reach);
        area[2] = Math.max(area[2], u + reach);
        area[3] = Math.max(area[3], v + reach);
      }
      continue;
    }
    const own: Attributes = Object.fromEntries([...list.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    // Click areas and tooltips belong to the editor.
    const hidden = !!top?.hidden || tag === "title" || own.fill === "transparent" || own.visibility === "hidden";
    const a = { ...Object.fromEntries(inherited.flatMap((key) => (top?.a[key] ? [[key, top.a[key]]] : []))), ...own };
    stack.push({ tag, a, m: times(top?.m ?? [1, 0, 0, 1, 0, 0], matrix(own.transform)), hidden, defs: !!top?.defs || tag === "defs" });
    if (hidden || stack.length === 1) continue;
    texts = "";
    out.push(`<${tag}${list.replace(/\s(?:data-[\w-]+|style|class|pointer-events|visibility)="[^"]*"/g, "")}>`);
  }
  let body = out.join("");
  // The canvas defines this one. IDs differ per part, so several pictures can
  // stand in one page.
  if (body.includes("url(#metal)"))
    body = `<defs><linearGradient id="${type}-metal"><stop stop-color="#989fa6"/><stop offset=".45" stop-color="#f5f6f7"/><stop offset="1" stop-color="#a1abb4"/></linearGradient></defs>` + body.replaceAll("url(#metal)", `url(#${type}-metal)`);
  // Rounding errors of a rotation must not add a unit.
  const [l, t, r, b] = area.map((v, i) => (i < 2 ? Math.floor(v + 1e-6) : Math.ceil(v - 1e-6)) + 0), [w, h] = [r - l, b - t];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${l} ${t} ${w} ${h}" width="${w}" height="${h}" fill="#eef5ff" font-family="Segoe UI, Arial, sans-serif" font-size="14" stroke-linejoin="round">${body}</svg>\n`;
}
