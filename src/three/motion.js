import * as T from 'three';
import { bell } from './anatomy.js';

export const steps = [
  { ids: ['mulut', 'kelenjar_ludah'], target: [0, 7.53, .23], offset: [2.05, .48, 3.7], span: 2.45, duration: 5 },
  { ids: ['mulut', 'faring'], target: [0, 7.16, .03], offset: [3.3, .31, 2.55], span: 2.8, duration: 4.6 },
  { ids: ['esofagus'], target: [.05, 3.94, -.22], offset: [2.7, .65, 6.9], span: 5.65, duration: 5.5 },
  { ids: ['lambung'], target: [.77, .51, .09], offset: [1.25, .78, 5.8], span: 3.45, duration: 10 },
  { ids: ['duodenum', 'hati', 'kandung_empedu', 'pankreas'], target: [-.33, .37, .12], offset: [-.83, .65, 8], span: 4.2, duration: 8 },
  { ids: ['usus_halus'], target: [.02, -2.91, .48], offset: [.91, .56, 8], span: 4.55, duration: 10 },
  { ids: ['usus_besar'], target: [0, -3.64, .25], offset: [-.8, .62, 9], span: 5.22, duration: 12 },
  { ids: ['rektum_anus', 'usus_besar'], target: [.1, -5.87, .05], offset: [1.65, .43, 4.8], span: 2.98, duration: 8 },
];

const clamp = (x) => T.MathUtils.clamp(x, 0, 1);
const mix = T.MathUtils.lerp;
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const envelope = (t, start, end, fade = .05) =>
  smooth((t - start) / fade) * smooth((end - t) / fade);
const colors = {
  food: new T.Color('#D88B39'), chyme: new T.Color('#FBE0A3'),
  feces: new T.Color('#774527'), bile: new T.Color('#A6D34F'),
  juice: new T.Color('#FFF3D2'), saliva: new T.Color('#8FE2EE'),
  water: new T.Color('#68BDFF'), nutrient: ['#FFD36A', '#C9A9FF', '#77DDD5'].map((c) => new T.Color(c)),
};
const deformable = ['esophagus', 'stomach', 'small', 'colon', 'rectum'];
const animated = ['jaw', 'lowerTeeth', 'tongue', 'palate', 'epiglottis', 'gall', 'pylorus', 'internal', 'external'];

export function createMotion(scene, { paths, parts, silhouette }, reducedMotion) {
  const group = new T.Group();
  scene.add(group);
  const geometry = new T.SphereGeometry(1, 14, 10);
  const particles = Array.from({ length: 34 }, () => {
    const material = new T.MeshStandardMaterial({ roughness: .42, emissiveIntensity: .2 });
    const mesh = new T.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  });
  const rest = Object.fromEntries(animated.map((name) => [name, {
    position: parts[name].position.clone(), scale: parts[name].scale.clone(), pitch: parts[name].rotation.x,
  }]));
  const direction = new T.Vector3();
  const point = new T.Vector3();
  const radial = new T.Vector3();
  const forward = new T.Vector3(0, 0, 1);
  const up = new T.Vector3(0, 1, 0);
  const blended = new T.Color();
  const amplitude = reducedMotion ? .72 : 1;
  const duodenalLengths = paths.duodenum.getLengths(280);
  const papilla = duodenalLengths[120] / duodenalLengths[280];
  let used = 0;

  function particle(position, radius, color, stretch = 1, tangent) {
    if (radius < .004 || used >= particles.length) return;
    const mesh = particles[used++];
    mesh.visible = true;
    mesh.position.copy(position);
    mesh.material.color.copy(color);
    mesh.material.emissive.copy(color);
    mesh.scale.set(radius, radius, radius * stretch);
    if (tangent) mesh.quaternion.setFromUnitVectors(forward, tangent);
    else mesh.quaternion.identity();
  }

  function sample(name, u, radius, color, stretch = 1) {
    const path = paths[name];
    const distance = clamp(u);
    path.getPointAt(distance, point);
    path.getTangentAt(distance, direction);
    particle(point, radius, color, stretch, direction);
  }

  function secretion(names, t, count, radius, color) {
    const lengths = names.map((name) => paths[name].getLength());
    const total = lengths.reduce((sum, length) => sum + length, 0);
    for (let i = 0; i < count; i++) {
      const phase = t - i * .062;
      if (phase <= 0 || phase >= 1) continue;
      let distance = phase * total;
      let segment = 0;
      while (segment < lengths.length - 1 && distance > lengths[segment]) {
        distance -= lengths[segment++];
      }
      sample(names[segment], distance / lengths[segment], radius * envelope(phase, 0, 1, .07), color);
    }
  }

  function absorb(name, head, t, count, water = false) {
    const path = paths[name];
    for (let i = 0; i < count; i++) {
      const phase = (t + i / count) % 1;
      const u = head - (i % 6) * .019;
      if (u < 0 || u > 1) continue;
      path.getPointAt(u, point);
      path.getTangentAt(u, direction);
      radial.crossVectors(direction, forward);
      if (radial.lengthSq() < .01) radial.crossVectors(direction, up);
      radial.normalize().applyAxisAngle(direction, i * 2.4);
      point.addScaledVector(radial, phase * (water ? .52 : .42));
      particle(point, (water ? .042 : .033) * envelope(phase, 0, 1, .18),
        water ? colors.water : colors.nutrient[i % 3]);
    }
  }

  function render(index, t, idle) {
    used = 0;
    if (index === null) {
      silhouette.scale.z = 1 + (reducedMotion ? .006 : .018) * Math.sin(idle * 1.35);
    }
    if (index === 0) {
      const merge = smooth((t - .48) / .34);
      const chew = Math.sin(t * Math.PI * (reducedMotion ? 6 : 10)) ** 2 * (1 - merge) * amplitude;
      for (const name of ['jaw', 'lowerTeeth']) parts[name].position.y = rest[name].position.y - .1 * chew;
      parts.tongue.position.y = rest.tongue.position.y + .042 * chew;
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * .4;
        paths.oral.getPointAt(.25 + .19 * merge, point);
        point.x += Math.cos(angle) * .29 * (1 - merge);
        point.z += Math.sin(angle) * .14 * (1 - merge);
        point.y += .02 + .065 * chew;
        particle(point, .078 * (1 - merge), colors.food, 1.3);
      }
      sample('oral', .44, .146 * merge, colors.food);
      for (const side of [-1, 1]) {
        for (const gland of ['parotid', 'submandibular', 'sublingual']) {
          const phase = (t * 2.1 + (side > 0 ? .13 : 0)) % 1;
          secretion([gland + side], phase, 4, .033, colors.saliva);
        }
      }
    }
    if (index === 1) {
      const push = envelope(t, .04, .64, .17) * amplitude;
      parts.tongue.position.z = rest.tongue.position.z - .16 * push;
      parts.tongue.rotation.x = rest.tongue.pitch + .25 * push;
      parts.palate.rotation.x = rest.palate.pitch + .84 * envelope(t, .13, .83, .16) * amplitude;
      parts.palate.position.y = rest.palate.position.y + .12 * envelope(t, .13, .83, .16);
      parts.epiglottis.rotation.x = rest.epiglottis.pitch + 1.68 * envelope(t, .28, .9, .15) * amplitude;
      sample('swallow', smooth((t - .13) / .74), .12 * envelope(t, 0, 1), colors.food, 1.16);
    }
    if (index === 2) {
      const head = clamp((t - .07) / .76);
      const relax = envelope(t, .64, .94, .09);
      parts.esophagus.userData.reshape((u) => 1 - .52 * bell(u - head + .105, .043) *
        envelope(t, .07, .9) * amplitude + .31 * bell(1 - u, .06) * relax);
      if (t < .83) sample('esophagus', head, .108 * envelope(t, 0, .99), colors.food, 1.45);
      else sample('stomach', .14 * smooth((t - .83) / .17), .108 * envelope(t, 0, 1), colors.food);
    }
    if (index === 3) {
      const fill = envelope(t, .04, .78, .23);
      const wave = .24 + .7 * ((Math.max(0, t - .21) * 2.9) % 1);
      parts.stomach.userData.reshape((u) => 1 + amplitude * (.17 * fill * bell(u - .25, .21) -
        .31 * envelope(t, .19, .93, .12) * bell(u - wave, .078)));
      const opening = envelope(t, .78, .965, .028);
      parts.pylorus.scale.copy(rest.pylorus.scale).multiplyScalar(1 - .63 * opening);
      // Push into the closed antrum, then reflect toward the body.
      let transit = mix(.02, .91, smooth(t / .53));
      if (t >= .53) transit = mix(.91, .53, smooth((t - .53) / .21));
      if (t >= .74) transit = mix(.53, .97, smooth((t - .74) / .17));
      blended.copy(colors.food).lerp(colors.chyme, smooth((t - .19) / .51));
      for (let i = 0; i < 4; i++) {
        const u = clamp(transit - i * .055 + .023 * Math.sin(t * 24 + i));
        sample('stomach', u, (.14 - i * .015) * envelope(t, 0, .98, .09), blended, 1.45);
      }
      for (let i = 0; i < 3; i++) {
        const squirt = (t - .78 - i * .037) / .16;
        sample('duodenum', .33 * clamp(squirt), .083 * envelope(squirt, 0, 1, .18), colors.chyme, 1.6);
      }
    }
    if (index === 4) {
      const contraction = envelope(t, .13, .91, .19) * amplitude;
      parts.gall.scale.copy(rest.gall.scale).multiplyScalar(1 - .32 * contraction);
      // Both ducts end at the papilla. The mixed stream proceeds downstream.
      secretion(['cystic', 'commonBile'], (t - .14) * 2.62, 6, .061, colors.bile);
      secretion(['pancreaticDuct'], (t - .16) * 2.74, 6, .051, colors.juice);
      for (let i = 0; i < 6; i++) {
        const phase = t - i * .036;
        const u = phase < .53 ? papilla * smooth(phase / .53) : mix(papilla, 1, smooth((phase - .53) / .38));
        blended.copy(colors.chyme).lerp(i % 2 ? colors.bile : colors.juice, .29 * smooth((phase - .49) / .16));
        sample('duodenum', u, .09 * envelope(phase, 0, .93), blended, 1.55);
      }
    }
    if (index === 5) {
      const head = mix(.02, .99, t);
      const cadence = Math.PI * (reducedMotion ? 4 : 8) * t;
      parts.small.userData.reshape((u) => {
        const segmentation = (1 + Math.cos(u * Math.PI * 30) * Math.cos(cadence)) * .5;
        return 1 - amplitude * (.31 * segmentation * bell(u - head, .088) +
          .32 * bell(u - head + .065, .021));
      });
      for (let i = 0; i < 6; i++) {
        const phase = head - i * .028 + .007 * Math.sin(cadence + i);
        if (phase > 0) sample('small', phase, .087 * envelope(t, 0, 1), colors.chyme, 1.42);
      }
      absorb('small', head, t * 3, 21);
    }
    if (index === 6) {
      const head = t < .86 ? .69 * smooth((t - .12) / .7) : mix(.69, 1, smooth((t - .86) / .14));
      parts.colon.userData.reshape((u) => 1 - amplitude * bell(u - head, .08) *
        (.15 + .1 * Math.sin(u * 88 - t * (reducedMotion ? 17 : 29))));
      if (t < .12) sample('ileocecal', t / .12, .115 * envelope(t, 0, 1), colors.chyme, 1.4);
      else {
        blended.copy(colors.chyme).lerp(colors.feces, smooth(head / .74));
        const churn = Math.sin(t * (reducedMotion ? 23 : 43)) * .017 * envelope(t, .12, .79);
        for (let i = 0; i < 4; i++) {
          sample('colon', head + churn - i * .023, (.123 - i * .01) * envelope(t, 0, 1), blended, 1.45);
        }
        if (t < .79) absorb('colon', head, t * 3, 15, true);
      }
    }
    if (index === 7) {
      const distend = envelope(t, .09, .86, .22);
      parts.rectum.userData.reshape((u) => 1 + .52 * distend * amplitude * bell(u - .64, .31));
      for (const [name, start] of [['internal', .31], ['external', .55]]) {
        const dilation = 1 + .52 * envelope(t, start, .95, .11) * amplitude;
        parts[name].scale.copy(rest[name].scale).multiplyScalar(dilation);
      }
      for (let i = 0; i < 3; i++) {
        const phase = t - i * .075;
        const radius = (.148 - i * .014) * envelope(phase, 0, .87);
        if (phase < .13) sample('colon', mix(.88, 1, clamp(phase / .13)), radius, colors.feces, 1.5);
        else if (phase < .63) sample('rectum', smooth((phase - .13) / .5), radius, colors.feces, 1.5);
        else if (phase < .75) sample('anal', (phase - .63) / .12, radius * .8, colors.feces, 1.65);
        else sample('exit', (phase - .75) / .12, radius, colors.feces, 1.6);
      }
    }
    for (let i = used; i < particles.length; i++) particles[i].visible = false;
  }

  function reset(index) {
    const names = Object.keys(rest);
    for (const name of names) {
      parts[name].position.copy(rest[name].position);
      parts[name].scale.copy(rest[name].scale);
      parts[name].rotation.x = rest[name].pitch;
    }
    for (const name of deformable) parts[name].userData.reshape();
    silhouette.scale.z = 1;
    render(index, 0, 0);
  }

  return { render, reset };
}



