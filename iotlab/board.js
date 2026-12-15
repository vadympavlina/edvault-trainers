import { kinds, name, state, active, get } from './model.js';
import { picture, icon } from './art.js';
export const escapeText = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const field = document.querySelector('#field');
const scroll = field.parentNode;
const clamp = (n, a, b) => Math.min(Math.max(n, a), b);
let width, height, cardW, cardH, project, frame;
function pos(d) {
  const marginX = cardW / 2 + 9,
    marginY = cardH / 2 + 10;
  return [clamp(d.x * width, marginX, width - marginX), clamp(d.y * height, marginY, height - marginY)];
}
function move(n, d) {
  const [x, y] = pos(d);
  n.style.left = x + 'px';
  n.style.top = y + 'px';
}
function overlaps(d) {
  const [x, y] = pos(d);
  return project.devices.some((o) => {
    if (o === d) return false;
    const [a, b] = pos(o);
    return (
      Math.abs(a - x) < cardW * (o.id && d.id ? 1 : 0.925) + 4 &&
      Math.abs(b - y) < cardH * (o.id && d.id ? 1 : 0.9) + 4
    );
  });
}
function grid() {
  const cols = Math.max(2, Math.floor(width / (cardW + 22)));
  const rows = Math.ceil(project.devices.length / cols);
  return { cols, rows };
}
function arrange() {
  const { devices } = project;
  if (devices.length <= 5) {
    devices.forEach((d, i) => {
      d.x = i ? (i % 2 ? 0.215 : 0.785) : 0.5;
      d.y = i ? (i <= 2 ? 0.18 : 0.82) : 0.5;
    });
    return;
  }
  if (devices.length <= 7 && width >= 3 * (cardW + 22)) {
    devices.forEach((d, i) => {
      d.x = i ? (i % 2 ? 0.19 : 0.81) : 0.5;
      d.y = i ? [0.17, 0.5, 0.83][Math.floor((i - 1) / 2)] : 0.5;
    });
    return;
  }
  const { cols, rows } = grid();
  const order = devices.slice(1);
  order.splice(Math.floor(devices.length / 2), 0, devices[0]);
  order.forEach((d, i) => {
    const row = Math.floor(i / cols),
      size = Math.min(cols, devices.length - row * cols);
    d.x = ((i % cols) + 0.5) / size;
    d.y = (row + 0.5) / rows;
  });
}
function wire(d) {
  const [x, y] = pos(d),
    [a, b] = pos(project.devices[0]);
  return `M${x},${y} C${(x + a) / 2},${y} ${(x + a) / 2},${b} ${a},${b}`;
}
function lines(signal) {
  return `<svg class="wires" aria-hidden="true">${project.devices
    .filter((d) => d.link)
    .map((d) => {
      const lit = signal.includes(d.id);
      return `<g class="${lit ? 'lit' : ''}"><path id="wire${d.id}" d="${wire(d)}"/>${lit && !matchMedia('(prefers-reduced-motion: reduce)').matches ? `<circle r="6" visibility="hidden"><set attributeName="visibility" to="visible" begin="${kinds[d.t].sensor ? 0 : 0.45}s" dur=".5s"/><animateMotion begin="${kinds[d.t].sensor ? 0 : 0.45}s" dur=".5s" keyPoints="${kinds[d.t].sensor ? '0;1' : '1;0'}" keyTimes="0;1" calcMode="linear"><mpath href="#wire${d.id}"/></animateMotion></circle>` : ''}</g>`;
    })
    .join('')}</svg>`;
}
export function drawBoard(p, signal = [], align = false) {
  project = p;
  cancelAnimationFrame(frame);
  frame = 0;
  width = scroll.clientWidth;
  const compact = width < 510 || scroll.clientHeight < 465;
  field.classList.toggle('compact', compact);
  cardW = compact ? Math.min(134, Math.floor((width - 38) / 2)) : 158;
  cardH = compact ? 128 : 166;
  field.style.setProperty('--w', cardW + 'px');
  field.style.setProperty('--h', cardH + 'px');
  height = Math.max(
    scroll.clientHeight,
    p.devices.length <= 5 || (p.devices.length <= 7 && width >= 3 * (cardW + 22))
      ? cardH * 3 + (compact ? 6 : 36)
      : grid().rows * (cardH + 28),
  );
  field.style.height = height + 'px';
  if (align || p.devices.some(overlaps)) arrange();
  field.innerHTML = lines(signal);
  for (const d of p.devices) {
    const n = document.createElement('div'),
      on = active(d),
      label = escapeText(name(p, d));
    n.className =
      'node' +
      (!d.id ? ' hub' : d.link ? (on ? ' active' : '') : ' offline') +
      (signal.includes(d.id) || (!d.id && signal.length) ? ' pulse' : '');
    n.id = 'node' + d.id;
    n.dataset.id = d.id;
    n.dataset.kind = d.t;
    n.style.setProperty('--tile', colors[d.t]);
    n.innerHTML =
      `<button class="face" data-action="info" data-id="${d.id}" aria-label="Налаштувати · ${label}" title="${label} · Налаштування">${d.id ? '<i class="dot"></i>' + icon('more') : ''}${picture(d.t, on)}<b>${label}</b></button>` +
      (d.id
        ? `<button class="state" data-action="switch" data-id="${d.id}" aria-label="${label} · ${d.link ? state(d) : 'Під’єднати'}" title="${d.link ? 'Змінити стан' : 'Під’єднати до хаба'}">${d.link ? state(d) : 'Під’єднати'}${icon(d.link ? 'refresh' : 'plus')}</button>`
        : '');
    field.append(n);
    move(n, d);
  }
}
export const colors = [
  '#ebe6ff',
  '#ffe5dd',
  '#fff1bc',
  '#d4efff',
  '#ffefbc',
  '#d6efff',
  '#ffe0df',
  '#d5f6e9',
  '#dcf8ef',
  '#ffe5ca',
  '#e0ebff',
  '#cceefa',
  '#d6f2ff',
  '#eee5ff',
  '#ffe4ee',
  '#ffdfd1',
  '#ede1ff',
  '#d6f5e6',
  '#e0f5ff',
];
export function bindBoard({ commit, add }) {
  field.ondragover = (e) => e.preventDefault();
  field.ondrop = (e) => {
    e.preventDefault();
    const v = e.dataTransfer.getData('iot'),
      box = field.getBoundingClientRect();
    if (/^\d+$/.test(v) && kinds[+v] && +v !== 8)
      add(+v, (e.clientX - box.left) / width, (e.clientY - box.top) / height);
  };
  let drag,
    ignoreClick = false;
  field.addEventListener(
    'click',
    (e) => {
      if (ignoreClick) {
        e.stopPropagation();
        ignoreClick = false;
      }
    },
    true,
  );
  field.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    ignoreClick = false;
    const btn = e.target.closest('.face');
    if (!btn) return;
    const node = btn.parentNode,
      d = get(project, +node.dataset.id);
    drag = { d, node, start: pos(d), from: [d.x, d.y], x: e.clientX, y: e.clientY, id: e.pointerId };
    btn.setPointerCapture(e.pointerId);
  };
  field.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { d, node, start, x, y } = drag;
    if (!drag.moved && Math.hypot(e.clientX - x, e.clientY - y) < 6) return;
    drag.moved = true;
    node.classList.add('drag');
    d.x = clamp((start[0] + e.clientX - x) / width, 0, 1);
    d.y = clamp((start[1] + e.clientY - y) / height, 0, 1);
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!drag) return;
        move(node, d);
        project.devices
          .filter((o) => o.link && (!d.id || d === o))
          .forEach((o) => document.getElementById('wire' + o.id).setAttribute('d', wire(o)));
      });
  };
  field.onpointerup = field.onpointercancel = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { d, from, moved } = drag;
    drag = null;
    if (!moved) return;
    ignoreClick = true;
    const invalid = e.type === 'pointercancel' || overlaps(d);
    if (invalid) [d.x, d.y] = from;
    commit(invalid ? 'Залиште трохи місця між картками.' : '');
  };
}
