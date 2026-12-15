import { layout, place, point, locate, center, roomOf, rooms, nearest } from './rooms.js';
import { name, kinds, state, active, get } from './model.js';
import { icon, picture } from './art.js';
import { escapeText as esc } from './board.js';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'),
  root = $('#home'),
  markerLayer = $('#markers'),
  still = $('#still'),
  room = $('#room');
const baseAngle = -0.135,
  elevation = 0.88;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const options = () => rooms.map((label, i) => `<option value="${i}">${label}</option>`).join('');
const tool = (key, title, symbol) =>
  `<button data-tool="${key}" title="${title}" aria-label="${title}">${icon(symbol)}</button>`;
const describe = (d) => (d.link ? state(d) : 'Під’єднати');
export function home({ commit, add, handle, show }) {
  let evening = false,
    scene,
    loading = false,
    project,
    devices = [],
    selected,
    placing,
    focused = -1,
    angle = baseAngle,
    zoom = 1;
  let view,
    signal = [],
    timer,
    drag,
    pinch,
    raf,
    pan = [0, 0];
  const touches = new Map();
  room.innerHTML = '<option value="-1">Увесь дім</option>' + options();
  function fallback() {
    scene?.destroy();
    scene = null;
    setPins(true);
    root.dataset.renderer = 'plan';
    angle = baseAngle;
    if (!root.hidden) refresh();
  }
  async function init() {
    if (loading) return;
    loading = true;
    root.dataset.renderer = 'loading';
    try {
      const canvas = $('#stage canvas');
      if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }))
        return fallback();
      const { diorama } = await import('./diorama.js');
      scene = diorama(canvas, fallback);
      if (!scene) return fallback();
      root.dataset.renderer = '3d';
      scene.visible(!root.hidden);
      scene.light(evening);
      if (!root.hidden) refresh();
    } catch {
      fallback();
    }
  }
  // Both renderers use the same orthographic camera, including floor hit testing.
  function projectPoint(x, z, y = 0) {
    const {
      width,
      height,
      target: [cx, cy, cz],
      scale,
    } = view;
    const s = Math.sin(angle),
      c = Math.cos(angle);
    return [
      width / 2 + ((x - cx) * c - (z - cz) * s) * scale,
      height / 2 + ((s * (x - cx) + c * (z - cz)) * Math.sin(elevation) + (cy - y) * Math.cos(elevation)) * scale,
    ];
  }
  function floor(clientX, clientY) {
    const {
        width,
        height,
        target: [cx, cy, cz],
        scale,
      } = view,
      rect = stage.getBoundingClientRect();
    const u = (clientX - rect.left - width / 2) / scale;
    const v = ((clientY - rect.top - height / 2) / scale - cy * Math.cos(elevation)) / Math.sin(elevation);
    return [cx + u * Math.cos(angle) + v * Math.sin(angle), cz - u * Math.sin(angle) + v * Math.cos(angle)];
  }
  function pinPoint(d) {
    const [x, z] = point(d.spot);
    const [px, py] = projectPoint(x, z, Math.min(1.6, scene?.height(d.spot) ?? 0));
    const tall = [1, 4, 5, 7, 9, 13, 16].includes(d.t);
    const offset = tall ? clamp(view.scale * 0.79, 26, 62) : clamp(view.scale * 0.4, 10, 30);
    return [
      px + (px > view.width * 0.66 ? -offset : offset),
      py - clamp(view.scale * (tall ? 1.36 : 1.04), 30, 110),
    ];
  }
  function paintView() {
    if (root.hidden || !stage.clientWidth) return;
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const [cx, cz] = center(focused),
      tight = focused >= 0;
    const scale = Math.min((width - 8) / (tight ? 7.7 : 14.6), (height - 8) / (tight ? 6.8 : 11.7)) * zoom;
    view = { width, height, angle, scale, elevation, target: [cx + pan[0], 0.65, cz + pan[1]] };
    if (scene) scene.view(view);
    else {
      const [x, y] = projectPoint(0, 0, 0.65);
      still.style.cssText = `width:${(1400 * scale) / 94}px;height:${(1180 * scale) / 94}px;left:${x}px;top:${y}px`;
    }
    const placed = [];
    const captions = [];
    const sorted = devices.slice().sort((a, b) => (b.id === selected) - (a.id === selected));
    for (const d of sorted) {
      const el = $('#pin' + d.id),
        [x, y] = pinPoint(d);
      const [floorX, floorY] = projectPoint(...point(d.spot));
      el.hidden =
        (x < 0 || x > width || y < 0 || y > height) &&
        (floorX < 0 || floorX > width || floorY < 0 || floorY > height);
      if (el.hidden) continue;
      let a = clamp(x, 20, width - 20),
        b = clamp(y, 22, height - 22);
      for (let i = 0; i < 72 && placed.some(([u, v]) => Math.hypot(a - u, b - v) < 38); i++) {
        const r = 39 + Math.floor(i / 9) * 28;
        a = clamp(x + Math.cos(i * 2.4) * r, 20, width - 20);
        b = clamp(y + Math.sin(i * 2.4) * r, 22, height - 22);
      }
      placed.push([a, b]);
      el.style.transform = `translate(${a - 21}px,${b - 21}px)`;
      const [fx, fy] = projectPoint(...point(d.spot), scene?.height(d.spot) ?? 0);
      const caption = el.querySelector('small');
      caption.hidden = true;
      if (d.id === selected || signal.includes(d.id) || kinds[d.t].range || (devices.length <= 5 && width >= 540))
        captions.push({ caption, a, b });
      const line = el.querySelector('i');
      line.style.height = Math.hypot(fx - a, fy - b) + 'px';
      line.style.transform = 'rotate(' + Math.atan2(a - fx, fy - b) + 'rad)';
    }
    // Keep readouts out of the way of draggable pins, even after a camera move.
    const labels = [];
    for (const { caption, a, b } of captions) {
      const size = caption.textContent.length * 6.6 + 16;
      for (const [dx, dy] of [
        [0, -33],
        [a < width / 2 ? -1 : 1, 0],
        [a < width / 2 ? 1 : -1, 0],
        [0, 34],
      ]) {
        const cx = clamp(a + dx * (size / 2 + 23), size / 2 + 4, width - size / 2 - 4),
          cy = b + dy;
        if (
          cy < 12 ||
          cy > height - 12 ||
          placed.some(([x, y]) => Math.abs(cy - y) < 31 && Math.abs(cx - x) < size / 2 + 21)
        )
          continue;
        if (labels.some(([x, y, w]) => Math.abs(cy - y) < 23 && Math.abs(cx - x) < (size + w) / 2)) continue;
        labels.push([cx, cy, size]);
        caption.hidden = false;
        caption.style.left = 21 + cx - a + 'px';
        caption.style.top = 21 + cy - b + 'px';
        break;
      }
    }
    effects();
  }
  function invalidate() {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        paintView();
      });
  }
  function effects() {
    let html = '';
    for (const d of devices) {
      const [x, y] = projectPoint(...point(d.spot), scene?.height(d.spot) ?? 0);
      if (d.link && active(d)) {
        html += `<div class="fx fx${d.t}" data-effect="${d.id}" style="left:${x}px;top:${y}px;width:${view.scale * 3}px"><i></i><i></i><i></i></div>`;
      }
    }
    if (signal.length > 1 && !root.classList.contains('clean')) {
      const participants = devices.filter((d) => signal.includes(d.id));
      const sources = participants.filter((d) => kinds[d.t].sensor),
        targets = participants.filter((d) => !kinds[d.t].sensor);
      for (const source of sources)
        if (targets.length) {
          const [x, y] = pinPoint(source);
          html +=
            ' <svg width="100%" height="100%">' +
            targets
              .map((d) => {
                const [u, v] = pinPoint(d);
                return `<path d="M${x} ${y} Q${(x + u) / 2} ${Math.min(y, v) - 40} ${u} ${v}"/>`;
              })
              .join('') +
            '</svg>';
        }
    }
    $('#effects').innerHTML = html;
  }
  function inspect() {
    const d = devices.find((o) => o.id === selected);
    let html = '';
    if (placing) {
      html =
        picture(placing.t) +
        `<div><b>${kinds[placing.t].name}</b><small>Натисніть на місце в будинку</small></div>
 <select data-place aria-label="Поставити в кімнаті"><option value="">Кімната…</option>${options()}</select>${tool('cancel', 'Скасувати', 'close')}`;
    } else if (d) {
      const hint = d.link ? 'Змінити стан' : 'Під’єднати до хаба';
      html =
        picture(d.t, active(d)) +
        `<div><b>${esc(name(project, d))}</b><small>${rooms[roomOf(d.spot)]}</small></div>
 <button class="primary" data-tool="toggle" title="${hint}">${describe(d)} ${icon(d.link ? 'refresh' : 'plus')}</button>${tool('move', 'Перемістити', 'move')}${tool('edit', 'Налаштувати', 'edit')}`;
    } else
      html =
        '<span>Додайте датчик або пристрій у кімнату.</span><button class="primary" data-action="library">Обладнання</button>';
    $('#inspector').innerHTML = html;
    root.classList.toggle('placing', !!placing);
  }
  function refresh() {
    markerLayer.innerHTML = devices
      .map((d) => {
        const label = esc(name(project, d) + ' · ' + rooms[roomOf(d.spot)] + ' · ' + describe(d));
        return `<button id="pin${d.id}" class="pin ${!d.link ? 'pending' : active(d) ? 'on' : ''} ${signal.includes(d.id) ? 'sent' : ''}" aria-pressed="${selected === d.id}" data-pin="${d.id}" aria-label="${label}" title="${label}"><i></i>${picture(d.t, active(d))}<small>${d.link ? state(d) : 'Без зв’язку'}</small></button>`;
      })
      .join('');
    $('#shortcuts').innerHTML = rooms
      .map(
        (label, i) =>
          `<button data-room="${i}" aria-pressed="${focused === i}">${label}<b>${devices.filter((d) => roomOf(d.spot) === i).length}</b></button>`,
      )
      .join('');
    inspect();
    scene?.update(devices);
    paintView();
  }
  function focus(r) {
    focused = r;
    room.value = r;
    zoom = 1;
    pan = [0, 0];
    angle = baseAngle;
    if (r >= 0 && !placing)
      selected =
        devices.find((d) => roomOf(d.spot) === r && d.id === selected)?.id ??
        devices.find((d) => roomOf(d.spot) === r)?.id;
    refresh();
  }
  function select(id) {
    const d = devices.find((o) => o.id === id);
    if (!d) return;
    selected = id;
    placing = null;
    if ($('#pin' + id)?.hidden || (focused >= 0 && roomOf(d.spot) !== focused)) focus(roomOf(d.spot));
    else refresh();
  }
  function position(wanted, what = placing) {
    if (wanted === null || !what) return;
    placing = null;
    $('#landing').hidden = true;
    if (what.id) {
      const n = place(project.devices, what.id, wanted);
      selected = what.id;
      commit(name(project, get(project, selected)) + ' · ' + rooms[roomOf(n)]);
    } else add(what.t, 0.5, 0.5, wanted);
  }
  function aim(e) {
    const n = locate(...floor(e.clientX, e.clientY));
    const target = $('#landing');
    target.hidden = n === null;
    if (n !== null) {
      const free = nearest(
        n,
        new Set(devices.filter((d) => d.id !== (placing?.id || drag?.id)).map((d) => d.spot)),
      );
      const [x, y] = projectPoint(...point(free));
      target.style.left = x + 'px';
      target.style.top = y + 'px';
    }
    return n;
  }
  function cancel() {
    placing = drag = pinch = null;
    touches.clear();
    $('#landing').hidden = true;
    root.classList.remove('dragging');
  }
  function expand() {
    const expanded = document.body.classList.toggle('homeWide');
    const b = $('[data-camera=expand]');
    b.title = expanded ? 'Згорнути' : 'Розгорнути';
    b.setAttribute('aria-label', b.title);
  }
  function viewButton(key, pressed, text, symbol) {
    const b = $('[data-camera="' + key + '"]');
    b.setAttribute('aria-pressed', pressed);
    b.setAttribute('aria-label', text);
    b.title = text;
    b.innerHTML = icon(symbol);
  }
  function setPins(visible) {
    root.classList.toggle('clean', !visible);
    if (view) effects();
    viewButton('pins', !visible, visible ? 'Приховати позначки' : 'Показати позначки', visible ? 'eye' : 'hidden');
  }
  function camera(action) {
    if (action === 'light') {
      evening = !evening;
      root.classList.toggle('evening', evening);
      viewButton('light', evening, evening ? 'Денне освітлення' : 'Вечірнє освітлення', evening ? 'sun' : 'moon');
      scene?.light(evening);
      paintView();
      return;
    }
    if (action === 'pins') return setPins(root.classList.contains('clean'));
    if (action === 'reset') focus(-1);
    else if (action === 'expand') expand();
    else {
      zoom = clamp(zoom * (action === 'in' ? 1.22 : 1 / 1.22), 0.75, 2.8);
      invalidate();
    }
  }
  function toggle() {
    if (selected) handle('switch', selected);
  }
  room.onchange = () => focus(+room.value);
  root.onchange = (e) => {
    if (e.target.matches('[data-place]') && e.target.value !== '') {
      const r = +e.target.value;
      position(r * 24 + 15);
      focus(r);
    }
  };
  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.camera) camera(b.dataset.camera);
    if (b.dataset.room !== undefined) {
      const r = +b.dataset.room;
      if (placing) {
        position(r * 24 + 15);
        focus(r);
      } else focus(r === focused ? -1 : r);
    }
    if (b.dataset.pin && !e.detail) {
      const id = +b.dataset.pin;
      if (id === selected) toggle();
      else select(id);
      $('#pin' + id)?.focus({ preventScroll: true });
    }
    switch (b.dataset.tool) {
      case 'move':
        setPins(true);
        placing = { ...devices.find((d) => d.id === selected) };
        focus(-1);
        break;
      case 'edit':
        handle('info', selected);
        break;
      case 'toggle':
        toggle();
        break;
      case 'cancel':
        cancel();
        inspect();
        break;
    }
  };
  stage.onpointerdown = (e) => {
    if (e.button !== 0 || !view) return;
    stage.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) {
      const [[x, y], [a, b]] = [...touches.values()];
      pinch = { distance: Math.max(1, Math.hypot(x - a, y - b)), zoom };
      drag = null;
      $('#landing').hidden = true;
      return;
    }
    drag = {
      x: e.clientX,
      y: e.clientY,
      angle,
      pan: [...pan],
      id: +e.target.closest('[data-pin]')?.dataset.pin || null,
    };
  };
  stage.onpointermove = (e) => {
    if (!touches.has(e.pointerId)) {
      if (placing) aim(e);
      return;
    }
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && touches.size === 2) {
      const [[x, y], [a, b]] = [...touches.values()];
      zoom = clamp((pinch.zoom * Math.hypot(x - a, y - b)) / pinch.distance, 0.75, 2.8);
      invalidate();
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 6 && !drag.moved) return;
    drag.moved = true;
    if (placing || drag.id) {
      root.classList.add('dragging');
      aim(e);
      return;
    }
    if (scene && !e.shiftKey && zoom <= 1.05) angle = clamp(drag.angle - dx * 0.006, -1.04, 1.04);
    else {
      const u = dx / view.scale,
        v = dy / view.scale / Math.sin(elevation);
      pan = [
        clamp(drag.pan[0] - Math.cos(angle) * u - Math.sin(angle) * v, -6, 6),
        clamp(drag.pan[1] + Math.sin(angle) * u - Math.cos(angle) * v, -4.5, 4.5),
      ];
    }
    invalidate();
  };
  stage.onpointercancel = () => {
    cancel();
    inspect();
  };
  stage.onpointerup = (e) => {
    touches.delete(e.pointerId);
    if (!touches.size) pinch = null;
    const g = drag;
    drag = null;
    root.classList.remove('dragging');
    if (!g) return;
    const n = locate(...floor(e.clientX, e.clientY));
    $('#landing').hidden = true;
    if (placing) position(n);
    else if (g.id && g.moved)
      position(
        n,
        devices.find((d) => d.id === g.id),
      );
    else if (!g.moved) {
      if (g.id) {
        if (selected === g.id) toggle();
        else select(g.id);
      } else if (n !== null) focus(focused === roomOf(n) ? -1 : roomOf(n));
    }
  };
  stage.onpointerleave = () => {
    $('#landing').hidden = true;
  };
  stage.onwheel = (e) => {
    e.preventDefault();
    camera(e.deltaY < 0 ? 'in' : 'out');
  };
  stage.onkeydown = (e) => {
    if (e.target !== stage) return;
    if (e.key === '+' || e.key === '=') camera('in');
    if (e.key === '-') camera('out');
    if (scene && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      angle = clamp(angle + (e.key === 'ArrowRight' ? 0.2 : -0.2), -1.04, 1.04);
      invalidate();
    }
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || root.hidden || $('dialog').open) return;
    if (placing) {
      cancel();
      inspect();
    } else if (document.body.classList.contains('homeWide')) expand();
    else focus(-1);
  });
  stage.ondragover = (e) => {
    e.preventDefault();
    aim(e);
  };
  stage.ondragleave = () => {
    $('#landing').hidden = true;
  };
  stage.ondrop = (e) => {
    e.preventDefault();
    const value = e.dataTransfer.getData('iot');
    $('#landing').hidden = true;
    if (/^\d+$/.test(value) && kinds[+value] && +value !== 8)
      position(locate(...floor(e.clientX, e.clientY)), { t: +value });
  };
  new ResizeObserver(invalidate).observe(stage);
  return {
    show(p, ids = []) {
      project = p;
      devices = layout(p.devices);
      root.hidden = false;
      init();
      scene?.visible(true);
      if (placing?.id && !get(p, placing.id)) cancel();
      if (!get(p, selected)) selected = devices.find((d) => focused < 0 || roomOf(d.spot) === focused)?.id;
      if (ids.length && get(p, ids[0])) selected = ids[0];
      if (focused >= 0 && selected && roomOf(devices.find((d) => d.id === selected).spot) !== focused) {
        focused = -1;
        pan = [0, 0];
        zoom = 1;
      }
      room.value = focused;
      clearTimeout(timer);
      signal = ids;
      refresh();
      if (ids.length)
        timer = setTimeout(() => {
          signal = [];
          if (!root.hidden) {
            markerLayer.querySelectorAll('.sent').forEach((el) => el.classList.remove('sent'));
            paintView();
          }
        }, 1550);
    },
    hide() {
      cancel();
      root.hidden = true;
      scene?.visible(false);
      if (document.body.classList.contains('homeWide')) expand();
    },
    reset() {
      cancel();
      selected = null;
      focused = -1;
      zoom = 1;
      angle = baseAngle;
      pan = [0, 0];
    },
    start(t) {
      setPins(true);
      placing = { t };
      inspect();
    },
    choose(id) {
      setPins(true);
      select(id);
    },
    list() {
      show(
        'Пристрої в будинку',
        devices
          .map(
            (d) =>
              `<button class="choice" data-action="locate" data-id="${d.id}">${picture(d.t, active(d))}<span><b>${esc(name(project, d))}</b>${rooms[roomOf(d.spot)]} · ${describe(d)}</span>${icon('arrow')}</button>`,
          )
          .join('') || '<p>Додайте обладнання до будинку.</p>',
      );
    },
  };
}
