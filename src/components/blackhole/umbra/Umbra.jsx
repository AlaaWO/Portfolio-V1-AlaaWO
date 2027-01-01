import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createUmbra } from "./engine.js";
const Umbra = forwardRef(function Umbra2({ style, className, paused = false, ...settings }, ref) {
  const box = useRef(null);
  const engine = useRef(null);
  const [none, setNone] = useState(false);
  const bag = JSON.stringify(settings);
  useEffect(() => {
    const e = createUmbra(box.current, JSON.parse(bag));
    engine.current = e;
    if (!e)
      setNone(true);
    return () => {
      e?.dispose();
      engine.current = null;
    };
  }, []);
  useEffect(() => engine.current?.set(JSON.parse(bag)), [bag]);
  useEffect(() => {
    if (paused)
      engine.current?.pause();
    else
      engine.current?.play();
  }, [paused]);
  useImperativeHandle(ref, () => ({
    play: () => engine.current?.play(),
    pause: () => engine.current?.pause(),
    zoom: (step) => engine.current?.zoom(step) ?? 1,
    home: () => engine.current?.zoom(0) ?? 1,
    freeze: (t) => engine.current?.freeze(t)
  }), []);
  return <div ref={box} className={className} role="img" aria-label="A black hole with a glowing disc turning round it" style={{ width: "100%", height: "100%", overflow: "hidden", background: settings.space || "#070709", ...style }}>
      {none ? <div style={{ height: "100%", display: "grid", placeItems: "center", color: "#b9aca0" }}>This browser has no WebGL2</div> : null}
    </div>;
});
export {
  Umbra
};
