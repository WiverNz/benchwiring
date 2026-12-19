// Synthetic capture folder in the format of the Rhizo Edge DHO814 tool.
// A flat 0 V line, a step to about 3.3 V and one 2-sample spike to 5 V.
export function captureFixture(count = 50000) {
  const interval = 1e-8, yorigin = -22500, yreference = 32768, yincrement = 0.00013333;
  const channel = (n, level) => {
    const raw = new Uint16Array(count);
    const code = (v) => Math.round(v / yincrement + yorigin + yreference);
    for (let i = 0; i < count; i++) raw[i] = code(i < 20000 ? 0 : i === 31234 || i === 31235 ? 5 : level);
    const volts = Array.from(raw, (r) => (r - yorigin - yreference) * yincrement);
    const bytes = Buffer.from(raw.buffer);
    return {
      bytes,
      csv: "sample_index,offset_s,nominal_trigger_offset_s,adc,probe_tip_v\n" +
        volts.map((v, i) => [i, i * interval, (i - 20000) * interval, raw[i], v].join()).join("\n") + "\n",
      meta: {
        channel: n, preamble: { yorigin, yreference, yincrement }, sample_count: count, sample_interval_s: interval,
        first_sample_time_s: -20000 * interval, raw_file: `capture-0001-CH${n}.u16le`, raw_csv: `capture-0001-CH${n}.csv`,
        analysis: { min_v: Math.min(...new Set(volts)), max_v: Math.max(...new Set(volts)), lost_data: false },
      },
    };
  };
  const [a, b] = [channel(1, 3.3), channel(2, 1.2)];
  const metadata = {
    schema_version: 1, backend: "rigol-dho814-scpi", status: "CAPTURED", captured: true, model: "DHO814",
    serial: "SECRET-SERIAL", resource: "TCPIP::secret-host::INSTR", evidence_directory: "/home/secret/path",
    requested: { lan_host: "secret-host" },
    captures: [{
      status: "CAPTURED", valid: true, triggered: true, forced_utc: null, trigger_direction: "rising", trigger_source: "CH1",
      trigger_threshold_v: 1.5, probe_attenuation: 10, completed_utc: "2026-06-01T10:00:00.000Z", channels: [a.meta, b.meta],
    }],
  };
  return {
    "metadata.json": Buffer.from(JSON.stringify(metadata)),
    "capture-0001-CH1.u16le": a.bytes, "capture-0001-CH1.csv": Buffer.from(a.csv),
    "capture-0001-CH2.u16le": b.bytes, "capture-0001-CH2.csv": Buffer.from(b.csv),
  };
}
export const asFiles = (folder) =>
  Object.entries(folder).map(([name, b]) => ({
    name, size: b.length, bytes: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
  }));
