// Front panels of instruments. Coordinates are in the panel's own artwork.
export type Control = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  options?: string[];
};
export type Panel = { w: number; h: number; controls: Record<string, Control> };
export const control = (
  label: string,
  x: number,
  y: number,
  w: number,
  h = w,
  options?: string[],
): Control => ({ label, x, y, w, h, options });
