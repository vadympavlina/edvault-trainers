import { profile, pixelRatio } from './quality.js';
import * as THREE from './three.module.min.js';
const $ = (s) => document.querySelector(s),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const scenarios = [
  [
    '',
    'Клас інформатики',
    'До комутатора під’єднують учнівські ПК і принтер. Для уроків можна додати інтерактивну дошку й проєктор.',
    9,
    1,
    0,
    0x9fded9,
  ],
  [
    '',
    'Кіберспортивний клуб',
    'Ігрові ПК під’єднують кабелями до комутатора. Для спільної гри можна додати консоль і сервер.',
    12,
    0,
    1,
    0x24214e,
  ],
  [
    '',
    'Кав’ярня',
    'Каси й принтер працюють у мережі. Для гостей можна додати платіжний термінал, кіоск і екран замовлень.',
    2,
    1,
    1,
    0xffd8a3,
  ],
  [
    '',
    'Домашній офіс',
    'Роутер об’єднує комп’ютери й принтер. До мережі можна додати Smart TV і сховище NAS для файлів.',
    2,
    1,
    1,
    0xffd2be,
  ],
  [
    '',
    'ІТ-компанія',
    'До комутатора під’єднують офісні ПК та принтери. Для роботи можна додати IP-телефон і шафу із сервером.',
    8,
    2,
    0,
    0xb5cefa,
  ],
];
// Each room has two optional network endpoints. Coordinates match the rear LAN panel.
const equipment = {
  board: {
    room: 0,
    title: 'Інтерактивна дошка',
    short: 'Дошка',
    tip: 'Показує навчальні матеріали з мережі.',
    color: '#51d5b4',
    jack: [0, 1.43, -0.403],
    height: 2.55,
    floor: true,
    icon: '<rect x="3" y="4" width="50" height="30" rx="3"/><path d="M16 34v8m24-8v8M11 42h10m14 0h10M12 23l8-8 6 6 10-10M33 26h10" fill="none"/>',
  },
  projector: {
    room: 0,
    title: 'Мережевий проєктор',
    short: 'Проєктор',
    tip: 'Отримує презентації від комп’ютера через мережу.',
    color: '#a3c7fa',
    jack: [0, 1.24, -0.408],
    height: 1.67,
    icon: '<rect x="4" y="11" width="48" height="25" rx="6"/><circle cx="38" cy="23" r="9" fill="#354573"/><circle cx="36" cy="21" r="4" fill="#91faff"/><path d="M10 20h13m-13 6h13M12 36v4m32-4v4"/>',
  },
  console: {
    room: 1,
    title: 'Ігрова консоль',
    short: 'Консоль',
    tip: 'Підключається до ігрових сесій у мережі.',
    color: '#c2acff',
    jack: [0, 1.29, -0.408],
    height: 2.18,
    icon: '<path d="M6 35Q10 6 21 12Q28 16 35 12Q47 6 50 35Q49 45 37 32H19Q6 45 6 35Z"/><path d="M14 23h10m-5-5v10"/><circle cx="36" cy="24" r="2"/><circle cx="41" cy="19" r="2"/>',
  },
  server: {
    room: 1,
    title: 'Ігровий сервер',
    short: 'Сервер',
    tip: 'Об’єднує гравців у спільній грі.',
    color: '#aa9aff',
    jack: [0, 1.39, -0.431],
    height: 2.42,
    dual: true,
    icon: '<rect x="10" y="3" width="36" height="40" rx="5"/><circle cx="28" cy="16" r="8" fill="#4a4280"/><path d="M17 30h22M17 36h22"/>',
  },
  kiosk: {
    room: 2,
    title: 'Кіоск самообслуговування',
    short: 'Кіоск',
    tip: 'Приймає замовлення гостей і передає їх на кухню.',
    color: '#ffb566',
    jack: [0, 1.34, -0.407],
    height: 2.86,
    floor: true,
    icon: '<rect x="14" y="2" width="28" height="33" rx="4"/><path d="M18 7h20v18H18z" fill="white"/><path d="M23 30h10M28 35v7M17 42h22"/>',
  },
  orders: {
    room: 2,
    title: 'Екран замовлень',
    short: 'Екран',
    tip: 'Показує гостям, які замовлення вже готові.',
    color: '#84e2be',
    jack: [0, 1.24, -0.405],
    height: 2.42,
    icon: '<rect x="3" y="6" width="50" height="30" rx="4"/><path d="M28 7v28M10 15h11m-11 7h11m-11 7h8m16-9 4 4 8-9M28 36v6M18 42h20" fill="none"/>',
  },
  tv: {
    room: 3,
    title: 'Smart TV',
    short: 'Smart TV',
    tip: 'Відтворює відео з інтернету.',
    color: '#92beff',
    jack: [0, 1.22, -0.414],
    height: 2.36,
    icon: '<rect x="2" y="5" width="52" height="32" rx="4"/><path d="M23 13l14 8-14 8z" fill="white"/><path d="M15 37l-5 5m31-5 5 5"/>',
  },
  nas: {
    room: 3,
    title: 'Мережеве сховище',
    short: 'NAS',
    tip: 'Зберігає спільні файли та резервні копії домашніх комп’ютерів.',
    color: '#8edcd7',
    jack: [0, 1.32, -0.424],
    height: 1.96,
    dual: true,
    icon: '<rect x="6" y="5" width="44" height="36" rx="4"/><path d="M16 10v26m9-26v26m9-26v26M40 14h4m-4 7h4"/>',
  },
  phone: {
    room: 4,
    title: 'IP-телефон',
    short: 'IP-телефон',
    tip: 'Передає голос через комп’ютерну мережу.',
    color: '#a4c3ff',
    jack: [0, 1.18, -0.413],
    height: 1.66,
    icon: '<rect x="9" y="7" width="41" height="33" rx="5"/><rect x="5" y="4" width="13" height="38" rx="6" fill="#585479"/><path d="M24 12h20v10H24z" fill="white"/><path d="M25 28h3m5 0h3m5 0h2m-18 6h3m5 0h3m5 0h2"/>',
  },
  cabinet: {
    room: 4,
    title: 'Серверна шафа',
    short: 'Шафа',
    tip: 'У шафі встановлено сервер. Під’єднайте його до офісної мережі.',
    color: '#93b1da',
    jack: [0, 1.87, -0.529],
    height: 3.16,
    floor: true,
    dual: true,
    icon: '<rect x="10" y="2" width="36" height="42" rx="3"/><path d="M15 8h26v6H15zm0 12h26v6H15zm0 12h26v6H15z" fill="#485276"/><path stroke="#63ffdc" d="M18 11h5m-5 12h5m-5 12h5"/>',
  },
};
const specialTypes = Object.keys(equipment);
const availableIn = (t, place) =>
  equipment[t] ? equipment[t].room === place : !['pos', 'pay'].includes(t) || place === 2;
const acceptsInput = (d, i) => d.t === 'sw' || i === 0 || (equipment[d.t]?.dual && i === 1);

const types = {
  isp: ['Інтернет', 'Ввід оптоволокна від провайдера. З’єднайте його з оптичним портом ONU.', 1, '#83cef5'],
  onu: ['ONU', 'Перетворює оптичний сигнал на Ethernet. Вихід LAN під’єднайте до WAN роутера.', 1, '#9bccfa'],
  router: [
    'Роутер',
    'Роздає інтернет і Wi-Fi. Порт WAN приймає сигнал від ONU. Чотири LAN ведуть до пристроїв або комутатора.',
    4,
    '#b895fa',
  ],
  sw: [
    'Комутатор',
    'Розширює мережу. Один із 16 портів займе кабель до роутера чи іншого комутатора.',
    15,
    '#a2b6fc',
  ],
  ...Object.fromEntries(
    specialTypes.map((t) => {
      const e = equipment[t];
      return [
        t,
        [
          e.title,
          e.tip +
            ' ' +
            (e.dual ? 'Виберіть один із двох портів LAN.' : 'З’єднайте LAN із роутером або комутатором.'),
          0,
          e.color,
        ],
      ];
    }),
  ),
  pos: [
    'Каса',
    'Каса надсилає дані про продажі через інтернет. З’єднайте її порт LAN з роутером або комутатором.',
    0,
    '#65dcc4',
  ],
  pay: [
    'Термінал',
    'Платіжний термінал потребує інтернету для оплати карткою. Під’єднайте його до роутера або комутатора через LAN.',
    0,
    '#ffba5e',
  ],
  pc: [
    'Комп’ютер',
    'Готове робоче місце зі столом і кріслом. Потрібне з’єднання з комутатором або роутером.',
    0,
    '#86c9fa',
  ],
  print: ['Принтер', 'Мережевий принтер підключається до вільного порту LAN.', 0, '#82e2c3'],
  ap: ['Точка Wi-Fi', 'Додаткова точка доступу. Потрібен кабель від комутатора або роутера.', 0, '#ffcc87'],
  cable: ['Кабель', 'Вставте обидва штекери. Кабель з’явиться автоматично.', 0, '#ffcd68'],
};
const paths = {
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4',
  teacher: 'M2 9l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v7',
  open: 'M3 19V5h7l2 3h9v4M3 19l3-8h16l-3 8z',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  check: 'M21 12a9 9 0 1 1-9-9 10 10 0 0 1 5 1M8 11l4 4 9-10',
  cube: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  net: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4H6v4M12 12h6v4',
  wifi: 'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 20h.01',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  reset: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  left: 'M4 5v6h6M4 11a8 8 0 1 1 2 7',
  right: 'M20 5v6h-6m6 0a8 8 0 1 0-2 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  ok: 'M4 12l5 5L20 6',
  warn: 'M12 5v9m0 4v1',
  down: 'M5 9l7 7 7-7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.1',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M19 9l3 3-3 3M9 19l3 3 3-3',
  trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  plug: 'M8 2v6m8-6v6M5 8h14v4a7 7 0 0 1-14 0zM12 19v3',
  undo: 'M9 5l-6 6 6 6M3 11h12q6 0 6 8',
};
const icon = (k, n = 18) =>
  '<svg width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
const art = {
  ...Object.fromEntries(
    specialTypes.map((t) => [t, '<g fill="' + equipment[t].color + '">' + equipment[t].icon + '</g>']),
  ),
  isp: '<path fill="#9adaff" d="M14 36a10 10 0 1 1 0-20 14 14 0 0 1 27 1A10 10 0 1 1 43 36Z"/>',
  pos: '<rect x="6" y="28" width="44" height="14" rx="3" fill="#464361"/><path d="M14 34h28" stroke="white"/><rect x="7" y="4" width="33" height="23" rx="4" fill="#34324a"/><path fill="#69e0c7" d="M11 8h25v15H11z"/><path d="M15 13h8m-8 5h15"/><path fill="white" d="M40 28V14h11v14z"/>',
  pay: '<rect x="12" y="3" width="32" height="40" rx="6" fill="#484564"/><rect x="16" y="7" width="24" height="14" rx="2" fill="#89eddd"/><path stroke="white" d="M19 26h3m5 0h3m5 0h3M19 31h3m5 0h3m5 0h3"/><path stroke="#ff807d" d="M19 37h5"/><path stroke="#68f5be" d="M31 37h7"/>',
  pc: '<path fill="#aaa0cc" d="M21 29h7v9h9v4H12v-4h9z"/><rect x="4" y="5" width="42" height="28" rx="4" fill="#47445f"/><path fill="#67c5ff" d="M8 9h34v20H8z"/><path stroke="white" d="m13 19 6-6m-4 12 7-7"/><rect x="39" y="15" width="14" height="26" rx="3" fill="#625c89"/><circle cx="46" cy="33" r="3" fill="#72ffd9"/>',
  print:
    '<rect x="6" y="14" width="44" height="23" rx="5" fill="#8a87af"/><path fill="#fff" d="M13 19V4h30v15zM15 30h26l4 12H11z"/><path d="M10 29h36M19 10h17M19 14h11"/><circle fill="#6efbbb" cx="43" cy="24" r="2"/>',
  ap: '<ellipse cx="28" cy="28" rx="22" ry="11" fill="#bbb3e6"/><ellipse cx="28" cy="24" rx="22" ry="11" fill="#fff"/><ellipse cx="28" cy="24" rx="9" ry="4" fill="#71fadd"/>',
  cable:
    '<path d="M20 34C0 24 10 5 29 7s22 23 6 25S14 14 27 15s2 23-15 22" fill="none" stroke="#473852" stroke-width="8"/><path d="M20 34C0 24 10 5 29 7s22 23 6 25S14 14 27 15s2 23-15 22" fill="none" stroke="#ffb636" stroke-width="4"/><path fill="#ffd984" d="M4 32h12v9H4zm31-5h13v9H35z"/>',
};
function picture(k) {
  return (
    '<svg viewBox="0 0 56 46" stroke="#312947" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
    (art[k] ||
      '<path fill="' +
        types[k][3] +
        '" d="M4 24l8-11h32l8 11v13H4z"/><rect x="4" y="24" width="48" height="14" rx="3" fill="' +
        (k === 'sw' ? '#6454ad' : '#eeeaff') +
        '"/>' +
        (k === 'router' ? '<path stroke-width="4" d="M12 19V4m32 15V4"/>' : '') +
        Array.from(
          { length: k === 'sw' ? 5 : 3 },
          (_, i) =>
            '<rect fill="' +
            (k === 'sw' ? '#ffdb75' : '#52eaaa') +
            '" width="6" height="5" rx="1" x="' +
            (9 + i * 8) +
            '" y="28"/>',
        ).join('')) +
    '</svg>'
  );
}
let project,
  view = 'cube',
  teacher = false,
  selected = 0,
  tool = '',
  source = 0,
  moveId = 0,
  historyStack = [],
  timer,
  restore = null;
const nodes = () => project.devices,
  get = (id) => nodes().find((d) => d.id === +id),
  of = (t) => nodes().filter((d) => d.t === t),
  kids = (d) => nodes().filter((x) => x.up === d.id),
  name = (d) =>
    ['pos', 'pc'].includes(d.t)
      ? (d.t === 'pos' ? 'Каса ' : 'ПК ') + String(d.n).padStart(2, '0')
      : types[d.t][0] + (of(d.t).length > 1 ? ' ' + d.n : '');
const shortName = (d) => (equipment[d.t] ? name(d).replace(types[d.t][0], equipment[d.t].short) : name(d));
const lanDevices = [...specialTypes, 'sw', 'pc', 'pos', 'pay', 'print', 'ap'];
const allows = (a, b) =>
  (({ isp: ['onu'], onu: ['router'], router: lanDevices, sw: lanDevices })[a.t] || []).includes(b.t);
function online(d) {
  let seen = new Set();
  while (d && !seen.has(d.id)) {
    if (d.t === 'isp') return true;
    seen.add(d.id);
    d = get(d.up);
  }
  return false;
}
const full = (d) => kids(d).length >= types[d.t][2],
  port = (p, d) =>
    p.t === 'isp' ? 'PON' : p.t === 'onu' ? 'LAN' : (p.t === 'sw' ? 'Порт ' : 'LAN ') + d.port;
function attach(p, d) {
  d.up = p.id;
  d.inPort = d.t === 'sw' ? 1 : 0;
  let i = p.t === 'sw' ? 2 : 1;
  while (kids(p).some((c) => c !== d && c.port === i)) i++;
  d.port = i;
}
function detach(d) {
  delete d.duct;
  delete d.via;
  delete d.inPort;
  d.up = 0;
  d.port = 0;
}
const loc = () => scenarios[project.place],
  spot = (c, r) => ({ x: (c - 2) * 2.45, z: [-4.05, -1.68, 0.52, 2.72, 4.92][r] });
function add(t, c, r) {
  let n = 1;
  while (of(t).some((d) => d.n === n)) n++;
  const d = { id: Math.max(0, ...nodes().map((d) => d.id)) + 1, t, n, c, r, up: 0, port: 0 };
  nodes().push(d);
  return d;
}
function example(place = 0, empty = false) {
  project = {
    format: 'edvault-network-1',
    place,
    author: '',
    devices: [],
    ...(place === 2 ? { cafeVersion: 2 } : {}),
  };
  let last = add('isp', 0, 0);
  if (!empty) {
    for (let [i, t] of ['onu', 'router', 'sw'].entries()) {
      const d = add(t, i + 2, 0);
      attach(last, d);
      last = d;
    }
    for (let i = 0; i < loc()[4]; i++) attach(last, add('print', 4, i + 1));
    let cols = place === 1 || place === 4 ? [0, 1, 2, 3] : loc()[3] === 2 ? [1, 3] : [1, 2, 3];
    for (let i = 0; i < loc()[3]; i++) {
      let d = add(
        place === 2 ? 'pos' : 'pc',
        cols[i % cols.length],
        (loc()[3] === 2 ? 2 : 1) + Math.floor(i / cols.length),
      );
      if (i !== (loc()[3] > 3 ? 3 : 1)) attach(last, d);
    }
  }
  historyStack = [];
  resetMode();
  view = webgl ? 'cube' : 'grid';
  resetCam();
  render();
}
function resetMode() {
  ductMode = null;
  laying = null;
  mount = 'desk';
  maps = null;
  draftTurn = 0;
  panMode = false;
  startPort = null;
  selected = source = moveId = 0;
  tool = '';
}
function remember() {
  historyStack.push(JSON.stringify(project));
  if (historyStack.length > 50) historyStack.shift();
}
function diagnostics() {
  const checks = [],
    fail = [],
    need = (t, n, label) => {
      let a = of(t),
        ok = a.filter(online).length;
      checks.push([
        label,
        ok >= n && ok === a.length,
        equipment[t] || ['pc', 'pos', 'pay', 'print'].includes(t) ? ok + ' / ' + Math.max(n, a.length) : '',
      ]);
      if (a.length < n)
        fail.push({
          t,
          msg: 'Додайте ' + (t === 'pos' ? 'касу' : types[t][0].toLowerCase()) + '. ' + types[t][1],
        });
    };
  need('onu', 1, 'Оптичний термінал');
  need('router', 1, 'Інтернет');
  if (loc()[3] + loc()[4] > 4 || of('sw').length) need('sw', 1, 'Комутатор');
  if (project.place === 2) {
    need('pos', loc()[3], 'Каси');
    if (of('pay').length) need('pay', of('pay').length, 'Платіжні термінали');
    if (of('pc').length) need('pc', of('pc').length, 'Комп’ютери');
  } else need('pc', loc()[3], 'Комп’ютери');
  if (loc()[4] || of('print').length) need('print', loc()[4], 'Принтер');
  for (const t of specialTypes) {
    const count = of(t).length;
    if (count) need(t, count, types[t][0]);
  }
  const radio = nodes().filter((d) => ['ap', 'router'].includes(d.t) && online(d));
  if (loc()[5] || of('ap').length) checks.push(['Wi-Fi', !!radio.length && of('ap').every(online), '']);
  let broken = nodes().filter((d) => !online(d) && !d.up);
  return { checks, fail, broken, radio, pass: !fail.length && !broken.length && checks.every((x) => x[1]) };
}
function message(s) {
  clearTimeout(timer);
  $('#message').textContent = s;
  $('#message').hidden = false;
  timer = setTimeout(() => ($('#message').hidden = true), 3200);
}
function change(fn) {
  if (teacher) return;
  remember();
  fn();
  resetMode();
  render();
}
function choose(id) {
  let d = get(id);
  if (!d) return;
  if (tool === 'cable' && !teacher) {
    if (source && source !== d.id && !targetsFrom(get(source)).includes(d))
      return message('Оберіть сумісний пристрій праворуч або змініть перше гніздо.');
    return portDialog(d);
  } else if (tool && !teacher) return message('Виберіть вільне місце.');
  else if (!teacher && !d.up && d.t !== 'isp' && lanDevices.includes(d.t) && d.t !== 'sw') {
    selected = id;
    render();
    return portDialog(d);
  } else selected = d.id;
  render();
  if (innerWidth <= 760) $('#side').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function place(c, r) {
  if (teacher || !tool || tool === 'cable' || c < 0 || c > 4 || r < 0 || r > 4) return;
  if (nodes().some((d) => d.c === c && d.r === r)) return message('Це місце зайняте.');
  change(() => {
    if (moveId) Object.assign(get(moveId), { c, r });
    else add(tool, c, r);
  });
  message('Готово! Натисніть пристрій, щоб переглянути порти.');
}

const T = THREE,
  W = $('#world'),
  canvas = $('#room'),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-8, 8, 7, -7, 0.1, 150),
  ray = new T.Raycaster(),
  ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
const quality = $('#quality'),
  qualityKey = 'edvault-networklab-quality';
try {
  const pref = localStorage.getItem(qualityKey);
  if (['eco', 'detail'].includes(pref)) quality.value = pref;
} catch {}
let slow = false,
  eco = profile(quality.value, navigator, slow) === 'eco';
let motion = false,
  settle,
  probe = 0,
  late = 0,
  pendingPaint = 0;
function configure() {
  eco = profile(quality.value, navigator, slow) === 'eco';
  W.dataset.quality = eco ? 'eco' : 'detail';
  quality.options[0].textContent =
    profile('auto', navigator, slow) === 'eco' ? 'Авто · легке' : 'Авто · деталі';
  renderer.shadowMap.enabled = !eco;
  renderer.shadowMap.needsUpdate = !eco;
}
quality.onchange = () => {
  if (!teacher)
    try {
      localStorage.setItem(qualityKey, quality.value);
    } catch {}
  slow = false;
  late = 0;
  configure();
  if (view === 'cube') compose();
};
// Keep pointer handling responsive and render only the last position in a frame.
function settleMotion() {
  clearTimeout(settle);
  settle = setTimeout(() => {
    const restore = motion && eco;
    motion = false;
    if (view !== 'cube' || closeUp || zoomFrame) return;
    if (quality.value === 'auto' && slow && !eco && !drag && !gesture && !ghost) {
      configure();
      compose();
    } else if (restore) paint();
  }, 200);
}
function motionPaint() {
  motion = true;
  settleMotion();
  if (!pendingPaint)
    pendingPaint = requestAnimationFrame(() => {
      pendingPaint = 0;
      if (view === 'cube' && !closeUp) paint();
    });
}
function drawScene() {
  // Measure frame latency, not the interval between pointer events.
  if (!probe && quality.value === 'auto' && !eco && (motion || zoomFrame || closeUp?.locked)) {
    const start = performance.now();
    probe = requestAnimationFrame(() => {
      probe = 0;
      if (document.hidden || quality.value !== 'auto' || eco) return;
      late = performance.now() - start > 48 ? late + 1 : 0;
      if (late >= 4) {
        slow = true;
        settleMotion();
      }
    });
  }
  renderer.render(scene, camera);
}
let renderer,
  webgl = true,
  angle,
  tilt,
  zoom,
  root,
  hits = [],
  centers = {},
  drag;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !eco,
    powerPreference: 'default',
  });
  configure();
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
} catch (e) {
  quality.hidden = true;
  webgl = false;
}
scene.add(new T.HemisphereLight(0xfffaf4, 0xe2e9ff, 2.01));
const sun = new T.DirectionalLight(0xfff1df, 1.49);
sun.position.set(-7, 12, 4);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 40 });
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 3;
scene.add(sun);
const fill = new T.DirectionalLight(0xfff7ef, 0.78);
fill.position.set(5, 7, -4);
scene.add(fill);
const cube = new T.BoxGeometry(),
  simpleBall = new T.IcosahedronGeometry(1, 0),
  simpleRound = new T.CylinderGeometry(1, 1, 1, 7),
  round = new T.CylinderGeometry(1, 1, 1, 16),
  ball = new T.SphereGeometry(1, 12, 10),
  mats = new Map(),
  v = new T.Vector3();
const navy = 0x302c4e,
  white = 0xfffbf2,
  wood = 0xe2a465,
  blue = 0x2569de,
  metal = 0x8292aa;
function resetCam() {
  stopZoom();
  cancelAnimationFrame(turnFrame);
  orbit.set(0, 1.69, 0.18);
  zoomGoal = 1;
  angle = 0.264;
  tilt = 0.65;
  zoom = 1;
}
function shape(g, geo, color, x, y, z, w, h, l, lit = true) {
  if (eco && geo === ball) geo = simpleBall;
  if (eco && geo === round) geo = simpleRound;
  const k = color + '-' + lit + '-' + eco;
  if (!mats.has(k))
    mats.set(
      k,
      lit
        ? eco
          ? new T.MeshLambertMaterial({ color })
          : new T.MeshStandardMaterial({ color, roughness: 0.8 })
        : new T.MeshBasicMaterial({ color }),
    );
  let m = new T.Mesh(geo, mats.get(k));
  m.scale.set(w, h, l);
  m.position.set(x, y, z);
  m.castShadow = lit;
  m.receiveShadow = lit;
  g.add(m);
  return m;
}
function box(g, ...a) {
  return shape(g, cube, ...a);
}
function cyl(g, x, y, z, r, h, c) {
  return shape(g, round, c, x, y, z, r, h, r);
}
function group(g, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
const geos = new Map(),
  surfaces = new Map(),
  plane = new T.PlaneGeometry();
function soft(g, c, x, y, z, w, h, l, r = 0.04) {
  if (eco) return box(g, c, x, y, z, w, h, l);
  r = Math.min(w / 2, h / 2, l / 2, r);
  const key = [w, h, l, r].join(',');
  if (!geos.has(key)) {
    const geo = new T.BoxGeometry(w, h, l, 6, 6, 6),
      pos = geo.attributes.position,
      norm = geo.attributes.normal;
    const p = new T.Vector3(),
      a = new T.Vector3(),
      b = new T.Vector3(w / 2 - r, h / 2 - r, l / 2 - r),
      min = b.clone().negate();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      for (let j = 0; j < 3; j++) {
        const q = p.getComponent(j),
          f = [w, h, l][j] * 0.5,
          k = Math.round((3 * Math.abs(q)) / f);
        p.setComponent(j, k ? Math.sign(q) * (f - r + ((k - 1) * r) / 2) : 0);
      }
      a.copy(p).clamp(min, b);
      p.sub(a).normalize();
      if (!p.lengthSq()) p.fromBufferAttribute(norm, i);
      norm.setXYZ(i, p.x, p.y, p.z);
      a.addScaledVector(p, r);
      pos.setXYZ(i, a.x, a.y, a.z);
    }
    geos.set(key, geo);
  }
  return shape(g, geos.get(key), c, x, y, z, 1, 1, 1);
}
function decal(g, key, x, y, z, w, h, draw, dir = 'front', trans = false) {
  if (!surfaces.has(key)) {
    const el = document.createElement('canvas');
    el.width = 512;
    el.height = 320;
    draw(el.getContext('2d'));
    const tex = new T.CanvasTexture(el);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    surfaces.set(key, new T.MeshBasicMaterial({ map: tex, transparent: trans, depthWrite: !trans }));
  }
  const m = new T.Mesh(plane, surfaces.get(key));
  m.position.set(x, y, z);
  m.scale.set(w, h, 1);
  if (dir === 'floor') m.rotation.x = -Math.PI / 2;
  if (dir === 'left') m.rotation.y = Math.PI / 2;
  g.add(m);
  return m;
}
function shade(g, x, z, w, h) {
  decal(
    g,
    'shade',
    x,
    0.017,
    z,
    w,
    h,
    (c) => {
      c.scale(1, 0.625);
      const grad = c.createRadialGradient(256, 256, 0, 256, 256, 256);
      grad.addColorStop(0, 'rgba(66,30,6,.32)');
      grad.addColorStop(0.57, 'rgba(79,38,16,.16)');
      grad.addColorStop(1, 'rgba(84,35,5,0)');
      c.fillStyle = grad;
      c.fillRect(0, 0, 512, 512);
    },
    'floor',
    true,
  );
}
function gradient(c, a, b) {
  const t = c.createLinearGradient(0, 0, 0, 320);
  t.addColorStop(0, a);
  t.addColorStop(1, b);
  c.fillStyle = t;
  c.fillRect(0, 0, 512, 320);
}
function yard(c) {
  gradient(c, '#75c9ff', '#ffffdd');
  const dot = (x, y, r, f) => {
    c.fillStyle = f;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  for (let i = 0; i < 9; i++) dot(82 + Math.sin(i * 87) * 68, 65 + (i % 3) * 11, 27, '#ffffffb5');
  c.fillStyle = '#fff6ce';
  c.fillRect(117, 160, 310, 160);
  c.fillStyle = '#de9056';
  c.fillRect(107, 149, 330, 13);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = '#fff';
      c.fillRect(135 + i * 40, 178 + 52 * j, 27, 41);
      c.fillStyle = '#8bc4df';
      c.fillRect(137 + i * 40, 180 + 52 * j, 23, 35);
    }
  for (let i = 0; i < 45; i++) {
    let x = 256 + Math.sin(i * 17) * 259,
      y = 173 + Math.sin(i * 31) * 80 + 170 - Math.abs(x - 256) * 0.61;
    dot(x, y, 39, ['#6cb94a', '#91cf54', '#bbdf54', '#88bc35'][i % 4]);
    dot(x - 6, y - 17, 21, '#d9ef6844');
  }
}
function display(g, x, y, z, w, h, title, active, club = false) {
  soft(g, 0x222336, x, y, z, w, h, 0.09, 0.043);
  decal(g, title + active + club, x, y, z + 0.048, w - 0.08, h - 0.09, (c) => {
    gradient(c, active ? (club ? '#200962' : '#0791fd') : '#333654', active ? '#0926a5' : '#181d32');
    for (let j = 0; j < 8; j++) {
      c.beginPath();
      c.moveTo(-8, 215 + j * 9);
      c.bezierCurveTo(234, 330 - j * 32, 303, 22 + j * 26, 526, 88 + j * 19);
      c.lineWidth = 14;
      c.strokeStyle = club ? '#dc76fc57' : '#69efff38';
      c.stroke();
    }
    c.shadowColor = '#0b216c';
    c.shadowBlur = 11;
    c.fillStyle = 'white';
    c.font = 'bold 103px Arial';
    c.textAlign = 'center';
    c.fillText(title, 256, 185, 477);
  });
}
function plant(g, x, y, z, s) {
  const p = group(g, x, y, z);
  p.scale.setScalar(s);
  cyl(p, 0, 0.26, 0, 0.32, 0.52, 0xfff5df);
  cyl(p, 0, 0.5, 0, 0.346, 0.09, white);
  cyl(p, 0, 0.55, 0, 0.304, 0.02, 0x543430);
  for (let i = 0; i < 15; i++) {
    let a = group(p);
    a.rotation.y = i * 2.4;
    const h = 0.64 + (i % 5) * 0.19;
    const leaf = shape(
      a,
      ball,
      [0x5da327, 0x77bd36, 0x2a8e46, 0x9bcf28, 0x58af3b][i % 5],
      0.21,
      0.51 + h * 0.53,
      0,
      0.135,
      h * 0.51,
      0.048,
    );
    leaf.rotation.z = -0.95 + (i % 5) * 0.19;
  }
}
function desk(g, w = 2.12) {
  for (let x of [-1, 1])
    for (let z of [-1, 1]) {
      let a = x * (w / 2 - 0.13);
      cyl(g, a, 0.43, z * 0.43, 0.051, 0.86, 0x9298ab);
      cyl(g, a, 0.043, z * 0.43, 0.065, 0.08, 0x43425c);
    }
  soft(
    g,
    [0xba794b, 0x181432, 0x215948, 0xa85d42, 0x34566c][project.place],
    0,
    0.84,
    0,
    w,
    0.125,
    1.22,
    0.053,
  );
  if (project.place === 1) box(g, 0x4afaff, 0, 0.875, 0.616, w, 0.04, 0.015, false);
  soft(
    g,
    [0xffc77b, 0x302952, 0xe39758, 0xffdbac, white][project.place],
    0,
    0.921,
    0,
    w + 0.012,
    0.092,
    1.235,
    0.042,
  );
  shade(g, 0, 0.16, w * 1.48, 2.25);
}
function seat(g, x, z, c, club = false) {
  const p = group(g, x, 0, z);
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      const l = cyl(p, a * 0.303, 0.28, b * 0.29, 0.038, 0.56, 0x5f657c);
      l.rotation.z = 0.085 * a;
      cyl(p, a * 0.325, 0.025, b * 0.29, 0.047, 0.05, navy);
    }
  soft(p, c, 0, 0.56, 0, 0.88, 0.17, 0.81, 0.08);
  const back = soft(p, club ? 0x302843 : c, 0, 0.98, 0.341, 0.89, club ? 1.02 : 0.79, 0.19, 0.095);
  back.rotation.x = 0.12;
  if (club) {
    for (let a of [-1, 1]) box(p, c, 0.36 * a, 1.07, 0.452, 0.049, 0.76, 0.039, false).rotation.x = 0.12;
    soft(p, 0x242039, 0, 1.52, 0.407, 0.62, 0.31, 0.25, 0.11);
    box(p, c, 0, 1.54, 0.538, 0.32, 0.045, 0.012, false);
  }
  shade(g, x, z, 0.98, 0.98);
}
const clearView = () => ductMode?.drawing && !ductMode.furnished;
// Furnishings yield to student equipment and manual cable points.
const furnishings = [];
function furnish(x, z, w, h, build) {
  if (
    clearView() ||
    !clearArea(x, z, w, h) ||
    nodes().some((d) =>
      d.via?.some(([side, u, v]) => side === 'floor' && Math.abs(x - u) < w && Math.abs(z - v) < h),
    )
  )
    return;
  furnishings.push([x, z, w, h, 1, 0]);
  const g = group(root, x, 0, z);
  shade(g, 0, 0, w * 2.5, h * 2.5);
  build(g);
}
function disc(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fill();
}
function panorama(c, p, index) {
  if (p === 0 || p === 2) return yard(c);
  const night = p === 1;
  gradient(
    c,
    night ? '#130e55' : p === 3 ? '#ec8b98' : '#53bded',
    night ? '#fb52e6' : p === 3 ? '#ffedac' : '#eeffff',
  );
  disc(c, index ? 360 : 140, 96, 42, night ? '#b2fcff' : '#fff5ce');
  if (p === 3) {
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#de7f82', '#925e80', '#514977'][j];
      c.beginPath();
      c.moveTo(0, 320);
      for (let i = 0; i <= 8; i++) c.lineTo(i * 64, 120 + j * 62 + 50 * Math.cos(i * 1.5 + j * 3 + index));
      c.lineTo(512, 320);
      c.fill();
    }
    return;
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 10; i++) {
      const x = i * 56 - j * 28,
        y = 54 + ((i * 71 + index * 39 + j * 32) % 115) + j * 92;
      c.fillStyle = night ? ['#462483', '#18184b'][j] : ['#8bcfe4', '#4384ad'][j];
      c.fillRect(x, y, 51, 320);
      for (let k = 0; k < 3; k++)
        for (let a = 0; a < 15; a++) {
          c.fillStyle = night ? ['#7d61dc', '#fa7bdf', '#42ceff', '#221964'][(i + a * k + j) % 4] : '#c8f3ff';
          c.fillRect(x + 5 + k * 15, y + 9 + a * 17, 9, 9);
        }
    }
}
function mural(c, p) {
  c.textAlign = 'center';
  if (p === 0) {
    gradient(c, '#145861', '#103f51');
    c.font = 'bold 48px Arial';
    c.fillStyle = '#fff9dc';
    c.fillText('Локальна мережа', 256, 68);
    c.strokeStyle = '#b6e9dd';
    c.lineWidth = 6;
    for (let x of [106, 256, 406]) {
      c.beginPath();
      c.moveTo(256, 115);
      c.lineTo(256, 171);
      c.lineTo(x, 171);
      c.lineTo(x, 216);
      c.stroke();
      c.strokeRect(x - 42, 216, 84, 54);
      c.fillStyle = '#ffc252';
      c.fillRect(x - 24, 282, 48, 7);
    }
    c.fillStyle = '#86f6bd';
    c.fillRect(178, 101, 156, 42);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#12515a';
      c.fillRect(193 + i * 22, 113, 14, 16);
    }
  } else if (p === 1) {
    gradient(c, '#0e1134', '#281459');
    for (let side of [0, 1]) {
      c.shadowBlur = 20;
      c.shadowColor = c.strokeStyle = side ? '#ff43dd' : '#10eaff';
      c.lineWidth = 9;
      for (let x of [16, 43, 70]) {
        c.beginPath();
        c.moveTo(side ? 512 - x : x, 41);
        c.lineTo(side ? 455 - x : x + 57, 160);
        c.lineTo(side ? 512 - x : x, 279);
        c.stroke();
      }
    }
    c.font = 'italic 1000 136px Arial';
    c.fillStyle = 'white';
    c.fillText('GG', 256, 175);
    c.font = 'bold 46px Arial';
    c.fillStyle = '#6effff';
    c.fillText('A R E N A', 256, 242);
  } else if (p === 2) {
    gradient(c, '#225144', '#133730');
    c.strokeStyle = c.fillStyle = '#ffe5aa';
    c.lineWidth = 5;
    c.strokeRect(11, 11, 490, 298);
    c.beginPath();
    c.arc(248, 98, 66, 0, Math.PI);
    c.fill();
    c.beginPath();
    c.arc(318, 118, 21, 0, 7);
    c.stroke();
    for (let i of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(248 + i * 29, 82);
      c.bezierCurveTo(267 + i * 29, 59, 224 + i * 29, 61, 248 + i * 29, 34);
      c.stroke();
    }
    c.font = 'italic bold 78px Georgia';
    c.fillText('Кав’ярня', 256, 247);
  } else if (p === 3) {
    panorama(c, p, 1);
    for (let x of [166, 338]) {
      c.fillStyle = '#fff8df';
      c.fillRect(x, 0, 9, 320);
    }
  } else {
    gradient(c, '#123668', '#071934');
    c.font = 'bold 43px Arial';
    c.fillStyle = 'white';
    c.fillText('DATA  /  LAB', 256, 69);
    for (let i = 0; i < 15; i++) {
      let h = 40 + ((i * 53) % 126);
      c.fillStyle = i % 3 ? '#32e3cd' : '#639aff';
      c.fillRect(41 + i * 29, 273 - h, 19, h);
    }
  }
}
function windows(p, frame) {
  for (let [index, z] of [-2.1, 1.46].entries()) {
    soft(root, frame, -5.91, 2.58, z, 0.17, 3.42, 3.4);
    decal(root, 'view' + p + index, -5.81, 2.6, z, 3.2, 3.04, (c) => panorama(c, p, index), 'left');
    for (let n of [-1, 0, 1]) box(root, frame, -5.76, 2.56, z + n * 1.56, 0.105, 3.17, 0.075);
    box(root, frame, -5.74, 3.39, z, 0.1, 0.081, 3.2);
    soft(root, frame, -5.71, 1, z, 0.48, 0.115, 3.42);
    if (p === 2)
      for (let i = 0; i < 10; i++) {
        const color = i % 2 ? 0xe27144 : white;
        box(root, color, -5.57, 3.98, z - 1.53 + i * 0.34, 0.73, 0.09, 0.341).rotation.z = -0.42;
        soft(root, color, -5.24, 3.74, z - 1.53 + i * 0.34, 0.1, 0.27, 0.34);
      }
    if (p === 3)
      for (let a of [-1, 1])
        for (let j = 0; j < 4; j++)
          cyl(
            root,
            -5.57 + 0.066 * (j % 2),
            2.48,
            z + a * (1.57 - j * 0.12),
            0.105,
            3.57,
            j % 2 ? 0xc75d55 : 0xf38774,
          );
    if (p === 0 || p === 4) {
      soft(root, p ? metal : wood, -5.72, 3.99, z, 0.145, 0.47, 3.39);
      for (let i = 0; i < 7; i++)
        box(root, p ? white : 0xffdfab, -5.636, 3.8 + i * 0.063, z, 0.037, 0.034, 3.34);
    }
    if (p !== 1) plant(root, -5.61, 1.06, z - 0.85, 0.6);
    else box(root, index ? 0xff40ee : 0x32eaff, -5.456, 1, z, 0.03, 0.062, 3.42, false);
  }
}
function cup(g, x, y, z, color = white) {
  cyl(g, x, y + 0.122, z, 0.131, 0.235, color);
  cyl(g, x, y + 0.241, z, 0.108, 0.009, 0x693721);
  soft(g, color, x + 0.134, y + 0.135, z, 0.13, 0.113, 0.065);
}
function cafe() {
  furnish(-1.28, -3.49, 2.16, 0.66, (g) => {
    soft(g, 0x266f60, 0, 0.57, 0, 4.18, 1.13, 1.05);
    for (let i = -12; i <= 12; i++) box(g, 0x479481, i * 0.16, 0.57, 0.542, 0.066, 0.98, 0.057);
    soft(g, 0xa05531, 0, 1.15, 0, 4.32, 0.16, 1.25);
    soft(g, 0xe2e1ca, -0.94, 1.68, 0, 1.43, 0.91, 0.69, 0.1);
    soft(g, 0x352d31, -0.94, 1.64, 0.353, 1.25, 0.64, 0.08);
    for (let x of [-1.27, -0.64]) {
      cyl(g, x, 1.91, 0.436, 0.092, 0.185, metal);
      cup(g, x, 1.23, 0.45);
      cup(g, x, 2.14, 0, 0xfbcb70);
    }
    for (let i = 0; i < 2; i++) {
      soft(g, white, 0.93, 1.27 + i * 0.47, 0, 1.59, 0.073, 0.85);
      for (let k = -1; k <= 1; k++)
        shape(g, ball, i ? 0xe98d3e : 0x884126, 0.93 + k * 0.48, 1.425 + i * 0.47, 0, 0.223, 0.127, 0.235);
    }
    for (let x of [0.22, 1.65]) box(g, wood, x, 1.52, 0, 0.065, 0.54, 0.77);
  });
  for (let [x, z] of [
    [-3.26, 4.12],
    [1.43, 4.12],
    [2.4, -2.71],
    [-4.14, -1.46],
  ]) {
    furnish(x, z, 1.49, 0.89, (g) => {
      cyl(g, 0, 0.09, 0, 0.41, 0.13, navy);
      cyl(g, 0, 0.51, 0, 0.086, 0.9, navy);
      cyl(g, 0, 0.97, 0, 0.82, 0.135, 0x9c5538);
      cyl(g, 0, 1.044, 0, 0.814, 0.043, 0xffbd73);
      for (let a of [-1, 1]) {
        const chair = group(g, a * 1.093, 0, 0);
        chair.rotation.y = (a * Math.PI) / 2;
        chair.scale.setScalar(0.86);
        seat(chair, 0, 0, a === 1 ? 0xe26b42 : 0x2f9782);
        cup(g, a * 0.49, 1.07, 0.12 * a);
      }
      plant(g, 0, 1.07, 0, 0.41);
    });
  }
}
function lounge() {
  furnish(-0.22, 4.07, 2.9, 1.72, (g) => {
    g.rotation.y = Math.PI;
    decal(
      g,
      'rug',
      0,
      0.019,
      0,
      5.58,
      3.37,
      (c) => {
        c.fillStyle = '#ffecd8';
        c.fillRect(0, 0, 512, 320);
        c.strokeStyle = '#d48166';
        c.lineWidth = 6;
        c.strokeRect(12, 12, 488, 296);
        for (let x = 35; x < 500; x += 37)
          for (let y = 38; y < 300; y += 41) {
            c.beginPath();
            c.moveTo(x - 12, y);
            c.lineTo(x, y - 14);
            c.lineTo(x + 12, y);
            c.lineTo(x, y + 14);
            c.closePath();
            c.stroke();
          }
      },
      'floor',
    );
    soft(g, 0x236779, 0, 0.43, 0.83, 4.21, 0.64, 1.36, 0.22);
    soft(g, 0x318990, 0, 1.02, 1.33, 4.18, 1.18, 0.5, 0.21);
    for (let i = -1; i <= 1; i++) soft(g, 0x62bab7, i * 1.19, 0.76, 0.62, 1.16, 0.32, 1, 0.135);
    for (let a of [-1, 1]) {
      soft(g, 0x328f96, a * 1.99, 0.78, 0.8, 0.41, 0.91, 1.43, 0.17);
      soft(g, a === 1 ? 0xffbd41 : 0xff7f63, a * 1.37, 1.27, 0.93, 0.74, 0.68, 0.265, 0.13).rotation.z =
        0.27 * a;
    }
    cyl(g, 0, 0.34, -0.83, 0.31, 0.66, 0x97573d);
    cyl(g, 0, 0.69, -0.83, 0.82, 0.11, wood);
    plant(g, -0.27, 0.75, -0.86, 0.47);
    cup(g, 0.37, 0.75, -0.84);
    cyl(g, -2.55, 0.1, 1, 0.32, 0.12, navy);
    cyl(g, -2.55, 1.22, 1, 0.037, 2.29, navy);
    cyl(g, -2.55, 2.39, 1, 0.43, 0.61, 0xffcd77);
  });
  furnish(-1.36, -3.87, 1.86, 0.51, (g) => {
    soft(g, 0x97573d, 0, 0.51, 0, 3.68, 0.92, 0.92);
    for (let i of [-1, 0, 1]) {
      soft(g, wood, 1.19 * i, 0.52, 0.45, 1.13, 0.77, 0.08);
      cyl(g, 1.19 * i, 0.6, 0.53, 0.057, 0.08, navy).rotation.x = 1.57;
    }
    plant(g, -1.2, 1, 0, 0.85);
    for (let i = 0; i < 3; i++) box(g, [navy, white, 0xdb7751][i], 1, 1.06 + i * 0.12, 0, 0.72, 0.12, 0.5);
  });
}
function office() {
  furnish(-0.36, 4.03, 2.35, 1.53, (g) => {
    for (let x of [-1.42, 1.42]) soft(g, navy, x, 0.46, 0, 0.24, 0.92, 1.15);
    soft(g, white, 0, 0.96, 0, 4.54, 0.16, 1.43, 0.08);
    for (let x of [-1.48, 0, 1.48])
      for (let a of [-1, 1]) {
        const chair = group(g, x, 0, a * 1.1);
        chair.rotation.y = a === 1 ? 0 : Math.PI;
        seat(chair, 0, 0, 0x226d95);
      }
    for (let x of [-1.37, 1.37]) {
      soft(g, metal, x, 1.08, 0.2, 0.89, 0.065, 0.53);
      soft(g, navy, x, 1.39, -0.07, 0.89, 0.6, 0.068).rotation.x = -0.15;
      box(g, 0x32cde1, x, 1.4, -0.021, 0.79, 0.49, 0.01, false).rotation.x = -0.15;
    }
    plant(g, 0, 1.05, 0, 0.59);
  });
}

const fan = new T.TorusGeometry(1, 0.17, 5, 16);
function roomModel() {
  furnishings.length = 0;
  const p = project.place,
    wall = loc()[6],
    club = p === 1,
    frame = [white, 0x161437, 0x286350, 0xffefdb, 0x355471][p];
  const edge = [0xca8850, 0x14132e, 0xa64f2a, 0xb97457, 0x354763][p];
  soft(root, edge, 0, -0.24, 0.39, 12.4, 0.49, 11.55, 0.18);
  soft(root, club ? 0x783ada : p === 4 ? metal : 0xf6bd77, 0, -0.104, 0.39, 12.32, 0.2, 11.49, 0.09);
  const tile = [null, [0x242343, 0x27264b], [0xfce4b8, 0xe1976e], null, [0x8198b2, 0x8fa7be]][p];
  if (tile) {
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 11; j++)
        box(root, tile[(i + j) % 2], (i - 5.5) * 1.01, -0.016, 0.39 + (j - 5) * 1.026, 1, 0.052, 1.016);
  } else
    for (let i = 0; i < 23; i++) {
      let x = -6.06;
      for (let j = 0; x < 6.05; j++) {
        const w = Math.min(6.06 - x, j === 0 ? 1.56 + (i % 3) * 1.24 : 4.1);
        box(
          root,
          [0xe4aa73, 0xeab681, 0xeebb8a, 0xe8af7c, 0xe7b27b][(i * 3 + j * 2) % 5],
          x + w / 2,
          -0.016,
          i * 0.49 - 5.01,
          w - 0.009,
          0.052,
          0.481,
        );
        x += w;
      }
    }
  soft(root, wall, 0, 2.27, -5.24, 12.32, 4.54, 0.23, 0.07);
  soft(root, wall, -6.05, 2.27, 0.38, 0.23, 4.54, 11.45, 0.07).castShadow = false;

  soft(root, frame, -6.05, 4.54, 0.38, 0.26, 0.09, 11.46);
  soft(root, frame, 0, 4.54, -5.24, 12.32, 0.09, 0.26);
  box(root, frame, 0, 0.14, -5.08, 12, 0.28, 0.087);
  box(root, frame, -5.89, 0.14, 0.32, 0.09, 0.28, 11.2);
  windows(p, frame);
  if (club) {
    for (let y of [0.32, 4.42]) {
      box(root, 0xfd45ff, 0, y, -5.091, 12, 0.054, 0.06, false);
      box(root, 0x24ffff, -5.896, y, 0.34, 0.06, 0.054, 11.13, false);
    }
    box(root, 0x34ffff, 0, -0.19, 6.163, 12, 0.055, 0.023, false);
    box(root, 0xfd45ff, 6.203, -0.19, 0.39, 0.023, 0.055, 11.23, false);
    if (!eco)
      for (let a of [-1, 1]) {
        const light = new T.PointLight(a === 1 ? 0xff1fca : 0x146bff, 23, 7);
        light.position.set(a * 3, 3.44, -2.65);
        root.add(light);
      }
  }
  soft(root, p === 2 ? wood : frame, -0.96, 2.73, -5.03, 4.06, 2.03, 0.15);
  decal(root, 'mural' + p, -0.96, 2.73, -4.947, 3.89, 1.87, (c) => mural(c, p));
  if (!p) {
    soft(root, 0x9daabb, -0.96, 1.7, -4.88, 4.13, 0.08, 0.25);
    for (let i = 0; i < 3; i++)
      cyl(root, -2.8 + i * 0.33, 1.77, -4.8, 0.036, 0.29, [0xf65b48, 0x3383fc, 0x464446][i]).rotation.z =
        1.57;
    let clock = group(root, -0.96, 4.1, -4.99);
    cyl(clock, 0, 0, 0, 0.355, 0.12, white).rotation.x = Math.PI / 2;
    decal(
      clock,
      'dial',
      0,
      0,
      0.07,
      0.655,
      0.655,
      (c) => {
        c.scale(1, 0.625);
        c.translate(256, 256);
        c.fillStyle = '#3c3247';
        for (let i = 0; i < 12; i++) {
          c.rotate(Math.PI / 6);
          c.fillRect(-6, -222, 13, 34);
        }
        c.rotate(-0.79);
        c.fillRect(-10, -137, 20, 150);
        c.rotate(1.93);
        c.fillRect(-9, -190, 18, 202);
      },
      'front',
      true,
    );
  }
  if (p === 4) {
    if (!of('cabinet').length) {
      soft(root, navy, -4.1, 2.58, -4.87, 1.44, 2.66, 0.41);
      for (let i = 0; i < 8; i++) {
        const y = 1.48 + i * 0.315;
        box(root, 0x11172a, -4.1, y, -4.65, 1.27, 0.252, 0.06);
        for (let j = 0; j < 5; j++)
          box(root, j === 0 ? 0x34ffa2 : 0x41bfff, -4.58 + 0.156 * j, y, -4.613, 0.078, 0.06, 0.018, false);
      }
    }
    office();
  } else if (club) {
    for (let j = 0; j < 3; j++) {
      const y = 1.78 + j * 0.8;
      soft(root, navy, -4.11, y, -4.83, 1.36, 0.094, 0.51);
      box(root, j % 2 ? 0xff45ef : 0x37edff, -4.11, y, -4.56, 1.36, 0.045, 0.022, false);
      const gold = [0xcb784c, 0xdbe7ff, 0xffb219][j];
      cyl(root, -4.1, y + 0.14, -4.76, 0.18, 0.16, navy);
      cyl(root, -4.1, y + 0.32, -4.76, 0.064, 0.25, gold);
      shape(root, ball, gold, -4.1, y + 0.52, -4.76, 0.273, 0.213, 0.208);
      for (let a of [-1, 1]) shape(root, fan, gold, -4.1 + 0.26 * a, y + 0.53, -4.76, 0.117, 0.13, 0.1);
    }
  } else {
    if (p === 2) cafe();
    if (p === 3) lounge();
    const shelf = group(root, -4.1, 0, -4.83);
    box(shelf, 0xb17746, 0, 2.2, 0, 1.34, 2.5, 0.21);
    for (let n = 0; n < 4; n++) {
      box(shelf, wood, 0, 1 + n * 0.8, 0.2, 1.43, 0.085, 0.51);
      if (n < 3)
        for (let j = 0; j < 6; j++) {
          let h = 0.39 + ((j + n) % 3) * 0.091;
          box(
            shelf,
            [0x6351bc, 0x31b07f, 0xff9e35, 0xffefaf, 0xed5a56][(n + j) % 5],
            -0.5 + j * 0.183,
            1.05 + n * 0.8 + h / 2,
            0.24,
            0.16,
            h,
            0.32,
          );
        }
    }
    plant(shelf, 0.1, 3.46, 0.2, 0.61);
  }
  if (!p && of('pc').length)
    furnish(-2.3, -3.51, 1.52, 1.19, (t) => {
      desk(t, 2.87);
      soft(t, wood, 0, 0.51, 0.34, 2.61, 0.71, 0.12);
      soft(t, 0x424254, -0.18, 1.49, 0.02, 1.21, 0.75, 0.1);
      cyl(t, -0.18, 1.15, 0.04, 0.063, 0.42, navy);
      soft(t, 0x8a8e99, -0.18, 1, 0.04, 0.55, 0.05, 0.35);
      plant(t, -1.05, 0.97, 0.06, 0.49);
      for (let i = 0; i < 3; i++)
        box(t, [0x8d5ee0, 0xfffaf0, 0xf9a332][i], 0.84, 1 + i * 0.082, 0.17, 0.58, 0.08, 0.45);
      const chair = group(t, 0, 0, -0.72);
      chair.rotation.y = Math.PI;
      seat(chair, 0, 0, 0x9460da);
    });
  if (club) return;
  for (let [x, z, r, size] of [
    [-5.37, 4.97, 0.5, 1.39],
    [5.42, 5.29, 0.38, 0.94],
    [p === 2 ? 4.51 : 1.65, -4.62, 0.42, 0.97],
  ])
    furnish(x, z, r, r, (g) => plant(g, 0, 0, 0, size));
  for (let j of [0, 1])
    decal(
      root,
      'sunlight',
      -3.82,
      0.015,
      -1.9 + j * 3.64,
      4.5,
      3.06,
      (c) => {
        const gr = c.createLinearGradient(0, 0, 480, 0);
        gr.addColorStop(0, '#fff8bf95');
        gr.addColorStop(1, '#fff8bf00');
        c.fillStyle = gr;
        for (let i = 0; i < 2; i++) {
          let y = i * 125;
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(510, y + 70);
          c.lineTo(510, y + 179);
          c.lineTo(0, y + 111);
          c.fill();
        }
      },
      'floor',
      true,
    );
}
function checkout(g, d, on, led) {
  const register = d.t === 'pos';
  const base = register ? 1.51 : 0.67;
  soft(g, 0x262639, 0, 1.14, 0, base, 0.34, register ? 0.88 : 0.814, 0.057);
  box(g, led, base / 2 - 0.12, 1.15, register ? 0.445 : 0.412, 0.11, 0.049, 0.018, false);
  if (register) {
    soft(g, 0x545268, -0.044, 1.14, 0.447, 1.14, 0.2, 0.035);
    soft(g, metal, -0.044, 1.14, 0.478, 0.49, 0.045, 0.054);
    soft(g, navy, -0.18, 1.52, -0.13, 0.24, 0.55, 0.15);
    soft(g, navy, -0.18, 1.84, -0.09, 1.09, 0.77, 0.105, 0.05);
    soft(g, white, 0.538, 1.49, -0.02, 0.335, 0.36, 0.55);
    box(g, navy, 0.538, 1.674, -0.033, 0.26, 0.017, 0.079);
    box(g, white, 0.538, 1.81, -0.033, 0.213, 0.28, 0.015);
    for (let i = 0; i < 4; i++) box(g, metal, 0.538, 1.91 - i * 0.053, -0.022, 0.145, 0.014, 0.006);
  }
  const pad = group(g, register ? -0.18 : 0, 1.33, register ? 0.26 : 0.177);
  if (!register) pad.rotation.x = -0.15;
  const cols = register ? 7 : 3;
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < cols; i++) {
      const color = row === 2 && i === cols - 1 ? 0x41d4ad : row === 2 && i === 0 ? 0xff7765 : white;
      soft(
        pad,
        color,
        (i - (cols - 1) / 2) * (register ? 0.117 : 0.174),
        0,
        (row - 1) * (register ? 0.086 : 0.132),
        register ? 0.098 : 0.142,
        0.052,
        register ? 0.067 : 0.106,
        0.014,
      );
    }
  const displayPanel = register ? g : group(g, 0, 1.345, -0.201);
  if (!register) displayPanel.rotation.x = -Math.PI / 2;
  decal(
    displayPanel,
    name(d) + '-checkout-' + on,
    register ? -0.18 : 0,
    register ? 1.84 : 0,
    register ? -0.034 : 0,
    register ? 0.985 : 0.54,
    register ? 0.666 : 0.338,
    (c) => {
      gradient(c, on ? '#00615d' : '#854128', on ? '#133541' : '#422741');
      c.textAlign = 'center';
      c.fillStyle = 'white';
      c.font = 'bold 84px Arial';
      c.fillText(register ? name(d) : 'Оплата', 256, 115, 460);
      c.fillStyle = on ? '#75ffda' : '#ffcf7e';
      c.font = 'bold 53px Arial';
      c.fillText(on ? 'Є зв’язок' : 'Без зв’язку', 256, 211, 460);
      for (let i = 0; i < 4; i++) c.fillRect(162 + i * 51, 279 - i * 10, 32, 14 + i * 10);
    },
  );
}
function applianceScreen(g, d, on, y, z, w, h, draw) {
  soft(g, 0x1a2336, 0, y, z, w, h, 0.11, 0.05);
  decal(g, 'screen-' + d.t + on, 0, y, z + 0.057, w - 0.083, h - 0.082, (c) => {
    c.textAlign = 'center';
    draw(c);
    if (!on) {
      c.fillStyle = '#2c1c33b0';
      c.fillRect(0, 0, 512, 320);
      c.fillStyle = '#ffba62';
      c.fillRect(0, 203, 512, 86);
      c.fillStyle = '#322632';
      c.font = 'bold 51px Arial';
      c.fillText('Без зв’язку', 256, 264, 464);
    }
  });
}
function specialModel(g, d, on, led) {
  const t = d.t,
    spec = equipment[t],
    graphite = 0x252e40,
    teal = 0x188476;
  if (!spec.floor) desk(g, 1.74);
  else shade(g, 0, 0, 2.15, 1.7);
  const light = (x, y, z, w = 0.088) => box(g, led, x, y, z, w, 0.037, 0.019, false);
  const stand = (y, depth) => {
    soft(g, graphite, 0, 1.125, 0, 1.15, 0.31, depth);
    soft(g, metal, 0, y, 0, 0.179, 2 * (y - 1.22), 0.13);
    light(0.42, 1.13, depth / 2);
  };
  switch (t) {
    case 'board':
      for (let a of [-1, 1]) {
        soft(g, metal, a * 0.59, 0.85, -0.155, 0.075, 1.57, 0.1);
        soft(g, graphite, a * 0.59, 0.14, 0, 0.144, 0.112, 1.02);
        for (let b of [-1, 1]) cyl(g, a * 0.59, 0.083, b * 0.4, 0.081, 0.079, graphite).rotation.z = 1.57;
      }
      soft(g, white, 0, 1.8, -0.304, 1.72, 1.27, 0.188);
      applianceScreen(g, d, on, 1.84, -0.15, 1.65, 1.09, (c) => {
        gradient(c, '#114966', '#087663');
        c.strokeStyle = 'white';
        c.lineWidth = 7;
        for (let x of [92, 256, 420]) {
          c.beginPath();
          c.moveTo(256, 73);
          c.lineTo(256, 155);
          c.lineTo(x, 155);
          c.lineTo(x, 221);
          c.stroke();
          c.strokeRect(x - 49, 222, 98, 62);
        }
        c.fillStyle = '#ffcf65';
        c.fillRect(182, 46, 148, 62);
      });
      soft(g, white, 0, 1.2, -0.12, 1.64, 0.065, 0.31);
      for (let i = 0; i < 3; i++)
        cyl(g, -0.55 + i * 0.27, 1.255, -0.025, 0.026, 0.22, [blue, 0xea6655, teal][i]).rotation.z = 1.57;
      light(0.67, 1.25, -0.06);
      break;
    case 'projector':
      soft(g, graphite, 0, 1.07, 0, 1.17, 0.18, 0.72);
      soft(g, white, 0, 1.29, 0, 1.34, 0.49, 0.808, 0.096);
      for (let [r, z, c] of [
        [0.221, 0.415, graphite],
        [0.178, 0.457, metal],
        [0.151, 0.49, 0x173965],
        [0.111, 0.51, on ? 0x5be9ff : 0x4e6287],
      ])
        cyl(g, 0.32, 1.28, z, r, 0.052, c).rotation.x = 1.57;
      shape(g, ball, white, 0.36, 1.34, 0.548, 0.043, 0.043, 0.012, false);
      for (let i = 0; i < 6; i++) box(g, graphite, -0.314, 1.17 + i * 0.043, 0.406, 0.441, 0.019, 0.012);
      light(-0.32, 1.54, 0.18, 0.19);
      break;
    case 'console':
      soft(g, graphite, 0, 1.45, 0, 0.59, 0.95, 0.806, 0.07);
      for (let a of [-1, 1]) {
        soft(g, white, a * 0.323, 1.493, 0, 0.078, 1.044, 0.866, 0.039).rotation.z = -a * 0.06;
        box(g, a < 0 ? 0x31eeff : 0xf45bfa, a * 0.255, 1.51, 0.407, 0.026, 0.78, 0.018, false);
      }
      box(g, 0x09091d, 0, 1.79, 0.407, 0.361, 0.036, 0.021);
      light(0, 1.64, 0.416);
      for (let a of [-1, 1]) {
        const pad = group(g, a * 0.606, 1.086, 0.2);
        soft(pad, white, 0, 0, 0, 0.407, 0.145, 0.274, 0.072);
        for (let b of [-1, 1]) {
          shape(pad, ball, white, 0.144 * b, -0.015, 0.087, 0.077, 0.088, 0.162);
          cyl(pad, 0.102 * b, 0.085, 0, 0.049, 0.036, b < 0 ? navy : 0xf35994);
        }
      }
      break;
    case 'server':
      soft(g, 0x14182f, 0, 1.632, 0, 0.942, 1.32, 0.85, 0.071);
      for (let y of [1.35, 1.933]) {
        cyl(g, 0, y, 0.422, 0.258, 0.049, graphite).rotation.x = 1.57;
        for (let i = 0; i < 6; i++)
          box(g, metal, 0, y, 0.449, 0.41, 0.026, 0.011).rotation.z = (i * Math.PI) / 6;
        shape(g, fan, y < 1.5 ? 0x38f6ff : 0xe469ff, 0, y, 0.463, 0.213, 0.213, 0.12, false);
        cyl(g, 0, y, 0.476, 0.08, 0.037, navy).rotation.x = 1.57;
      }
      light(0.338, 2.1, 0.433);
      break;
    case 'kiosk':
      soft(g, graphite, 0, 0.084, 0, 1.15, 0.15, 1.06, 0.074);
      soft(g, teal, 0, 0.78, 0, 0.75, 1.36, 0.8, 0.083);
      soft(g, white, 0, 1.889, 0, 1.084, 1.727, 0.79, 0.112);
      applianceScreen(g, d, on, 2.071, 0.393, 0.965, 1.177, (c) => {
        gradient(c, '#ffebb7', '#fffcf1');
        c.fillStyle = '#165f51';
        c.font = 'bold 49px Arial';
        c.fillText('МЕНЮ', 256, 55);
        for (let i = 0; i < 3; i++) {
          disc(c, 90 + i * 166, 144, 63, ['#be603e', '#f2b241', '#467963'][i]);
          disc(c, 90 + i * 166, 144, 39, 'white');
          disc(c, 90 + i * 166, 144, 29, '#83421d');
        }
        c.fillStyle = '#197459';
        c.fillRect(37, 230, 438, 68);
        c.fillStyle = 'white';
        c.fillText('Замовити', 256, 282);
      });
      soft(g, graphite, 0, 1.28, 0.404, 0.685, 0.154, 0.078);
      box(g, white, -0.039, 1.227, 0.47, 0.319, 0.156, 0.021);
      light(0.255, 1.305, 0.453);
      break;
    case 'orders':
      stand(1.55, 0.8);
      applianceScreen(g, d, on, 1.864, 0.112, 1.707, 0.969, (c) => {
        gradient(c, '#123646', '#124941');
        for (let i = 0; i < 2; i++) {
          const x = i ? 382 : 128;
          c.fillStyle = i ? '#60f5bd' : '#ffd182';
          c.font = 'bold 44px Arial';
          c.fillText(i ? 'Готово' : 'Готуємо', x, 69);
          c.font = 'bold 86px Arial';
          c.fillText(i ? '21' : '23', x, 173);
          c.fillText(i ? '22' : '24', x, 276);
        }
        c.fillStyle = 'white';
        c.fillRect(254, 35, 3, 251);
      });
      break;
    case 'tv':
      stand(1.47, 0.816);
      applianceScreen(g, d, on, 1.83, 0.106, 1.733, 0.967, (c) => {
        panorama(c, 3, 1);
        disc(c, 256, 159, 74, '#120d4988');
        c.fillStyle = 'white';
        c.beginPath();
        c.moveTo(236, 117);
        c.lineTo(300, 158);
        c.lineTo(236, 201);
        c.fill();
      });
      soft(g, navy, 0.65, 1.017, 0.292, 0.147, 0.08, 0.5);
      cyl(g, 0.65, 1.062, 0.165, 0.045, 0.022, 0xea5757);
      break;
    case 'nas':
      soft(g, 0xc0cbda, 0, 1.408, 0, 1.24, 0.87, 0.835, 0.067);
      for (let i = 0; i < 4; i++) {
        const x = -0.445 + i * 0.264;
        soft(g, graphite, x, 1.41, 0.421, 0.246, 0.711, 0.066);
        box(g, metal, x, 1.282, 0.459, 0.145, 0.246, 0.036);
        light(x, 1.65, 0.461);
      }
      cyl(g, 0.492, 1.65, 0.429, 0.062, 0.045, navy).rotation.x = 1.57;
      break;
    case 'phone': {
      soft(g, graphite, 0, 1.148, 0, 1.12, 0.352, 0.814, 0.055);
      const face = group(g, 0.148, 1.328, 0);
      box(face, on ? 0x8df3d2 : 0xf8b659, 0, 0, -0.246, 0.661, 0.025, 0.208, false);
      for (let i = 0; i < 3; i++)
        box(face, navy, -0.1, 0.022, -0.301 + i * 0.054, 0.34 - i * 0.065, 0.013, 0.015);
      for (let i = 0; i < 12; i++)
        soft(
          face,
          i === 11 ? teal : white,
          ((i % 3) - 1) * 0.181,
          0.024,
          -0.045 + Math.floor(i / 3) * 0.119,
          0.144,
          0.048,
          0.085,
          0.018,
        );
      soft(g, 0x131829, -0.375, 1.464, 0, 0.19, 0.149, 0.812, 0.073);
      for (let a of [-1, 1]) soft(g, navy, -0.375, 1.416, a * 0.325, 0.273, 0.24, 0.254, 0.084);
      light(0.401, 1.21, 0.413);
      break;
    }
    case 'cabinet':
      soft(g, graphite, 0, 1.557, 0, 1.47, 2.951, 1.045, 0.075);
      for (let a of [-1, 1]) {
        box(g, metal, a * 0.65, 1.559, 0.526, 0.057, 2.79, 0.039);
        for (let b of [-1, 1]) cyl(g, a * 0.59, 0.083, b * 0.385, 0.079, 0.142, navy);
      }
      for (let i = 0; i < 8; i++) {
        const y = 0.416 + i * 0.323;
        soft(g, i % 2 ? 0x3d526e : 0x19273d, 0, y, 0.531, 1.126, 0.288, 0.066);
        for (let j = 0; j < 5; j++) box(g, 0x0a1322, -0.418 + j * 0.116, y, 0.574, 0.078, 0.177, 0.012);
        light(0.427, y, 0.575);
        box(g, 0x68daff, 0.287, y, 0.575, 0.065, 0.035, 0.015, false);
      }
      break;
  }
  const [x, y, z] = spec.jack;
  soft(g, graphite, x, y + 0.033, z, spec.dual ? 0.82 : 0.473, 0.316, 0.024, 0.012);
  for (let a of [-1, 1])
    cyl(g, x + a * (spec.dual ? 0.361 : 0.201), y + 0.03, z - 0.015, 0.016, 0.012, metal).rotation.x = 1.57;
  return spec.height;
}

function device3(d) {
  const { x, y, z, rack } = anchor(d),
    g = group(root, x, 0, z),
    on = online(d),
    t = d.t,
    club = project.place === 1;
  let high = 1.7,
    led = on ? 0x27f99b : 0xff7e28,
    chair = [0x8f46df, 0xf8b600, 0x8bc926, 0xff751a, 0x31cabc, 0xe36799, 0x498afe, 0xffd236, 0xbc74e5][
      (d.n - 1) % 9
    ];
  if (equipment[t]) high = specialModel(g, d, on, led);
  else if (t === 'pc') {
    desk(g);
    soft(g, navy, -0.26, 1, -0.17, 0.55, 0.059, 0.28);
    cyl(g, -0.26, 1.19, -0.21, 0.061, 0.36, navy);
    display(g, -0.26, 1.52, -0.17, 1.26, 0.83, name(d), on, club);
    soft(g, 0x252437, 0.675, 1.401, -0.156, 0.428, 0.87, 0.655, 0.055);
    soft(g, 0x3d3b52, 0.675, 1.401, 0.17, 0.378, 0.82, 0.044);
    for (let i = 0; i < 3; i++) soft(g, 0x131827, 0.67, 1.655 - i * 0.06, 0.201, 0.27, 0.028, 0.023, 0.009);
    cyl(g, 0.67, 1.19, 0.206, 0.092, 0.033, led).rotation.x = 1.57;
    cyl(g, 0.67, 1.19, 0.231, 0.063, 0.024, navy).rotation.x = 1.57;
    if (!on) box(g, 0xff8a26, 0.675, 1.39, 0.202, 0.154, 0.039, 0.022, false);
    soft(g, 0x45435e, -0.22, 0.993, 0.32, 0.825, 0.059, 0.29, 0.026);
    decal(
      g,
      'keys',
      -0.22,
      1.026,
      0.32,
      0.8,
      0.26,
      (c) => {
        c.fillStyle = '#adaec3';
        for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) c.fillRect(i * 39 + 4, j * 80 + 12, 31, 55);
      },
      'floor',
    );
    shape(g, ball, navy, 0.394, 1.025, 0.309, 0.079, 0.065, 0.133);
    if (club) {
      chair = d.n % 2 ? 0x46faff : 0xff4aea;
      for (let y of [1.53, 1.717]) shape(g, fan, chair, 0.675, y, 0.222, 0.079, 0.079, 0.079, false);
    }
    seat(g, -0.11, 1.03, [chair, chair, 0x258275, 0xbc6961, 0x345572][project.place], club);
    high = 1.99;
  } else if (t === 'isp') {
    soft(g, white, 0, 1.16, -0.49, 0.7, 0.8, 0.55);
    soft(g, 0x346e8d, 0, 1.14, -0.21, 0.55, 0.3, 0.06);
    box(g, led, 0, 1.12, -0.163, 0.32, 0.064, 0.04, false);
    soft(g, white, 0, 0.41, -0.65, 0.12, 0.82, 0.13);
  } else {
    if (d.mount === 'wall') {
      soft(g, 0x647487, 0, y + 0.18, -0.389, 1.18, 0.41, 0.081);
      for (const x of [-0.52, 0.52]) box(g, metal, x, y + 0.09, -0.31, 0.09, 0.26, 0.18);
    } else if (rack) {
      soft(g, 0xb4cbd1, 0, y - 0.08, 0, 1.57, 0.15, 1.06, 0.045);
      for (let a of [-1, 1]) box(g, 0x738b9d, a * 0.618, y - 0.24, -0.44, 0.073, 0.4, 0.08);
    } else desk(g, 1.74);
    if (t === 'pos' || t === 'pay') {
      checkout(g, d, on, led);
      high = t === 'pos' ? 2.25 : 1.65;
    } else if (t === 'print') {
      soft(g, 0x656a82, 0, 1.27, 0, 1.35, 0.52, 0.88);
      soft(g, white, 0, 1.54, 0, 1.38, 0.16, 0.89);
      box(g, white, 0, 1.76, -0.31, 0.87, 0.51, 0.058);
      soft(g, navy, 0, 1.265, 0.443, 1.05, 0.18, 0.032);
      box(g, white, 0, 1.22, 0.628, 0.81, 0.033, 0.51);
      box(g, led, 0.49, 1.54, 0.45, 0.146, 0.055, 0.034, false);
      high = 2.1;
    } else if (t === 'ap') {
      cyl(g, 0, y + 0.149, 0, 0.49, 0.26, white);
      cyl(g, 0, y + 0.29, 0, 0.26, 0.03, led);
      high = y + 0.41;
    } else {
      const sw = t === 'sw';
      soft(g, t === 'onu' ? white : 0x303246, 0, y + 0.255, 0, sw ? 1.52 : 1.253, 0.51, 0.745, 0.063);
      high = y + 0.68;
      if (t === 'router') {
        for (let a of [-1, 1]) {
          cyl(g, a * 0.46, y + 0.775, -0.25, 0.046, 0.79, navy).rotation.z = -a * 0.13;
          shape(g, ball, navy, a * 0.512, y + 1.164, -0.25, 0.044, 0.045, 0.044);
        }
        high = y + 1.23;
      }
    }
  }
  g.rotation.y = rad(d);
  models[d.id] = g;
  jackDetails(d, g);
  const hi = selected === d.id || source === d.id;
  if (hi || !on) {
    let color = hi ? 0x7746ff : 0xff8c1b;
    for (let sign of [-1, 1]) {
      const wid = rack ? 0.758 : 1.136,
        dep = rack ? 0.49 : 0.89,
        h = rack ? y + 0.012 : 0.063;
      box(g, color, 0, h, sign * dep, wid * 2, 0.034, 0.052, false);
      box(g, color, sign * wid, h, 0, 0.052, 0.034, dep * 2, false);
    }
  }
  if (d.id !== -1) batchParts(g);
  centers[d.id] = new T.Vector3(x, high, z);
  if (d.id !== -1) {
    // Reject whole devices before testing their small sockets and surfaces.
    hits.push({ id: d.id, group: g, bounds: new T.Box3().setFromObject(g) });
  }
}
function deviceHit() {
  let nearest;
  for (const entry of hits) {
    if (!entry.group.visible || !ray.ray.intersectsBox(entry.bounds)) continue;
    const hit = ray.intersectObject(entry.group, true)[0];
    if (hit && (!nearest || hit.distance < nearest.distance))
      nearest = { id: entry.id, distance: hit.distance };
  }
  return nearest;
}
function wire(points, col, highlight = false) {
  let path = new T.CurvePath(),
    p = points.map((a) => new T.Vector3(...a)),
    from = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const b = p[i],
      c = p[i + 1],
      r = Math.min(0.14, b.distanceTo(from) * 0.47, b.distanceTo(c) * 0.43);
    if (r < 0.001) continue;
    const u = b.clone().lerp(from, r / b.distanceTo(from)),
      v = b.clone().lerp(c, r / b.distanceTo(c));
    path.add(new T.LineCurve3(from, u));
    path.add(new T.QuadraticBezierCurve3(u, b, v));
    from = v;
  }
  path.add(new T.LineCurve3(from, p.at(-1)));
  const tube = new T.TubeGeometry(
    path,
    Math.max(20, path.curves.length * 3, Math.ceil(path.getLength() * (eco ? 8 : 18))),
    highlight ? 0.043 : 0.024,
    eco ? 5 : 7,
    false,
  );
  tube.userData.tmp = true;
  shape(root, tube, col, 0, 0, 0, 1, 1, 1, !highlight).castShadow = false;
  if (highlight) {
    const count = Math.max(40, Math.ceil(path.getLength() * 23));
    const trace = new T.TubeGeometry(path, count, 0.033, 6, false);
    const idx = trace.index.array,
      kept = [];
    for (let j = 0; j < count; j++) if (j % 7 < 4) kept.push(...idx.subarray(j * 36, (j + 1) * 36));
    trace.setIndex(kept);
    trace.userData.tmp = true;
    const mesh = new T.Mesh(trace, traceInk);
    mesh.renderOrder = 12;
    root.add(mesh);
  }
}
let gridOn = false,
  panMode = false,
  draftTurn = 0,
  orbit = new T.Vector3(0, 1.69, 0.18),
  models = {},
  gridLines,
  ghost = null,
  closeUp = null,
  flight = 0;
const clamp = (a, b, c) => Math.min(c, Math.max(b, a)),
  rad = (d) => ((d.turn || 0) * Math.PI) / 180;
function anchor(d) {
  if (d.mount === 'wall' || d.mount === 'shelf') return { x: d.x, z: d.z, y: d.height, rack: true };
  if (Number.isFinite(d.x)) return { x: d.x, z: d.z, y: 0.97, rack: false };
  const rack =
    d.r === 0 &&
    d.c >= 2 &&
    ['onu', 'router', 'sw', 'ap'].includes(d.t) &&
    !nodes().some((x) => !Number.isFinite(x.x) && x.r === 0 && x.c >= 2 && rear(x));
  return rack
    ? { x: [1.98, 3.46, 5.05][d.c - 2], z: -4.56, y: 2.51, rack }
    : { ...spot(d.c, d.r), rack: false, y: 0.97 };
}
function localWorld(d, x, y, z) {
  let a = anchor(d),
    c = Math.cos(rad(d)),
    s = Math.sin(rad(d));
  return [a.x + x * c + z * s, y, a.z + z * c - x * s];
}
function footprint(d) {
  let { rack } = anchor(d),
    pc = d.t === 'pc',
    isp = d.t === 'isp';
  let w = rack ? 0.735 : pc ? 1.064 : isp ? 0.37 : 0.875,
    h = rack ? 0.51 : pc ? 1.026 : isp ? 0.45 : 0.649;
  const [x, , z] = localWorld(d, 0, 0, pc ? 0.4 : isp ? -0.47 : 0),
    c = Math.cos(rad(d)),
    s = Math.sin(rad(d));
  return { x, z, w, h, u: [c, -s], v: [s, c], rack };
}
const extent = (a, [x, z]) =>
  a.w * Math.abs(a.u[0] * x + a.u[1] * z) + a.h * Math.abs(a.v[0] * x + a.v[1] * z);
function intersects(a, b) {
  return (
    a.rack === b.rack &&
    [a.u, a.v, b.u, b.v].every(
      (k) => Math.abs((a.x - b.x) * k[0] + (a.z - b.z) * k[1]) < extent(a, k) + extent(b, k) - 0.001,
    )
  );
}
function fits(d) {
  if (d.t !== 'isp') {
    const [x, , z] = localWorld(
      d,
      d.t === 'pc' ? 0.675 : d.t === 'print' ? 0.32 : 0,
      0,
      equipment[d.t] ? localJack(d, 0)[2] - 0.335 : rear(d) ? -0.84 : 0.85,
    );
    const margin = equipment[d.t]?.dual ? 0.164 : 0;
    if (x < wallX + margin || z < wallZ + margin || x > 6 - margin || z > 6 - margin) return false;
  }
  let a = footprint(d),
    w = extent(a, [1, 0]),
    h = extent(a, [0, 1]);
  if (
    nodes().some((x) =>
      x.via?.some(
        ([s, u, v]) =>
          s === 'floor' &&
          Math.abs((u - a.x) * a.u[0] + (v - a.z) * a.u[1]) < a.w &&
          Math.abs((u - a.x) * a.v[0] + (v - a.z) * a.v[1]) < a.h,
      ),
    )
  )
    return false;
  if (a.x - w < -5.85 || a.x + w > 6.03 || a.z - h < -5.08 || a.z + h > 6.02) return false;
  return !nodes().some(
    (other) =>
      other.id !== d.id &&
      (intersects(a, footprint(other)) ||
        (anchor(other).rack &&
          wallBounds(other)[3] < (equipment[d.t]?.height ?? 2.09) &&
          intersects({ ...a, rack: true }, footprint(other)))),
  );
}
function clearArea(x, z, w, h) {
  return !nodes().some((d) => {
    const f = footprint(d);
    return (
      (!f.rack || wallBounds(d)[3] < 2) && intersects({ x, z, w, h, rack: f.rack, u: [1, 0], v: [0, 1] }, f)
    );
  });
}
function drawGrid() {
  const pts = [];
  for (let i = -23; i <= 24; i++) pts.push(i / 4, 0.034, -5, i / 4, 0.034, 6);
  for (let i = -20; i <= 24; i++) pts.push(-5.75, 0.034, i / 4, 6, 0.034, i / 4);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.userData.tmp = true;
  gridLines = new T.LineSegments(geo, gridMaterial);
  root.add(gridLines);
  gridLines.visible = gridOn;
}
const gridMaterial = new T.LineBasicMaterial({ color: 0x613db5, transparent: true, opacity: 0.48 });
function rotateItem(degrees) {
  const d = get(moveId || selected);
  if (!d && (!tool || tool === 'cable')) return;
  if (mount !== 'desk') return;
  if (tool && tool !== 'cable') {
    draftTurn = (draftTurn + degrees + 360) % 360;
    if (ghost) previewAt(ghost.x, ghost.z);
    controls();
    return;
  }
  if (!d || d.t === 'isp') return;
  const next = { ...d, turn: ((d.turn || 0) + degrees + 360) % 360 };
  if (anchor(d).rack) return message('Спочатку перенесіть пристрій зі стійки на підлогу.');
  if (!fits(next)) return message('Замало місця для повороту. Відсуньте пристрій від сусідів.');
  remember();
  d.turn = next.turn;
  render();
}
function freePlace(x, z, turn = draftTurn, id = moveId, t = tool) {
  if (!t || t === 'cable' || teacher) return;
  if (!id && nodes().length >= 25) return message('У кімнаті вже 25 пристроїв.');
  const pos = snapped(x, z),
    next = { id, t, ...pos, turn };
  if (!fits(next)) return message('Тут замало місця. Спробуйте іншу позицію або поворот.');
  remember();
  const d = id ? get(id) : add(t, 0, 0);
  delete d.mount;
  delete d.side;
  delete d.height;
  Object.assign(d, pos, { turn });
  resetMode();
  selected = d.id;
  render();
}
function snapped(x, z) {
  const n = gridOn ? 4 : 1000;
  return { x: Math.round(x * n) / n, z: Math.round(z * n) / n };
}
function setTool(d) {
  resetMode();
  tool = d.t;
  moveId = d.id;
  draftTurn = d.turn || 0;
  if (webgl && gear(d.t)) {
    view = 'cube';
    mount = anchor(d).rack ? d.mount || 'shelf' : 'desk';
  }
  if (!['cube', 'grid'].includes(view)) view = webgl ? 'cube' : 'grid';
  render();
}
function localJack(d, i) {
  const spec = equipment[d.t];
  if (spec) {
    const [x, y, z] = spec.jack;
    return [x + (spec.dual ? (i === 0 ? 0.164 : -0.164) : 0), y, z - 0.014];
  }
  const y = anchor(d).y;
  switch (d.t) {
    case 'isp':
      return [0, 1.14, -0.15];
    case 'pc':
      return [0.675, 1.41, -0.501];
    case 'pos':
      return [0, 1.137, -0.446];
    case 'pay':
      return [0, 1.13, -0.414];
    case 'print':
      return [0.32, 1.26, -0.464];
    case 'ap':
      return [0, y + 0.15, 0.51];
    case 'sw':
      return [(((i - 1) % 8) - 3.5) * 0.172, y + (i > 8 ? 0.14 : 0.36), 0.386];
    default:
      return [(i - (d.t === 'onu' ? 0.5 : 2)) * (d.t === 'onu' ? 0.35 : 0.219), y + 0.24, 0.39];
  }
}
const rear = (d) => !!equipment[d.t] || ['pc', 'pos', 'pay', 'print'].includes(d.t),
  jack = (d, i) => localWorld(d, ...localJack(d, i));
function jackDetails(d, g) {
  const t = d.t,
    sw = t === 'sw',
    pc = t === 'pc';
  if (pc) {
    const panel = group(g, 0.675, 1.405, -0.492);
    panel.rotation.y = Math.PI;
    soft(panel, 0x494e60, 0, 0, 0, 0.369, 0.787, 0.02, 0.009);
    for (const x of [-0.153, 0.153])
      for (const y of [-0.36, 0.36]) cyl(panel, x, y, 0.013, 0.011, 0.01, 0xb2b5c0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 11; i++) box(panel, 0x1d212e, 0, 0.192 + i * 0.014, 0.015, 0.247, 0.007, 0.007);
    for (const x of [-0.055, 0.055]) {
      box(panel, 0xb9bac6, x, -0.159, 0.016, 0.086, 0.046, 0.012);
      box(panel, 0x163156, x, -0.159, 0.025, 0.076, 0.037, 0.01);
      box(panel, 0x408cff, x, -0.15, 0.032, 0.061, 0.012, 0.008);
    }
    for (const j of [-1, 0, 1])
      cyl(panel, j * 0.075, -0.243, 0.02, 0.022, 0.012, [0xf692ae, 0x73f28f, 0x69bdfb][j + 1]).rotation.x =
        Math.PI / 2;
  }
  for (const pin of sockets(d)) {
    const [x, y, z] = localJack(d, pin.i),
      a = group(g, x, y, z);
    if (rear(d)) a.rotation.y = Math.PI;
    const fiber = pin.kind === 'fiber',
      rim = fiber ? 0x32c994 : pin.kind === 'wan' ? 0x358cff : pc ? 0xc5c9cc : 0xffc14a;
    box(a, rim, 0, 0, 0, 0.15, 0.128, 0.034);
    box(a, 0x121726, 0, 0.006, 0.018, 0.12, 0.085, 0.006);
    if (fiber) {
      cyl(a, 0, 0, 0.023, 0.041, 0.014, 0xc8e5d9).rotation.x = 1.571;
      cyl(a, 0, 0, 0.032, 0.025, 0.012, 0x21434d).rotation.x = 1.571;
    } else {
      box(a, 0x121726, 0, -0.038, 0.019, 0.054, 0.031, 0.006);
      for (let i = 0; i < 8; i++)
        box(a, 0xffcc68, (i - 3.5) * 0.013, 0.031, 0.023, 0.007, 0.027, 0.004, false);
    }
    box(a, pin.peer ? 0x40ff8b : 0x919698, 0.052, -0.05, 0.023, 0.019, 0.009, 0.005, false);
    const label = sw ? String(pin.i) : pin.label;
    decal(a, 'port' + label, 0, sw ? 0.093 : 0.112, 0.026, sw ? 0.09 : 0.174, sw ? 0.059 : 0.075, (c) => {
      c.fillStyle = '#1c2136';
      c.fillRect(0, 0, 512, 320);
      c.fillStyle = '#fff';
      c.font = 'bold 225px Arial';
      c.textAlign = 'center';
      c.fillText(label, 256, 237, 475);
    });
    if (pin.peer) plugModel(a, fiber);
    else if (source === d.id && startPort === pin.i) {
      const temp = group(a);
      temp.name = 'pending';
      plugModel(temp, fiber);
      cyl(temp, 0, -0.065, 0.29, 0.027, 0.155, fiber ? 0xffb351 : 0x3276ed).rotation.x = -0.41;
    }
  }
}
// Wall coordinates unfold at the inside corner. All distances are in room units.
const overlayInk = (color, opacity = 1) =>
  new T.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false });
const traceInk = new T.MeshBasicMaterial({
    color: 0x771eed,
    depthFunc: T.GreaterDepth,
    depthWrite: false,
    transparent: true,
    opacity: 0.76,
  }),
  pins = [overlayInk(0xffb724), overlayInk(0x37e0ad)];
function routePin(pt, index) {
  const [x, y, z] = pt,
    ballPoint = new T.Mesh(ball, pins[index < 0 ? 1 : 0]);
  ballPoint.position.set(x, y, z);
  ballPoint.scale.setScalar(0.117);
  ballPoint.renderOrder = 14;
  root.add(ballPoint);
}
let laying = null,
  mount = 'desk',
  maps = null,
  marker = null;
const gear = (t) => ['router', 'onu', 'sw', 'ap'].includes(t);
const floorY = 0.046,
  wallX = -5.8,
  wallZ = -5;
const surfacePoint = ([side, u, v]) =>
  side === 'floor' ? [u, floorY, v] : side === 'back' ? [u, v, wallZ] : [wallX, v, u];
const unfold = ([side, u, v]) => [side === 'back' ? u - wallX : wallZ - u, v];
const fold = ([u, v]) => (u >= 0 ? [wallX + u, v, wallZ] : [wallX, v, wallZ - u]);
const dec = (n) => Math.round(n * 1000) / 1000;
function wallBounds(d) {
  const a = anchor(d),
    side = d.side || 'back',
    u = side === 'back' ? a.x : a.z;
  return [
    side,
    u - 0.79,
    u + 0.79,
    a.y - (d.mount === 'wall' ? 0.09 : 0.46),
    a.y + (d.t === 'router' ? 1.24 : 0.57),
  ];
}
const fixtures = [
  ['back', -4.91, -3.28, 0.88, 4.19],
  ['back', -3.08, 1.17, 1.56, 3.84],
  ['back', -1.4, -0.51, 3.78, 4.5],
  ['left', -3.91, 3.26, 0.22, 4.4],
  ['back', -5.33, -4.47, 0, 1.61],
];
function blockedWall([side, l, r, b, t], id) {
  return [
    ...fixtures,
    ...nodes()
      .filter((d) => d.id !== id && anchor(d).rack)
      .map(wallBounds),
  ].some(([s, x, X, y, Y]) => s === side && r > x && l < X && b < Y && t > y);
}
function validMount(d) {
  const bounds = wallBounds(d),
    [side, l, r, b, t] = bounds;
  if (hitsDuct(bounds)) return false;
  if (nodes().some((x) => x.via?.some(([s, u, h]) => s === side && u > l && u < r && h > b && h < t)))
    return false;
  if (l < (side === 'left' ? -4.9 : -5.72) || r > 5.97 || b < 0.32 || t > 4.46 || blockedWall(bounds, d.id))
    return false;
  return !nodes().some(
    (x) =>
      x.id !== d.id &&
      intersects({ ...footprint(d), rack: false }, footprint(x)) &&
      b < (equipment[x.t]?.height ?? 2.09),
  );
}
function pickSurface(e) {
  ray.setFromCamera(viewPoint(e), camera);
  const r = ray.ray,
    choices = [];
  for (const [side, key, n] of [
    ['floor', 'y', floorY],
    ['back', 'z', wallZ],
    ['left', 'x', wallX],
  ]) {
    if (r.direction[key] >= -0.0001) continue;
    const t = (n - r.origin[key]) / r.direction[key],
      v = r.at(t, new T.Vector3());
    if (
      t < 0 ||
      v.x < wallX - 0.001 ||
      v.x > 6 ||
      v.z < wallZ - 0.001 ||
      v.z > 6 ||
      v.y < floorY - 0.001 ||
      v.y > 4.48
    )
      continue;
    const k = gridOn ? 4 : 100;
    choices.push([
      t,
      [
        side,
        Math.round((side === 'left' ? v.z : v.x) * k) / k,
        Math.round((side === 'floor' ? v.z : v.y) * k) / k,
      ],
    ]);
  }
  return choices.sort((a, b) => a[0] - b[0])[0]?.[1];
}
function mounted(e, t, id, mode) {
  const p = pickSurface(e);
  if (!p || p[0] === 'floor') return null;
  const [side, u, h] = p,
    left = side === 'left',
    dist = mode === 'wall' ? (t === 'ap' ? 0.53 : 0.42) : 0.565;
  const y = dec(clamp(h - 0.23, 1, t === 'router' ? 3.2 : 3.85));
  return {
    id,
    t,
    side,
    mount: mode,
    height: y,
    turn: left ? 90 : 0,
    x: left ? dec(-5.925 + dist) : u,
    z: left ? u : dec(-5.125 + dist),
  };
}
function wallPreview(e, commit = false) {
  const id = drag?.moving || moveId,
    d = get(id),
    t = d?.t || tool,
    mode = drag?.moving ? d.mount || 'shelf' : mount;
  const next = mounted(e, t, id, mode);
  clearPreview();
  if (!next) {
    if (commit) message('Натисніть на стіну. Для столу виберіть «На столі».');
    return;
  }
  const valid = validMount(next);
  if (commit) {
    if (!valid) return message('Це місце зайняте. Спробуйте іншу висоту або вільну ділянку стіни.');
    if (!id && nodes().length >= 25) return message('У кімнаті вже 25 пристроїв.');
    remember();
    const obj = d || add(t, 0, 0);
    Object.assign(obj, next, { id: obj.id });
    resetMode();
    selected = obj.id;
    render();
    return;
  }
  device3({ ...next, id: -1, n: d?.n || 1, up: 0 });
  const mesh = models[-1];
  delete models[-1];
  if (d) models[d.id].visible = false;
  const mark = new T.Mesh(cube, markers[valid ? 0 : 1]);
  mark.scale.set(1.64, 0.83, 0.045);
  mark.position.set(0, next.height + 0.2, 0.537);
  mesh.add(mark);
  ghost = { mesh, wall: true };
  canvas.style.cursor = valid ? 'crosshair' : 'not-allowed';
  motionPaint();
}
function deskBlocks() {
  const list = [];
  for (const d of nodes()) {
    if (anchor(d).rack || d.t === 'isp') continue;
    const f = footprint(d);
    const a = anchor(d);
    list.push([a.x, a.z, f.w + 0.04, 0.666, f.u[0], f.u[1]]);
    if (d.t === 'pc') {
      const [x, , z] = localWorld(d, -0.11, 0, 1.03);
      list.push([x, z, 0.49, 0.45, f.u[0], f.u[1]]);
    }
  }
  list.push(...furnishings);
  return list;
}
// Rasterize once per arrangement, then search along four axes with a bend penalty.
function makeMap(wall) {
  const w = wall ? 228 : 119,
    h = wall ? 45 : 111,
    x0 = wall ? -11 : wallX,
    y0 = wall ? 0 : wallZ;
  const blocks = wall
    ? [
        ...fixtures,
        ...nodes()
          .filter((d) => anchor(d).rack)
          .map(wallBounds),
      ]
    : deskBlocks();
  const cost = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const x = x0 + (i % w) / 10,
      y = y0 + Math.floor(i / w) / 10;
    if (wall) {
      const u = x >= 0 ? x + wallX : wallZ - x;
      if (
        blocks.some(
          ([s, l, r, b, t]) =>
            (x >= 0 ? 'back' : 'left') === s && u > l - 0.04 && u < r + 0.04 && y > b - 0.04 && y < t + 0.04,
        )
      )
        cost[i] = 220;
    } else if (
      blocks.some(
        ([a, b, rx, rz, c, s]) =>
          Math.abs((x - a) * c + (y - b) * s) < rx && Math.abs((y - b) * c - (x - a) * s) < rz,
      )
    )
      cost[i] = 95;
  }
  if (!wall) {
    // Keep floor cables outside solid plinths even when the aisle is full.
    for (const d of nodes().filter((d) => d.t === 'cabinet' || d.t === 'kiosk')) {
      const f = footprint(d),
        radius = d.t === 'kiosk' ? 0.59 : 0.75;
      for (let i = 0; i < cost.length; i++) {
        const dx = x0 + (i % w) / 10 - f.x,
          dz = y0 + Math.floor(i / w) / 10 - f.z;
        if (Math.abs(dx * f.u[0] + dz * f.u[1]) < radius && Math.abs(dx * f.v[0] + dz * f.v[1]) < 0.55)
          cost[i] = 255;
      }
    }
    // If a row closes the aisle, pass below the worktop while keeping clear of legs.
    for (const d of nodes()) {
      if (d.t === 'isp' || anchor(d).rack || ['kiosk', 'cabinet'].includes(d.t)) continue;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const feet = [[a * (d.t === 'pc' ? 0.93 : d.t === 'board' ? 0.59 : 0.74), b * 0.43]];
          if (d.t === 'pc') feet.push([-0.11 + a * 0.325, 1.03 + b * 0.29]);
          for (const [u, v] of feet) {
            const [x, , z] = localWorld(d, u, 0, v);
            for (let i = Math.max(0, Math.floor((x - x0) * 10) - 1); i < Math.min(w, (x - x0) * 10 + 2); i++)
              for (
                let j = Math.max(0, Math.floor((z - y0) * 10) - 1);
                j < Math.min(h, (z - y0) * 10 + 2);
                j++
              )
                if (Math.hypot(x0 + i / 10 - x, y0 + j / 10 - z) < 0.14) cost[j * w + i] = 255;
          }
        }
    }
  }
  const ix = ([x, y]) =>
    clamp(Math.round((x - x0) * 10), 0, w - 1) + clamp(Math.round((y - y0) * 10), 0, h - 1) * w;
  const point = (i) => [
    dec(x0 + (i % w) / 10),
    Math.max(wall ? floorY : -5, dec(y0 + Math.floor(i / w) / 10)),
  ];
  return { w, h, cost, ix, point, wall };
}
function routeAcross(map, a, b) {
  const { w, h, cost, ix, point, wall } = map,
    start = ix(a),
    end = ix(b);
  if (start === end) return [a, b];
  const dist = new Float64Array(cost.length).fill(Infinity),
    prev = new Int32Array(cost.length).fill(-1);
  const open = [start];
  dist[start] = 0;
  // Integer costs, bucket queue.
  const buckets = [open];
  let pending = 1;
  for (let n = 0; pending; n++) {
    const q = buckets[n];
    if (!q?.length) continue;
    while (q.length) {
      const i = q.pop();
      pending--;
      if (n !== dist[i]) continue;
      if (i === end) {
        const pts = [b];
        let j = i;
        while (j !== start) {
          const p = prev[j];
          if (p !== start && (j - p !== p - prev[p] || (wall && Math.abs(point(p)[0]) < 0.001)))
            pts.push(point(p));
          j = p;
        }
        pts.push(a);
        pts.reverse();
        if (wall && a[0] * b[0] < 0 && !pts.some((p) => p[0] === 0)) {
          const k = pts.findIndex((v, i) => i && v[0] * pts[i - 1][0] < 0);
          if (k > 0) pts.splice(k, 0, [0, pts[k - 1][1]]);
        }
        return pts;
      }
      for (const step of [1, -1, w, -w]) {
        const j = i + step;
        if (j < 0 || j >= w * h || (step === 1 && j % w === 0) || (step === -1 && i % w === 0)) continue;
        const v = n + 2 + (cost[j] === 255 ? 5000 : cost[j]) + (i !== start && step !== i - prev[i] ? 9 : 0);
        if (v >= dist[j]) continue;
        dist[j] = v;
        prev[j] = i;
        (buckets[v] ??= []).push(j);
        pending++;
      }
    }
  }
}
function cableEnd(d, i) {
  const p = localJack(d, i),
    dir = rear(d) ? -1 : 1,
    a = anchor(d),
    z = p[2] + dir * 0.335;
  const line = [localWorld(d, p[0], p[1], p[2] + dir * 0.244), localWorld(d, p[0], p[1], z)];
  if (a.rack || d.t === 'isp') {
    const h = a.rack ? a.y - (d.mount === 'wall' ? 0.18 : 0.56) : 0.57;
    const left = d.side === 'left',
      u = line[1][left ? 2 : 0],
      end = [left ? 'left' : 'back', u, h];
    line.push(localWorld(d, p[0], h, z), surfacePoint(end));
    return { line, end };
  }
  const [x, , v] = line[1],
    end = ['floor', clamp(x, wallX, 6), clamp(v, wallZ, 6)];
  line.push(surfacePoint(end));
  return { line, end };
}
function cablePath(d, via = d.via || []) {
  const channel = ductBy(laying?.id === d.id ? laying.duct : d.duct);
  const p = get(d.up),
    a = cableEnd(p, d.port),
    b = cableEnd(d, d.inPort ?? (d.t === 'sw' ? 1 : 0));
  const points = [...a.line];
  maps ??= { floor: makeMap(false), wall: makeMap(true) };
  function join(s, t) {
    const f = s[0] === 'floor',
      g = t[0] === 'floor';
    if (f !== g) {
      const wall = f ? t : s,
        base = [wall[0], wall[1], floorY],
        v = surfacePoint(base),
        foot = ['floor', v[0], v[2]];
      if (f) {
        join(s, foot);
        join(base, t);
      } else {
        join(s, base);
        join(foot, t);
      }
    } else if (f)
      points.push(
        ...routeAcross(maps.floor, s.slice(1), t.slice(1))
          .slice(1)
          .map(([x, z]) => [x, floorY, z]),
      );
    else points.push(...routeAcross(maps.wall, unfold(s), unfold(t)).slice(1).map(fold));
  }
  let last = a.end;
  if (channel) {
    // Gather patch leads underneath a wall shelf before following their common drop.
    if (anchor(p).rack && ['router', 'sw'].includes(p.t)) {
      const a = anchor(p),
        mid = [last[0], last[0] === 'left' ? a.z : a.x, last[2]];
      join(last, mid);
      last = mid;
    }
    const run = throughDuct(channel, last, via[0] || b.end);
    join(last, run.entry);
    points.push(...run.inside);
    last = run.exit;
  }
  for (const next of [...via, b.end]) {
    join(last, next);
    last = next;
  }
  points.push(...b.line.slice(0, -1).reverse());
  return points.filter((p, i) => !i || p.some((v, k) => Math.abs(v - points[i - 1][k]) > 0.001));
}
function wiring(d) {
  const p = get(d.up);
  if (!p) return;
  const active = laying?.id === d.id,
    via = active ? laying.via : d.via;
  const pts = cablePath(d, via);
  wirePaths.set(d.id, pts);
  const from = root.children.length;
  const highlight = active ? laying.trace : !laying && !tool && selected === d.id;
  wire(
    pts,
    active
      ? 0x9a36ff
      : highlight
        ? 0x007cdb
        : online(d)
          ? p.t === 'isp'
            ? 0xff9135
            : project.place === 1
              ? 0x66cfff
              : 0x2260c9
          : 0xd77434,
    highlight,
  );
  if (active) {
    laying.length = pts.slice(1).reduce((s, p, i) => s + Math.hypot(...p.map((v, k) => v - pts[i][k])), 0);
    if (highlight) {
      routePin(pts[0], -1);
      routePin(pts.at(-1), -1);
    }
    for (const v of via) routePin(surfacePoint(v), 0);
  }
  for (let i = from; i < root.children.length; i++) root.children[i].userData.wire = d.id;
}
function mountChoices() {
  if (!gear(tool) || view !== 'cube') return '';
  return (
    '<div class="mounts">' +
    [
      ['desk', 'На столі'],
      ['shelf', 'На полиці'],
      ['wall', 'На стіні'],
    ]
      .map(([k, t]) => btn('mount:' + k, '', t, 'mini ' + (mount === k ? 'chosen' : '')))
      .join('') +
    '</div>'
  );
}
function beginRoute(d) {
  clearTimeout(timer);
  $('#message').hidden = true;
  resetMode();
  view = 'cube';
  laying = { id: d.id, duct: d.duct, trace: true, via: [...(d.via || [])] };
  render();
}
function routePanel() {
  const d = get(laying.id),
    p = get(d.up),
    via = laying.via;
  $('#side').innerHTML =
    '<div class="card panel"><div class="row spread"><h3>Впорядкувати кабель</h3>' +
    btn('dropRoute', 'close', 'Скасувати зміни', 'square') +
    '</div><p>' +
    name(p) +
    ' · ' +
    socketLabel(p, d.port) +
    ' → ' +
    name(d) +
    ' · ' +
    socketLabel(d, d.inPort ?? 0) +
    '</p><div class="cableStat"><b>≈ ' +
    laying.length.toFixed(1) +
    ' м</b><span>' +
    via.length +
    ' / 24</span></div><p>Тягніть дріт або жовті точки. Натискайте на підлогу чи стіну, щоб додати поворот. Пунктир показує ділянки за меблями.</p>' +
    btn('finishRoute', 'ok', 'Готово', 'btn wide primary') +
    ductPicker() +
    btn('trace', 'net', laying.trace ? 'Сховати підсвічування' : 'Показати весь шлях', 'mini wide') +
    '<div class="row spread">' +
    btn('backRoute', 'undo', 'Назад', 'mini', via.length ? '' : 'disabled') +
    btn('autoRoute', 'reset', 'Автоматично', 'mini', via.length ? '' : 'disabled') +
    '</div>' +
    via
      .map(
        ([s, x, y], i) =>
          '<button class="link" data-a="delRoute:' +
          i +
          '">' +
          (i + 1) +
          ' · ' +
          { floor: 'Підлога', left: 'Ліва стіна', back: 'Задня стіна' }[s] +
          (s === 'floor' ? '' : ' · ' + y + ' м') +
          icon('trash', 15) +
          '</button>',
      )
      .join('') +
    '</div>';
  $('#hint').textContent = 'Перетягніть кабель або жовту точку';
}
function routeButtons() {
  const via = laying.via;
  bar.insertAdjacentHTML(
    'beforeend',
    btn('backRoute', 'undo', 'Назад', 'square', via.length ? '' : 'disabled') +
      btn('finishRoute', 'ok', 'Готово', 'mini chosen'),
  );
}
function routeAction(a) {
  if (drag?.wire) {
    cancelBend();
    drag = null;
    if (!laying) return;
  }
  const d = get(laying.id);
  if (a === 'finishRoute' || a === 'dropRoute') {
    if (
      a === 'finishRoute' &&
      (d.duct !== laying.duct || JSON.stringify(d.via || []) !== JSON.stringify(laying.via))
    ) {
      remember();
      d.via = laying.via;
      if (laying.duct) d.duct = laying.duct;
      else delete d.duct;
    }
    resetMode();
    selected = d.id;
    render();
    return;
  }
  if (a?.startsWith('use:')) laying.duct = +a.split(':')[1] || undefined;
  else if (a === 'trace') laying.trace = !laying.trace;
  else if (a === 'autoRoute') laying.via = [];
  else if (a === 'backRoute' || a === 'undo') laying.via.pop();
  else if (a?.startsWith('delRoute:')) laying.via.splice(+a.split(':')[1], 1);
  else return message('Завершіть маршрут кнопкою «Готово».');
  render();
}
function routeSpot(e, commit) {
  const pt = pickSurface(e);
  if (!marker) {
    marker = group(root);
    shape(marker, ball, 0xffffff, 0, 0, 0, 0.104, 0.104, 0.104, false);
    shape(marker, ball, 0x7437ea, 0, 0, 0, 0.078, 0.14, 0.078, false);
  }
  marker.children.forEach((m) => (m.renderOrder = 16));
  marker.visible = !!pt;
  if (!pt) {
    motionPaint();
    if (commit) message('Оберіть місце всередині кімнати.');
    return;
  }
  const floor = pt[0] === 'floor',
    map = floor ? maps.floor : maps.wall;
  const valid = !map.cost[map.ix(floor ? pt.slice(1) : unfold(pt))];
  marker.position.set(...surfacePoint(pt));
  marker.children[0].material = valid ? pins[1] : pins[0];
  canvas.style.cursor = valid ? 'crosshair' : 'not-allowed';
  if (!commit) return motionPaint();
  if (!valid) return message('Тут перешкода. Виберіть вільну ділянку стіни або підлоги.');
  if (laying.via.length >= 24) return message('Уже є 24 точки. Видаліть зайву або завершіть маршрут.');
  if (JSON.stringify(laying.via.at(-1)) !== JSON.stringify(pt)) laying.via.push(pt);
  render();
}

const hud = document.createElement('div');
hud.id = 'focusHud';
hud.setAttribute('role', 'dialog');
hud.setAttribute('aria-label', 'Виберіть гніздо');
W.append(hud);
const bar = document.createElement('div');
bar.id = 'editBar';
$('#stage').insertBefore(bar, W);
let zoomGoal = 1,
  zoomFrame = 0,
  turnFrame = 0,
  zoomAnchor = null;
function controls() {
  const d = get(moveId || selected),
    canRotate = (mount === 'desk' && tool && tool !== 'cable') || (d && d.t !== 'isp' && !anchor(d).rack);
  bar.hidden = view !== 'cube' && view !== 'grid';
  bar.innerHTML =
    btn('gridSnap', 'grid', 'Сітка', 'mini' + (gridOn ? ' active' : ''), 'aria-pressed="' + gridOn + '"') +
    (view === 'cube'
      ? btn('pan', 'move', 'Панорама', 'mini' + (panMode ? ' active' : ''), 'aria-pressed="' + panMode + '"')
      : '') +
    (canRotate
      ? '<div class="rot">' +
        btn('ccw', 'left', 'Повернути ліворуч на 15°', 'square') +
        '<b>' +
        ((tool ? draftTurn : d.turn) || 0) +
        '°</b>' +
        btn('cw', 'right', 'Повернути праворуч на 15°', 'square') +
        '</div>'
      : '');
  ductControls();
  if (laying) routeButtons();
  if (gear(tool) && view === 'cube') bar.insertAdjacentHTML('beforeend', mountChoices());
  const counter = $('#zoomPct');
  if (counter) counter.textContent = Math.round(zoom * 100) + '%';
}
let shell, shellKey;
function compose() {
  if (!webgl) return;
  // Furniture yields to moved devices and manual floor routes, not port selection.
  const key = JSON.stringify([
    project.place,
    eco,
    !!clearView(),
    nodes().map((d) => [d.t, d.c, d.r, d.x, d.z, d.mount, d.height, d.side, d.turn, d.via]),
  ]);
  if (shell && key === shellKey) shell.removeFromParent();
  else shell = null;
  if (root) {
    root.traverse((m) => {
      if (m.isInstancedMesh) m.dispose();
      if (m.geometry?.userData.tmp) m.geometry.dispose();
    });
    scene.remove(root);
  }
  wirePaths.clear();
  maps = null;
  marker = null;
  models = {};
  ghost = null;
  root = group(scene);
  hits = [];
  centers = {};
  if (!shell) {
    const content = root;
    root = shell = group(content);
    roomModel();
    batchParts(shell);
    shellKey = key;
    root = content;
  } else {
    shell.visible = true;
    root.add(shell);
  }
  drawGrid();
  drawDucts();
  if (!clearView()) nodes().forEach(wiring);
  nodes()
    .filter((d) => !clearView() || anchor(d).rack || d.t === 'isp')
    .forEach(device3);
  buildChoices();
  renderer.shadowMap.needsUpdate = true;
  paint();
}
function aim(at, a, t, size) {
  const w = W.clientWidth,
    h = W.clientHeight;
  const ratio = pixelRatio(
    w,
    h,
    devicePixelRatio,
    eco,
    !!closeUp && closeUp.progress === 1,
    motion || !!zoomFrame,
  );
  if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
  if (
    canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
    canvas.height !== Math.floor(h * renderer.getPixelRatio())
  )
    renderer.setSize(w, h, false);
  Object.assign(camera, {
    left: -size / 2,
    right: size / 2,
    top: (size * h) / w / 2,
    bottom: (-size * h) / w / 2,
  });
  camera.position
    .set(24 * Math.sin(a) * Math.cos(t), 24 * Math.sin(t), 24 * Math.cos(a) * Math.cos(t))
    .add(at);
  camera.lookAt(at);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
const defaultSize = () => Math.max(15.55, (13.39 * W.clientWidth) / W.clientHeight);
function paint() {
  if (!webgl || view !== 'cube' || !W.clientWidth || !W.clientHeight) return;
  const w = W.clientWidth,
    h = W.clientHeight;
  if (closeUp) {
    drawZoom(closeUp.progress);
    return;
  }
  aim(orbit, angle, tilt, defaultSize() / zoom);
  drawScene();
  const counter = $('#zoomPct');
  if (counter) counter.textContent = Math.round(zoom * 100) + '%';
  moveChoices();
  const quick = tool === 'cable';
  if ((source && choices.children.length) || (!quick && tool) || ghost || laying || ductMode) {
    $('#pin').hidden = true;
    return;
  }
  let d = quick
      ? source
        ? targetsFrom(get(source))[0]
        : diagnostics().broken.find((x) => optionsFor(x).length)
      : get(source || selected) || diagnostics().broken[0],
    pin = $('#pin');
  pin.hidden = !d;
  if (!pin.hidden && centers[d.id]) {
    const pos = centers[d.id].clone().project(camera);
    pin.hidden = Math.abs(pos.x) > 0.92 || Math.abs(pos.y) > 0.9;
    pin.style.left = clamp(((pos.x + 1) * w) / 2, 56, w - 56) + 'px';
    pin.style.top = ((1 - pos.y) * h) / 2 - 5 + 'px';
    pin.textContent = (quick ? '→ ' : online(d) ? '✓ ' : '! ') + shortName(d);
    pin.style.background = quick || online(d) ? '#8bf1c5' : '';
    pin.dataset.id = d.id;
  }
}
function viewPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return new T.Vector2(
    ((e.clientX - rect.left) / rect.width) * 2 - 1,
    1 - ((e.clientY - rect.top) / rect.height) * 2,
  );
}
function atFloor(pt) {
  ray.setFromCamera(pt, camera);
  return ray.ray.intersectPlane(ground, new T.Vector3());
}
function cast(e) {
  ray.setFromCamera(viewPoint(e), camera);
  return deviceHit()?.id;
}
function stopZoom() {
  if (zoomFrame) {
    motion = true;
    settleMotion();
  }
  cancelAnimationFrame(zoomFrame);
  zoomFrame = 0;
  zoomGoal = zoom;
}
function magnify(factor, pt) {
  if (closeUp) return;
  zoomGoal = clamp(zoomGoal * factor, 0.68, 6);
  zoomAnchor = pt;
  if (zoomFrame) return;
  // Time-based easing keeps zoom from trailing the wheel on a slow GPU.
  let last = performance.now();
  const frame = (now) => {
    const before = atFloor(zoomAnchor);
    const elapsed = Math.max(8, now - last);
    last = now;
    zoom += (1 - Math.exp(-elapsed / (eco ? 27 : 43))) * (zoomGoal - zoom);
    if (Math.abs(zoomGoal - zoom) < 0.008) zoom = zoomGoal;
    aim(orbit, angle, tilt, defaultSize() / zoom);
    if (before) orbit.add(before.sub(atFloor(zoomAnchor)));
    orbit.x = clamp(orbit.x, -7, 7);
    orbit.z = clamp(orbit.z, -7, 7);
    paint();
    zoomFrame = zoom === zoomGoal ? 0 : requestAnimationFrame(frame);
    if (!zoomFrame) {
      motion = true;
      settleMotion();
    }
  };
  zoomFrame = requestAnimationFrame(frame);
}
function cameraButton(a) {
  if (a === 'reset') {
    hideDuctGhost();
    resetCam();
    panMode = false;
    controls();
    paint();
    return;
  }
  if (a === 'plus' || a === 'minus') return magnify(a === 'plus' ? 1.28 : 1 / 1.28, new T.Vector2());
  const from = angle,
    to = clamp(angle + (a === 'left' ? -0.3 : 0.3), -0.27, 1.3),
    time = performance.now();
  cancelAnimationFrame(turnFrame);
  function spin(t) {
    let k = clamp((t - time) / 260, 0, 1);
    motion = true;
    settleMotion();
    angle = from + (to - from) * (1 - (1 - k) ** 3);
    paint();
    if (k < 1) turnFrame = requestAnimationFrame(spin);
  }
  turnFrame = requestAnimationFrame(spin);
}
function zoomPorts(d, tip) {
  if (closeUp) return;
  stopZoom();
  cancelAnimationFrame(turnFrame);
  drag = null;
  if (view !== 'cube') {
    view = 'cube';
    render();
  }
  const list = sockets(d),
    center = new T.Vector3();
  list.forEach((p) => center.add(new T.Vector3(...jack(d, p.i))));
  center.divideScalar(list.length);
  center.y += d.t === 'sw' ? 0.002 : 0.024;
  const direction = rad(d) + (rear(d) ? Math.PI : 0);
  closeUp = {
    d,
    list,
    center,
    tip,
    progress: 0,
    delta: Math.atan2(Math.sin(direction - angle), Math.cos(direction - angle)),
    mode: false,
    locked: true,
  };
  const prev = get(source),
    again = prev && prev !== d;
  const temp = models[d.id]?.getObjectByName('pending');
  if (temp) temp.visible = false;
  hud.innerHTML =
    '<div class="focusTop"><div>' +
    progressRail(again ? 3 : 1) +
    '<small>' +
    (again
      ? '3 / 3 · ' + name(prev) + ' · ' + socketLabel(prev, startPort)
      : '1 / 3 · Вставте перший штекер') +
    '</small><h2>' +
    name(d) +
    '</h2></div>' +
    btn('leaveFocus', 'close', 'Повернутися до кімнати', 'square') +
    '</div><div class="focusBottom"><div class="portStatus" role="status">Натисніть на вільне гніздо</div><p id="portHint">' +
    tip +
    '</p><div class="row spread">' +
    btn('leaveFocus', 'back', 'До кімнати', 'mini') +
    (again ? btn('changeEnd', 'plug', 'Змінити перший порт', 'mini') : '') +
    '</div></div>';
  for (let p of list) {
    const b = document.createElement('button');
    b.className = 'jackHit' + (p.peer ? ' busy' : targetAllowed(d, p) ? ' available' : '');
    b.dataset.a = 'plug:' + d.id + ':' + p.i;
    const descr = p.label + ' · ' + (p.peer ? 'підключено ' + name(p.peer) : 'вільний');
    b.setAttribute('aria-label', descr);
    b.setAttribute('aria-disabled', !!p.peer);
    b.title = descr;
    b.onmouseenter = b.onfocus = () => {
      if (closeUp) hud.querySelector('.portStatus').textContent = descr;
    };
    b.onmouseleave = () => {
      if (closeUp && !closeUp.locked)
        hud.querySelector('.portStatus').textContent = 'Натисніть на вільне гніздо';
    };
    hud.append(b);
  }
  document.body.classList.add('inspecting');
  for (const el of document.querySelectorAll('header,#tools,#tabs,#editBar,#bottom,#side')) el.inert = true;
  $('#pin').hidden = true;
  W.scrollIntoView({ block: 'nearest' });
  fly(1);
}
function drawZoom(k) {
  const f = closeUp,
    d = f.d,
    w = W.clientWidth,
    h = W.clientHeight;
  const target = Math.max(
    equipment[d.t]
      ? equipment[d.t].dual
        ? 1.18
        : 1.02
      : {
          pc: 0.82,
          pos: 1.51,
          pay: 0.95,
          print: 1.63,
          isp: 1.14,
          sw: 1.81,
          router: 1.59,
          onu: 1.56,
          ap: 1.36,
        }[d.t],
    ((d.t === 'pc' ? 0.93 : 1.02) * w) / Math.max(180, h - 145),
  );
  const size = (defaultSize() / zoom) * Math.pow((target * zoom) / defaultSize(), k);
  const isolated = k > 0.46;
  if (isolated !== f.mode) {
    f.mode = isolated;
    root.children.forEach((x) => (x.visible = isolated ? x === models[d.id] : x !== gridLines || gridOn));
    renderer.shadowMap.needsUpdate = true;
    W.classList.toggle('macro', isolated);
  }
  let look = orbit.clone().lerp(f.center, k);
  look.y -= ((k * size) / w) * clamp(h * 0.063, 12, 38);
  aim(look, angle + k * f.delta, tilt + (0.075 - tilt) * k, size);
  drawScene();
  if (k === 1) {
    hud.querySelectorAll('.jackHit').forEach((b, j) => {
      const pt = new T.Vector3(...jack(d, f.list[j].i)).project(camera);
      const px = w / size;
      Object.assign(b.style, {
        left: ((pt.x + 1) * w) / 2 + 'px',
        top: ((1 - pt.y) * h) / 2 + 'px',
        width: Math.max(30, 0.161 * px) + 'px',
        height: Math.max(28, 0.15 * px) + 'px',
      });
    });
  }
}
function fly(goal, done) {
  cancelAnimationFrame(flight);
  const f = closeUp,
    begin = performance.now(),
    from = f.progress;
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 1
    : (goal ? 730 : 520) * Math.abs(goal - from);
  f.locked = true;
  hud.classList.remove('ready');
  function frame(t) {
    if (closeUp !== f) return;
    const u = duration ? clamp((t - begin) / duration, 0, 1) : 1,
      k = u * u * (3 - 2 * u);
    f.progress = u === 1 ? goal : from + (goal - from) * k;
    paint();
    if (u < 1) {
      flight = requestAnimationFrame(frame);
      return;
    }
    if (goal) {
      f.locked = false;
      hud.classList.add('ready');
      hud.querySelector('h2').setAttribute('tabindex', '-1');
      hud.querySelector('h2').focus({ preventScroll: true });
      return;
    }
    const temp = models[f.d.id]?.getObjectByName('pending');
    if (temp) temp.visible = true;
    closeUp = null;
    hud.innerHTML = '';
    document.body.classList.remove('inspecting');
    for (const el of document.querySelectorAll('[inert]')) el.inert = false;
    W.classList.remove('macro');
    if (done) done();
    else paint();
    if (slow && !eco) settleMotion();
  }
  flight = requestAnimationFrame(frame);
}
function exitFocus(done) {
  if (closeUp) fly(0, done);
  else done?.();
}
function mapGrid() {
  gridOn = !gridOn;
  if (gridLines) gridLines.visible = gridOn;
  controls();
  if (view === 'cube') paint();
  else flat();
  message(gridOn ? 'Сітка увімкнена · крок 25 см' : 'Вільне розміщення');
}
const markers = [0x2be6a0, 0xff5d49].map(
  (color) => new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.42, depthWrite: false }),
);
function previewAt(x, z) {
  const id = drag?.moving || moveId,
    d = get(id),
    pos = snapped(x, z),
    turn = drag?.moving ? d.turn || 0 : draftTurn;
  if (!ghost) {
    const copy = { ...(d || {}), id: -1, x: 0, z: 0, turn, t: d?.t || tool, n: d?.n || 1, up: 0 };
    delete copy.mount;
    delete copy.side;
    delete copy.height;
    device3(copy);
    let mesh = models[-1];
    delete models[-1];
    if (d) models[d.id].visible = false;
    const foot = footprint({ ...copy, turn: 0 });
    const mark = new T.Mesh(cube, markers[0]);
    mark.scale.set(foot.w * 2, 0.015, foot.h * 2);
    mark.position.set(0, 0.057, foot.z);
    mesh.add(mark);
    ghost = { mesh, mark, copy };
  }
  Object.assign(ghost, pos, { turn });
  ghost.mesh.position.set(pos.x, 0, pos.z);
  ghost.mesh.rotation.y = (turn * Math.PI) / 180;
  ghost.valid = fits({ ...ghost.copy, id, ...pos, turn });
  ghost.mark.material = markers[ghost.valid ? 0 : 1];
  canvas.style.cursor = ghost.valid ? 'grabbing' : 'not-allowed';
  motionPaint();
}
function clearPreview() {
  if (!ghost) return;
  root.remove(ghost.mesh);
  ghost = null;
  Object.values(models).forEach((m) => (m.visible = true));
  motionPaint();
}
const touches = new Map();
let gesture = null;
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (closeUp) return;
  stopZoom();
  cancelAnimationFrame(turnFrame);
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, viewPoint(e));
  if (touches.size === 2) {
    cancelBend();
    drag = null;
    clearPreview();
    gesture = pinchInfo();
    return;
  }
  const id = cast(e),
    p = atFloor(viewPoint(e)),
    d = get(id);
  const pan = panMode || e.shiftKey || e.button !== 0;
  const wire = !pan && (laying || !id) && !castDuct(e) ? wirePick(e) : null;
  drag = {
    wire,
    x: e.clientX,
    y: e.clientY,
    id,
    a: angle,
    t: tilt,
    p,
    pan,
    grab: !ductMode && !laying && !pan && !tool && d && d.t !== 'isp' && !teacher ? d.id : 0,
  };
};
function pinchInfo() {
  let [a, b] = [...touches.values()];
  return { pt: a.clone().lerp(b, 0.5), dist: Math.max(0.001, a.distanceTo(b)) };
}
canvas.onpointermove = (e) => {
  if (closeUp) return;
  const pt = viewPoint(e);
  if (touches.has(e.pointerId)) touches.set(e.pointerId, pt);
  if (gesture && touches.size === 2) {
    const next = pinchInfo(),
      before = atFloor(gesture.pt);
    zoom = clamp((zoom * next.dist) / gesture.dist, 0.68, 6);
    zoomGoal = zoom;
    aim(orbit, angle, tilt, defaultSize() / zoom);
    orbit.add(before.sub(atFloor(next.pt)));
    gesture = next;
    motionPaint();
    return;
  }
  if (!drag) {
    if (ductMode?.drawing && !panMode) return plotDuct(e, false);
    if (laying && !panMode && wirePick(e)) {
      if (marker && marker.visible) {
        marker.visible = false;
        paint();
      }
      canvas.style.cursor = 'grab';
      return;
    }
    if (laying && !panMode) return routeSpot(e, false);
    const hovered = panMode ? null : cast(e);
    if (!tool && !panMode && !hovered && wirePick(e)) {
      canvas.style.cursor = 'grab';
      return;
    }
    if (!tool && !panMode && castDuct(e)) {
      canvas.style.cursor = 'pointer';
      return;
    }
    if (mount !== 'desk' && !panMode) return wallPreview(e);
    if (tool && tool !== 'cable' && !panMode) {
      const p = atFloor(pt);
      if (p) previewAt(p.x, p.z);
      return;
    }
    canvas.style.cursor = panMode ? 'grab' : hovered ? 'pointer' : tool ? 'crosshair' : 'grab';
    return;
  }
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true;
  const p = atFloor(pt);
  if (drag.pan) {
    orbit.add(drag.p.clone().sub(p));
    aim(orbit, angle, tilt, defaultSize() / zoom);
    motionPaint();
    return;
  }
  if (drag.wire) {
    const g = drag.wire;
    if (!laying) {
      g.newEdit = true;
      beginRoute(get(g.id));
    }
    g.before ??= laying.via.slice();
    bendWire(e, g);
    return;
  }
  if (drag.grab) {
    drag.moving = drag.grab;
    if (anchor(get(drag.grab)).rack) return wallPreview(e);
    const a = anchor(get(drag.moving));
    previewAt(a.x + p.x - drag.p.x, a.z + p.z - drag.p.z);
    return;
  }
  if (mount !== 'desk') return wallPreview(e);
  if (tool && tool !== 'cable') {
    previewAt(p.x, p.z);
    return;
  }
  angle = clamp(drag.a - dx * 0.009, -0.27, 1.3);
  tilt = clamp(drag.t + dy * 0.009, 0.28, 1.45);
  motionPaint();
};
canvas.onpointerleave = () => {
  hideDuctGhost();
  if (!drag && !closeUp) {
    clearPreview();
    if (marker) {
      marker.visible = false;
      paint();
    }
  }
};
canvas.onpointercancel = () => {
  cancelBend();
  touches.clear();
  drag = gesture = null;
  clearPreview();
};
canvas.onpointerup = (e) => {
  touches.delete(e.pointerId);
  if (motion || (slow && !eco)) settleMotion();
  if (gesture) {
    if (!touches.size) gesture = null;
    return;
  }
  if (!drag || closeUp) return;
  const prev = drag;
  drag = null;
  if (prev.pan) return;
  if (prev.wire) {
    if (prev.moved) return bendWire(e, prev.wire, true);
    if (!laying) return beginRoute(get(prev.wire.id));
    if (prev.wire.existing) return;
    return routeSpot(e, true);
  }
  if (ductMode?.drawing) {
    if (!prev.moved) plotDuct(e, true);
    else hideDuctGhost();
    return;
  }
  if (!prev.moved && !tool && !teacher) {
    const id = castDuct(e);
    if (id) {
      if (laying) return routeAction('use:' + id);
      resetMode();
      ductMode = { id, drawing: false, pts: [], base: true };
      render();
      return;
    }
  }
  if (ductMode) return;
  if (laying) {
    if (!prev.moved) routeSpot(e, true);
    return;
  }
  if (mount !== 'desk' || (prev.moving && anchor(get(prev.moving)).rack)) {
    drag = prev;
    wallPreview(e, true);
    drag = null;
    return;
  }
  if (prev.moving && ghost) {
    const g = ghost;
    clearPreview();
    return freePlace(g.x, g.z, g.turn, prev.moving, g.copy.t);
  }
  if (tool && tool !== 'cable') {
    const p = atFloor(viewPoint(e));
    clearPreview();
    return freePlace(p.x, p.z);
  }
  if (prev.moved) return;
  if (prev.id) return choose(prev.id);
  if (!tool) {
    selected = 0;
    render();
  }
};
canvas.onwheel = (e) => {
  e.preventDefault();
  if (!closeUp) {
    clearPreview();
    magnify(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 20 : 1), -160, 160) * 0.0026), viewPoint(e));
  }
};
function flatPoint(e) {
  let el = $('#flat>svg');
  if (!el) return;
  let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse());
  return { x: (p.x - 375) / 59, z: (p.y - 263) / 46 };
}
$('#flat').addEventListener('click', (e) => {
  if (view !== 'grid' || !tool || tool === 'cable') return;
  e.stopPropagation();
  let p = flatPoint(e);
  if (p) freePlace(p.x, p.z);
});

function plugModel(a, fiber) {
  box(a, 0xb4c8d1, 0, 0, 0.049, 0.114, 0.087, 0.06);
  box(a, fiber ? 0x32b886 : 0x255abe, 0, 0, 0.117, 0.113, 0.093, 0.11);
  for (let k = 0; k < 4; k++)
    box(a, fiber ? 0x299e84 : 0x173c89, 0, 0, 0.17 + k * 0.012, 0.095 - 0.01 * k, 0.084 - 0.008 * k, 0.008);
  cyl(a, 0, 0, 0.237, 0.031, 0.064, fiber ? 0xffb351 : 0x3276ed).rotation.x = 1.57;
}
function seatPlug(d, pin, done) {
  if (!closeUp) return done();
  const f = closeUp,
    [x, y, z] = localJack(d, pin.i),
    a = group(models[d.id], x, y, z);
  f.locked = true;
  hud.style.pointerEvents = 'none';
  hud.querySelector('.portStatus').textContent = pin.label + ' · підключено';
  if (rear(d)) a.rotation.y = Math.PI;
  plugModel(a, pin.kind === 'fiber');
  const begin = performance.now(),
    duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 360;
  function seat(t) {
    const k = 1 - clamp((t - begin) / duration, 0, 1);
    a.position.z = z + (rear(d) ? -1 : 1) * 0.32 * k;
    a.position.y = y - 0.15 * k * k;
    a.rotation.x = 0.3 * k;
    if (k === 0) box(a, 0x40ff8b, 0.052, -0.05, 0.028, 0.019, 0.009, 0.005, false);
    paint();
    if (k > 0) requestAnimationFrame(seat);
    else
      exitFocus(() => {
        a.removeFromParent();
        hud.style.pointerEvents = '';
        done();
      });
  }
  requestAnimationFrame(seat);
}

// Continuous distance along the two walls, measured from the inside corner.
let ductMode = null,
  ductGhost = null,
  ductHits = [];
const ducts = () => project.ducts || [],
  ductBy = (id) => ducts().find((c) => c.id === id);
const ductUsers = (c) => nodes().filter((d) => d.up && d.duct === c.id);
const ductLen = (pts) =>
  pts.slice(1).reduce((n, [u, h], i) => n + Math.abs(u - pts[i][0]) + Math.abs(h - pts[i][1]), 0);
function sections(pts) {
  const parts = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i];
    if (a[0] * b[0] < 0) {
      const corner = [0, a[1]];
      parts.push([a, corner], [corner, b]);
    } else parts.push([a, b]);
  }
  return parts;
}
function runBounds([a, b]) {
  const side = a[0] + b[0] < 0 ? 'left' : 'back',
    axis = (p) => (side === 'left' ? wallZ - p[0] : wallX + p[0]);
  return [
    side,
    Math.min(axis(a), axis(b)) - 0.085,
    Math.max(axis(a), axis(b)) + 0.085,
    Math.min(a[1], b[1]) - 0.085,
    Math.max(a[1], b[1]) + 0.085,
  ];
}
function overlapBounds([s, l, r, b, t], [S, L, R, B, H]) {
  return s === S && l < R && r > L && b < H && t > B;
}
function hitsDuct(bounds) {
  return ducts().some((c) => sections(c.pts).some((pair) => overlapBounds(bounds, runBounds(pair))));
}
function ductCheck(pts) {
  const pieces = sections(pts.length === 1 ? [pts[0], pts[0]] : pts),
    bounds = pieces.map(runBounds);
  const obstacles = [
    ...fixtures.map(([s, l, r, b, t]) => [s, l, r, Math.max(0.28, b), t]),
    ...nodes()
      .filter((d) => anchor(d).rack)
      .map(wallBounds),
  ];
  for (let i = 0; i < bounds.length; i++) {
    const b = bounds[i];
    if (obstacles.some((o) => overlapBounds(b, o)))
      return 'Тут вікно, дошка або обладнання. Обійдіть перешкоду чи спустіться до плінтуса.';
    if (hitsDuct(b) || bounds.slice(0, Math.max(0, i - 1)).some((o) => overlapBounds(b, o)))
      return 'Тут уже є канал. Виберіть інше місце.';
    if (i) {
      const [a, b] = pieces[i - 1],
        c = pieces[i][1];
      if ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) < 0)
        return 'Щоб повернутися, скасуйте попередню точку.';
    }
  }
  return '';
}
function ductPoint(e) {
  const p = pickSurface(e);
  if (!p) return;
  const base = ductMode.base;
  if (p[0] === 'floor') {
    if (!base && Math.min(p[1] - wallX, p[2] - wallZ) > 0.43) return;
    p[0] = p[1] - wallX < p[2] - wallZ ? 'left' : 'back';
    if (p[0] === 'left') p[1] = p[2];
    p[2] = 0.14;
  }
  const [x, y] = unfold(p),
    a = ductMode.pts.at(-1);
  let u = dec(clamp(x, -10.9, 11.68)),
    h = base || y < 0.32 ? 0.14 : dec(clamp(y, 0.32, 4.35));
  if (Math.abs(u) < 0.125) u = 0;
  if (a) {
    if (base && a[1] !== 0.14) u = a[0];
    else if (Math.abs(u - a[0]) > Math.abs(h - a[1])) h = a[1];
    else u = a[0];
  }
  return [u, h];
}
function drawRun(g, pts, kind, id = 0) {
  const preview = kind === 'preview' || kind === 'bad',
    tint =
      kind === 'bad' ? 0xff5249 : kind === 'preview' ? 0x1cda9a : kind === 'active' ? 0x9572ff : 0xf6f9ff;
  for (const pair of sections(pts)) {
    const [a, b] = pair,
      v = fold(a),
      w = fold(b),
      left = a[0] + b[0] < 0,
      horizontal = a[1] === b[1],
      len = ductLen(pair);
    if (len < 0.001) continue;
    const piece = group(g, (v[0] + w[0]) / 2, (v[1] + w[1]) / 2, (v[2] + w[2]) / 2);
    if (left) piece.rotation.y = Math.PI / 2;
    const panel = group(piece);
    if (!horizontal) panel.rotation.z = Math.PI / 2;
    const body = box(panel, preview ? tint : 0x8094ac, 0, 0, 0, len + 0.045, 0.173, 0.104, false);
    const lid = box(panel, tint, 0, 0, 0.058, len + 0.045, 0.15, 0.044, false);
    if (id) {
      for (const m of [body, lid]) {
        m.userData.duct = id;
        ductHits.push(m);
      }
    }
    if (!preview) {
      box(panel, 0xd4e1e9, 0, -0.061, 0.081, len, 0.009, 0.005, false);
      for (let x = 1.8; x < len - 0.16; x += 1.8)
        box(panel, 0xc1cdd9, x - len / 2, 0, 0.081, 0.028, 0.157, 0.018, false);
    }
    for (const k of [-1, 1]) box(panel, tint, (k * len) / 2, 0, 0.017, 0.184, 0.184, 0.148, false);
  }
}
function drawDucts() {
  ductGhost = null;
  ductHits = [];
  for (const c of ducts())
    drawRun(root, c.pts, (laying ? laying.duct : ductMode?.id) === c.id ? 'active' : 'normal', c.id);
  if (ductMode?.drawing) {
    drawRun(root, ductMode.pts, 'active');
    for (const pt of ductMode.pts) routePin(fold(pt), 0);
  }
}
function castDuct(e) {
  ray.setFromCamera(viewPoint(e), camera);
  const m = ray.intersectObjects(ductHits, false)[0];
  if (!m) return;
  const hit = deviceHit();
  if (!hit || hit.distance > m.distance) return m.object.userData.duct;
}
function hideDuctGhost() {
  if (ductGhost) {
    root.remove(ductGhost);
    ductGhost = null;
    paint();
  }
}
function plotDuct(e, commit) {
  const pt = ductPoint(e),
    list = ductMode.pts,
    last = list.at(-1);
  if (ductGhost) {
    root.remove(ductGhost);
    ductGhost = null;
  }
  if (!pt) {
    if (commit) message('Виберіть стіну або місце біля плінтуса.');
    return motionPaint();
  }
  const problem =
    list.length >= 24
      ? 'Натисніть «Змонтувати».'
      : last && ductLen([last, pt]) < 0.23
        ? 'Поставте точку трохи далі.'
        : ductCheck([...list, pt]);
  if (!commit) {
    ductGhost = group(root);
    if (last) drawRun(ductGhost, [last, pt], problem ? 'bad' : 'preview');
    shape(ductGhost, ball, problem ? 0xff504c : 0x2ee7a4, ...fold(pt), 0.115, 0.115, 0.115, false);
    canvas.style.cursor = problem ? 'not-allowed' : 'crosshair';
    return motionPaint();
  }
  if (problem) {
    message(problem);
    return motionPaint();
  }
  list.push(pt);
  render();
}
function validateDucts(p) {
  if (p.ducts === undefined) p.ducts = [];
  if (!Array.isArray(p.ducts) || p.ducts.length > 24) throw Error();
  const seen = new Set();
  for (const c of p.ducts) {
    if (
      !Number.isSafeInteger(c.id) ||
      c.id < 1 ||
      c.id > 100000 ||
      seen.has(c.id) ||
      !Array.isArray(c.pts) ||
      c.pts.length < 2 ||
      c.pts.length > 24
    )
      throw Error();
    seen.add(c.id);
    c.pts.forEach((v, i) => {
      if (
        !Array.isArray(v) ||
        v.length !== 2 ||
        !v.every(Number.isFinite) ||
        v[0] < -10.9 ||
        v[0] > 11.68 ||
        v[1] < 0.14 ||
        v[1] > 4.35
      )
        throw Error();
      if (i) {
        const a = c.pts[i - 1];
        if ((a[0] !== v[0] && a[1] !== v[1]) || ductLen([a, v]) < 0.22) throw Error();
      }
    });
  }
  for (const d of p.devices) if (d.duct !== undefined && (!d.up || !seen.has(d.duct))) throw Error();
}
function throughDuct(c, start, end) {
  const pts = c.pts,
    first = pts[0],
    last = pts.at(-1);
  const gap = (a, b) => new T.Vector3(...surfacePoint(a)).distanceTo(new T.Vector3(...fold(b)));
  const reversed = gap(start, last) + gap(end, first) < gap(start, first) + gap(end, last);
  const path = sections(reversed ? [...pts].reverse() : pts);
  // Use take-offs on long runs so leads do not double back to the far end.
  const projectTo = (pair, point) => {
    const [[u, h], [v, k]] = pair,
      [x, y, z] = surfacePoint(point),
      left = u + v < 0;
    if (h === k) return [clamp(left ? wallZ - z : x - wallX, Math.min(u, v), Math.max(u, v)), h];
    return [u, clamp(y, Math.min(h, k), Math.max(h, k))];
  };
  // Pick the closest take-off on either wall, retaining every bend between taps.
  function nearest(endpoint) {
    let best = Infinity,
      idx = 0,
      pt;
    path.forEach((pair, i) => {
      const q = projectTo(pair, endpoint),
        dist = gap(endpoint, q);
      if (dist < best) {
        idx = i;
        pt = q;
        best = dist;
      }
    });
    return { idx, pt };
  }
  const a = nearest(start),
    b = nearest(end);
  const wall = ([u, h]) => (u < 0 ? ['left', wallZ - u, h] : ['back', wallX + u, h]);
  let ptsOnPath;
  if (a.idx === b.idx) ptsOnPath = [a.pt, b.pt];
  else if (a.idx < b.idx) ptsOnPath = [a.pt, ...path.slice(a.idx, b.idx).map((pair) => pair[1]), b.pt];
  else
    ptsOnPath = [
      a.pt,
      ...path
        .slice(b.idx + 1, a.idx + 1)
        .reverse()
        .map((pair) => pair[0]),
      b.pt,
    ];
  if (ductLen(ptsOnPath) < 0.23) ptsOnPath = [path[0][0], ...path.map((pair) => pair[1])];
  return { entry: wall(ptsOnPath[0]), exit: wall(ptsOnPath.at(-1)), inside: ptsOnPath.slice(1).map(fold) };
}
const ductIcon =
  '<svg viewBox="0 0 56 46" fill="none" stroke="#32294c" stroke-width="2" stroke-linejoin="round"><path fill="#abbad2" d="M6 24 35 7l14 7v10L20 41 6 34Z"/><path fill="#f9fdff" d="M6 24 35 7l14 7-29 17Z"/><path fill="#637590" d="M6 24 20 31v10L6 34Z"/><path stroke="#74e1ff" d="M9 29l8 4"/><path stroke="#ffc24e" d="M9 32l8 4"/><path d="m26 12 9-5 14 7-9 5Z" fill="#d5e4ee"/></svg>';
function ductTool() {
  return (
    '<button data-a="ducts" class="tool ductTool ' +
    (ductMode ? 'active' : '') +
    '" title="Кабель-канали">' +
    ductIcon +
    '<span>Кабель-<br>канал</span></button>'
  );
}
const runName = (c) => 'Канал ' + c.id + ' · ' + ductLen(c.pts).toFixed(1) + ' м';
const ductBtn = (action, label, on = false) => btn(action, '', label, 'mini wide ' + (on ? 'chosen' : ''));
function ductPicker() {
  if (!ducts().length)
    return '<p>Для спільного короба спершу завершіть маршрут і виберіть «Кабель-канал» ліворуч.</p>';
  return (
    '<div class="ductList"><b>Вкласти в канал</b>' +
    ductBtn('use:0', 'Без каналу', !laying.duct) +
    ducts()
      .map((c) => ductBtn('use:' + c.id, runName(c), laying.duct === c.id))
      .join('') +
    '</div>'
  );
}
function ductPanel() {
  const { drawing, pts, base, id } = ductMode,
    c = ductBy(id),
    users = c ? ductUsers(c) : [],
    lines = nodes().filter((d) => d.up);
  let body =
    '<div class="card panel"><div class="row spread"><h3>Кабель-канали</h3>' +
    btn('ductClose', 'close', 'Закрити', 'square') +
    '</div>';
  if (drawing) {
    body +=
      '<div class="cableStat"><b>' +
      ductLen(pts).toFixed(1) +
      ' м</b><span>Точки · ' +
      pts.length +
      ' / 24</span></div><p>' +
      (base
        ? 'Натисніть біля плінтуса на початку та в кінці каналу. Висота фіксована.'
        : 'Виберіть початок на стіні. Наступні точки вирівнюються горизонтально або вертикально.') +
      '</p><div class="ductList">' +
      ductBtn('ductBase', 'Вздовж плінтуса', base) +
      ductBtn('ductWall', 'По стіні', !base) +
      '</div><p>Зелений колір показує доступне місце. Червоний — перешкоду. Для повороту за кут клацніть на іншій стіні.</p>' +
      btn('ductDone', 'ok', 'Змонтувати', 'btn primary wide', pts.length < 2 ? 'disabled' : '') +
      btn('ductBack', 'undo', 'Назад', 'mini wide', pts.length ? '' : 'disabled');
    body += btn(
      'ductFurniture',
      'cube',
      ductMode.furnished ? 'Сховати меблі' : 'Показати меблі',
      'mini wide',
    );
    if (ducts().length) body += btn('ductList', 'back', 'Мої канали', 'mini wide');
  } else {
    body +=
      btn('ductNew', 'plus', 'Новий канал', 'btn primary wide') +
      '<div class="ductList">' +
      ducts()
        .map((k) => ductBtn('ductPick:' + k.id, runName(k) + ' · ' + ductUsers(k).length + ' каб.', k === c))
        .join('') +
      '</div>';
    if (c) {
      body +=
        '<div class="divider"></div><b>Канал ' +
        id +
        ' · кабелів ' +
        users.length +
        '</b><p>Виберіть потрібні з’єднання. Повторне натискання виймає кабель із короба.</p>';
      if (!lines.length) body += '<p>Підключіть два пристрої, а потім виберіть цей канал у маршруті.</p>';
      if (lines.some((d) => d.t === 'pc'))
        body += btn('ductPC', 'plug', 'Вкласти всі кабелі ПК', 'mini wide');
      body +=
        '<div class="ductList wireChecks">' +
        lines
          .sort((a, b) => (b.t === 'pc') - (a.t === 'pc'))
          .map((d) =>
            ductBtn(
              'ductLine:' + d.id,
              (d.duct === id ? '✓ ' : '') +
                name(get(d.up)) +
                ' → ' +
                name(d) +
                (d.duct && d.duct !== id ? ' · канал ' + d.duct : ''),
              d.duct === id,
            ),
          )
          .join('') +
        '</div>' +
        btn('ductDelete', 'trash', 'Прибрати канал', 'mini wide bad');
    }
  }
  $('#side').innerHTML = body + '</div>';
  $('#hint').textContent = drawing
    ? base
      ? 'Виберіть місце вздовж плінтуса'
      : 'Додайте точку на стіні'
    : 'Натисніть канал, щоб побачити його кабелі';
}
function ductControls() {
  if (!ductMode?.drawing) return;
  const n = ductMode.pts.length;
  bar.insertAdjacentHTML(
    'beforeend',
    btn('ductBack', 'undo', 'Назад', 'square', n ? '' : 'disabled') +
      btn('ductDone', 'ok', 'Змонтувати', 'mini chosen', n < 2 ? 'disabled' : ''),
  );
}
function ductAction(a) {
  const id = Number(a.split(':')[1]),
    m = ductMode,
    scroll = $('#side').scrollTop;
  if (a === 'ducts' || a === 'ductClose') {
    resetMode();
    view = 'cube';
    if (!m && a === 'ducts') ductMode = { drawing: !ducts().length, pts: [], base: true, id: ducts()[0]?.id };
    return render();
  }
  if (!m) return;
  if (a === 'ductFurniture') {
    m.furnished = !m.furnished;
    return render();
  }
  if (a === 'ductNew') {
    if (ducts().length >= 24) return message('Уже змонтовано 24 канали.');
    m.drawing = true;
    m.pts = [];
    m.id = 0;
    m.base = true;
  } else if (a === 'ductBase' || a === 'ductWall') m.base = a === 'ductBase';
  else if (a === 'ductBack') m.pts.pop();
  else if (a === 'ductDone') {
    if (m.pts.length < 2) return;
    remember();
    m.id = 1 + Math.max(0, ...ducts().map((c) => c.id));
    (project.ducts ??= []).push({ id: m.id, pts: m.pts });
    m.drawing = false;
  } else if (a === 'ductList' || a.startsWith('ductPick:')) {
    m.id = id || ducts()[0]?.id;
    m.drawing = false;
  } else if (a === 'ductDelete') {
    remember();
    for (const d of nodes()) if (d.duct === m.id) delete d.duct;
    project.ducts = ducts().filter((c) => c.id !== m.id);
    m.id = ducts()[0]?.id;
    m.drawing = !m.id;
    m.pts = [];
    message('Канал прибрано. Усі з’єднання збережено.');
  } else if (a === 'ductPC' || a.startsWith('ductLine:')) {
    remember();
    for (const d of nodes())
      if (d.up && (a === 'ductPC' ? d.t === 'pc' : d.id === id)) {
        if (d.duct === m.id && a !== 'ductPC') delete d.duct;
        else d.duct = m.id;
      }
    render();
    $('#side').scrollTop = scroll;
    return;
  }
  render();
}

// Keep the picking tolerance in screen pixels, including at different zoom levels.
let wirePaths = new Map();
function screenPt(pt) {
  const v = new T.Vector3(...pt).project(camera);
  return [((1 + v.x) * W.clientWidth) / 2, ((1 - v.y) * W.clientHeight) / 2];
}
function wirePick(e) {
  if (teacher || tool || ductMode || panMode) return;
  const rect = canvas.getBoundingClientRect(),
    x = e.clientX - rect.left,
    y = e.clientY - rect.top;
  const radius = e.pointerType === 'touch' ? 17 : 9;
  let best = radius,
    hit;
  if (laying) {
    for (const [i, v] of laying.via.entries()) {
      const [u, t] = screenPt(surfacePoint(v));
      if (Math.hypot(u - x, t - y) < radius + 5) return { id: laying.id, index: i, existing: true };
    }
  }
  for (const [id, pts] of wirePaths) {
    if (laying && laying.id !== id) continue;
    const via = laying ? laying.via : get(id).via || [];
    let index = 0;
    const projected = pts.map(screenPt);
    for (let i = 1; i < pts.length; i++) {
      if (
        index < via.length &&
        new T.Vector3(...pts[i - 1]).distanceTo(new T.Vector3(...surfacePoint(via[index]))) < 0.002
      )
        index++;
      const [a, b] = projected[i - 1],
        dx = projected[i][0] - a,
        dy = projected[i][1] - b;
      const t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const dist = Math.hypot(x - a - t * dx, y - b - t * dy);
      if (dist < best) {
        hit = { id, index };
        best = dist;
      }
    }
  }
  return hit;
}
function redrawWire() {
  const id = laying.id;
  for (const item of [...root.children])
    if (item.userData.wire === id) {
      root.remove(item);
      if (item.geometry?.userData.tmp) item.geometry.dispose();
    }
  wiring(get(id));
  motionPaint();
}
function bendWire(e, grab, finish = false) {
  if (!laying || grab.id !== laying.id) return;
  const p = pickSurface(e),
    floor = p?.[0] === 'floor',
    map = floor ? maps.floor : maps.wall;
  const ok = p && !map.cost[map.ix(floor ? p.slice(1) : unfold(p))];
  if (!grab.existing && grab.before.length >= 24) {
    if (finish) message('Перетягніть наявну точку або видаліть зайву.');
    return;
  }
  const via = grab.before.slice();
  if (ok) via.splice(grab.index, grab.existing ? 1 : 0, p);
  canvas.style.cursor = ok ? 'grabbing' : 'not-allowed';
  if (marker) marker.visible = false;
  if (ok || finish) {
    laying.via = via;
    redrawWire();
  }
  if (finish) {
    if (!ok) message('Тут перешкода. Перетягніть кабель на вільну ділянку.');
    render();
  }
}
function cancelBend() {
  if (drag?.wire?.before && laying) {
    laying.via = drag.wire.before;
    if (drag.wire.newEdit) {
      resetMode();
      render();
    } else redrawWire();
  }
}

// Both click orders use the same topology and socket rules as the port editor.
function pairing(a, b) {
  if (!a || !b || a === b) return;
  for (const [parent, child] of [
    [a, b],
    [b, a],
  ]) {
    if (!allows(parent, child) || child.up || full(parent)) continue;
    let x = parent;
    while (x && x !== child) x = get(x.up);
    if (x) continue;
    const out = sockets(parent).find((s) => s.i > 0 && !s.peer);
    const input = sockets(child).find((s) => !s.peer && acceptsInput(child, s.i));
    if (out && input) return { parent, child, out: out.i, input: input.i };
  }
}
function optionsFor(a) {
  if (!a) return [];
  const score = (d) =>
    Number(online(d)) * 100 + Number(allows(d, a)) * 20 + Number(d.t === 'sw') * 5 + Number(d.t === 'pc');
  return nodes()
    .filter((b) => pairing(a, b))
    .sort((x, y) => score(y) - score(x));
}
function suggest(d) {
  return optionsFor(d).find((x) => online(x) && allows(x, d));
}
function readyButton(d) {
  return teacher
    ? ''
    : btn(
        'openPort:' + d.id,
        'plug',
        equipment[d.t]
          ? 'Вибрати порт LAN'
          : 'Під’єднати ' + (d.t === 'pos' ? name(d).replace('Каса', 'касу') : name(d)),
        'btn primary wide quickBtn',
      );
}
function noLink(d) {
  if (d.up && !types[d.t][2]) return name(d) + ' вже має кабель. Виберіть інший пристрій.';
  if (d.t === 'isp') return 'Додайте вільний ONU для підключення до провайдера.';
  if (d.t === 'onu') return d.up ? 'Додайте роутер без кабелю.' : 'Потрібен вільний вхід від провайдера.';
  if (d.t === 'router' && !d.up) return 'Спершу додайте ONU з вільним виходом.';
  return 'Додайте роутер або комутатор із вільним портом.';
}
function targetAllowed(d, p) {
  const from = get(source);
  if (p.peer) return false;
  if (!from || from === d) return true;
  const plan = pairing(from, d);
  if (!plan) return false;
  const out = plan.parent === from ? startPort : p.i,
    input = plan.child === from ? startPort : p.i;
  return out > 0 && acceptsInput(plan.child, input);
}
function targetsFrom(d) {
  return optionsFor(d).filter((x) => sockets(x).some((p) => targetAllowed(x, p)));
}
function cablePanel() {
  const d = get(source),
    items = d ? targetsFrom(d) : nodes().filter((x) => !x.up && x.t !== 'isp' && optionsFor(x).length);
  const card = (x, i) =>
    '<button class="pickWire ' +
    (i === 0 ? 'rec' : '') +
    '" data-id="' +
    x.id +
    '">' +
    picture(x.t) +
    '<span><b>' +
    name(x) +
    '</b><small>' +
    (d ? (online(x) ? 'Є інтернет' : 'Без інтернету') : 'Без кабелю') +
    '</small></span>' +
    icon('arrow', 16) +
    '</button>';
  return (
    '<div class="card panel wirePanel"><div class="row spread"><b>' +
    (d ? '2 / 3 · Другий пристрій' : 'Виберіть пристрій') +
    '</b>' +
    btn('cancel', 'close', 'Скасувати', 'square') +
    '</div>' +
    (d ? progressRail(2) : '') +
    '<h3>' +
    (d ? name(d) + ' · ' + socketLabel(d, startPort) : 'Що підключаємо?') +
    '</h3><p>' +
    (d
      ? 'Виберіть другий пристрій. Потім натисніть на вільне гніздо.'
      : 'Натисніть пристрій і виберіть гніздо на корпусі.') +
    '</p>' +
    (items.length
      ? '<small>' + (d ? 'Куди підключити?' : 'Без зв’язку') + '</small>' + items.map(card).join('')
      : '<p>' +
        (d
          ? 'Для цього гнізда немає вільної пари. Змініть порт або додайте обладнання.'
          : 'Додайте потрібний пристрій до кімнати.') +
        '</p>') +
    (d ? btn('repick', 'back', 'Змінити перше гніздо', 'mini wide') : '') +
    btn('cancel', 'close', 'Скасувати', 'mini wide') +
    '</div>'
  );
}
let startPort = null;
function sockets(d) {
  const pins = [];
  if (equipment[d.t]?.dual) {
    for (const i of [0, 1]) pins.push({ i, label: 'LAN ' + (i + 1), kind: 'lan' });
  } else if (d.t !== 'isp' && d.t !== 'sw')
    pins.push({
      i: 0,
      label: d.t === 'router' ? 'WAN' : d.t === 'onu' ? 'PON' : 'LAN',
      kind: d.t === 'onu' ? 'fiber' : d.t === 'router' ? 'wan' : 'lan',
    });
  for (let i = 1; i <= (d.t === 'sw' ? 16 : types[d.t][2]); i++)
    pins.push({
      i,
      label: d.t === 'isp' ? 'PON' : d.t === 'sw' ? 'Порт ' + i : d.t === 'onu' ? 'LAN' : 'LAN ' + i,
      kind: d.t === 'isp' ? 'fiber' : 'lan',
    });
  return pins.map((p) => ({
    ...p,
    peer:
      d.up && p.i === (d.inPort ?? (d.t === 'sw' ? 1 : 0)) ? get(d.up) : kids(d).find((x) => x.port === p.i),
  }));
}
const socketLabel = (d, i) => sockets(d).find((p) => p.i === i)?.label;
function portDialog(d) {
  clearTimeout(timer);
  $('#message').hidden = true;
  const a = get(source),
    second = a && a !== d;
  const list = sockets(d);
  const tip = equipment[d.t]?.dual
    ? 'Виберіть LAN 1 або LAN 2. Для підключення достатньо одного кабелю.'
    : {
        isp: 'Оптоволокно йде від провайдера до порту PON на ONU.',
        onu: 'PON приймає оптоволокно, а LAN веде до WAN роутера.',
        router: 'WAN приймає інтернет від ONU. До LAN підключайте комутатор або пристрої.',
        sw: 'Усі 16 портів рівноправні. Для кожного кабелю потрібен окремий вільний порт.',
      }[d.t] || 'Кабель від LAN веде до комутатора або вільного LAN на роутері.';
  if (webgl) return zoomPorts(d, tip);
  dialog(
    name(d) + ' · вибір порту',
    `<div class="steps"><span class="chip">${second ? '2' : '1'} з 2</span> ${second ? esc(name(a)) + ' · ' + socketLabel(a, startPort) + ' → ' + name(d) : 'Перший кінець кабелю'}</div>
 <div class="rack ${d.t === 'sw' ? 'many' : ''}">${list.map((p) => `<button data-a="plug:${d.id}:${p.i}" class="socket ${p.kind}" ${p.peer ? 'disabled' : ''}><strong>${p.label}</strong><i></i><small>${p.peer ? name(p.peer) : 'Вільний'}</small></button>`).join('')}</div>
 <p id="portHint" role="status">${tip}</p>
 <div class="row spread wrap">${btn('dismiss', 'back', second ? 'Інший пристрій' : 'Назад', 'mini')}${second ? btn('repick', 'plug', 'Змінити перший порт', 'mini') : ''}</div>`,
  );
}
function plug(d, i) {
  const a = get(source),
    end = sockets(d).find((p) => p.i === i);
  if (!end || teacher) return;
  if (end.peer) {
    if (closeUp) hud.querySelector('.portStatus').textContent = end.label + ' · зайнято · ' + name(end.peer);
    return;
  }
  if (closeUp && closeUp.locked) return;
  if (!a || d === a) {
    source = d.id;
    startPort = i;
    tool = 'cable';
    selected = 0;
    modal.close();
    seatPlug(d, end, render);
    return;
  }
  const first = sockets(a).find((p) => p.i === startPort);
  const fail = (msg) => {
    const hint = $('#portHint');
    hint.className = 'alert';
    hint.textContent = msg;
  };
  if (!first || first.peer) return fail('Виберіть вільний порт на першому пристрої.');
  if ((first.kind === 'fiber') !== (end.kind === 'fiber'))
    return fail(
      'Оптичний кабель підходить тільки до PON. Для зв’язку між ONU та роутером виберіть LAN на ONU та WAN на роутері.',
    );
  let parent = a,
    child = d,
    out = startPort,
    input = i;
  if (!allows(a, d) || (a.t === 'sw' && d.t === 'sw' && d.up && !a.up)) {
    parent = d;
    child = a;
    out = i;
    input = startPort;
  }
  if (!allows(parent, child))
    return fail('Цим пристроям потрібне інше з’єднання. Спробуйте інтернет → ONU → роутер → комутатор → ПК.');
  if (!out || !acceptsInput(child, input))
    return fail(
      child.t === 'router'
        ? 'Кабель від ONU має йти з LAN до WAN роутера.'
        : 'До пристроїв підходить вихід LAN. Вхід WAN призначений для ONU.',
    );
  if (child.up) return fail('Цей пристрій уже має з’єднання з мережею. Спершу від’єднайте його.');
  if (full(parent))
    return fail('Не залишилося вільних виходів. Один порт потрібен для підключення до мережі.');
  for (let x = parent; x; x = get(x.up))
    if (x === child) return fail('Це створить замкнену петлю. Виберіть інший пристрій.');
  const text = name(a) + ' · ' + first.label + ' ↔ ' + name(d) + ' · ' + end.label;
  modal.close();
  seatPlug(d, end, () => {
    remember();
    Object.assign(child, { up: parent.id, port: out, inPort: input });
    resetMode();
    selected = child.id;
    render();
    message('✓ ' + text + (online(child) ? ' · Є інтернет' : ' · Без інтернету'));
  });
}

const btn = (a, k, t, cl = 'btn', extra = '') =>
  '<button class="' +
  cl +
  '" data-a="' +
  a +
  '" title="' +
  t +
  '" aria-label="' +
  t +
  '" ' +
  extra +
  '>' +
  (k ? icon(k) : '') +
  (cl === 'square' ? '' : '<span>' + t + '</span>') +
  '</button>';
function flat() {
  maps = null;
  const diag = diagnostics(),
    positions = {},
    scheme = view === 'net',
    wifi = view === 'wifi';
  const route = [];
  for (let d = get(selected); d; d = get(d.up)) route.push(d.id);
  let packets = '';
  const xy = (d) => {
    const a = d.id ? anchor(d) : spot(d.c, d.r);
    return [375 + 59 * a.x, 263 + 46 * a.z];
  };
  let bg = '',
    lines = '',
    boxes = '';
  if (!scheme)
    for (let i = 0; i < 25; i++) {
      let c = i % 5,
        r = Math.floor(i / 5),
        [x, y] = xy({ c, r });
      let dist = Math.min(...diag.radio.map((d) => Math.hypot(x - xy(d)[0], (y - xy(d)[1]) * 1.27) / 144));
      let color = wifi
        ? dist < 2.4
          ? '#a8efcc'
          : dist < 3.7
            ? '#ffe49f'
            : dist < Infinity
              ? '#ffbcb0'
              : '#ddd9e7'
        : tool
          ? '#e7e4ff'
          : '#f6e7cf';
      if (wifi)
        bg +=
          '<rect x="' +
          (x - 71) +
          '" y="' +
          (y - 53) +
          '" width="142" height="106" rx="10" fill="' +
          color +
          '" data-cell="' +
          i +
          '" style="cursor:' +
          (tool ? 'crosshair' : 'default') +
          '"/>';
    }
  if (!scheme && !wifi) {
    bg = '<rect x="8" y="8" width="734" height="554" rx="18" fill="#f6e7cf"/>';
    if (gridOn)
      for (let i = -24; i <= 24; i++)
        bg +=
          '<path stroke="#aa9eb5" opacity=".5" d="M' +
          (375 + (i * 59) / 4) +
          ' 12V558 M10 ' +
          (263 + (i * 46) / 4) +
          'H740"/>';
  }
  if (!scheme && !wifi)
    for (const c of ducts()) {
      const path = [c.pts[0], ...sections(c.pts).map((p) => p[1])]
        .map((p) => {
          const [x, y, z] = fold(p);
          return 375 + 59 * x + ',' + (263 + 46 * z);
        })
        .join(' ');
      bg +=
        '<polyline points="' +
        path +
        '" stroke="#8193ae" stroke-width="12" fill="none" stroke-linejoin="round"/><polyline points="' +
        path +
        '" stroke="#fafbff" stroke-width="8" fill="none" stroke-linejoin="round"/>';
    }
  if (scheme) {
    const tiers = [[], [], []];
    for (let d of nodes()) {
      let row = ['isp', 'onu', 'router'].includes(d.t) ? 0 : d.t === 'sw' ? 1 : 2;
      tiers[row].push(d);
    }
    const rows = [];
    for (let ds of tiers) {
      const n = Math.ceil(ds.length / 7);
      for (let i = 0; i < n; i++)
        rows.push(ds.slice(Math.ceil((i * ds.length) / n), Math.ceil(((i + 1) * ds.length) / n)));
    }
    let total = Math.max(3, rows.length);
    rows.forEach((ds, i) =>
      ds.forEach(
        (d, j) =>
          (positions[d.id] = [
            375 + (j - (ds.length - 1) / 2) * Math.min(i ? 165 : 233, 695 / ds.length),
            285 + (i - (rows.length - 1) / 2) * (535 / total),
          ]),
      ),
    );
  } else nodes().forEach((d) => (positions[d.id] = xy(d)));
  for (let d of nodes()) {
    const [x, y] = positions[d.id],
      p = get(d.up),
      on = online(d),
      hi = d.id === selected || source === d.id;
    if (p && !wifi) {
      let [a, b] = positions[p.id],
        m = scheme ? (y === b ? y : Math.min(b + 53, y - 45)) : b - 44 + (p.id % 4) * 2;
      let path = 'M' + a + ' ' + b + 'V' + m + 'H' + x + 'V' + y;
      if (scheme && y - b > 195)
        path =
          'M' +
          a +
          ' ' +
          b +
          'V' +
          (b + 53) +
          'H' +
          (x < 375 ? 25 : 725) +
          'V' +
          (y - 53) +
          'H' +
          x +
          'V' +
          y;
      if (!scheme)
        path =
          'M' +
          a +
          ' ' +
          b +
          cablePath(d)
            .map(([u, h, v]) => 'L' + (375 + u * 59) + ' ' + (263 + v * 46))
            .join('') +
          'L' +
          x +
          ' ' +
          y;
      if (scheme && route.includes(d.id) && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        packets +=
          '<circle r="5" fill="#ffcb5d"><animateMotion dur="1.45s" path="' +
          path +
          '" repeatCount="indefinite"/></circle>';
      }
      lines +=
        '<path d="' +
        path +
        '" fill="none" stroke="' +
        (route.includes(d.id) ? '#b78cff' : !on ? '#ed8220' : scheme ? '#27b688' : '#4f89ed') +
        '" stroke-width="' +
        (route.includes(d.id) ? 5 : 3) +
        '" stroke-linejoin="round"/>';
    }
    let width = scheme ? 84 : 86;
    boxes +=
      '<g class="node" data-id="' +
      d.id +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ')"><rect x="' +
      -width / 2 +
      '" y="-35" width="' +
      width +
      '" height="70" rx="12" fill="' +
      (hi ? '#eae1ff' : on ? '#fff' : '#fff1dd') +
      '" stroke="' +
      (hi ? '#7749e9' : on ? '#aed5c8' : '#f09127') +
      '" stroke-width="2"/>' +
      picture(d.t).replace('<svg ', '<svg x="-24" y="-32" width="48" height="40" ') +
      '<circle cx="' +
      (width / 2 - 9) +
      '" cy="-25" r="4.8" fill="' +
      (on ? '#13ae70' : '#ff8c21') +
      '"/><text y="23" text-anchor="middle" font-family="rubik" font-size="' +
      Math.min(scheme ? 11 : 14, 125 / shortName(d).length) +
      '" font-weight="600" fill="#29243a">' +
      shortName(d) +
      '</text>' +
      (!scheme
        ? '<path fill="#6e48db" transform="rotate(' + -(d.turn || 0) + ')" d="M-5 38L0 45L5 38Z"/>'
        : '') +
      '</g>';
  }
  $('#flat').innerHTML =
    '<svg viewBox="0 0 750 570" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="744" height="564" rx="24" fill="' +
    (scheme ? '#292546' : '#fffaf1') +
    '" stroke="#554872" stroke-width="3"/>' +
    bg +
    lines +
    packets +
    boxes +
    '</svg>';
}
function state(ok) {
  return '<span class="state ' + (ok ? '' : 'warn') + '">' + icon(ok ? 'ok' : 'warn', 15) + '</span>';
}
function statusPanel() {
  const { checks, broken, pass, fail } = diagnostics(),
    d = broken.find(suggest) || broken[0],
    f = fail[0];
  return (
    '<div class="card panel"><div class="row spread"><h3>Стан мережі</h3>' +
    icon('net') +
    '</div>' +
    checks
      .map(([title, ok, num]) => '<div class="status">' + state(ok) + title + '<b>' + num + '</b></div>')
      .join('') +
    '<div class="alert ' +
    (pass ? 'ok' : '') +
    '"><div class="row">' +
    icon(pass ? 'check' : 'plug') +
    '<b>' +
    (pass ? 'Мережа працює' : d ? name(d) + ' без зв’язку' : 'Бракує обладнання') +
    '</b></div><p>' +
    (pass
      ? 'Усі потрібні пристрої мають шлях до інтернету.'
      : d
        ? suggest(d)
          ? 'Вставте штекер у гніздо на кожному пристрої. Кабель з’явиться сам.'
          : noLink(d)
        : f?.msg || 'Перевірте пристрої.') +
    '</p>' +
    (pass
      ? btn('check', 'check', 'Перевірити ще раз', 'btn wide')
      : d
        ? readyButton(d) || btn('focus', 'arrow', 'Показати пристрій', 'btn wide')
        : teacher
          ? ''
          : btn('need', 'plus', 'Додати пристрій', 'btn wide')) +
    '</div></div>'
  );
}
function devicePanel(d) {
  const p = get(d.up),
    out = kids(d),
    cap = types[d.t][2],
    on = online(d);
  let html =
    '<div class="card panel"><div class="row"><div class="bigicon">' +
    picture(d.t) +
    '</div><div class="grow"><h3>' +
    name(d) +
    '</h3><small>' +
    (on ? 'Є зв’язок' : 'Немає зв’язку') +
    '</small></div>' +
    btn('cancel', 'close', 'Закрити', 'square') +
    '</div><p>' +
    types[d.t][1] +
    '</p>';
  if (!p && !cap) html += readyButton(d);
  if (!teacher && webgl && gear(d.t))
    html +=
      '<div class="divider"></div>' +
      btn(
        'move',
        'move',
        anchor(d).rack
          ? d.mount === 'wall'
            ? 'На стіні · змінити'
            : 'На полиці · змінити'
          : 'На столі · змінити',
        'btn wide',
      );
  if (p) html += pairCard(d, p);
  if (p && !teacher && webgl)
    html += '<div class="divider"></div>' + btn('route', 'plug', 'Впорядкувати кабель', 'btn wide primary');
  if (d.t !== 'isp' && !p) html += '<p class="bad">Кабель не під’єднано</p>';
  if (!teacher && p) html += btn('unlink', 'plug', 'Від’єднати', 'mini wide');
  if (p && view !== 'net')
    html += '<div style="height:9px"></div>' + btn('view:net', 'net', 'Шлях до інтернету', 'btn wide');
  if (view === 'net' && p) {
    let parts = [];
    for (let x = d; x; x = get(x.up)) parts.push(name(x));
    html +=
      '<div class="alert ' +
      (on ? 'ok' : '') +
      '"><b>' +
      (on ? 'Шлях сигналу' : 'Зв’язок обривається') +
      '</b><p>' +
      parts.reverse().join(' → ') +
      '</p></div>';
  }
  if (cap) {
    html +=
      '<div class="divider"></div><b>Виходи · ' +
      out.length +
      ' з ' +
      cap +
      '</b>' +
      out
        .map(
          (x) =>
            '<button class="link" data-id="' +
            x.id +
            '">' +
            port(d, x) +
            ' · ' +
            name(x) +
            ' · ' +
            socketLabel(x, x.inPort ?? (x.t === 'sw' ? 1 : 0)) +
            icon('arrow', 15) +
            '</button>',
        )
        .join('');
    if (!teacher && (!full(d) || (!d.up && d.t !== 'isp')))
      html +=
        '<div style="height:10px"></div>' + btn('connect', 'plug', 'Вибрати гніздо', 'btn wide primary');
  }
  if (!teacher && d.t !== 'isp')
    html +=
      '<div class="divider"></div><div class="row spread">' +
      btn('move', 'move', 'Перемістити', 'mini') +
      btn('remove', 'trash', 'Видалити', 'mini bad') +
      '</div>';
  return html + '</div>';
}
function toolPanel() {
  if (tool === 'cable') return cablePanel();
  return (
    '<div class="card panel"><div class="row spread"><h3>' +
    (moveId ? 'Перемістити' : types[tool][0]) +
    '</h3>' +
    btn('cancel', 'close', 'Скасувати', 'square') +
    '</div><p>' +
    (mount === 'desk'
      ? types[tool][1] + ' Натисніть на вільне місце. Клавіша R повертає предмет.'
      : 'Натисніть на вільне місце на стіні.') +
    '</p>' +
    btn('cancel', 'back', 'Скасувати', 'mini') +
    '</div>'
  );
}
function render() {
  controls();
  $('#side').scrollTop = 0;
  $('#student').textContent = teacher
    ? 'Лише перегляд · ' + (project.author || 'Без імені')
    : project.author || loc()[1];
  $('#actions').innerHTML =
    btn('open', 'open', 'Відкрити', 'mini') +
    (teacher ? '' : btn('save', 'save', 'Зберегти', 'btn mint')) +
    btn('check', 'check', 'Перевірити', 'btn primary');
  $('#tools').innerHTML = teacher
    ? '<div style="text-align:center;padding:18px 0">' +
      icon('teacher', 29) +
      '<p style="font-size:12px">Лише<br>перегляд</p></div>'
    : Object.keys(types)
        .slice(1)
        .filter((k) => availableIn(k, project.place))
        .map(
          (k) =>
            '<button class="tool ' +
            (tool === k ? 'active' : '') +
            '" data-tool="' +
            k +
            '" title="' +
            (equipment[k] ? types[k][0] + '. ' : '') +
            types[k][1] +
            '">' +
            picture(k) +
            (equipment[k]?.short || types[k][0]) +
            '</button>',
        )
        .join('');
  if (!teacher && webgl) $('#tools').insertAdjacentHTML('beforeend', ductTool());
  $('#tools').style.setProperty('--tool-count', Math.max(1, $('#tools').childElementCount));
  $('#tabs').innerHTML = Object.entries({ cube: '3D-кімната', grid: 'План', net: 'Схема', wifi: 'Wi-Fi' })
    .map(([k, t]) =>
      btn('view:' + k, k, t, view === k ? 'active' : '', !webgl && k === 'cube' ? 'disabled' : ''),
    )
    .join('');
  let placeButton =
    '<button class="card loc" ' +
    (teacher ? 'style="opacity:1" disabled' : 'data-a="rooms"') +
    '><div class="row spread"><span class="eyebrow">' +
    (teacher ? 'Приміщення' : 'Змінити приміщення') +
    '</span>' +
    (teacher ? icon('teacher') : icon('down')) +
    '</div><h2>' +
    loc()[1] +
    '</h2><div class="sub">' +
    loc()[2] +
    '</div></button>';
  let wifi =
    view === 'wifi'
      ? '<div class="card panel"><h3>Покриття Wi-Fi</h3><p><i class="wifiKey" style="background:#a8efcc"></i>Сильне　<i class="wifiKey" style="background:#ffe49f"></i>Середнє<br><i class="wifiKey" style="background:#ffbcb0"></i>Слабке　<i class="wifiKey" style="background:#ddd9e7"></i>Без сигналу</p><small>Оцінка за відстанню до підключеного роутера або точки Wi-Fi.</small></div>'
      : '';
  $('#side').innerHTML =
    tool === 'cable'
      ? toolPanel()
      : placeButton +
        (tool ? toolPanel() : get(selected) ? devicePanel(get(selected)) : statusPanel()) +
        wifi +
        (teacher
          ? '<div class="panel card"><h3>Робота учня</h3><p>' +
            esc(project.author || 'Ім’я не вказане') +
            '</p>' +
            btn('open', 'open', 'Відкрити проєкт', 'btn wide') +
            '</div>'
          : '<div class="card panel"><div class="row spread"><b>Почати з нуля</b>' +
            icon('grid') +
            '</div><p>Розставте техніку самостійно.</p>' +
            btn('empty', 'plus', 'Порожня кімната', 'btn wide') +
            '</div>') +
        '<div class="help">' +
        btn('help', 'help', 'Як грати', 'mini') +
        (teacher ? '' : btn('demo', 'reset', 'Приклад', 'mini')) +
        '</div>';
  $('#hint').textContent =
    tool === 'cable'
      ? source
        ? 'Оберіть другий пристрій'
        : 'Натисніть перший пристрій'
      : tool
        ? 'Оберіть місце · R для повороту'
        : view === 'cube'
          ? panMode
            ? 'Тягніть, щоб змістити камеру'
            : 'Коліщатко · масштаб　Shift + рух · панорама'
          : view === 'net'
            ? 'Натисніть пристрій, щоб оглянути порти'
            : view === 'wifi'
              ? 'Покриття за відстанню до Wi-Fi'
              : 'Виберіть пристрій на плані';
  $('#cam').innerHTML =
    (teacher ? '' : btn('undo', 'undo', 'Скасувати дію', 'square', historyStack.length ? '' : 'disabled')) +
    (view === 'cube'
      ? ['left', 'right', 'minus', 'plus', 'reset']
          .map((k, i) =>
            btn(k, k, ['Ліворуч', 'Праворуч', 'Зменшити', 'Збільшити', 'Скинути вигляд'][i], 'square'),
          )
          .join('')
      : '');
  if (view === 'cube')
    $('#cam [data-a=plus]').insertAdjacentHTML('beforebegin', '<span id="zoomPct"></span>');
  $('#cam').hidden = !$('#cam').innerHTML;
  choices.hidden = view !== 'cube';
  canvas.hidden = view !== 'cube';
  $('#flat').hidden = view === 'cube';
  $('#pin').hidden = true;
  quality.hidden = !webgl || view !== 'cube';
  if (view === 'cube') compose();
  else flat();
  if (ductMode) ductPanel();
  if (laying) routePanel();
  if (mount !== 'desk') $('#hint').textContent = 'Виберіть місце на стіні';
}
const modal = $('#modal');
function dialog(title, html) {
  modal.innerHTML =
    '<div class="row spread"><h2>' +
    title +
    '</h2>' +
    btn('dismiss', 'close', 'Закрити', 'square') +
    '</div>' +
    html;
  if (!modal.open) modal.showModal();
}
function check() {
  const { checks, pass, broken, fail } = diagnostics();
  let body =
    '<p>' +
    (pass
      ? 'Усі пристрої підключені. Симуляція знайшла шлях від кожного робочого місця до провайдера.'
      : 'Перевірено з’єднання від пристроїв до провайдера. Ось що варто перевірити.') +
    '</p>';
  for (let [t, ok, num] of checks)
    body +=
      '<div class="status">' +
      state(ok) +
      t +
      '<b>' +
      (num || (ok ? 'Працює' : 'Немає зв’язку')) +
      '</b></div>';
  body += '<div class="divider"></div>';
  for (let d of broken)
    body +=
      '<button class="link" data-id="' +
      d.id +
      '">' +
      icon('plug') +
      '<span>' +
      name(d) +
      ' · вхід вільний<small>Показати пристрій</small></span>' +
      icon('arrow') +
      '</button>';
  for (let f of fail) body += '<p>' + esc(f.msg) + '</p>';
  if (pass)
    body += '<div class="alert ok">' + icon('check') + ' Інтернет доступний для всіх робочих місць.</div>';
  dialog(
    pass ? 'Мережа працює!' : 'Перевірка мережі',
    body + btn('dismiss', 'back', 'До проєкту', 'btn wide primary'),
  );
}
function start(k) {
  if (teacher) return;
  resetMode();
  tool = k;
  if (!['cube', 'grid'].includes(view) && k !== 'cable') view = 'grid';
  render();
}
function download() {
  project.author = $('#author').value.trim();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(project)], { type: 'application/json' }));
  a.download = (project.author || 'EdVault') + ' — ' + loc()[1] + '.edvault';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  modal.close();
  render();
  message('Проєкт підготовлено для викладача');
}
function validate(p) {
  if (
    p?.format !== 'edvault-network-1' ||
    !Number.isInteger(p.place) ||
    !scenarios[p.place] ||
    typeof p.author !== 'string' ||
    p.author.length > 60 ||
    !Array.isArray(p.devices) ||
    p.devices.length > 25
  )
    throw Error();
  validateDucts(p);
  let ds = p.devices;
  // Earlier café files stored cash registers as PCs. Keep their IDs and cables.
  if (p.place === 2 && p.cafeVersion === undefined) {
    for (const d of ds) if (d.t === 'pc') d.t = 'pos';
    p.cafeVersion = 2;
  }
  if (ds.filter((x) => x.t === 'isp').length !== 1 || ds.some((x) => x.id >= Number.MAX_SAFE_INTEGER))
    throw Error();
  for (let d of ds) {
    if (
      !Object.keys(types).slice(0, -1).includes(d.t) ||
      !availableIn(d.t, p.place) ||
      ![d.id, d.c, d.r, d.n, d.up, d.port].every(Number.isSafeInteger) ||
      d.id < 1 ||
      d.n < 1 ||
      d.n > 25 ||
      d.c < 0 ||
      d.c > 4 ||
      d.r < 0 ||
      d.r > 4 ||
      ds.some(
        (x) =>
          x !== d &&
          (x.id === d.id ||
            (x.n === d.n && x.t === d.t) ||
            (!Number.isFinite(x.x) && !Number.isFinite(d.x) && x.c === d.c && x.r === d.r)),
      )
    )
      throw Error();
    if (
      ((d.x !== undefined || d.z !== undefined) &&
        (!Number.isFinite(d.x) || !Number.isFinite(d.z) || Math.abs(d.x) > 6 || Math.abs(d.z) > 6)) ||
      (d.turn !== undefined && (!Number.isInteger(d.turn) || d.turn < 0 || d.turn >= 360))
    )
      throw Error();
    if (
      d.mount !== undefined &&
      (!gear(d.t) ||
        !['wall', 'shelf'].includes(d.mount) ||
        !['back', 'left'].includes(d.side) ||
        !Number.isFinite(d.height) ||
        d.height < 1 ||
        d.height > 3.85 ||
        !Number.isFinite(d.x) ||
        d.turn !== (d.side === 'left' ? 90 : 0))
    )
      throw Error();
    if (
      d.via !== undefined &&
      (!Array.isArray(d.via) ||
        d.via.length > 24 ||
        d.via.some(
          (v) =>
            !Array.isArray(v) ||
            v.length !== 3 ||
            !['back', 'left', 'floor'].includes(v[0]) ||
            !v.slice(1).every(Number.isFinite) ||
            Math.abs(v[1]) > 6 ||
            v[2] < (v[0] === 'floor' ? -5 : 0) ||
            v[2] > (v[0] === 'floor' ? 6 : 4.5),
        ))
    )
      throw Error();
    if (!d.up) {
      delete d.via;
      delete d.inPort;
      continue;
    }
    if (d.inPort === undefined) d.inPort = d.t === 'sw' ? 1 : 0;
    if (
      d.t === 'sw'
        ? !Number.isInteger(d.inPort) ||
          d.inPort < 1 ||
          d.inPort > 16 ||
          ds.some((x) => x.up === d.id && x.port === d.inPort)
        : !acceptsInput(d, d.inPort)
    )
      throw Error();
    let a = ds.find((x) => x.id === d.up);
    if (
      !a ||
      !allows(a, d) ||
      d.port < 1 ||
      d.port > types[a.t][2] + (a.t === 'sw' ? 1 : 0) ||
      ds.some((x) => x !== d && x.up === d.up && x.port === d.port)
    )
      throw Error();
    for (let n = 0; a; n++) {
      if (n > 25) throw Error();
      a = ds.find((x) => x.id === a.up);
    }
  }
  return p;
}
$('#file').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 150000) throw Error();
    const data = validate(JSON.parse(await f.text()));
    if (!teacher) remember();
    project = data;
    resetMode();
    resetCam();
    render();
    message('Проєкт відкрито. Перевірте мережу.');
  } catch {
    message('Оберіть файл .edvault, створений у мережевій майстерні.');
  }
};
function confirmNew(place, empty) {
  dialog(
    locTitle(place),
    '<p>Поточний макет буде замінено. Збережіть роботу у файл, якщо хочете повернутися до неї.</p>' +
      btn(
        'new:' + place + ':' + Number(empty),
        'reset',
        empty ? 'Відкрити порожню кімнату' : 'Відкрити приклад',
        'btn primary wide',
      ) +
      btn('save', 'save', 'Зберегти поточну роботу', 'btn wide'),
  );
}
const locTitle = (i) => scenarios[i][1];
document.onclick = (e) => {
  const b = e.target.closest('[data-a],[data-id],[data-tool],[data-cell]');
  if (!b) return;
  let { a, id, tool: k, cell } = b.dataset;
  if (closeUp?.locked) return;
  if (a === 'leaveFocus') return exitFocus();
  if (a === 'changeEnd') return exitFocus(() => portDialog(get(source)));
  if (closeUp && !a?.startsWith('plug:')) return;
  if (laying && !['pan', 'gridSnap', 'left', 'right', 'minus', 'plus', 'reset'].includes(a))
    return routeAction(a);
  if (!teacher && a?.startsWith('duct')) return ductAction(a);
  if (
    ductMode?.drawing &&
    ductMode.pts.length &&
    !['pan', 'gridSnap', 'left', 'right', 'minus', 'plus', 'reset', 'undo'].includes(a)
  )
    return message('Змонтуйте канал або закрийте редактор хрестиком.');
  if (ductMode?.drawing && a === 'undo' && ductMode.pts.length) return ductAction('ductBack');
  if (ductMode && a?.startsWith('view:')) resetMode();
  if (a === 'route' && !teacher) return beginRoute(get(selected));
  if (a?.startsWith('mount:') && !teacher) {
    mount = a.split(':')[1];
    render();
    return;
  }
  if (a === 'gridSnap') return mapGrid();
  if (a === 'pan') {
    panMode = !panMode;
    controls();
    $('#hint').textContent = panMode ? 'Тягніть, щоб змістити камеру' : 'Тягніть за підлогу, щоб обертати';
    return;
  }
  if (a === 'cw' || a === 'ccw') return rotateItem(a === 'cw' ? 15 : -15);
  if (cell != null) return place(cell % 5, Math.floor(cell / 5));
  if (id) {
    modal.close();
    return choose(id);
  }
  if (k) return start(tool === k ? '' : k);
  let d = get(selected);
  if (a.startsWith('view:')) {
    mount = 'desk';
    view = a.split(':')[1];
    if (tool !== 'cable' && ['net', 'wifi'].includes(view)) resetMode();
    render();
    return;
  }
  if (['plus', 'minus', 'left', 'right', 'reset'].includes(a)) return cameraButton(a);
  if (a === 'dismiss') return modal.close();
  if (a === 'cancel') {
    resetMode();
    return render();
  }
  if (a === 'check') return check();
  if (a === 'focus') {
    const bs = diagnostics().broken;
    return choose((bs.find(suggest) || bs[0]).id);
  }
  if (a === 'help')
    return dialog(
      'Як керувати майстернею',
      '<p>Тягніть предмет, щоб перенести його. Клацніть предмет і повертайте стрілками або клавішею R. Сітка (G) прив’язує до кроку 25 см.</p><p>Масштаб змінюється коліщатком або двома пальцями. Для переміщення камери ввімкніть панораму або тягніть із Shift. Для обертання потягніть за підлогу.</p><p><b>1. Знайдіть несправність.</b> Натисніть «Перевірити», потім виберіть пристрій без зв’язку.</p><p><b>2. З’єднайте пристрої.</b> Натисніть позначений пристрій, потім гніздо LAN. Оберіть комутатор або роутер і натисніть вільний порт LAN. Кабель з’явиться автоматично. Для інших пристроїв виберіть інструмент «Кабель».</p><p><b>За бажанням.</b> Натисніть кабель або «Впорядкувати кабель» на пристрої. Перетягніть дріт чи жовту точку, потім натисніть «Готово».</p><p><b>Кабель-канал.</b> Оберіть інструмент зліва, натисніть початок і кінець на стіні або біля плінтуса. Натисніть «Змонтувати». Виберіть кабелі у списку або натисніть на короб під час прокладання кабелю.</p><p><b>3. Побудуйте власну мережу.</b> Виберіть порожню кімнату. Розставте пристрої через панель обладнання. З’єднайте інтернет → ONU → роутер → комутатор → комп’ютери.</p><p><b>4. Передайте роботу.</b> Збережіть файл .edvault. Натисніть «Відкрити», виберіть файл й запустіть перевірку.</p><small>Це симуляція з’єднань. Живлення й адреси налаштовуються автоматично.</small>' +
        btn('dismiss', 'ok', 'Зрозуміло', 'btn wide primary'),
    );
  if (a === 'open') return $('#file').click();
  if (teacher) return;
  if (a === 'save')
    return dialog(
      'Зберегти проєкт',
      '<p>У файлі залишаться приміщення, пристрої та всі з’єднання. Можна передати навіть незавершену роботу.</p><label>Ім’я та група (необов’язково)<input maxlength="60" id="author" placeholder="Наприклад, Марія · 7-Б" value="' +
        esc(project.author) +
        '"></label>' +
        btn('download', 'save', 'Завантажити .edvault', 'btn primary wide'),
    );
  if (a === 'download') return download();
  if (a === 'rooms')
    return dialog(
      'Оберіть приміщення',
      '<p>У кожному приміщенні оптоволокно від провайдера під’єднують до термінала ONU, а його — до роутера.</p><div class="places">' +
        scenarios
          .map(
            (s, i) =>
              '<button data-a="pick:' +
              i +
              '" class="' +
              (i === project.place ? 'active' : '') +
              '"><i>' +
              icon(['cube', 'plug', 'grid', 'wifi', 'net'][i], 24) +
              '</i><div class="grow">' +
              s[1] +
              '<small>' +
              s[2] +
              '</small></div>' +
              icon('arrow') +
              '</button>',
          )
          .join('') +
        '</div>',
    );
  if (a.startsWith('pick:')) {
    let i = +a.split(':')[1];
    return dialog(
      locTitle(i),
      '<p>' +
        scenarios[i][2] +
        '</p><p>Поточну роботу буде замінено.</p>' +
        btn('new:' + i + ':1', 'plus', 'Порожня кімната', 'btn wide primary') +
        btn('new:' + i + ':0', 'plug', 'Приклад із несправністю', 'btn wide') +
        btn('save', 'save', 'Зберегти поточну роботу', 'btn wide'),
    );
  }
  if (a === 'empty' || a === 'demo') return confirmNew(project.place, a === 'empty');
  if (a.startsWith('new:')) {
    modal.close();
    let [, p, q] = a.split(':');
    return example(+p, !!+q);
  }
  if (a === 'undo' && historyStack.length) {
    clearTimeout(timer);
    $('#message').hidden = true;
    project = JSON.parse(historyStack.pop());
    resetMode();
    return render();
  }
  if (a === 'need') return start(diagnostics().fail[0].t);
  if (a === 'connect') return portDialog(d);
  if (a.startsWith('openPort:')) {
    const obj = get(a.split(':')[1]);
    selected = obj.id;
    render();
    return portDialog(obj);
  }
  if (a.startsWith('plug:')) {
    let [, id, i] = a.split(':');
    return plug(get(id), +i);
  }
  if (a === 'repick') return portDialog(get(source));
  if (!d) return;
  if (a === 'move') return setTool(d);
  if (a === 'unlink') return change(() => detach(d));
  if (a === 'remove')
    return change(() => {
      kids(d).forEach(detach);
      project.devices = nodes().filter((x) => x !== d);
    });
};
document.onkeydown = (e) => {
  if (modal.open || e.target === quality) return;
  if (e.key === 'Enter' && e.target.closest?.('button, a')) return;
  if (ductMode?.drawing && ['Enter', 'Backspace'].includes(e.key)) {
    e.preventDefault();
    return ductAction(e.key === 'Enter' ? 'ductDone' : 'ductBack');
  }
  if (laying && e.key === 'Enter') return routeAction('finishRoute');
  if (laying && e.key === 'Backspace') {
    e.preventDefault();
    return routeAction('backRoute');
  }
  if (e.key === 'Escape') {
    drag = null;
    if (closeUp?.locked) return;
    if (closeUp) return exitFocus();
    resetMode();
    render();
    return;
  }
  if (closeUp || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.code === 'KeyR' && ['cube', 'grid'].includes(view)) rotateItem(e.shiftKey ? -15 : 15);
  if (e.code === 'KeyG' && ['cube', 'grid'].includes(view)) mapGrid();
};
function progressRail(step) {
  return (
    '<div aria-hidden="true" class="stepRail">' +
    [1, 2, 3].map((i) => '<i class="' + (i === step ? 'now' : i < step ? 'done' : '') + '"></i>').join('') +
    '</div>'
  );
}
function pairCard(d, p) {
  const tile = (item, label) =>
    '<div>' + picture(item.t) + '<b>' + name(item) + '</b><small>' + label + '</small></div>';
  return (
    '<div class="pair ' +
    (online(d) ? '' : 'off') +
    '">' +
    tile(d, socketLabel(d, d.inPort ?? (d.t === 'sw' ? 1 : 0))) +
    '<span></span>' +
    tile(p, socketLabel(p, d.port)) +
    '</div>'
  );
}
const choices = document.createElement('div');
choices.id = 'linkChoices';
W.append(choices);
function buildChoices() {
  choices.replaceChildren();
  if (!source || view !== 'cube') return;
  const targets = targetsFrom(get(source));
  if (targets.length > 4) return;
  for (const d of targets) {
    const b = document.createElement('button');
    b.dataset.id = d.id;
    b.innerHTML = icon('plug', 15) + name(d);
    choices.append(b);
  }
}
function moveChoices() {
  const used = [];
  for (const b of choices.children) {
    const d = get(b.dataset.id),
      [x, y] = screenPt([anchor(d).x, anchor(d).y + (d.t === 'pc' ? 0.62 : 0.31), anchor(d).z]);
    b.hidden = x < 0 || x > W.clientWidth || y < 20 || y > W.clientHeight;
    if (b.hidden) continue;
    const w = b.offsetWidth,
      u = clamp(x, w / 2 + 2, W.clientWidth - w / 2 - 2);
    let top = y - 23;
    for (
      let i = 0;
      i < 4 && used.some(([a, t, l]) => Math.abs(a - u) < (l + w) / 2 + 4 && Math.abs(t - top) < 36);
      i++
    )
      top = Math.min(
        ...used
          .filter(([a, t, l]) => Math.abs(a - u) < (l + w) / 2 + 4 && Math.abs(t - top) < 36)
          .map(([, t]) => t - 37),
      );
    if (top < 34) {
      b.hidden = true;
      continue;
    }
    used.push([u, top, w]);
    b.style.left = u + 'px';
    b.style.top = top + 'px';
    b.style.setProperty('--lead', y - top - 4 + 'px');
  }
}
// Batch within a single object so moving equipment and isolating a device still work.
const batchInk = new T.MeshBasicMaterial(),
  batchLit = new T.MeshStandardMaterial({ roughness: 0.8 }),
  batchLight = new T.MeshLambertMaterial();
function batchParts(parent) {
  const batches = new Map();
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  function collect(m) {
    if (m.name === 'pending') return;
    if (m.isMesh && !m.material.transparent && !m.material.map) {
      const k = [m.geometry.id, m.material.type, m.castShadow, m.receiveShadow].join('/');
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(m);
    }
    m.children.forEach(collect);
  }
  collect(parent);
  for (const parts of batches.values()) {
    if (parts.length < 3) continue;
    const sample = parts[0];
    const mat = sample.material.isMeshBasicMaterial ? batchInk : eco ? batchLight : batchLit;
    const batch = new T.InstancedMesh(sample.geometry, mat, parts.length);
    batch.castShadow = sample.castShadow;
    batch.receiveShadow = sample.receiveShadow;
    const local = new T.Matrix4();
    parts.forEach((m, i) => {
      batch.setMatrixAt(i, local.multiplyMatrices(inverse, m.matrixWorld));
      batch.setColorAt(i, m.material.color);
      m.removeFromParent();
    });
    parent.add(batch);
  }
}
const themeMedia = matchMedia('(prefers-color-scheme: dark)');
function theme(mode) {
  if (!mode)
    try {
      mode = localStorage.getItem('edvault-theme');
    } catch {}
  const dark = mode === 'dark' || (!['light', 'dark'].includes(mode) && themeMedia.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = dark ? '#1e1e1e' : '#f8f6f0';
  const button = $('#theme');
  button.setAttribute('aria-label', dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
  button.title = button.getAttribute('aria-label');
  button.innerHTML = dark ? icon('sun', 19) : icon('moon', 19);
}
$('#theme').onclick = () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('edvault-theme', mode);
  } catch {}
  theme(mode);
};
themeMedia.addEventListener('change', () => theme());
addEventListener('storage', (e) => {
  if (e.key === 'edvault-theme') theme();
});
theme();

example();
new ResizeObserver(() => paint()).observe(W);
