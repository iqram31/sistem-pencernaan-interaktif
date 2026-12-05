import { useEffect, useRef, useState } from 'react';
import { createDigestiveScene } from '../three/DigestiveScene.js';

// Membungkus scene Three.js imperatif buatan Codex agar mengikuti state React.
export default function Stage({ step, playing, speed, selected, labels, xray, resetSignal, onSelect, onHover }) {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const handlers = useRef({ onSelect, onHover });
  const [error, setError] = useState(null);
  handlers.current = { onSelect, onHover };

  useEffect(() => {
    let api;
    try {
      api = createDigestiveScene(hostRef.current, {
        onSelect: (id) => handlers.current.onSelect?.(id),
        onHover: (id) => handlers.current.onHover?.(id),
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      sceneRef.current = api;
    } catch (e) {
      console.error(e);
      setError('Model 3D tidak dapat dimuat. Pastikan browser mendukung WebGL, lalu muat ulang halaman.');
    }
    return () => {
      api?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => { sceneRef.current?.setStep(step); }, [step]);
  useEffect(() => { sceneRef.current?.setPlaying(playing); }, [playing]);
  useEffect(() => { sceneRef.current?.setSpeed(speed); }, [speed]);
  useEffect(() => { sceneRef.current?.setSelected(selected); }, [selected]);
  useEffect(() => { sceneRef.current?.setLabels(labels); }, [labels]);
  useEffect(() => { sceneRef.current?.setXray(xray); }, [xray]);
  useEffect(() => { if (resetSignal) sceneRef.current?.resetCamera(); }, [resetSignal]);

  return (
    <div className="canvas-host" ref={hostRef}>
      {error && <p className="load">{error}</p>}
    </div>
  );
}
