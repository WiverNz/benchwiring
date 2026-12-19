import { control, type Panel } from "../shared/panel.ts";

export const panel: Panel = {
  w: 1124,
  h: 680,
  controls: {
    screen: control("Touchscreen · expected trace", 382, 260, 660, 366, [
      "none",
      "square",
    ]),
    multi1: control("Multipurpose 1 · Intensity", 813, 70, 48),
    multi2: control("Multipurpose 2", 813, 152, 48),
    measure: control("Measure", 880, 60, 54, 33),
    cursor: control("Cursor", 880, 107, 54, 33),
    analyse: control("Analyse", 880, 154, 54, 33),
    single: control("SINGLE", 951, 63, 59, 53),
    auto: control("AUTO", 1008, 82, 66, 42),
    runStop: control("RUN / STOP", 1060, 63, 62, 54, ["stopped", "running", "armed"]),
    default: control("DEFAULT", 953, 114, 64, 30),
    clear: control("CLEAR", 1062, 114, 62, 30),
    lock: control("Touch Lock", 972, 154, 55, 33),
    quick: control("Quick", 1040, 154, 52, 33),
    verticalPosition: control("Vertical POSITION", 884, 218, 49),
    verticalScale: control("Vertical SCALE", 813, 438, 70),
    math: control("Math", 878, 274, 46, 29),
    ref: control("Ref", 878, 314, 46, 29),
    horizontalPosition: control("Horizontal POSITION", 983, 218, 49),
    timebase: control("Horizontal SCALE · time/div", 983, 438, 70),
    menu: control("Horizontal Menu", 980, 278, 54, 33),
    navigate: control("Navigate", 980, 316, 54, 33),
    left: control("Navigate left", 933, 355, 36),
    stop: control("Navigation stop", 979, 355, 36),
    right: control("Navigate right", 1024, 355, 36),
    trigger: control("Trigger · Source", 1073, 215, 52, 32, [
      "CH1",
      "CH2",
      "CH3",
      "CH4",
    ]),
    level: control("Trigger LEVEL", 1075, 295, 54),
    slope: control("Slope · Edge trigger", 1073, 383, 50, 31, [
      "rising",
      "falling",
      "either",
    ]),
    force: control("Force", 1073, 424, 50, 31),
    power: control("Power", 63, 554, 47, 83),
    COMP: control("Compensation signal output", 1084, 538, 21, 34),
    GND: control("Compensation ground", 1084, 578, 21, 34),
  },
};
for (let i = 1; i <= 4; i++) {
  const ch = "CH" + i;
  Object.assign(panel.controls, {
    [ch]: control(ch + " BNC input", 562 + 145 * (i - 1), 558, 57),
    ["channel" + i]: control(ch + " channel key", 810, 235 + (i - 1) * 40, 55, 29, [
      "on",
      "off",
    ]),
    ["ratio" + i]: control(
      ch + " status → Probe → Attenuation",
      150 + (i - 1) * 74,
      423,
      71,
      44,
      ["1X", "10X"],
    ),
    ["scale" + i]: control(ch + " · Vertical SCALE", 813, 438, 70),
  });
}
