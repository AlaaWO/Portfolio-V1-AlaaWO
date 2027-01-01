import type { CSSProperties, ForwardRefExoticComponent, RefAttributes } from 'react';

export interface BlackHoleHandle {
  play: () => void;
  pause: () => void;
  zoom: (step: number) => number;
  home: () => number;
  freeze: (t: number) => void;
}

export interface BlackHoleProps {
  style?: CSSProperties;
  className?: string;
  paused?: boolean;
  size?: number;
  x?: number;
  y?: number;
  tilt?: number;
  roll?: number;
  loop?: number;
  turns?: number;
  inner?: number;
  ring?: number;
  reach?: number;
  depth?: number;
  thick?: number;
  strands?: number;
  wisps?: number;
  clouds?: number;
  sparks?: number;
  bright?: number;
  glow?: number;
  stars?: number;
  twinkle?: number;
  veil?: string;
  core?: string;
  fire?: string;
  ember?: string;
  dust?: string;
  spark?: string;
  rim?: string;
  haze?: string;
  space?: string;
  star?: string;
}

export declare const BlackHole: ForwardRefExoticComponent<
  BlackHoleProps & RefAttributes<BlackHoleHandle>
>;

export default BlackHole;
