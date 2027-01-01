"use client";

import { forwardRef } from "react";
import { Umbra } from "./umbra/Umbra.jsx";

const SETTINGS = {
  size: 1.36,
  x: 65,
  y: 62,
  tilt: 51.5,
  depth: 0.35,
  thick: 0,
  strands: 0.8,
  wisps: 1.15,
  clouds: 0.2,
  sparks: 3,
  stars: 1.3,
  twinkle: 0.3,
  space: "#08050a",
};

export const BlackHole = forwardRef(function BlackHole({ style, ...props }, ref) {
  return <Umbra ref={ref} {...SETTINGS} {...props} style={{ minHeight: 320, ...style }} />;
});

export default BlackHole;
