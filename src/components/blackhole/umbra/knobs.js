const NUMBERS = [
  ["size", "Size", "View", 1, 0.4, 3, 0.01],
  ["x", "Across", "View", 50, 0, 100, 1],
  ["y", "Down", "View", 50, 0, 100, 1],
  ["tilt", "Tilt", "View", 19, 3, 80, 0.5],
  ["roll", "Lean", "View", 26, -90, 90, 1],
  ["loop", "Loop length", "Motion", 70, 10, 200, 5],
  ["turns", "Turns in a loop", "Motion", 1, 0, 6, 0.25],
  ["inner", "Inner edge", "Disc", 3.3, 1.6, 6, 0.1],
  ["ring", "Bright ring", "Disc", 7, 3, 14, 0.1],
  ["reach", "Reach", "Disc", 30, 12, 44, 0.5],
  ["depth", "Depth", "Disc", 0.525, 0.35, 1, 5e-3],
  ["thick", "Thickness", "Disc", 0.25, 0, 1.5, 0.05],
  ["strands", "Strands", "Disc", 1, 0, 2, 0.05],
  ["wisps", "Wisps", "Disc", 1, 0, 2, 0.05],
  ["clouds", "Clouds", "Disc", 1, 0, 2, 0.05],
  ["sparks", "Beads of light", "Disc", 1, 0, 3, 0.05],
  ["bright", "Brightness", "Light", 1, 0.2, 3, 0.05],
  ["glow", "Glow", "Light", 1, 0, 3, 0.05],
  ["stars", "Stars", "Light", 1, 0, 3, 0.05],
  ["twinkle", "Twinkle", "Light", 0.4, 0, 1, 0.05]
];
const COLOURS = [
  ["veil", "Inner veil", "#dfdcff"],
  ["core", "Bright ring", "#ffa979"],
  ["fire", "Fire", "#ffa071"],
  ["ember", "Ember", "#ffa27e"],
  ["dust", "Outer dust", "#f4e6ff"],
  ["spark", "Beads of light", "#ffd9bd"],
  ["rim", "Rim of the shadow", "#f4ebff"],
  ["haze", "Haze", "#242122"],
  ["space", "Space", "#040406"],
  ["star", "Stars", "#f1ecff"]
];
const DEFAULTS = Object.fromEntries([
  ...NUMBERS.map((n) => [n[0], n[3]]),
  ...COLOURS.map((c) => [c[0], c[2]])
]);
export {
  COLOURS,
  DEFAULTS,
  NUMBERS
};
