import { FRAME, ORGANS, STEPS } from './geometry2d.js';
import { clamp, lerp } from './motion2d.js';

export function framing(step, selected, aspect) {
  const bounds = ORGANS[selected]?.bounds ?? STEPS[step]?.bounds;
  if (!bounds) return fit(FRAME, aspect);
  const [left, top, right, bottom] = bounds;
  const width = Math.max((right - left) * 1.22, selected ? 155 : 180);
  const height = Math.max((bottom - top) * (selected ? 1.23 : 1.38), selected ? 132 : 160);
  const centerY = (top + bottom) / 2 + (selected ? 0 : height * .035);
  return fit([(left + right - width) / 2, centerY - height / 2, width, height], aspect);
}

export function fit([x, y, w, h], aspect) {
  const width = Math.max(w, h * aspect);
  const height = Math.max(h, w / aspect);
  return [x + (w - width) / 2, y + (h - height) / 2, width, height];
}

export function zoomAt([x, y, w, h], from, to, factor, aspect) {
  const min = Math.max(48, 48 * aspect);
  const max = Math.max(1040, 1120 * aspect);
  const width = clamp(w * factor, min, max);
  const height = width / aspect;
  return [x + from.x * w - to.x * width, y + from.y * h - to.y * height, width, height];
}

export function easeCamera(from, to, progress) {
  if (progress <= 0) return from;
  if (progress >= 1) return to;
  const t = progress < .5 ? 4 * progress ** 3 : 1 - ((-2 * progress + 2) ** 3) / 2;
  return from.map((coordinate, i) => lerp(coordinate, to[i], t));
}

export function layoutLabels(view, size, controls, nodes, visible, activeId, step) {
  const [vx, vy, width, height] = view;
  const sx = size.width / width;
  const sy = size.height / height;
  const bySide = { '-1': [], 1: [] };
  for (const [id, node] of Object.entries(nodes)) {
    const organ = ORGANS[id];
    const [worldX, worldY] = step === 7 && id === 'usus_besar' && activeId !== id ? [398, 622] : organ.anchor;
    const anchorX = (worldX - vx) * sx;
    const anchorY = (worldY - vy) * sy;
    const shown = visible.has(id) && anchorX > -5 && anchorX < size.width + 5 && anchorY > -5 && anchorY < size.height + 5;
    node.button.style.visibility = shown ? 'visible' : 'hidden';
    node.leader.style.visibility = shown ? 'visible' : 'hidden';
    if (!shown) continue;
    const { side, dy } = organ;
    const edgeX = (organ.bounds[side < 0 ? 0 : 2] - vx) * sx;
    const rail = ((side < 0 ? 177 : 459) - vx) * sx;
    const gap = activeId === id ? 13 : 10;
    const [w, h] = node.size;
    const center = side < 0
      ? Math.min(rail, edgeX - gap, anchorX - 22) - w / 2
      : Math.max(rail, edgeX + gap, anchorX + 22) + w / 2;
    const x = clamp(center, w / 2 + 5, size.width - w / 2 - 5);
    const minY = x + w / 2 < controls.left ? h / 2 + 7 : Math.max(h / 2 + 7, controls.bottom + h / 2 + 4);
    const maxY = size.height - h / 2 - 7;
    const offset = clamp(dy * sy, -24, 24);
    bySide[side].push({ node, x, y: clamp(anchorY + offset, Math.min(minY, maxY), maxY), anchorX, anchorY, h, w, side, minY, maxY });
  }
  for (const labels of Object.values(bySide)) {
    labels.sort((a, b) => a.y - b.y);
    labels.forEach((label, i) => {
      if (i === 0) return;
      const above = labels[i - 1];
      label.y = Math.max(label.y, above.y + (above.h + label.h) / 2 + 4);
    });
    for (let i = labels.length - 1; i >= 0; i--) {
      const label = labels[i];
      const below = labels[i + 1];
      const ceiling = below ? below.y - (below.h + label.h) / 2 - 4 : label.maxY;
      label.y = Math.max(Math.min(label.minY, label.maxY), Math.min(label.y, ceiling));
      const connection = label.x - label.side * label.w / 2;
      const elbow = lerp(connection, label.anchorX, .33);
      label.node.button.style.transform = `translate3d(${label.x - label.w / 2}px, ${label.y - label.h / 2}px, 0)`;
      label.node.leader.setAttribute('d', `M${connection} ${label.y} H${elbow} L${label.anchorX} ${label.anchorY}`);
    }
  }
}
