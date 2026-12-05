import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildAnatomy, organInfo, vec } from './anatomy.js';
import { createMotion, steps } from './motion.js';

export const ORGAN_IDS = Object.freeze(Object.keys(organInfo));

const overview = { target: [0, 1.12, 0], offset: [0, .15, 22], span: 17.3 };
const interiorSteps = [
  ['mulut'], ['mulut', 'faring'], ['esofagus', 'lambung'], ['lambung', 'duodenum'],
  ['duodenum', 'kandung_empedu', 'pankreas'], ['usus_halus'], ['usus_besar'], ['rektum_anus', 'usus_besar'],
];

export function createDigestiveScene(container, options = {}) {
  const { onSelect, onHover, reducedMotion = false } = options;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' });
  canvas.setAttribute('aria-label', 'Model 3D sistem pencernaan manusia');
  container.append(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, .05, 170);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = .1;
  controls.minDistance = 1.4;
  controls.maxDistance = 100;
  scene.add(new T.HemisphereLight('#FFF4EB', '#A3ABC8', 2.05));
  for (const [color, intensity, position] of [
    ['#FFF1E8', 2.1, [4, 9, 11]], ['#E2EDFF', 1.15, [-6, 3, 5]], ['#FFD5BC', 1.5, [3, 7, -8]],
  ]) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.copy(vec(position));
    scene.add(light);
  }

  const anatomy = buildAnatomy(scene);
  const motion = createMotion(scene, anatomy, reducedMotion);
  const overlay = document.createElement('div');
  Object.assign(overlay.style, { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'hidden' });
  overlay.setAttribute('aria-hidden', 'true');
  container.append(overlay);
  const labels = new Map();
  for (const [id, [name, color]] of Object.entries(organInfo)) {
    const label = document.createElement('div');
    const swatch = document.createElement('i');
    label.className = 'dg-label';
    label.dataset.organId = id;
    Object.assign(label.style, { position: 'absolute', left: '0', top: '0', pointerEvents: 'none' });
    swatch.style.backgroundColor = color;
    label.append(swatch, document.createTextNode(name));
    overlay.append(label);
    labels.set(id, label);
  }

  let step = null;
  let playing = true;
  let speed = 1;
  let selected = null;
  let hovered = null;
  let showLabels = true;
  let xray = false;
  let elapsed = 0;
  let lastTime = null;
  let width = 1;
  let sized = false;
  let height = 1;
  let flight = null;
  let raf = 0;
  let disposed = false;

  const projected = new T.Vector3();
  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();
  const pickables = Object.values(anatomy.organs).map(({ group }) => group);
  const down = new Map();

  // Framing fokus organ: kamera mendekat ke bounding box organ terpilih, arah pandang
  // mengikuti sudut kamera saat ini (sedikit ditarik ke depan) agar transisi terasa alami.
  const box = new T.Box3();
  const sphere = new T.Sphere();
  function frameOrgan(id) {
    box.setFromObject(anatomy.organs[id].group);
    box.getBoundingSphere(sphere);
    const dir = camera.position.clone().sub(controls.target);
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    dir.normalize().lerp(new T.Vector3(0, .12, 1).normalize(), .35).normalize();
    const fovFit = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect);
    const distance = Math.max(controls.minDistance + .2, sphere.radius * 1.25 / fovFit);
    return { target: sphere.center.clone(), position: dir.multiplyScalar(distance).add(sphere.center) };
  }

  function frame() {
    if (selected) return frameOrgan(selected);
    const spec = steps[step] ?? overview;
    const target = vec(spec.target);
    // Tahap diberi ruang ekstra agar organ fokus tidak tertutup panel kontrol di bawah kanvas.
    const pad = steps[step] ? 1.85 : 1;
    const distance = pad * spec.span / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2))) *
      Math.max(1, .92 / camera.aspect);
    return { target, position: vec(spec.offset).normalize().multiplyScalar(distance).add(target) };
  }

  function fly(instant = false) {
    const goal = frame();
    if (instant) {
      camera.position.copy(goal.position);
      controls.target.copy(goal.target);
      controls.update();
      flight = null;
    } else {
      flight = { ...goal, start: performance.now(), positionFrom: camera.position.clone(),
        targetFrom: controls.target.clone() };
    }
  }

  function resize() {
    const rect = container.getBoundingClientRect();
    const previousFit = Math.max(1, .92 / camera.aspect);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    if (flight) fly();
    else if (sized) {
      const fit = Math.max(1, .92 / camera.aspect) / previousFit;
      camera.position.sub(controls.target).multiplyScalar(fit).add(controls.target);
      controls.update();
    }
    sized = true;
  }

  function appearance() {
    const focus = steps[step]?.ids;
    for (const [id, { materials }] of Object.entries(anatomy.organs)) {
      for (const [shade, material] of materials) {
        const isSelected = id === selected;
        const inFocus = !focus || focus.includes(id);
        const showLumen = interiorSteps[step]?.includes(id) &&
          (id !== 'mulut' || shade === '#883B56' || shade === '#D9707F');
        let opacity = inFocus ? (xray ? .37 : showLumen ? .63 : 1) : (xray ? .16 : .25);
        // Mode fokus organ: organ terpilih utuh, organ lain menjadi bayangan tipis.
        if (selected) opacity = isSelected ? (xray ? .45 : showLumen ? .7 : 1) : (hovered === id ? .22 : .07);
        const transparent = opacity < 1;
        if (material.transparent !== transparent) {
          material.transparent = transparent;
          material.needsUpdate = true;
        }
        material.depthWrite = !transparent;
        material.opacity = opacity;
        material.color.set(shade);
        material.emissive.copy(material.color);
        material.emissiveIntensity = isSelected ? .12 : hovered === id ? .35 : focus && inFocus && !selected ? .15 : 0;
      }
    }
  }

  function projectLabels() {
    const focus = steps[step]?.ids;
    for (const [id, label] of labels) {
      const hiddenByFocus = selected ? id !== selected && id !== hovered : focus && !focus.includes(id);
      if (!showLabels || hiddenByFocus) {
        label.hidden = true;
        continue;
      }
      const { anchor } = anatomy.organs[id];
      projected.copy(anchor).applyMatrix4(camera.matrixWorldInverse);
      const inFront = projected.z < -camera.near;
      projected.copy(anchor).project(camera);
      label.hidden = !inFront || Math.abs(projected.x) > 1 || Math.abs(projected.y) > 1 || projected.z > 1;
      if (!label.hidden) {
        label.style.transform = 'translate(' + ((projected.x * .5 + .5) * width) + 'px, ' +
          ((.5 - projected.y * .5) * height) + 'px) translate(-50%, -50%)';
      }
    }
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) return null;
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, true);
    const mesh = hits[0]?.object;
    return mesh?.parent.userData.organId ?? null;
  }

  function hover(id) {
    if (hovered === id) return;
    hovered = id;
    canvas.style.cursor = id ? 'pointer' : '';
    appearance();
    onHover?.(id);
  }

  function pointerDown(event) {
    if (event.button !== 0) return;
    for (const start of down.values()) start.dragged = true;
    down.set(event.pointerId, { x: event.clientX, y: event.clientY, dragged: down.size > 0 });
  }

  function pointerMove(event) {
    const start = down.get(event.pointerId);
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5) start.dragged = true;
    hover(start?.dragged || event.pointerType === 'touch' ? null : pick(event));
  }

  function pointerUp(event) {
    const start = down.get(event.pointerId);
    down.delete(event.pointerId);
    if (start && !start.dragged && Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 5) {
      onSelect?.(pick(event));
    }
  }

  function pointerCancel(event) {
    down.delete(event.pointerId);
    hover(null);
  }

  function pointerLeave() {
    hover(null);
  }

  function stopFlight() {
    flight = null;
  }

  const listeners = {
    pointerdown: pointerDown, pointermove: pointerMove, pointerup: pointerUp,
    pointercancel: pointerCancel, pointerleave: pointerLeave,
  };
  for (const [event, listener] of Object.entries(listeners)) canvas.addEventListener(event, listener);
  controls.addEventListener('start', stopFlight);
  const observer = new ResizeObserver(resize);
  resize();
  observer.observe(container);
  fly(true);
  appearance();
  motion.reset(step);

  function tick(now) {
    if (disposed) return;
    const delta = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, .06);
    lastTime = now;
    if (playing && delta > 0) {
      elapsed += delta * speed * (reducedMotion ? .7 : 1);
      const duration = steps[step]?.duration ?? 1;
      motion.render(step, (elapsed % duration) / duration, elapsed);
    }
    if (flight) {
      const t = Math.min(1, (now - flight.start) / (reducedMotion ? 450 : 1200));
      const ease = t * t * (3 - 2 * t);
      camera.position.lerpVectors(flight.positionFrom, flight.position, ease);
      controls.target.lerpVectors(flight.targetFrom, flight.target, ease);
      if (t === 1) flight = null;
    }
    controls.update();
    camera.updateMatrixWorld();
    projectLabels();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  return {
    setStep(index) {
      if (disposed || (index !== null && (!Number.isInteger(index) || !steps[index])) || step === index) return;
      step = index;
      elapsed = 0;
      motion.reset(step);
      appearance();
      fly();
    },
    setPlaying(value) { playing = Boolean(value); },
    setSpeed(value) {
      if (Number.isFinite(value)) speed = T.MathUtils.clamp(value, .5, 2);
    },
    setSelected(id) {
      if (disposed) return;
      const next = ORGAN_IDS.includes(id) ? id : null;
      if (next === selected) return;
      selected = next;
      appearance();
      fly(); // zoom ke organ, atau kembali ke framing tahap/overview saat fokus dilepas
    },
    setLabels(value) { showLabels = Boolean(value); },
    setXray(value) {
      if (disposed) return;
      xray = Boolean(value);
      appearance();
    },
    resetCamera() {
      if (!disposed) fly();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      for (const [event, listener] of Object.entries(listeners)) canvas.removeEventListener(event, listener);
      controls.removeEventListener('start', stopFlight);
      controls.dispose();
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      overlay.remove();
    },
  };
}

