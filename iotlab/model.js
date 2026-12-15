import { isSpot } from './rooms.js';
// Type numbers 0–8 are part of the original IoT Lab file format.
const sensor = (name, states, help, range) => ({ name, states, help, range, sensor: true });
const device = (name, help, states = ['Вимкнено', 'Увімкнено']) => ({ name, states, help });
export const kinds = [
  sensor('Рух', ['Тихо', 'Є рух'], 'Помічає, коли хтось проходить повз.'),
  sensor('Температура', null, 'Показує, наскільки тепло в кімнаті.', {
    min: -20,
    max: 50,
    unit: ' °C',
    low: 20,
    high: 32,
    target: 28,
  }),
  sensor('Світло', ['День', 'Ніч'], 'Визначає, чи надворі темно.'),
  sensor('Ґрунт', ['Волого', 'Сухо'], 'Перевіряє вологість землі у вазоні.'),
  device('Лампа', 'Освітлює кімнату.'),
  device('Вентилятор', 'Створює потік повітря.'),
  device('Сирена', 'Подає світловий сигнал без звуку.'),
  device('Полив', 'Подає воду рослинам.'),
  { name: 'IoT-хаб', help: 'Отримує показники датчиків, перевіряє умови та надсилає команди.' },
  sensor('Двері', ['Зачинено', 'Відчинено'], 'Помічає, коли двері відчиняють.'),
  sensor('Дощ', ['Без дощу', 'Дощить'], 'Визначає, чи падають краплі дощу.'),
  sensor('Протікання', ['Сухо', 'Є вода'], 'Помічає воду на підлозі.'),
  sensor('Вологість', null, 'Вимірює вологість повітря у відсотках.', {
    min: 0,
    max: 100,
    unit: ' %',
    low: 35,
    high: 70,
    target: 60,
  }),
  sensor('Годинник', null, 'Задайте годину доби для експерименту. Час змінюється вручну.', {
    min: 0,
    max: 23,
    unit: ':00',
    low: 8,
    high: 21,
    target: 20,
  }),
  sensor('Звук', ['Тихо', 'Шумно'], 'Визначає, чи шумно в кімнаті.'),
  device('Обігрівач', 'Зігріває кімнату.'),
  device('Штори', 'Відчиняються, щоб впустити світло.', ['Закрито', 'Відкрито']),
  device('Розетка', 'Подає живлення на під’єднану техніку.'),
  device('Зволожувач', 'Додає вологу в повітря.'),
];
export const ops = { gte: '≥', lte: '≤', gt: '>', lt: '<', eq: '=' };
export const MAX = 18;
export const storageKey = 'edvault-iot-lab';
export const get = (p, id) => p.devices.find((d) => d.id === id);
export const isSensor = (d) => !!kinds[d.t].sensor;
export const name = (p, d) =>
  d.label ||
  kinds[d.t].name +
    (p.devices.some((o) => o.id > 0 && o.id !== d.id && o.t === d.t && !o.label) ? ' ' + d.id : '');
export function state(d, value = d.v) {
  const { range, states } = kinds[d.t];
  return range ? (d.t === 13 ? String(value).padStart(2, '0') : value) + range.unit : states[+value];
}
export function active(d) {
  const r = kinds[d.t].range;
  return r ? d.v >= r.target : d.v;
}
export function condition(d) {
  const r = kinds[d.t].range;
  return { id: d.id, op: r ? 'gte' : 'eq', value: r ? r.target : true };
}
export function rule(a, b) {
  return { when: [condition(a)], mode: 'all', target: b.id, then: true, otherwise: false, enabled: true };
}
export function matches(d, c) {
  switch (c.op) {
    case 'gte':
      return d.v >= c.value;
    case 'lte':
      return d.v <= c.value;
    case 'gt':
      return d.v > c.value;
    case 'lt':
      return d.v < c.value;
    case 'eq':
      return d.v === c.value;
  }
}
export function evaluate(p, r) {
  const connected = get(p, r.target).link && r.when.every((c) => get(p, c.id).link);
  const results = r.when.map((c) => matches(get(p, c.id), c));
  const hit = r.mode === 'all' ? results.every(Boolean) : results.some(Boolean);
  return { connected, hit, output: connected && r.enabled ? (hit ? r.then : r.otherwise) : null };
}
// A manual override lasts until one of the inputs changes.
export function run(p, rules = p.rules) {
  const sent = [];
  for (const r of rules) {
    const { output } = evaluate(p, r);
    if (output === null) continue;
    get(p, r.target).v = output;
    sent.push(r.target);
  }
  return sent;
}
export function create(p, t) {
  let id = p.nextId;
  if (id >= 1e12 - 1) {
    id = 1;
    while (get(p, id)) id++;
  } else p.nextId++;
  const d = { id, t, v: kinds[t].range?.low ?? false, link: false, x: 0.5, y: 0.5, label: '' };
  p.devices.push(d);
  return d;
}
export const presets = [
  ['Розумний дім', 'Рух керує лампою, а температура — вентилятором.', 4],
  ['Теплиця', 'Полив працює в сухому ґрунті, лише коли немає дощу.', 7],
  ['Клас', 'Провітрювання в спеку й світловий сигнал у разі шуму.', 5],
  ['Передпокій', 'Світло біля дверей уночі та розетка за розкладом.', 9],
  ['Порожня мережа', 'Почніть з одного хаба та додайте власні пристрої.', 8],
];
export function preset(i = 0) {
  const p = {
    format: 'edvault-iot-1',
    author: '',
    title: presets[i][0],
    devices: [{ id: 0, t: 8, x: 0.5, y: 0.5 }],
    rules: [],
    nextId: 1,
  };
  const add = (t) => Object.assign(create(p, t), { link: true });
  const pair = (a, b, v) => {
    const d = add(a);
    d.v = v;
    const r = rule(d, add(b));
    p.rules.push(r);
    return r;
  };
  if (i === 0) {
    pair(0, 4, true);
    pair(1, 5, 20);
  }
  if (i === 1) {
    const water = pair(3, 7, true);
    pair(1, 5, 32);
    water.when.push({ ...condition(add(10)), value: false });
  }
  if (i === 2) {
    pair(1, 5, 32);
    pair(14, 6, false);
  }
  if (i === 3) {
    const door = pair(9, 4, true);
    pair(13, 17, 8);
    door.when.push(condition(add(2)));
  }
  run(p);
  return p;
}
function check(valid) {
  if (!valid) throw Error('Invalid IoT Lab project');
}
function validValue(d, v) {
  const r = kinds[d.t].range;
  return r ? Number.isInteger(v) && v >= r.min && v <= r.max : typeof v === 'boolean';
}
function text(s, max) {
  check(typeof s === 'string' && s.length <= max);
  return s.trim();
}
export function validate(p) {
  const legacy = p?.app === 'IoT-Lab' && p.version === 1;
  check(legacy || p?.format === 'edvault-iot-1');
  check(Number.isSafeInteger(p.nextId) && p.nextId > 0 && p.nextId < 1e12);
  check(
    Array.isArray(p.devices) &&
      p.devices.length >= 1 &&
      p.devices.length <= MAX + 1 &&
      Array.isArray(p.rules) &&
      p.rules.length <= MAX,
  );
  const ids = new Set(),
    used = new Set();
  const occupied = new Set();
  const devices = p.devices.map(({ id, t, v, link, x, y, label, spot }, i) => {
    check(Number.isInteger(id) && id >= 0 && id < p.nextId && !ids.has(id));
    ids.add(id);
    check([x, y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1));
    if (!i) {
      check(id === 0 && t === 8);
      return { id, t, x, y };
    }
    check(Number.isInteger(t) && t >= 0 && t < kinds.length && t !== 8 && typeof link === 'boolean');
    if (legacy) {
      check(t < 8 && typeof v === 'boolean');
      if (t === 1) v = v ? 32 : 20;
    }
    check(validValue({ t }, v));
    if (!legacy && spot !== undefined) {
      check(isSpot(spot) && !occupied.has(spot));
      occupied.add(spot);
    }
    return {
      id,
      t,
      v,
      link,
      x,
      y,
      ...(!legacy && spot !== undefined ? { spot } : {}),
      label: legacy ? '' : text(label ?? '', 24),
    };
  });
  const rules = p.rules.map((input) => {
    let r = input;
    if (legacy) {
      const { a, b, v, out } = input;
      check(typeof v === 'boolean' && typeof out === 'boolean');
      const d = get({ devices }, a);
      check(d && isSensor(d));
      r = {
        ...rule(d, { id: b }),
        when: [d.t === 1 ? { id: a, op: v ? 'gte' : 'lt', value: 28 } : { id: a, op: 'eq', value: v }],
        then: out,
        otherwise: !out,
      };
    }
    const { target, mode, then, otherwise, enabled } = r;
    check(target !== 0 && ids.has(target) && !isSensor(get({ devices }, target)) && !used.has(target));
    used.add(target);
    check(
      ['all', 'any'].includes(mode) &&
        typeof then === 'boolean' &&
        (typeof otherwise === 'boolean' || otherwise === null) &&
        typeof enabled === 'boolean',
    );
    check(Array.isArray(r.when) && r.when.length > 0 && r.when.length <= 3);
    const when = r.when.map(({ id, op, value }) => {
      const d = get({ devices }, id);
      check(
        d &&
          isSensor(d) &&
          validValue(d, value) &&
          typeof op === 'string' &&
          Object.hasOwn(ops, op) &&
          (kinds[d.t].range || op === 'eq'),
      );
      return { id, op, value };
    });
    return { when, mode, target, then, otherwise, enabled };
  });
  return {
    format: 'edvault-iot-1',
    author: legacy ? '' : text(p.author, 60),
    title: legacy ? 'Моя мережа' : text(p.title, 48) || 'Моя мережа',
    devices,
    rules,
    nextId: p.nextId,
  };
}
export function restore(storage) {
  const data = storage.getItem(storageKey);
  if (data !== null) return validate(JSON.parse(data));
  const old = storage.getItem('iotLabV3');
  if (old === null) return preset();
  const [devices, rules, nextId] = JSON.parse(old);
  return validate({ app: 'IoT-Lab', version: 1, devices, rules, nextId });
}
