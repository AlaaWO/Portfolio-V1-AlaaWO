/**
 * Synthesizes an organic fountain-pen-on-textured-paper writing sound
 * using Web Audio API (no external audio assets required, works offline on GitHub Pages).
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  return sharedCtx;
}

export async function playPenWritingSound(durationSec = 1.45, enabled = true): Promise<boolean> {
  if (!enabled) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state !== 'running') {
      return false;
    }

    const now = ctx.currentTime;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * durationSec);

    // Build pink-ish textured friction noise buffer
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < frameCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      // Subtle paper grain modulation
      const grain = 0.72 + 0.28 * Math.sin(i * 0.012);
      data[i] = (b0 + b1 + b2 + white * 0.12) * 0.35 * grain;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Bandpass filter mimics dry nib/paper scratch resonance
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2400, now);
    bandpass.Q.setValueAtTime(1.6, now);

    // High-shelf softens harsh hiss
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(5200, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);

    // Sculpt calligraphic strokes matching "H - e - l - l - o - ,"
    const strokes: Array<[number, number, number, number]> = [
      // [startFrac, endFrac, peakGain, centerFreq]
      [0.0, 0.24, 0.22, 2650], // H downstrokes & crossbar
      [0.27, 0.42, 0.16, 2900], // e loop
      [0.44, 0.59, 0.19, 3150], // l tall loop
      [0.61, 0.75, 0.18, 3050], // l tall loop
      [0.77, 0.90, 0.16, 2700], // o curve
      [0.92, 0.99, 0.14, 2350], // , flick
    ];

    for (const [startFrac, endFrac, peak, freq] of strokes) {
      const t0 = now + startFrac * durationSec;
      const tMid = now + ((startFrac + endFrac) * 0.5) * durationSec;
      const t1 = now + endFrac * durationSec;
      bandpass.frequency.linearRampToValueAtTime(freq, tMid);
      gain.gain.linearRampToValueAtTime(0.002, Math.max(now, t0 - 0.01));
      gain.gain.linearRampToValueAtTime(peak, t0 + 0.035);
      gain.gain.linearRampToValueAtTime(peak * 0.78, tMid);
      gain.gain.linearRampToValueAtTime(0.002, t1);
    }

    gain.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    source.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + durationSec + 0.05);
    return true;
  } catch {
    return false;
  }
}

export async function playKeyTickSound(enabled = true): Promise<boolean> {
  if (!enabled) return false;
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (ctx.state !== 'running') {
      return false;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.025);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
    return true;
  } catch {
    return false;
  }
}
