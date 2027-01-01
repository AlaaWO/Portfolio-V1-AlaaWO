import { BAKE, DOWN, FINISH, INK, QUAD, SHADE, SKY, STROKE, TRACE, UP } from "./shaders.js";
import { DEFAULTS } from "./knobs.js";
const RAMP = 512;
const LEVELS = 7;
const MOST = 32e5;
const lin = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const hex = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const curve = (pts) => (x) => {
  if (x <= pts[0][0])
    return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i], t = (Math.log(x) - Math.log(a)) / (Math.log(b) - Math.log(a));
      return Math.exp(Math.log(Math.max(va, 1e-5)) * (1 - t) + Math.log(Math.max(vb, 1e-5)) * t);
    }
  }
  return pts[pts.length - 1][1];
};
const LIGHT = curve([[0.6, 0.12], [0.78, 0.2], [0.85, 0.36], [0.9, 0.7], [0.95, 1.6], [1, 3.6], [1.05, 1.9], [1.11, 0.95], [1.18, 0.46], [1.3, 0.24], [1.45, 0.14], [1.65, 0.075], [1.95, 0.036], [2.4, 0.018], [3, 9e-3], [4, 4e-3]]);
const COVER = curve([[0.4, 0.25], [0.8, 0.5], [1, 2], [1.2, 1.5], [1.5, 0.95], [2, 0.5], [3, 0.15], [4, 0.05]]);
function rampOf(k) {
  const lo = Math.log(1.2), hi = Math.log(k.reach);
  const ink = Object.fromEntries(["veil", "core", "fire", "ember", "dust"].map((c) => [c, hex(k[c])]));
  const a = new Float32Array(RAMP * 4), b = new Float32Array(RAMP * 4);
  for (let i = 0; i < RAMP; i++) {
    const r = Math.exp(lo + (i + 0.5) / RAMP * (hi - lo));
    const q = r / k.ring;
    const end = 1 - ease(0.55, 1, r / k.reach);
    const veil = 1 - ease(0.6, 0.92, q);
    const warm = ease(0.58, 0.9, q) * (1 - 0.75 * ease(1.45, 2.2, q));
    const dust = ease(1.35, 2.1, q);
    const all = Math.max(veil + warm + dust, 1e-4);
    const g = LIGHT(q);
    const core = Math.exp(-Math.pow(Math.log(q) / 0.13, 2)), far = ease(1.15, 1.6, q);
    for (let c = 0; c < 3; c++) {
      const hot = core * ink.core[c] + (1 - core) * ((1 - far) * ink.fire[c] + far * ink.ember[c]);
      a[i * 4 + c] = end * (veil * 0.215 * ink.veil[c] + warm * g * hot + dust * 0.022 * Math.exp(-(q - 1.4) * 0.7) * ink.dust[c]);
    }
    a[i * 4 + 3] = end * COVER(q);
    b.set([veil / all, warm / all, dust / all, ease(0.92, 1.12, q) * Math.exp(-Math.max(0, q - 1.2) * 2.6) * end], i * 4);
  }
  return { rows: [a, b], lo, span: hi - lo };
}
const RINGS = 32, STEP = 0.24;
function spinOf(k) {
  const px = new Float32Array(RINGS * 4);
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < RINGS; i++) {
    const q = Math.exp(i * STEP) / k.ring;
    const fold = q < 1.5 ? 3 : 5;
    const turns = k.turns * (q < 1 ? 0.75 + 0.25 * q : Math.pow(q, -1.5));
    px.set([fold, k.turns === 0 ? 0 : Math.max(1, Math.round(turns * fold)), rnd(), rnd()], i * 4);
  }
  return px;
}
function createUmbra(host, settings = {}) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%";
  host.appendChild(canvas);
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) {
    canvas.remove();
    return null;
  }
  let k = { ...DEFAULTS, ...settings };
  let G = null;
  let zoom = 1, clock = 0, held = false, playing = true, seen = true, raf = 0, last = 0, pace = 1, warm = 0, pacing = 0, trial = null, notUs = false, tries = 0, raised = false, asked = true, gone = false;
  function build() {
    const wide = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const pair = (vert, frag) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(p, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
          throw new Error("umbra shader: " + gl.getShaderInfoLog(s));
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error("umbra program: " + gl.getProgramInfoLog(p));
      const at = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) {
        const u = gl.getActiveUniform(p, i);
        at[u.name] = gl.getUniformLocation(p, u.name);
      }
      return { p, at };
    };
    const program = (frag) => pair(QUAD, frag);
    G = { wide, vao: gl.createVertexArray(), prog: { trace: program(TRACE), sky: program(SKY), bake: program(BAKE), stroke: pair(STROKE, INK), shade: program(SHADE), down: program(DOWN), up: program(UP), finish: program(FINISH) }, w: 0, h: 0, view: "", ramp: gl.createTexture(), rampKey: "", rampAt: null, mix: gl.createTexture(), spin: gl.createTexture(), spinKey: "" };
    const smooth = (t) => {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso)
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    };
    const S = 2048;
    G.gas = target(S, S, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.gas.fbo);
    gl.viewport(0, 0, S, S);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(G.prog.stroke.p);
    gl.bindVertexArray(G.vao);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(G.prog.stroke.at.uSize, S, S);
    [950, 130, 3400, 1500, 1200].forEach((n, kind) => {
      gl.uniform1i(G.prog.stroke.at.uKind, kind);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 50, n * 6);
    });
    gl.disable(gl.BLEND);
    smooth(G.gas);
    G.cloud = target(512, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT);
    draw(G.prog.bake, G.cloud, 512, 512, (at) => gl.uniform2f(at.uSize, 512, 512));
    smooth(G.cloud);
  }
  function target(w, h, inside, format, type, filter = gl.NEAREST, wrap = gl.CLAMP_TO_EDGE) {
    const tex2 = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex2);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex2, 0);
    return { tex: tex2, fbo, w, h };
  }
  const drop = (t) => {
    if (t) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
  };
  function draw(prog, to, w, h, set) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog.p);
    gl.bindVertexArray(G.vao);
    set(prog.at);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const tex = (loc, unit, t) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(loc, unit);
  };
  function ready() {
    const cw = Math.max(2, host.clientWidth), ch = Math.max(2, host.clientHeight);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const outW = Math.round(cw * Math.min(dpr, 2)), outH = Math.round(ch * Math.min(dpr, 2));
    if (canvas.width !== outW || canvas.height !== outH) {
      canvas.width = outW;
      canvas.height = outH;
    }
    const want = Math.max(1.6, Math.min(dpr, 2));
    const s = Math.min(want, Math.sqrt(MOST * pace / (cw * ch)));
    const w = Math.max(2, Math.round(cw * s)), h = Math.max(2, Math.round(ch * s));
    if (w !== G.w || h !== G.h) {
      [G.a, G.b, G.sky, G.hdr, ...G.down || [], ...G.up || []].forEach(drop);
      G.w = w;
      G.h = h;
      G.view = "";
      G.a = target(w, h, gl.RGBA32UI, gl.RGBA_INTEGER, gl.UNSIGNED_INT);
      G.b = target(w, h, gl.RGBA32UI, gl.RGBA_INTEGER, gl.UNSIGNED_INT);
      G.sky = target(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
      const hdr = (a, b) => G.wide ? target(a, b, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR) : target(a, b, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      G.hdr = hdr(w, h);
      G.down = [];
      G.up = [];
      for (let i = 1; i <= LEVELS; i++) {
        const lw = Math.max(1, w >> i), lh = Math.max(1, h >> i);
        G.down.push(hdr(lw, lh));
        if (i < LEVELS)
          G.up.push(hdr(lw, lh));
      }
    }
    const shadow = 0.135 * Math.min(ch, cw * 0.86) * k.size * zoom;
    const px = shadow / 2.598 * (w / cw);
    const view = [w, h, px, k.x, k.y, k.tilt, k.roll, k.depth, k.star].join();
    if (view !== G.view) {
      G.view = view;
      G.px = px;
      const rad = Math.PI / 180;
      for (const [i, t] of [[0, G.a], [1, G.b]]) {
        draw(G.prog.trace, t, w, h, (at) => {
          gl.uniform2f(at.uCentre, k.x / 100 * w, (1 - k.y / 100) * h);
          gl.uniform1f(at.uPx, px);
          gl.uniform2f(at.uRoll, Math.cos(k.roll * rad), Math.sin(k.roll * rad));
          gl.uniform2f(at.uTilt, Math.cos(k.tilt * rad), Math.sin(k.tilt * rad));
          gl.uniform1f(at.uDepth, k.depth);
          gl.uniform1i(at.uPass, i);
        });
      }
      draw(G.prog.sky, G.sky, w, h, (at) => {
        tex(at.uA, 0, G.a.tex);
        tex(at.uB, 1, G.b.tex);
        gl.uniform3fv(at.uStar, hex(k.star));
        gl.uniform1f(at.uShare, w / cw);
        gl.uniform1f(at.uPx, px);
      });
    }
    const rampKey = [k.inner, k.ring, k.reach, k.veil, k.core, k.fire, k.ember, k.dust].join();
    if (rampKey !== G.rampKey) {
      G.rampKey = rampKey;
      const r = rampOf(k);
      G.rampAt = [r.lo, 1 / r.span, RAMP, k.reach];
      r.rows.forEach((row, y) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, y ? G.mix : G.ramp);
        let px2 = row;
        for (let l = 0, n = RAMP; ; l++, n >>= 1) {
          gl.texImage2D(gl.TEXTURE_2D, l, gl.RGBA16F, n, 1, 0, gl.RGBA, gl.FLOAT, px2);
          if (n === 1)
            break;
          const half = new Float32Array((n >> 1) * 4);
          for (let i = 0; i < half.length; i++)
            half[i] = (px2[(i >> 2) * 8 + (i & 3)] + px2[(i >> 2) * 8 + 4 + (i & 3)]) / 2;
          px2 = half;
        }
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
          gl.texParameteri(gl.TEXTURE_2D, a, b);
      });
    }
    const spinKey = [k.turns, k.ring].join();
    if (spinKey !== G.spinKey) {
      G.spinKey = spinKey;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, G.spin);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, RINGS, 1, 0, gl.RGBA, gl.FLOAT, spinOf(k));
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
    }
  }
  function picture() {
    if (gone || gl.isContextLost())
      return;
    if (!G)
      build();
    ready();
    const { w, h } = G;
    draw(G.prog.shade, G.hdr, w, h, (at) => {
      tex(at.uA, 0, G.a.tex);
      tex(at.uSky, 2, G.sky.tex);
      tex(at.uGas, 3, G.gas.tex);
      tex(at.uRamp, 4, G.ramp);
      tex(at.uMix, 5, G.mix);
      tex(at.uSpin, 6, G.spin);
      tex(at.uCloud, 7, G.cloud.tex);
      gl.uniform4fv(at.uRampAt, G.rampAt);
      gl.uniform1f(at.uMoment, (clock / k.loop % 1 + 1) % 1);
      gl.uniform1f(at.uRing, k.ring);
      gl.uniform1f(at.uThick, k.thick);
      gl.uniform1f(at.uInner, k.inner);
      gl.uniform3f(at.uLines, Math.log(k.inner * 1.12), Math.log(k.inner * 1.27), Math.log(k.inner * 1.48));
      gl.uniform4f(at.uHow, k.strands, k.clouds, k.sparks, k.wisps);
      gl.uniform3fv(at.uSparkInk, hex(k.spark));
      gl.uniform3fv(at.uSpace, hex(k.space));
      gl.uniform3fv(at.uHaze, hex(k.haze));
      gl.uniform3fv(at.uWarm, hex(k.fire).map((v) => v * 0.042 * k.glow));
      gl.uniform2f(at.uStars, k.stars, k.twinkle);
      gl.uniform3f(at.uCentre, k.x / 100 * w, (1 - k.y / 100) * h, G.px);
      gl.uniform2f(at.uUp, -Math.sin(k.roll * Math.PI / 180), Math.cos(k.roll * Math.PI / 180));
      gl.uniform1f(at.uSlant, Math.sin(k.tilt * Math.PI / 180));
      gl.uniform3fv(at.uRim, hex(k.rim));
    });
    let from = G.hdr;
    for (const t of G.down) {
      draw(G.prog.down, t, t.w, t.h, (at) => {
        tex(at.uTex, 0, from.tex);
        gl.uniform2f(at.uTexel, 1 / from.w, 1 / from.h);
      });
      from = t;
    }
    for (let i = G.up.length - 1; i >= 0; i--) {
      const t = G.up[i], same = G.down[i];
      draw(G.prog.up, t, t.w, t.h, (at) => {
        tex(at.uTex, 0, from.tex);
        tex(at.uSame, 1, same.tex);
        gl.uniform2f(at.uTexel, 1 / from.w, 1 / from.h);
        gl.uniform2f(at.uOut, t.w, t.h);
        gl.uniform1f(at.uWide, 0.55);
      });
      from = t;
    }
    draw(G.prog.finish, null, canvas.width, canvas.height, (at) => {
      tex(at.uTex, 0, G.hdr.tex);
      tex(at.uGlow, 1, from.tex);
      gl.uniform2f(at.uOut, canvas.width, canvas.height);
      gl.uniform1f(at.uGlowBy, 0.2 * k.glow);
      gl.uniform1f(at.uBright, k.bright);
    });
  }
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const moving = () => playing && !held && seen && !document.hidden && !still.matches && !gone;
  function suit(dt) {
    warm += dt;
    if (warm < 700 || dt <= 0 || dt > 400)
      return;
    pacing = pacing ? pacing * 0.95 + dt * 0.05 : dt;
    if (warm < 2200)
      return;
    if (trial) {
      if (pacing > trial.was * 0.86) {
        pace = trial.from;
        notUs = true;
      }
      trial = null;
      again();
    } else if (pacing > 25 && pace > 0.25 && !notUs) {
      if (raised) {
        tries++;
        raised = false;
      }
      trial = { from: pace, was: pacing };
      pace *= 0.62;
      again();
    } else if (pacing < 19 && pace < 1 && tries < 2 && warm > 5e3) {
      pace = Math.min(1, pace / 0.62);
      raised = true;
      again();
    }
  }
  function again() {
    warm = 0;
    pacing = 0;
  }
  function frame(now) {
    raf = 0;
    const dt = last ? now - last : 0;
    last = now;
    if (moving()) {
      clock += Math.min(dt, 100) / 1e3;
      suit(dt);
      picture();
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
      if (asked)
        picture();
    }
    asked = false;
  }
  const wake = () => {
    asked = true;
    if (!raf && !gone)
      raf = requestAnimationFrame(frame);
  };
  const sizes = new ResizeObserver(wake);
  sizes.observe(host);
  const eye = new IntersectionObserver((e) => {
    seen = e[e.length - 1].isIntersecting;
    last = 0;
    again();
    wake();
  });
  eye.observe(host);
  const lost = (e) => {
    e.preventDefault();
    G = null;
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", wake);
  const shown = () => {
    if (trial)
      pace = trial.from;
    trial = null;
    notUs = false;
    last = 0;
    again();
    wake();
  };
  document.addEventListener("visibilitychange", shown);
  still.addEventListener?.("change", wake);
  wake();
  return {
    canvas,
    set(next) {
      k = { ...DEFAULTS, ...next };
      wake();
    },
    play() {
      playing = true;
      held = false;
      last = 0;
      again();
      wake();
    },
    pause() {
      playing = false;
    },
    zoom(step) {
      zoom = step === 0 ? 1 : Math.min(5, Math.max(0.3, zoom * Math.pow(1.2, step)));
      wake();
      return zoom;
    },
    freeze(t) {
      held = true;
      clock = t;
      pace = 1;
      picture();
    },
    get clock() {
      return clock;
    },
    get size() {
      return G ? { w: G.w, h: G.h, pace } : null;
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      sizes.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", shown);
      still.removeEventListener?.("change", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    }
  };
}
export {
  createUmbra
};
