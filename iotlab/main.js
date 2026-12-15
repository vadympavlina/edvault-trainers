import { home } from './home.js';
import { place } from './rooms.js';
import {
  kinds,
  MAX,
  storageKey,
  restore,
  validate,
  presets,
  preset,
  get,
  name,
  isSensor,
  active,
  create,
  state,
  run,
  evaluate,
} from './model.js';
import { drawBoard, bindBoard, colors, escapeText as esc } from './board.js';
import { picture, icon } from './art.js';
import { editor, list } from './rules.js';

const $ = (s) => document.querySelector(s);
const modal = $('#modal'),
  mobile = matchMedia('(max-width: 1040px)');
let p,
  lesson,
  history = [],
  journal = [],
  category = 0,
  manualTheme = false,
  storageWarning = false;
try {
  p = restore(localStorage);
} catch {
  p = preset();
  storageWarning = true;
}
const label = (d) => esc(name(p, d));
const button = (a, text, k, cls = '', id = '') =>
  `<button class="${cls}" data-action="${a}" data-id="${id}">${k ? icon(k) : ''}${text}</button>`;
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
function theme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  document.querySelector('meta[name=theme-color]').content = dark ? '#1e1e1e' : '#f8f6f0';
}
theme();
matchMedia('(prefers-color-scheme: dark)').onchange = (e) => {
  let auto = true;
  try {
    auto = !['light', 'dark'].includes(localStorage.getItem('edvault-theme'));
  } catch {}
  if (!manualTheme && auto) {
    document.documentElement.dataset.theme = e.matches ? 'dark' : 'light';
    theme();
  }
};
function show(title, body, footer = '') {
  if (!modal.open) modal.oninput = modal.onchange = modal.onclick = null;
  modal.innerHTML = `<div class="modalHead"><h2 id="modalTitle">${title}</h2><button data-action="close" aria-label="Закрити">${icon('close')}</button></div><div class="content">${body}</div>${footer ? '<div class="footer">' + footer + '</div>' : ''}`;
  if (!modal.open) modal.showModal();
}
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
function notify(text) {
  if (text) {
    journal.unshift(text);
    journal.length = Math.min(journal.length, 30);
  }
  $('#message').textContent =
    journal[0] ||
    (homeMode && !lesson
      ? 'Оберіть датчик і змініть його стан. Перетягніть значок, щоб перенести пристрій.'
      : 'Натисніть на стан датчика, щоб побачити дію правила.');
}
function library() {
  return `<div class="segments">${['Датчики', 'Пристрої'].map((s, i) => `<button data-action="tab" data-id="${i}" aria-pressed="${i === category}">${s}</button>`).join('')}</div>
 <div class="tiles">${kinds.map((k, t) => (t !== 8 && !!k.sensor === !category ? `<button draggable="true" data-action="add" data-id="${t}" style="--tile:${colors[t]}" title="${k.help}" aria-label="Додати · ${k.name}">${icon('plus')}${picture(t, t !== 2 && t !== 5)}${k.name}</button>` : '')).join('')}</div>`;
}
let homeMode = new URLSearchParams(location.search).get('view') === 'home';
const house = home({ commit, add, handle, show });
function render(signal = [], align = false) {
  document.body.classList.toggle('lesson', !!lesson);
  if (!lesson)
    document.querySelectorAll('nav button,#rules [data-action=new]').forEach((b) => {
      b.disabled = false;
      b.classList.remove('focus');
    });
  $('#title').textContent = lesson ? 'Розумний полив' : p.title;
  $('#titleBtn').disabled = !!lesson;
  $('#count').innerHTML =
    icon('wifi') + 'У мережі ' + p.devices.filter((d) => d.link).length + ' з ' + (p.devices.length - 1);
  $('#total').textContent = p.rules.length;
  $('#entries').innerHTML = list(p);
  $('#inventory').innerHTML = library();
  $('#library').inert = !!lesson;
  $('#entries').inert = !!lesson;
  $('[data-action=undo]').disabled = !history.length || !!lesson;
  coach();
  const inHouse = homeMode && !lesson;
  document.body.classList.toggle('inHouse', inHouse);
  $('[data-action=home]').setAttribute('aria-pressed', inHouse);
  $('[data-action=graph]').setAttribute('aria-pressed', !inHouse);
  if (inHouse) house.show(p, signal);
  else {
    house.hide();
    drawBoard(p, signal, align);
  }
  if (lesson) guide();
  notify();
}
function commit(message = '', signal = [], align = false) {
  const before = last;
  const focused = document.activeElement;
  const action = focused?.dataset.action,
    id = focused?.dataset.id;
  render(signal, align);
  if (!lesson) {
    const now = JSON.stringify(p);
    if (before && before !== now) {
      history.push(before);
      if (history.length > 50) history.shift();
    }
    $('[data-action=undo]').disabled = history.length === 0;
    last = now;
    try {
      localStorage.setItem(storageKey, now);
    } catch {
      message = 'Автозбереження недоступне. Завантажте файл .edvault.';
    }
  }
  if (message) notify(message);
  if (action && id && !modal.open && !lesson)
    document.querySelector(`[data-action="${action}"][data-id="${id}"]`)?.focus({ preventScroll: true });
}
let last;
function load(data) {
  modal.close();
  p = data;
  house.reset();
  journal = [];
  category = 0;
  $('#scroll').scrollTop = 0;
  commit('Відкрито проєкт «' + p.title + '».');
}
function saveForm(download) {
  show(
    download ? 'Зберегти проєкт' : 'Про проєкт',
    `<label>Назва проєкту<input id="projectName" maxlength="48" value="${esc(p.title)}"></label><label>Автор<input id="author" maxlength="60" placeholder="Ім’я та клас (необов’язково)" value="${esc(p.author)}"></label>
 <p>${download ? 'Файл .edvault містить усі пристрої, їхнє розташування, стани та правила. Його можна передати викладачеві.' : 'Зміни автоматично зберігаються в цьому браузері, якщо дозволено локальне сховище.'}</p>`,
    button(
      download ? 'download' : 'renameOK',
      download ? 'Завантажити .edvault' : 'Готово',
      download ? 'save' : 'check',
      'primary',
    ),
  );
}
function download() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }));
  a.download = [p.author || 'Edvault', p.title].join(' — ').replace(/[\\/:*?"<>|]/g, '-') + '.edvault';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function replace(data) {
  show(
    'Відкрити проєкт?',
    `<p><b>${esc(data.title)}</b>${data.author ? ' · ' + esc(data.author) : ''}</p><p>Пристроїв — ${data.devices.length - 1}. Правил — ${data.rules.length}.</p><p>Новий проєкт замінить поточну мережу. За потреби завантажте її копію.</p>` +
      button('copy', 'Зберегти копію', 'save', 'outline'),
    button('close', 'Скасувати') + '<button id="replace" class="primary">Відкрити</button>',
  );
  $('#replace').onclick = () => load(data);
}
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    if (file.size > 150000) throw Error();
    const data = validate(JSON.parse(await file.text()));
    if (!lesson) replace(data);
  } catch {
    show(
      'Файл не відкрився',
      '<p>Оберіть проєкт IoT Lab у форматі .edvault або попередньому форматі .json. Ваша мережа залишилася без змін.</p>',
      button('close', 'Зрозуміло', 'check', 'primary'),
    );
  }
};
function projects() {
  show(
    'Проєкти',
    '<p>Поточний проєкт · <b>' +
      esc(p.title) +
      '</b>' +
      (p.author ? ' · ' + esc(p.author) : '') +
      '</p>' +
      button('open', 'Відкрити .edvault або .json', 'folder', 'outline wide') +
      '<h3>Почати з шаблону</h3>' +
      presets
        .map(
          ([title, info, t], i) =>
            `<button class="choice" data-action="template" data-id="${i}">${picture(t)}<span><b>${title}</b>${info}</span>${icon('arrow')}</button>`,
        )
        .join(''),
  );
}
function info(d) {
  const k = kinds[d.t],
    r = k.range;
  if (!d.id && !lesson)
    return show(
      'IoT-хаб',
      picture(8) +
        '<p>' +
        k.help +
        '</p>' +
        button('check', 'Перевірити мережу', 'verify', 'outline') +
        button('align', 'Вирівняти картки', 'network'),
      button('rules', 'Переглянути правила', 'bolt', 'primary'),
    );
  if (lesson)
    return show(
      k.name,
      picture(d.t, active(d)) + '<p>' + k.help + '</p>',
      button('close', 'Продовжити вправу', 'arrow', 'primary'),
    );
  show(
    k.name,
    `<div class="choice">${picture(d.t, active(d))}<span>${k.help}${r ? ' Для швидкої зміни натискайте стан датчика. Тут можна ввести точне значення.' : ''}</span></div>
 <label>Назва на картці<input id="deviceName" maxlength="24" value="${esc(d.label)}" placeholder="${k.name}"></label>
 ${
   r
     ? `<label>Показник · від ${r.min} до ${r.max}${r.unit}<input id="reading" type="number" required min="${r.min}" max="${r.max}" value="${d.v}"></label>
 <input aria-label="Показник датчика" id="slider" type="range" min="${r.min}" max="${r.max}" value="${d.v}">`
     : ''
 }
 <label class="row"><input id="connected" type="checkbox" ${d.link ? 'checked' : ''}>Під’єднано до хаба</label>`,
    button('remove', 'Видалити', 'trash', 'danger', d.id) +
      button('update', 'Застосувати', 'check', 'primary', d.id),
  );
  if (r) {
    $('#slider').oninput = (e) => ($('#reading').value = e.target.value);
    $('#reading').oninput = (e) => ($('#slider').value = e.target.value);
  }
}
function add(t, x = 0.5, y = 0.5, spot) {
  if (lesson && (lesson.action !== 'add' || t !== lesson.expected)) return;
  if (p.devices.length > MAX)
    return show(
      'Поле заповнене',
      '<p>Мережа вміщує до ' + MAX + ' пристроїв. Видаліть зайві або створіть іншу мережу.</p>',
    );
  modal.close();
  if (homeMode && !lesson && spot === undefined) return house.start(t);
  const d = create(p, t);
  if (spot !== undefined) place(p.devices, d.id, spot);
  d.x = x;
  d.y = y;
  commit('Натисніть «Під’єднати» на картці «' + name(p, d) + '».');
  if (homeMode && !lesson) return house.choose(d.id);
  $('#node' + d.id).scrollIntoView({ block: 'nearest' });
}
function change(d, reconnect = false) {
  const rules = p.rules.filter((r) => (reconnect && r.target === d.id) || r.when.some((c) => c.id === d.id));
  const sent = run(p, rules);
  const reading = (o) => name(p, o) + ' · ' + state(o);
  commit(
    !d.link
      ? name(p, d) + ' від’єднано.'
      : (reconnect ? 'Під’єднано · ' : '') +
          reading(d) +
          (sent.length ? ' → ' + sent.map((id) => reading(get(p, id))).join(', ') : ''),
    d.link ? [d.id, ...sent] : [],
  );
}
function check() {
  const issues = [];
  if (!p.rules.length) issues.push('Створіть перше правило.');
  for (const d of p.devices.slice(1)) {
    if (!d.link) issues.push('Під’єднайте «' + name(p, d) + '» до хаба.');
    else if (!p.rules.some((r) => r.target === d.id || r.when.some((c) => c.id === d.id)))
      issues.push('«' + name(p, d) + '» поки не бере участі в правилах.');
  }
  const rows = p.rules
    .map((r, i) => {
      const { connected, output, hit } = evaluate(p, r),
        d = get(p, r.target);
      let result = !r.enabled
        ? 'На паузі'
        : !connected
          ? 'Немає зв’язку'
          : output === null
            ? 'Стан зберігається'
            : output !== d.v
              ? 'Стан змінено вручну. Очікується «' + state(d, output) + '».'
              : 'Працює · ' + state(d);
      if (!r.enabled) issues.push('Правило ' + (i + 1) + ' на паузі.');
      if (output !== null && d.v !== output)
        issues.push('Змініть показник датчика, щоб знову задіяти правило ' + (i + 1) + '.');
      return `<div class="choice">${picture(d.t, active(d))}<span><b>${label(d)} · ${result}</b>${connected ? (hit ? 'Умова виконується' : 'Умова не виконується') : 'Перевірте підключення.'}</span></div>`;
    })
    .join('');
  show(
    issues.length ? 'Перевірка мережі' : 'Мережа працює',
    issues.map((s) => '<p>' + esc(s) + '</p>').join('') + rows,
    button('close', 'До мережі', 'arrow', 'primary'),
  );
}
function startLesson() {
  modal.close();
  lesson = { p, category, journal, top: $('#scroll').scrollTop };
  category = 0;
  journal = [];
  p = preset(4);
  render();
}
function coach() {
  if (!lesson) return;
  const a = p.devices[1],
    b = p.devices[2];
  const [step, msg, action, id] = !a
    ? [1, 'Додайте датчик вологості ґрунту.', 'add', 3]
    : !a.link
      ? [2, 'Під’єднайте датчик до хаба.', 'switch', 1]
      : !b
        ? [3, 'Додайте пристрій для поливу.', 'add', 7]
        : !b.link
          ? [4, 'Під’єднайте полив до хаба.', 'switch', 2]
          : !p.rules.length
            ? [5, 'Створіть правило. Якщо сухо, увімкніть полив.', 'new']
            : !a.v && !lesson.tested
              ? [6, 'Натисніть «Волого», щоб перевірити полив.', 'switch', 1]
              : a.v
                ? [7, 'Полив працює! Натисніть «Сухо», щоб зупинити його.', 'switch', 1]
                : [8, 'Полив зупинився. Ви перевірили обидва стани!', 'leave'];
  lesson.expected = id;
  lesson.action = action;
  $('#coach').innerHTML =
    `<span><b>${step === 8 ? 'Готово!' : 'Крок ' + step + ' з 7'}</b> ${msg}</span>` +
    (action === 'add'
      ? button(action, kinds[id].name, 'plus', 'primary', id)
      : step === 8
        ? button('leave', 'До мережі', 'arrow', 'primary')
        : '');
}
function guide() {
  document.querySelectorAll('.focus').forEach((n) => n.classList.remove('focus'));
  const { expected, action } = lesson;
  document
    .querySelectorAll('.node button,nav button,#rules [data-action=new]')
    .forEach((b) => (b.disabled = true));
  const el =
    action === 'switch'
      ? $('#node' + expected + ' .state')
      : action === 'new'
        ? $(mobile.matches ? 'nav [data-action=new]' : '#rules [data-action=new]')
        : $('#coach button');
  if (el) {
    el.disabled = false;
    el.classList.add('focus');
  }
  el?.scrollIntoView({ block: 'nearest' });
}
function help() {
  show(
    'Як грати?',
    `<div class="demo">${picture(0)}${icon('arrow')}${picture(8)}${icon('arrow')}${picture(4)}</div>
 <h3>Навчіть дім реагувати на зміни</h3>
 <ol><li>Виберіть датчик і пристрій у розділі «Обладнання». На кожній картці натисніть «Під’єднати».</li>
 <li>Додайте правило. Наприклад, якщо є рух і надворі ніч, увімкніть лампу.</li>
 <li>Натисніть стан датчика на картці, щоб побачити реакцію. Для точного показника натисніть малюнок.</li>
 <li>Перетягуйте картки за малюнок. Кнопка зі щитом перевірить мережу.</li></ol>
 <p>У режимі «Будинок» оберіть обладнання й натисніть на підлогу. Натисніть «Під’єднати». Перетягуйте значки між кімнатами. Натисніть стан знизу, щоб перевірити правило.</p><p>Натисніть кімнату для наближення. Коли доступне 3D, тягніть фон для обертання. Коліщатко чи два пальці змінюють масштаб. Кнопка з місяцем перемикає освітлення будинку без зміни показників датчиків. У 3D кнопка з оком приховує позначки пристроїв.</p><p>У «Проєктах» можна відкрити приклад або власний файл. Навчальна вправа не змінює вашу мережу.</p>`,
    lesson
      ? button('close', 'Продовжити', 'arrow', 'primary')
      : button('lesson', 'Вправа «Розумний полив»', 'play', 'primary'),
  );
}

function openEditor(index = -1) {
  modal.close();
  editor({
    p,
    index,
    show,
    button,
    lesson,
    accept: (r, copy) => {
      const rules = p.rules.slice();
      if (index < 0) rules.push(r);
      else rules[index] = r;
      p = validate({ ...copy, rules });
      modal.close();
      const sent = run(p, [r]);
      commit(
        'Правило збережено. ' +
          (!evaluate(p, r).connected ? 'Під’єднайте пристрої.' : 'Змініть стан датчика для перевірки.'),
        sent.length ? [...r.when.map((c) => c.id), ...sent] : [],
      );
    },
  });
}
function confirmDelete(title, message, remove) {
  modal.close();
  show(
    title,
    '<p>' + esc(message) + '</p>',
    button('close', 'Скасувати') + '<button id="delete" class="danger">Видалити</button>',
  );
  $('#delete').onclick = () => {
    modal.close();
    remove();
    commit('Видалено. Щоб повернути, натисніть «Скасувати дію».');
  };
}
function handle(action, id) {
  const d = get(p, id);
  if (
    lesson &&
    !(action === lesson.action && (lesson.expected === undefined || lesson.expected === id)) &&
    !['leave', 'help', 'theme', 'close', 'info'].includes(action)
  )
    return;
  switch (action) {
    case 'graph':
    case 'home':
      homeMode = action === 'home';
      {
        const url = new URL(location.href);
        if (homeMode) url.searchParams.set('view', 'home');
        else url.searchParams.delete('view');
        window.history.replaceState(null, '', url);
      }
      render();
      break;
    case 'homeList':
      house.list();
      break;
    case 'locate':
      modal.close();
      house.choose(id);
      break;
    case 'theme': {
      const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = mode;
      manualTheme = true;
      try {
        localStorage.setItem('edvault-theme', mode);
      } catch {}
      theme();
      break;
    }
    case 'help':
      help();
      break;
    case 'close':
      modal.close();
      break;
    case 'save':
    case 'rename':
      saveForm(action === 'save');
      break;
    case 'renameOK':
    case 'download':
      p.author = $('#author').value.trim();
      p.title = $('#projectName').value.trim() || 'Моя мережа';
      modal.close();
      commit(action === 'download' ? 'Файл .edvault підготовлено.' : 'Назву й автора оновлено.');
      if (action === 'download') download();
      break;
    case 'copy':
      download();
      break;
    case 'projects':
      projects();
      break;
    case 'template':
      replace(preset(id));
      break;
    case 'open':
      $('#file').click();
      break;
    case 'tab':
      category = id;
      $('#inventory').innerHTML = library();
      if (modal.open) show('Обладнання', library());
      $(modal.open ? 'dialog [aria-pressed=true]' : '#inventory [aria-pressed=true]').focus();
      break;
    case 'library':
      modal.close();
      show('Обладнання', library());
      break;
    case 'rules':
      modal.close();
      show('Правила', list(p), button('new', 'Додати правило', 'plus', 'primary'));
      break;
    case 'info':
      info(d);
      break;
    case 'add':
      add(id);
      break;
    case 'switch': {
      const r = kinds[d.t].range;
      const connect = !d.link;
      if (connect) d.link = true;
      else d.v = r ? (active(d) ? r.low : r.high) : !d.v;
      if (lesson && p.rules.length && d.v) lesson.tested = true;
      change(d, connect);
      break;
    }
    case 'update': {
      if ($('#reading') && !$('#reading').reportValidity()) break;
      d.label = $('#deviceName').value.trim();
      const link = $('#connected').checked,
        reading = $('#reading')?.valueAsNumber ?? d.v;
      const switched = d.link !== link,
        changed = d.v !== reading;
      d.link = link;
      d.v = reading;
      modal.close();
      if (switched || changed) change(d, switched && link);
      else commit('Налаштування застосовано.');
      break;
    }
    case 'remove':
      confirmDelete('Видалити пристрій?', name(p, d) + ' та пов’язані правила буде видалено.', () => {
        p.devices = p.devices.filter((o) => o !== d);
        p.rules = p.rules.filter((r) => r.target !== id && !r.when.some((c) => c.id === id));
      });
      break;
    case 'new':
      openEditor();
      break;
    case 'edit':
      openEditor(id);
      break;
    case 'deleteRule':
      confirmDelete('Видалити правило?', 'Пристрій залишиться в поточному стані.', () => p.rules.splice(id, 1));
      break;
    case 'enable': {
      const r = p.rules[id];
      r.enabled = !r.enabled;
      const sent = run(p, [r]);
      commit(r.enabled ? 'Правило увімкнено.' : 'Правило на паузі.', sent);
      if (modal.open) {
        show('Правила', list(p), button('new', 'Додати правило', 'plus', 'primary'));
        modal.querySelector(`[role=switch][data-id="${id}"]`).focus();
      }
      break;
    }
    case 'check':
      check();
      break;
    case 'align':
      modal.close();
      commit('Картки вирівняно.', [], true);
      break;
    case 'undo':
      if (history.length) {
        p = JSON.parse(history.pop());
        last = null;
        commit('Останню дію скасовано.');
      }
      break;
    case 'log':
      show(
        'Журнал сигналів',
        journal.map((s) => '<p class="record">' + esc(s) + '</p>').join('') ||
          '<p>Змініть стан датчика. Тут з’явиться історія останніх дій.</p>',
      );
      break;
    case 'lesson':
      startLesson();
      break;
    case 'leave':
      modal.close();
      p = lesson.p;
      category = lesson.category;
      journal = lesson.journal;
      {
        const top = lesson.top;
        lesson = null;
        render();
        $('#scroll').scrollTop = top;
      }
      break;
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (b) handle(b.dataset.action, +b.dataset.id);
});
document.addEventListener('dragstart', (e) => {
  const tile = e.target.closest('[data-action=add]');
  if (tile && !lesson) e.dataTransfer.setData('iot', tile.dataset.id);
  else e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  if (!modal.open && !lesson && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
    const act = { KeyS: 'save', KeyO: 'open', KeyZ: 'undo' }[e.code];
    if (act) {
      e.preventDefault();
      handle(act);
    }
  }
});
bindBoard({ commit, add });
render();
last = JSON.stringify(p);
if (storageWarning) notify('Не вдалося прочитати автозбереження. Відкрито приклад.');
let sizeFrame;
new ResizeObserver(() => {
  cancelAnimationFrame(sizeFrame);
  sizeFrame = requestAnimationFrame(() => {
    if (homeMode && !lesson) return;
    drawBoard(p);
    if (lesson) guide();
  });
}).observe($('#scroll'));
