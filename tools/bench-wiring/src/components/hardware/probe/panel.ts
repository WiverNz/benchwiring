import { control, type Panel } from "../shared/panel.ts";

export const panel: Panel = {
  w: 192,
  h: 64,
  controls: {
    BNC: control("BNC plug", 4, 24, 16),
    tip: control("Probe tip", 188, 24, 16),
    clip: control("Ground clip", 152, 58, 18),
    ratio: control("Physical attenuation switch", 87, 23, 70, 22, ["1X", "10X"]),
  },
};
