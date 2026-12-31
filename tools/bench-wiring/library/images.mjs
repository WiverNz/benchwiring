export const imageLimit = 10_000_000;
export const images = {
  png: { type: "image/png", test: (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) },
  jpg: { type: "image/jpeg", test: (b) => b.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")) },
  webp: {
    type: "image/webp",
    test: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP",
  },
};
