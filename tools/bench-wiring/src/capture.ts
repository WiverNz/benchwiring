// Reads the evidence folders written by the Rhizo Edge scope tools. Works on
// files only and never talks to an instrument. Serial numbers, host names and
// local paths of the metadata are left behind.
export type CaptureFile = { name: string; size: number; bytes: () => Promise<ArrayBuffer> };
export type CaptureChannel = {
  name: string;
  // Contact the probe tip touched, chosen by the person who imports.
  at?: string;
  probe?: number;
  samples: number;
  interval: number;
  start: number;
  min: number;
  max: number;
  // Lowest and highest sample of each time slot, so a narrow spike survives.
  slot: number;
  low: number[];
  high: number[];
};
export type Capture = {
  instrument: string;
  tool: string;
  capturedAt?: string;
  trigger?: { source?: string; edge?: string; level?: number; forced: boolean };
  channels: CaptureChannel[];
  files: { name: string; size: number; sha256: string }[];
};
export const slots = 1000;
const stop = (message: string): never => {
  throw Error(message);
};
const finite = Number.isFinite;

export function reduce(volts: ArrayLike<number>, interval: number, start: number) {
  const size = Math.ceil(volts.length / slots);
  const low: number[] = [],
    high: number[] = [];
  let min = Infinity,
    max = -Infinity;
  for (let i = 0; i < volts.length; i += size) {
    let a = Infinity,
      b = -Infinity;
    for (let j = i; j < Math.min(i + size, volts.length); j++) {
      const v = volts[j];
      if (v < a) a = v;
      if (v > b) b = v;
    }
    low.push(Math.round(a * 1e5) / 1e5);
    high.push(Math.round(b * 1e5) / 1e5);
    min = Math.min(min, a);
    max = Math.max(max, b);
  }
  return { samples: volts.length, interval, start, min, max, slot: size * interval, low, high };
}
// Column by name, without building a million row objects.
function column(text: string, name: string, count: number) {
  const head = text.indexOf("\n");
  const index = text.slice(0, head).trim().split(",").indexOf(name);
  if (index < 0) stop("The CSV has no column " + name);
  const out = new Float64Array(count);
  let at = head + 1,
    n = 0;
  while (at < text.length) {
    let end = text.indexOf("\n", at);
    if (end < 0) end = text.length;
    const line = text.slice(at, end).trim();
    at = end + 1;
    if (!line) continue;
    const v = Number(line.split(",")[index] || NaN);
    if (!finite(v)) stop("The CSV contains a row without a number");
    if (n === count) stop("The sample file does not match its metadata");
    out[n++] = v;
  }
  if (n !== count) stop("The sample file is incomplete");
  return out;
}
async function sha256(data: ArrayBuffer) {
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return [...hash].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function readCapture(input: CaptureFile[]): Promise<Capture> {
  const files = new Map(input.map((f) => [f.name.split(/[\\/]/).at(-1)!, f]));
  const used: Capture["files"] = [];
  const open = async (name: string) => {
    const f = files.get(name) ?? stop("Also select " + name);
    const data = await f.bytes();
    used.push({ name, size: data.byteLength, sha256: await sha256(data) });
    return data;
  };
  const text = (data: ArrayBuffer) => new TextDecoder().decode(data);
  if (!files.has("metadata.json")) stop("Select metadata.json from the capture folder");
  const source = text(await open("metadata.json"));
  let meta: any;
  try {
    meta = JSON.parse(source);
  } catch {
    stop("metadata.json is not valid JSON");
  }
  const rigol = meta?.schema_version === 1 && /^rigol-dho\d+-scpi$/.test(meta.backend);
  const pico = meta?.schema_version === 1 && meta.backend === "windows-ps2000";
  if (!rigol && !pico) stop("This is not a capture of the supported scope tools");
  if (meta.status !== "CAPTURED" || !meta.captured || !meta.captures?.length) stop("The tool recorded no valid capture");
  // A PicoScope run holds many separate captures. Import the one selected.
  const shots: any[] = rigol ? meta.captures : meta.captures.filter((c: any) => files.has(c.raw_csv));
  if (shots.length !== 1) stop("Select the sample files of one capture");
  const [shot] = shots;
  if (shot.valid === false || shot.status !== "CAPTURED") stop("The tool recorded no valid capture");
  const list: any[] = rigol ? shot.channels : [{ ...shot, probe_attenuation: meta.probe_attenuation }];
  if (!list?.length || list.length > 4) stop("The capture has no channels");
  const channels: CaptureChannel[] = [];
  for (const ch of list) {
    const count = ch.sample_count,
      interval = ch.sample_interval_s;
    if (!(Number.isInteger(count) && count > 0 && interval > 0)) stop("The metadata has no sample count or interval");
    if (ch.analysis?.lost_data) stop("The tool reports lost samples");
    let volts: Float64Array;
    if (ch.raw_file && files.has(ch.raw_file)) {
      const data = await open(ch.raw_file);
      if (data.byteLength !== count * 2) stop("The sample file is incomplete");
      const { yorigin, yreference, yincrement } = ch.preamble || {};
      if (![yorigin, yreference, yincrement].every(finite)) stop("The metadata has no voltage scale");
      const raw = new DataView(data);
      volts = new Float64Array(count);
      for (let i = 0; i < count; i++) volts[i] = (raw.getUint16(i * 2, true) - yorigin - yreference) * yincrement;
    } else volts = column(text(await open(ch.raw_csv ?? ch.raw_file)), "probe_tip_v", count);
    const start = finite(ch.first_sample_time_s)
      ? ch.first_sample_time_s
      : -(ch.nominal_pretrigger_samples || 0) * interval;
    const trace = reduce(volts, interval, start);
    const { min_v, max_v } = ch.analysis || {};
    // The capture tool already computed both limits from the full record.
    const slack = 1e-4 + (ch.preamble?.yincrement || 0);
    if ([[min_v, trace.min], [max_v, trace.max]].some(([a, b]) => finite(a) && Math.abs(a - b) > slack))
      stop("The sample file does not match its metadata");
    const probe = ch.probe_attenuation ?? shot.probe_attenuation;
    channels.push({ name: rigol ? "CH" + ch.channel : String(meta.channel), ...(finite(probe) && { probe }), ...trace });
  }
  const triggered = shot.triggered && shot.trigger_direction !== "none";
  return {
    instrument: (rigol ? "RIGOL " : "PicoScope ") + String(meta.model).replace(/[^\w-]/g, ""),
    tool: meta.backend,
    ...(Number.isFinite(Date.parse(shot.completed_utc)) && { capturedAt: new Date(shot.completed_utc).toISOString() }),
    ...(shot.triggered !== null && shot.triggered !== undefined && {
      trigger: {
        ...(triggered && shot.trigger_source && { source: String(shot.trigger_source) }),
        ...(triggered && { edge: String(shot.trigger_direction) }),
        ...(finite(shot.trigger_threshold_v) && { level: shot.trigger_threshold_v }),
        forced: !!shot.forced_utc,
      },
    }),
    channels,
    files: used,
  };
}

// Shape check on the server. It cannot know whether the samples are genuine.
export function checkCapture(c: Capture, contacts: Set<string>) {
  const must = (ok: unknown) => ok || stop("Invalid capture data");
  const only = (o: object, keys: string[]) => must(o && Object.keys(o).every((k) => keys.includes(k)));
  const label = (v: unknown) => typeof v === "string" && v.length > 0 && v.length <= 60;
  only(c, ["instrument", "tool", "capturedAt", "trigger", "channels", "files"]);
  must(label(c.instrument) && label(c.tool) && Array.isArray(c.channels) && Array.isArray(c.files));
  must(c.capturedAt === undefined || finite(Date.parse(c.capturedAt)));
  must(c.channels.length >= 1 && c.channels.length <= 4 && c.files.length >= 2 && c.files.length <= 9);
  if (c.trigger) {
    only(c.trigger, ["source", "edge", "level", "forced"]);
    must([c.trigger.source, c.trigger.edge].every((v) => v === undefined || label(v)));
    must(typeof c.trigger.forced === "boolean" && (c.trigger.level === undefined || finite(c.trigger.level)));
  }
  for (const f of c.files) {
    only(f, ["name", "size", "sha256"]);
    must(/^[\w.-]{1,80}$/.test(f.name) && Number.isInteger(f.size) && f.size > 0 && /^[a-f0-9]{64}$/.test(f.sha256));
  }
  must(new Set(c.channels.map((ch) => ch.name)).size === c.channels.length);
  for (const ch of c.channels) {
    only(ch, ["name", "at", "probe", "samples", "interval", "start", "min", "max", "slot", "low", "high"]);
    must(label(ch.name) && Number.isInteger(ch.samples) && ch.samples > 0 && ch.interval > 0 && ch.slot > 0);
    must([ch.start, ch.min, ch.max].every(finite) && ch.min <= ch.max && (ch.probe === undefined || ch.probe > 0));
    must(ch.low.length === ch.high.length && ch.low.length > 0 && ch.low.length <= slots);
    must(ch.low.every((v, i) => finite(v) && finite(ch.high[i]) && v <= ch.high[i]));
    must(Math.abs(Math.min(...ch.low) - ch.min) < 1e-4 && Math.abs(Math.max(...ch.high) - ch.max) < 1e-4);
    if (ch.at !== undefined && !contacts.has(ch.at)) stop("Unknown contact " + ch.at);
  }
}
