import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Anatomy, Definitions, OverviewBolus, Torso, VillusInset } from './anatomy2d.jsx';
import { easeCamera, fit, framing, layoutLabels, zoomAt } from './camera2d.js';
import { FRAME, ORGANS, STEPS } from './geometry2d.js';
import { clamp, createMotion } from './motion2d.js';
import './digestive2d.css';

const organIds = Object.keys(ORGANS);
const buttonLabels = {
  in: 'Perbesar',
  out: 'Perkecil',
  reset: 'Kembalikan tampilan',
};

function ZoomIcon({ type }) {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'reset' ? <>
      <path d="M5.1 8.6a7.6 7.6 0 1 1-.8 6.8"/><path d="M4.6 4.9v4.6h4.6"/>
    </> : <>
      <circle cx="10.4" cy="10.4" r="5.8"/><path d="m14.7 14.7 4.1 4.1M8 10.4h4.8"/>
      {type === 'in' && <path d="M10.4 8v4.8"/>}
    </>}
  </svg>;
}

function hitOrgan(target) {
  const hit = target?.closest?.('[data-organ], [data-label-organ]');
  return hit?.dataset.organ ?? hit?.dataset.labelOrgan ?? null;
}

export default function Digestive2D({
  step = null,
  playing = true,
  speed = 1,
  selected = null,
  labels = true,
  xray = false,
  resetSignal = 0,
  reducedMotion = false,
  onSelect,
  onHover,
}) {
  const idPrefix = useId();
  const id = key => `d2-${idPrefix}-${key}`;
  const root = useRef(null);
  const svg = useRef(null);
  const controls = useRef(null);
  const leaderSvg = useRef(null);
  const buttonNodes = useRef({});
  const leaderNodes = useRef({});
  const runtime = useRef(null);
  const handlers = useRef({ onSelect, onHover });
  const lastHover = useRef(null);
  const [hovered, setHovered] = useState(null);
  const focus = ORGANS[selected] ? selected : null;
  const lesson = STEPS[step] ?? null;
  const active = focus ? [focus] : lesson?.focus;
  const mode = focus ? 'focus' : lesson ? 'simulation' : 'overview';

  useLayoutEffect(() => {
    handlers.current = { onSelect, onHover };
  }, [onSelect, onHover]);

  function updateHover(organ) {
    if (lastHover.current === organ) return;
    lastHover.current = organ;
    setHovered(organ);
    handlers.current.onHover?.(organ);
  }

  useLayoutEffect(() => {
    const element = svg.current;
    const host = root.current;
    const motion = createMotion(element);
    const labelNodes = Object.fromEntries(organIds.map(organ => [organ, {
      button: buttonNodes.current[organ], leader: leaderNodes.current[organ], size: [0, 0],
    }]));
    const pointers = new Map();
    let settings = null;
    let size = { width: 0, height: 0, aspect: FRAME[2] / FRAME[3] };
    let toolbar = { left: 0, bottom: 0 };
    let view = FRAME;
    let destination = null;
    let visible = new Set();
    let transition = null;
    let animationFrame = null;
    let previousTime = null;
    let phase = 0;
    let manualView = false;
    let dragged = false;
    let gesture = null;
    let initialHit = null;
    let disposed = false;

    function drawLabels() {
      if (settings && size.width && size.height) {
        layoutLabels(view, size, toolbar, labelNodes, visible, settings.selected, settings.step);
      }
    }

    function setView(next) {
      view = next;
      element.setAttribute('viewBox', view.join(' '));
      drawLabels();
    }

    function readSize() {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const changed = size.width !== width || size.height !== height;
      const wasSized = size.width > 0;
      size = { width, height, aspect: width / height };
      const bar = controls.current;
      toolbar = { left: bar.offsetLeft, bottom: bar.offsetTop + bar.offsetHeight };
      leaderSvg.current.setAttribute('viewBox', `0 0 ${width} ${height}`);
      for (const node of Object.values(labelNodes)) {
        node.size = [node.button.offsetWidth, node.button.offsetHeight];
      }
      if (!changed || !settings) {
        drawLabels();
        return;
      }
      destination = framing(settings.step, settings.selected, size.aspect);
      const [x, y, w, h] = view;
      if (manualView && wasSized) {
        const widthInWorld = h * size.aspect;
        setView([x + (w - widthInWorld) / 2, y, widthInWorld, h]);
      } else if (transition && wasSized) {
        setView(fit(view, size.aspect));
        beginCamera(destination, true);
      } else setView(destination);
    }

    function wake() {
      if (animationFrame !== null) return;
      previousTime = null;
      animationFrame = requestAnimationFrame(tick);
    }

    function tick(now) {
      animationFrame = null;
      if (transition) {
        transition.started ??= now;
        const p = clamp((now - transition.started) / transition.duration);
        setView(easeCamera(transition.from, transition.to, p));
        if (p === 1) transition = null;
      }
      if (settings.playing) {
        const delta = previousTime === null ? 0 : Math.min(now - previousTime, 64);
        phase += delta * settings.speed * (settings.reducedMotion ? .66 : 1);
        motion(settings.step, phase, settings.reducedMotion, !settings.selected);
      }
      previousTime = now;
      if (transition || settings.playing) animationFrame = requestAnimationFrame(tick);
    }

    function beginCamera(to, animate) {
      transition = null;
      if (!animate || view.every((coordinate, i) => Math.abs(coordinate - to[i]) < .05)) {
        setView(to);
        return;
      }
      transition = { from: view, to, started: null, duration: settings.reducedMotion ? 220 : 700 };
      wake();
    }

    function resetCamera() {
      manualView = false;
      beginCamera(destination, true);
    }

    function update(next) {
      const before = settings;
      settings = next;
      const stepChanged = !before || before.step !== next.step;
      const reframed = stepChanged || before.selected !== next.selected || before.resetSignal !== next.resetSignal;
      const labelIds = next.selected ? [next.selected, next.hovered].filter(Boolean) : (STEPS[next.step]?.focus ?? organIds);
      visible = next.labels ? new Set(labelIds) : new Set();
      if (stepChanged) {
        phase = (STEPS[next.step]?.duration ?? 0) * .075;
      }
      if (reframed) {
        destination = framing(next.step, next.selected, size.aspect);
        // A framing change can occur while a gesture is held. Rebase the next
        // gesture update on the current view and suppress the pending click.
        if (pointers.size) {
          dragged = true;
          gesture = null;
        }
        manualView = false;
        beginCamera(destination, Boolean(before));
      } else if (transition && before.reducedMotion !== next.reducedMotion) beginCamera(destination, true);
      if (stepChanged || before.selected !== next.selected || before.reducedMotion !== next.reducedMotion) {
        motion(next.step, phase, next.reducedMotion, !next.selected);
      }
      drawLabels();
      if (next.playing || transition) wake();
    }

    const center = { x: .5, y: .5 };
    function manualCamera(next) {
      transition = null;
      manualView = true;
      setView(next);
    }

    function localPoint(clientX, clientY) {
      const rect = element.getBoundingClientRect();
      return { x: (clientX - rect.left) / (rect.width || 1), y: (clientY - rect.top) / (rect.height || 1) };
    }

    function wheel(event) {
      event.preventDefault();
      const point = localPoint(event.clientX, event.clientY);
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * size.height : event.deltaY;
      manualCamera(zoomAt(view, point, point, Math.exp(clamp(delta, -250, 250) * .002), size.aspect));
    }

    function gestureBase() {
      const [first, second] = pointers.values();
      if (!second) return { view, at: localPoint(first.x, first.y) };
      return {
        view,
        at: localPoint((first.x + second.x) / 2, (first.y + second.y) / 2),
        distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
      };
    }

    function pointerDown(event) {
      if (event.button !== 0 || pointers.size >= 2 || event.target.closest?.('.d2-controls')) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY });
      if (pointers.size === 1) {
        initialHit = hitOrgan(event.target);
        dragged = false;
      } else {
        dragged = true;
        transition = null;
        host.dataset.dragging = 'true';
        for (const pointer of pointers.keys()) element.setPointerCapture(pointer);
      }
      gesture = gestureBase();
    }

    function pointerMove(event) {
      const point = pointers.get(event.pointerId);
      if (!point) return;
      point.x = event.clientX;
      point.y = event.clientY;
      if (!dragged) {
        if (Math.hypot(point.x - point.startX, point.y - point.startY) <= 5) return;
        dragged = true;
        host.dataset.dragging = 'true';
        element.setPointerCapture(event.pointerId);
        // The camera may have been moving while the initial pointer was held.
        gesture = { view, at: localPoint(point.startX, point.startY) };
      }
      if (!gesture) gesture = gestureBase();
      const next = gestureBase();
      const factor = gesture.distance && next.distance ? gesture.distance / next.distance : 1;
      manualCamera(zoomAt(gesture.view, gesture.at, next.at, factor, size.aspect));
    }

    function pointerEnd(event) {
      if (event.type === 'lostpointercapture' && event.target !== element) return;
      const point = pointers.get(event.pointerId);
      if (!point) return;
      const click = event.type === 'pointerup' && !dragged && Math.hypot(event.clientX - point.startX, event.clientY - point.startY) <= 5;
      pointers.delete(event.pointerId);
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
      if (pointers.size) gesture = gestureBase();
      else {
        gesture = null;
        delete host.dataset.dragging;
      }
      if (click && hitOrgan(event.target) === initialHit) handlers.current.onSelect?.(initialHit);
    }

    function pointerLeave(event) {
      if (!element.hasPointerCapture(event.pointerId)) pointerEnd(event);
    }

    runtime.current = {
      update,
      zoom(type) {
        if (type === 'reset') resetCamera();
        else manualCamera(zoomAt(view, center, center, type === 'in' ? .8 : 1.25, size.aspect));
      },
    };
    const listeners = {
      wheel, pointerdown: pointerDown, pointermove: pointerMove, pointerup: pointerEnd,
      pointercancel: pointerEnd, lostpointercapture: pointerEnd, pointerleave: pointerLeave,
    };
    for (const [event, handler] of Object.entries(listeners)) host.addEventListener(event, handler, { passive: event !== 'wheel' });
    const resize = new ResizeObserver(readSize);
    resize.observe(host);
    readSize();
    // The inherited font can change label widths after the diagram first mounts.
    document.fonts?.ready.then(() => { if (!disposed) readSize(); });
    return () => {
      disposed = true;
      for (const [event, handler] of Object.entries(listeners)) host.removeEventListener(event, handler);
      resize.disconnect();
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      motion.reset();
      runtime.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    runtime.current?.update({
      step: lesson ? step : null, selected: focus, hovered, playing, speed: Number.isFinite(speed) ? clamp(speed, .5, 2) : 1,
      labels, resetSignal, reducedMotion,
    });
  }, [step, lesson, focus, hovered, playing, speed, labels, resetSignal, reducedMotion]);

  function keyboardSelect(event, organ) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) handlers.current.onSelect?.(organ);
  }

  function keyboardHover(event) {
    const target = event.type === 'focus' ? event.target : event.relatedTarget;
    if (event.type !== 'focus' || target.matches(':focus-visible')) updateHover(hitOrgan(target));
  }

  function pointerHover(event) {
    if (event.pointerType === 'touch' || event.buttons || root.current.dataset.dragging) return;
    updateHover(hitOrgan(event.target));
  }

  return (
    <div className="d2" ref={root} data-mode={mode} data-xray={xray} data-reduced={reducedMotion} onPointerLeave={() => updateHover(null)}>
      <svg className="d2-art" ref={svg} viewBox={FRAME.join(' ')} preserveAspectRatio="xMidYMid meet"
        role="img" aria-label="Ilustrasi 2D sistem pencernaan" onPointerOver={pointerHover} onPointerUp={pointerHover}
        onPointerLeave={() => updateHover(null)}>
        <Definitions id={id}/>
        <Torso id={id}/>
        <Anatomy id={id} active={active} hovered={hovered} selected={focus} onFocus={keyboardHover} onKeyboardSelect={keyboardSelect}/>
        <g className="d2-villus-layer" data-visible={step === 5 && !focus}><VillusInset id={id}/></g>
        <OverviewBolus/>
      </svg>
      <div className="d2-labels">
        <svg className="d2-leaders" ref={leaderSvg} aria-hidden="true">
          {organIds.map(organ => <path key={organ} data-current={organ === focus || organ === hovered} ref={node => { leaderNodes.current[organ] = node; }}/>)}
        </svg>
        {organIds.map(organ => <button
          key={organ} type="button" className="d2-label" tabIndex={-1}
          data-label-organ={organ} data-current={organ === focus} data-hover={organ === hovered}
          ref={node => { buttonNodes.current[organ] = node; }}
          onPointerEnter={event => { if (event.pointerType !== 'touch') updateHover(organ); }}
          onPointerLeave={() => updateHover(null)}
          onClick={event => { if (event.detail === 0) handlers.current.onSelect?.(organ); }}
        ><span style={{ backgroundColor: ORGANS[organ].color }}/>{ORGANS[organ].name}</button>)}
      </div>
      <div className="d2-controls" ref={controls}>
        {Object.entries(buttonLabels).map(([type, text]) => (
          <button key={type} type="button" className="d2-zoom" aria-label={text} title={text} onClick={() => runtime.current?.zoom(type)}>
            <ZoomIcon type={type}/>
          </button>
        ))}
      </div>
    </div>
  );
}
