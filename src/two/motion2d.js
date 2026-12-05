import { STEPS } from './geometry2d.js';

const TAU = Math.PI * 2;
const colors = {
  bolus: '#c18c5c', chyme: '#ffe1a8', feces: '#80543d', bile: '#a4c454',
  pancreatic: '#89d2cd', saliva: '#b4dce9', water: '#74bae8',
  nutrients: ['#f2a43b', '#dc6fa6', '#90ab57'],
};

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (start, end, fraction) => start + (end - start) * fraction;
const between = (t, start, end) => clamp((t - start) / (end - start));
const smooth = (a, b, t) => {
  const p = between(t, a, b);
  return p * p * (3 - 2 * p);
};
const envelope = (t, start, end, feather = .04) => smooth(start, start + feather, t) * (1 - smooth(end - feather, end, t));
const pulse = (t, center, width) => 1 - smooth(0, width, Math.abs(t - center));
const wrap = value => ((value % 1) + 1) % 1;
const round = value => Math.round(value * 100) / 100;
const rgb = (a, b, t) => {
  const from = Number.parseInt(a.slice(1), 16);
  const to = Number.parseInt(b.slice(1), 16);
  const channel = shift => Math.round(lerp((from >> shift) & 255, (to >> shift) & 255, t));
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
};

// Sample browser SVG geometry once. Frames interpolate the cache, including tangents,
// so fast particle layers never have to measure the live SVG or trigger layout.
function sampleRoute(path, spacing = 2) {
  const length = path.getTotalLength();
  const count = Math.max(2, Math.ceil(length / spacing));
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const point = path.getPointAtLength(i / count * length);
    return [point.x, point.y];
  });
  return { length, points };
}

function at(route, progress, normal = 0) {
  const { points } = route;
  const t = clamp(progress) * (points.length - 1);
  const i = Math.min(Math.floor(t), points.length - 2);
  const [x0, y0] = points[i];
  const [x1, y1] = points[i + 1];
  const [left, top] = points[Math.max(0, i - 1)];
  const [right, bottom] = points[Math.min(i + 2, points.length - 1)];
  const dx = right - left;
  const dy = bottom - top;
  const size = Math.hypot(dx, dy) || 1;
  return {
    x: lerp(x0, x1, t - i) - normal * dy / size,
    y: lerp(y0, y1, t - i) + normal * dx / size,
    angle: Math.atan2(dy, dx) * 180 / Math.PI,
  };
}

function place(node, { x, y, angle = 0 }, opacity, sx = 1, sy = sx, color) {
  node.setAttribute('opacity', round(opacity));
  if (opacity < .005) return;
  node.setAttribute('transform', `translate(${round(x)} ${round(y)}) rotate(${round(angle)}) scale(${round(sx)} ${round(sy)})`);
  if (color) node.setAttribute('color', color);
}

const activeEffects = [
  ['oralPieces', 'oralBolus', 'saliva'],
  ['swallowBolus', 'pharyngealBolus', 'swallowExit'],
  ['esophagealBolus', 'esophagealWave'],
  ['gastricContents', 'gastricWave', 'gastricSquirt', 'gastricExit'],
  ['bileDrops', 'pancreaticDrops', 'duodenalChyme', 'ampullaMix'],
  ['bowelChyme', 'segments', 'bowelWave', 'nutrients', 'villusAbsorption'],
  ['colonContents', 'haustralWave', 'water', 'ilealChyme'],
  ['sigmoidStool', 'rectalStool'],
];

export function createMotion(svg) {
  const routes = Object.fromEntries(Array.from(svg.querySelectorAll('[data-route]'), node => [node.dataset.route, sampleRoute(node)]));
  const effects = Object.fromEntries(Array.from(svg.querySelectorAll('[data-effect]'), node => [node.dataset.effect, node]));
  const sprites = Object.fromEntries(Object.entries(effects).map(([key, node]) => [key, Array.from(node.children)]));
  const moving = Object.fromEntries(Array.from(svg.querySelectorAll('[data-move]'), node => [node.dataset.move, node]));
  const defaults = Object.values(moving).flatMap(node => ['transform', 'd', 'opacity'].map(attr => [node, attr, node.getAttribute(attr)]));
  const gastricContour = sampleRoute(moving.stomachWall, 3.1).points.slice(0, -1);
  const overviewRoutes = ['swallow', 'esophagus', 'gastric', 'duodenum', 'bowel', 'colon', 'rectum'];
  const overviewRanges = [[0, .81], [.03, 1], [0, 1], [0, 1], [0, 1], [.017, 1], [0, 1]];
  const overviewLength = overviewRoutes.reduce((total, key, i) => total + routes[key].length * (overviewRanges[i][1] - overviewRanges[i][0]), 0);
  let currentStep;

  const locate = (route, p, offset) => at(routes[route], p, offset);
  const move = (key, transform) => moving[key].setAttribute('transform', transform);
  const draw = (layer, render) => sprites[layer].forEach((node, i) => place(node, ...render(i)));

  function activate(step) {
    currentStep = step;
    const visible = activeEffects[step] ?? ['overviewBolus'];
    for (const [key, node] of Object.entries(effects)) {
      node.setAttribute('visibility', visible.includes(key) ? 'visible' : 'hidden');
    }
    for (const [node, attr, value] of defaults) {
      if (value === null) node.removeAttribute(attr);
      else node.setAttribute(attr, value);
    }
  }

  function chew(t, amplitude) {
    const chewing = (.5 - .5 * Math.cos(TAU * t * 5)) * envelope(t, 0, .75) * amplitude;
    move('jaw', `rotate(${round(-7 * chewing)} 294 153)`);
    move('tongue', `translate(${round(chewing * 1.4)} ${round(-chewing * 1.5)})`);
    draw('oralPieces', i => {
      const merge = smooth(.47, .77, t);
      const breakup = smooth(.13, .4, t);
      const p = .16 + i * .047 + Math.sin(t * TAU * 5 + i) * .027 * amplitude;
      const loc = locate('oral', lerp(p, .51, merge), (i % 3 - 1) * (3.5 - 2 * merge) + chewing);
      loc.angle += (i * 21 + t * 50) * amplitude;
      const visibility = envelope(t, .025 + i * .024, .77, .10);
      return [loc, visibility, (.57 - i * .035) * (1 - .3 * breakup), (.45 - i * .025) * (1 - .3 * breakup), colors.bolus];
    });
    draw('oralBolus', () => [locate('oral', .49 + smooth(.71, .95, t) * .13), envelope(t, .57, .99, .13), .85, .64, colors.bolus]);
    draw('saliva', i => {
      const route = ['parotid', 'submandibular', 'sublingual'][i % 3];
      const phase = wrap(t * 2 + Math.floor(i / 3) / 3 + (i % 3) * .08);
      return [locate(route, phase), envelope(phase, 0, 1, .14) * envelope(t, .07, .85, .08), .38, .49, colors.saliva];
    });
  }

  function swallow(t, amplitude) {
    const thrust = pulse(t, .27, .25) * amplitude;
    const closure = Math.max(.85, amplitude);
    const palate = envelope(t, .22, .65, .13) * closure;
    const epiglottis = envelope(t, .34, .73, .11) * closure;
    const opening = envelope(t, .46, .85, .14) * amplitude;
    move('tongue', `translate(${round(thrust * 4.9)} ${round(-thrust * 3.7)}) rotate(${round(-4 * thrust)} 248 146)`);
    move('palate', `rotate(${round(-48 * palate)} 282 125)`);
    move('epiglottis', `rotate(${round(74 * epiglottis)} 302 183)`);
    move('ues', `translate(315 207) scale(${round(1 + opening * .54)} 1) translate(-315 -207)`);
    const p = lerp(.1, 1, smooth(.085, .89, t));
    const loc = locate('swallow', p);
    const opacity = envelope(t, .02, .97, .08);
    // Put each stretch in its own clickable, dimmable anatomical layer.
    const oral = 1 - smooth(.37, .44, p);
    const esophageal = smooth(.72, .79, p);
    draw('swallowBolus', () => [loc, opacity * oral, .78, .54, colors.bolus]);
    draw('pharyngealBolus', () => [loc, opacity * (1 - oral) * (1 - esophageal), .78, .56, colors.bolus]);
    draw('swallowExit', () => [loc, opacity * esophageal, .8, .52, colors.bolus]);
  }

  function esophagus(t, amplitude) {
    const p = lerp(.035, 1, smooth(.07, .92, t));
    const open = envelope(t, .53, .94, .16) * amplitude;
    move('les', `translate(329 360) rotate(-27) scale(${round(1 + open * .62)} 1)`);
    draw('esophagealBolus', () => [locate('esophagus', p), envelope(t, .025, .97, .09), 1, .66, colors.bolus]);
    draw('esophagealWave', () => [locate('esophagus', p - .12), envelope(t, .18, .93, .12) * amplitude, .95, .68]);
  }

  function gastric(t, amplitude) {
    const relaxation = pulse(t, .19, .23) * amplitude;
    const mixing = smooth(.17, .79, t);
    const retropulsion = pulse(t, .67, .15);
    const waves = [0, 1].map(i => {
      const phase = between(t, .2 + i * .26, .6 + i * .27);
      return { loc: locate('gastric', .47 + phase * .5), power: Math.sin(Math.PI * phase) * amplitude };
    });
    // Move both gastric margins inwards around the local wave, with a broader
    // outward displacement across the proximal fundus during accommodation.
    const outline = gastricContour.map(([x, y]) => {
      const fundus = Math.max(0, 1 - Math.hypot((x - 402) / 48, (y - 348) / 56));
      let px = x + (x - 373) * .115 * fundus * relaxation;
      let py = y - 6 * fundus * relaxation;
      for (const { loc, power } of waves) {
        const dx = loc.x - x;
        const dy = loc.y - y;
        const influence = Math.exp(-(dx * dx / 245 + dy * dy / 560)) * power;
        px += dx * influence * .32;
        py += dy * influence * .48;
      }
      return [round(px), round(py)];
    });
    const midpoint = ([x, y], [nx, ny]) => `${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
    const start = midpoint(outline.at(-1), outline[0]);
    const outlineCommands = outline.map(([x, y], i) => `Q${x} ${y} ${midpoint(outline[i], outline[(i + 1) % outline.length])}`);
    moving.stomachWall.setAttribute('d', `M${start}${outlineCommands.join('')}Z`);
    moving.gastricMix.setAttribute('opacity', round(mixing * envelope(t, .18, 1, .08)));
    move('gastricMix', `rotate(${round(Math.sin(t * TAU * 3) * 3.4 * amplitude)} 374 424)`);
    const opening = (pulse(t, .80, .048) + pulse(t, .91, .055)) * amplitude;
    move('pylorus', `translate(310 417) scale(1 ${round(1 + opening * .55)})`);
    draw('gastricWave', i => [waves[i].loc, waves[i].power * .56, 1.05, 1.21]);
    draw('gastricContents', i => {
      const visible = envelope(t, .025 + i * .009, 1, .09);
      const p = .07 + smooth(.08, .73, t) * .65 + (i % 7) * .039 - retropulsion * (i < 9 ? .38 : .13);
      const loop = t * TAU * 2.6 + i * 1.7;
      const offset = (Math.sin(loop) * (3.8 + i % 4) + (i % 3 - 1) * 2.5) * amplitude;
      const loc = locate('gastric', p, offset);
      loc.angle += Math.sin(loop) * 35 * amplitude;
      return [loc, visible, (.74 - i % 4 * .08) * (1 - .34 * mixing), .93 - i % 5 * .1, rgb(colors.bolus, colors.chyme, mixing)];
    });
    function squirt(i, exit) {
      const p = between(t, .775 + i * .043, .905 + i * .032);
      return [
        locate('emptying', p, (i - 1) * 1.5),
        envelope(p, 0, 1, .14) * (exit ? smooth(.42, .53, p) : 1 - smooth(.42, .53, p)),
        .63, .47, colors.chyme,
      ];
    }
    draw('gastricSquirt', i => squirt(i, false));
    draw('gastricExit', i => squirt(i, true));
  }

  function secretions(t, amplitude) {
    const squeeze = Math.pow(Math.sin(Math.PI * smooth(.06, .84, t)), 2) * amplitude;
    move('gallbladder', `translate(261 382) scale(${round(1 - squeeze * .25)} ${round(1 - squeeze * .14)}) translate(-261 -382)`);
    function fluid(i, route, color, frequency) {
      const p = wrap(t * frequency - i / (route === 'bile' ? 7 : 8));
      return [locate(route, p), envelope(p, 0, 1, .12) * envelope(t, .1, .96, .12), route === 'bile' ? .77 : .59, .7, color];
    }
    draw('bileDrops', i => fluid(i, 'bile', colors.bile, 1.65));
    draw('pancreaticDrops', i => fluid(i, 'pancreatic', colors.pancreatic, 1.35));
    draw('ampullaMix', i => {
      const p = wrap(t * 1.9 - i * .114);
      return [locate('ampulla', p, (i % 3 - 1) * 2.35 * smooth(0, 1, p) * amplitude), envelope(p, 0, 1, .16) * envelope(t, .23, .97, .11), .71, .71, i % 2 ? colors.bile : colors.pancreatic];
    });
    draw('duodenalChyme', i => {
      const p = wrap(t * 1.24 - i * .19);
      return [locate('duodenum', p, (i % 3 - 1) * 3.1 * amplitude), envelope(p, 0, 1, .13) * envelope(t, .04, 1, .06), .74, .6, rgb(colors.chyme, '#e3cc86', smooth(.40, .82, p))];
    });
  }

  function smallIntestine(t, amplitude) {
    const leading = smooth(.045, .96, t);
    draw('bowelChyme', i => {
      const p = wrap(t * 1.05 + i / 17);
      const local = p + .007 * Math.sin(t * TAU * 4 + i) * amplitude;
      return [
        locate('bowel', local, (i % 3 - 1) * 3 * amplitude),
        envelope(p, 0, 1, .025) * envelope(t, .01, 1, .05),
        .71 - i % 4 * .077, .63, colors.chyme,
      ];
    });
    draw('segments', i => {
      const contraction = Math.pow(.5 + .5 * Math.cos(t * TAU * 3.1 + i * Math.PI), 2);
      return [locate('bowel', .12 + i * .115), contraction * envelope(t, .05, .94, .1) * amplitude, 1, .88 + contraction * .14];
    });
    draw('bowelWave', () => [locate('bowel', leading), envelope(t, .15, .98, .16) * amplitude, 1.24, .99]);
    draw('nutrients', i => {
      const p = wrap(t * 2.3 - (i % 7) / 7 + i * .035);
      const site = [.108, .225, .36, .5, .61, .73, .875][i % 7];
      const side = i % 2 ? -1 : 1;
      const outward = (2 + smooth(0, 1, p) * 14) * side;
      return [
        locate('bowel', site + Math.floor(i / 7) * .014 + p * .014, outward),
        envelope(p, 0, 1, .14) * envelope(t, .15, .98, .09), .68, .68, colors.nutrients[i % 3],
      ];
    });
    draw('villusAbsorption', i => {
      const p = wrap(t * 1.88 - i / 9);
      const isFat = i % 3 === 2;
      const isRight = i >= 6;
      const route = isFat ? 'lacteal' : 'capillary';
      const entry = isFat ? .90 : isRight ? .60 : .38;
      const loc = locate(route, lerp(entry, isFat ? 0 : .91, between(p, .45, 1)));
      const start = isFat ? { x: 482, y: 574 } : isRight ? { x: 497, y: 589 } : { x: 450, y: 578 };
      const crossing = smooth(0, .47, p);
      loc.x = lerp(start.x, loc.x, crossing);
      loc.y = lerp(start.y, loc.y, crossing);
      return [loc, envelope(p, 0, 1, .085), .88, .88, colors.nutrients[i % 3]];
    });
  }

  function largeIntestine(t, amplitude) {
    const massMovement = smooth(.55, .96, t);
    draw('ilealChyme', i => {
      const p = between(t, .02 + i * .054, .25 + i * .051);
      return [locate('ileocecal', p, i % 2 * 2), envelope(p, 0, 1, .10), .77, .64, colors.chyme];
    });
    draw('colonContents', i => {
      const leading = i < 5;
      const churn = Math.sin(t * TAU * 3 + i * .83) * .011 * amplitude;
      const start = i % 5 * (leading ? .026 : .046);
      const progress = .047 + start + smooth(.18, .54, t) * (leading ? .21 : .075) + massMovement * (leading ? .60 : .35) + churn;
      const firm = smooth(.26, .82, t);
      return [
        locate('colon', progress, (i % 3 - 1) * (4 - firm * 2.5) * amplitude),
        envelope(t, .09 + i * .018, 1, .095),
        (.82 + firm * (leading ? .18 : -.32)) * (1 - i % 4 * .09),
        .65 + firm * .28, rgb('#e3b57b', colors.feces, firm),
      ];
    });
    draw('haustralWave', i => {
      const loc = locate('colon', .07 + i * .143 + massMovement * .44);
      const churn = (.5 + .5 * Math.sin(t * TAU * 3.05 + i * 1.26)) * (1 - massMovement);
      return [loc, (churn * .75 + massMovement * .65) * envelope(t, .12, 1, .1) * amplitude, 1.15, 1.26];
    });
    draw('water', i => {
      const p = wrap(t * 2.55 + i / 12);
      const location = .08 + (i % 6) * .062 + Math.floor(i / 6) * .055;
      const loc = locate('colon', location, (i % 2 ? -1 : 1) * (5 + 21 * p));
      loc.angle = 26 * (i % 2 ? -1 : 1);
      return [loc, envelope(p, 0, 1, .14) * envelope(t, .21, .79, .12), .78, .89, colors.water];
    });
  }

  function defecation(t, amplitude) {
    const entry = smooth(.055, .43, t);
    const descent = smooth(.55, .95, t);
    const stretch = smooth(.16, .45, t) * (1 - smooth(.56, .77, t)) * amplitude;
    const internal = envelope(t, .31, .88, .15) * amplitude;
    const external = envelope(t, .50, .96, .15) * amplitude;
    move('rectalWall', `translate(332 702) scale(${round(1 + stretch * .34)} ${round(1 + stretch * .06)}) translate(-332 -702)`);
    move('innerSphincter', `translate(332 708) scale(${round(1 + internal * .7)} 1)`);
    move('outerSphincter', `translate(331 720) scale(${round(1 + external * .64)} 1)`);
    const position = t <= .55 ? locate('rectalEntry', entry) : locate('rectum', .34 + descent * .66);
    const show = envelope(t, .025, 1, .09);
    const inRectum = smooth(.52, .68, entry);
    draw('sigmoidStool', () => [position, show * (1 - inRectum), 1.24, .82, colors.feces]);
    draw('rectalStool', () => [position, show * inRectum, 1.28 + stretch * .12, .92, colors.feces]);
  }

  function overview(t, amplitude) {
    let remaining = t * overviewLength;
    let i = 0;
    for (; i < overviewRoutes.length - 1; i++) {
      const [start, end] = overviewRanges[i];
      const length = routes[overviewRoutes[i]].length * (end - start);
      if (remaining <= length) break;
      remaining -= length;
    }
    const route = overviewRoutes[i];
    const loc = locate(route, overviewRanges[i][0] + remaining / routes[route].length);
    draw('overviewBolus', () => [loc, .48 * envelope(t, 0, 1, .025), .78, .62, i < 3 ? colors.bolus : i < 5 ? colors.chyme : colors.feces]);
    const breath = Math.sin(t * TAU * 6) * amplitude;
    move('les', `translate(329 ${round(360 + breath * .75)}) rotate(-27)`);
  }

  const animate = [chew, swallow, esophagus, gastric, secretions, smallIntestine, largeIntestine, defecation];
  const drawFrame = (step, elapsed, reducedMotion, showOverviewBolus) => {
    if (currentStep !== step) activate(step);
    const duration = STEPS[step]?.duration ?? 28000;
    const t = (elapsed % duration) / duration;
    (animate[step] ?? overview)(t, reducedMotion ? .5 : 1);
    if (step === null) effects.overviewBolus.setAttribute('visibility', showOverviewBolus ? 'visible' : 'hidden');
  };
  drawFrame.reset = () => activate(null);
  return drawFrame;
}
