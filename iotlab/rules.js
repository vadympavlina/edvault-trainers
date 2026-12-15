import { layout, roomOf, rooms } from './rooms.js';
import {
  kinds,
  get,
  isSensor,
  name,
  state,
  condition,
  rule,
  evaluate,
  ops,
  MAX,
  create,
  matches,
} from './model.js';
import { escapeText as esc } from './board.js';
import { icon, picture } from './art.js';

const desc = (p, c) => {
  const d = get(p, c.id);
  return name(p, d) + ' ' + (kinds[d.t].range ? ops[c.op] + ' ' : '· ') + state(d, c.value);
};
export const summary = (p, r) => r.when.map((c) => desc(p, c)).join(r.mode === 'all' ? ' і ' : ' або ');
export const command = (d, v) =>
  v === null ? 'Не змінювати' : d.t === 16 ? (v ? 'Відкрити' : 'Закрити') : v ? 'Увімкнути' : 'Вимкнути';
export function list(p) {
  return (
    p.rules
      .map((r, i) => {
        const d = get(p, r.target),
          s = get(p, r.when[0].id);
        const ready = evaluate(p, r).connected;
        return `<article class="rule ${r.enabled && ready ? '' : 'paused'}">
 <div class="row"><small>${!r.enabled ? 'На паузі' : !ready ? 'Немає зв’язку' : 'Правило ' + (i + 1)}</small>
 <button role="switch" aria-checked="${r.enabled}" aria-label="Активувати правило ${i + 1}" data-action="enable" data-id="${i}"><span></span></button></div>
 <button data-action="edit" data-id="${i}" title="Редагувати правило" aria-label="Редагувати правило ${i + 1}">
 <span>${picture(s.t)}<span><em>Якщо</em> ${esc(summary(p, r))}</span></span>
 <span>${picture(d.t, r.then)}<b><em>Тоді</em> ${esc(name(p, d))} · ${state(d, r.then)}</b></span>
 </button></article>`;
      })
      .join('') || '<p>Додайте правило, щоб хаб керував пристроями автоматично.</p>'
  );
}
const option = (v, label, selected) =>
  `<option value="${v}" ${v === selected ? 'selected' : ''}>${esc(label)}</option>`;
function pick(p, options, d, key, label) {
  const locations = new Map();
  if (document.body.classList.contains('inHouse')) {
    for (const item of layout(p.devices.filter((o) => o.id > 0)))
      locations.set(item.id, ' · ' + rooms[roomOf(item.spot)]);
  }
  return `<label class="pick">${picture(d.t)}<select aria-label="${label}" data-key="${key}">${options.map((o) => option(o.id, (o.id < 0 ? '＋ ' + kinds[o.t].name : name(p, o) + (locations.get(o.id) || '')) + (o.link ? '' : ' · без зв’язку'), d.id)).join('')}</select></label>`;
}
export function editor({ p: source, index, show, button, accept, lesson }) {
  // Virtual options have negative IDs and only become real devices on save.
  const p = structuredClone(source);
  if (!lesson && p.devices.length <= MAX) {
    kinds.forEach((k, t) => {
      if (t === 8) return;
      const d = create(p, t);
      d.id = -1 - t;
      d.link = true;
      d.label = k.name;
    });
  }
  const selected = (r) => [...new Set([...r.when.map((c) => c.id), r.target])].filter((id) => id < 0);
  function save(r) {
    const copy = structuredClone(source);
    const ids = new Map();
    for (const id of selected(r)) {
      const d = create(copy, get(p, id).t);
      d.link = true;
      ids.set(id, d.id);
    }
    const saved = structuredClone(r);
    saved.when.forEach((c) => (c.id = ids.get(c.id) ?? c.id));
    saved.target = ids.get(saved.target) ?? saved.target;
    accept(saved, copy);
  }
  const sensors = p.devices.filter(isSensor);
  const targets = p.devices.filter(
    (d) => d.id && !isSensor(d) && !p.rules.some((r, i) => i !== index && r.target === d.id),
  );
  const first = (arr) => arr.find((d) => d.id > 0 && d.link) || arr[0];
  if (!sensors.length || !targets.length) {
    const missing = !sensors.length ? 'датчик' : 'керований пристрій';
    return show(
      'Додайте ' + missing,
      `<p>${sensors.length ? 'Для кожного пристрою можна створити одне правило. Додайте пристрій або відредагуйте наявне правило.' : 'Спочатку додайте датчик, щоб хаб отримував дані.'}</p>` +
        button('library', 'Обрати обладнання', 'grid', 'primary') +
        (p.rules.length ? button('rules', 'Мої правила', 'bolt') : ''),
    );
  }
  const editing = index >= 0;
  const r = editing ? structuredClone(p.rules[index]) : rule(first(sensors), first(targets));
  const modal = document.querySelector('#modal');
  function render() {
    const dest = get(p, r.target);
    const inputs = r.when
      .map((c, i) => {
        const d = get(p, c.id),
          k = kinds[d.t];
        return `<div class="clause" data-row="${i}"><div class="row">${pick(p, sensors, d, 'id', 'Датчик ' + (i + 1))}${r.when.length > 1 ? `<button data-remove="${i}" aria-label="Прибрати умову">${icon('close')}</button>` : ''}</div>
 ${
   k.range
     ? `<div class="numbers"><select aria-label="Порівняння" data-key="op">${Object.keys(ops)
         .map((v, n) => option(v, ['≥ Не менше', '≤ Не більше', '> Більше', '< Менше', '= Дорівнює'][n], c.op))
         .join('')}</select>
 <input type="number" aria-label="Значення" data-key="value" min="${k.range.min}" max="${k.range.max}" required value="${c.value}"><b>${k.range.unit}</b></div>`
     : `<div class="segments">${k.states.map((label, n) => `<button data-value="${n}" aria-pressed="${!!n === c.value}">${label}</button>`).join('')}</div>`
 }
 </div>`;
      })
      .join('');
    const actions = (value) => [true, false].map((v) => option(+v, command(dest, v), +value)).join('');
    show(
      editing ? 'Редагувати правило' : 'Нове правило',
      `
 <div class="block">
 <div class="row"><h3>1. Якщо</h3>${r.when.length > 1 ? `<select data-key="mode" aria-label="Поєднання умов">${option('all', 'І · усі умови', r.mode)}${option('any', 'АБО · хоча б одна', r.mode)}</select>` : ''}</div>
 ${inputs}${r.when.length < 3 && !lesson ? '<button data-add class="link">' + icon('plus') + 'Ще умова</button>' : ''}
 </div>
 <div class="block then">
 <h3>2. Тоді</h3><div class="thenRow">${pick(p, targets, dest, 'target', 'Керований пристрій')}<select data-key="then" aria-label="Дія">${actions(r.then)}</select></div>
 <label class="row">Інакше<select data-key="otherwise" aria-label="Інакше">${actions(r.otherwise === null ? -1 : r.otherwise)}${option(-1, 'Не змінювати', r.otherwise === null ? -1 : +r.otherwise)}</select></label></div>
 <div id="preview" role="status"></div>`,
      (editing ? button('deleteRule', 'Видалити', 'trash', 'danger', index) : '') +
        '<button class="primary" id="apply">' +
        icon('check') +
        'Зберегти правило</button>',
    );
    update();
  }
  function update() {
    const d = get(p, r.target),
      result = evaluate(p, r);
    const error = modal.querySelector('input:invalid');
    const added = selected(r);
    const overflow = source.devices.length + added.length > MAX + 1;
    const impossible =
      r.mode === 'all' &&
      r.when.some((c) => {
        const d = get(p, c.id),
          range = kinds[d.t].range;
        const values = range
          ? Array.from({ length: range.max - range.min + 1 }, (_, i) => range.min + i)
          : [false, true];
        return !values.some((v) => r.when.every((x) => x.id !== c.id || matches({ v }, x)));
      });
    const valid = !lesson || (r.when[0].value && r.then && r.otherwise === false);
    const preview = modal.querySelector('#preview');
    preview.textContent = overflow
      ? 'Забагато пристроїв. Виберіть наявні картки або звільніть місце.'
      : impossible
        ? 'Ці умови не можуть виконатися одночасно. Змініть значення або оберіть «АБО».'
        : error
          ? 'Введіть ціле число від ' + error.min + ' до ' + error.max + '.'
          : !valid
            ? 'Для вправи оберіть «Сухо», «Увімкнути» та «Вимкнути».'
            : !result.connected
              ? 'Під’єднайте всі вибрані пристрої до хаба, щоб правило запрацювало.'
              : !r.enabled
                ? 'Правило на паузі. Увімкніть його після збереження.'
                : 'Зараз ' +
                  (result.hit ? 'умова виконується' : 'умова не виконується') +
                  '. ' +
                  name(p, d) +
                  ' → ' +
                  (result.output === null ? 'без змін' : state(d, result.output)) +
                  '.';
    if (added.length && !overflow)
      preview.textContent +=
        ' Автоматично додамо до мережі — ' + added.map((id) => kinds[get(p, id).t].name).join(', ') + '.';
    modal.querySelector('#apply').disabled = !!error || !valid || overflow || impossible;
  }
  render();
  modal.oninput = (e) => {
    const el = e.target;
    if (el.type !== 'number') return;
    r.when[el.closest('[data-row]').dataset.row].value = el.valueAsNumber;
    update();
  };
  modal.onchange = (e) => {
    const el = e.target,
      k = el.dataset.key;
    if (el.tagName !== 'SELECT') return;
    const v = el.value;
    if (k === 'id') r.when[el.closest('[data-row]').dataset.row] = condition(get(p, +v));
    if (k === 'op') r.when[el.closest('[data-row]').dataset.row].op = v;
    if (k === 'mode') r.mode = v;
    if (k === 'target') r.target = +v;
    if (k === 'then') {
      r.then = !!+v;
      if (r.otherwise !== null) r.otherwise = !r.then;
    }
    if (k === 'otherwise') r.otherwise = v === '-1' ? null : !!+v;
    if (k === 'id' || k === 'target' || k === 'then') redraw(el);
    else update();
  };
  function redraw(el) {
    const top = modal.querySelector('.content').scrollTop;
    const selector = el?.dataset.key ? '[data-key="' + el.dataset.key + '"]' : null;
    const row = el?.closest('[data-row]')?.dataset.row;
    render();
    modal.querySelector('.content').scrollTop = top;
    if (selector)
      modal.querySelector((row ? '[data-row="' + row + '"] ' : '') + selector)?.focus({ preventScroll: true });
  }
  modal.onclick = (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    if (el.hasAttribute('data-add')) {
      r.when.push(condition(sensors.find((d) => !r.when.some((c) => get(p, c.id).t === d.t)) || first(sensors)));
      redraw();
      modal.querySelector('.clause:last-of-type select').focus();
    } else if (el.hasAttribute('data-remove')) {
      r.when.splice(+el.dataset.remove, 1);
      redraw();
    } else if (el.hasAttribute('data-value')) {
      r.when[el.closest('[data-row]').dataset.row].value = !!+el.dataset.value;
      for (const b of el.parentNode.children) b.setAttribute('aria-pressed', b === el);
      update();
    } else if (el.id === 'apply') save(r);
  };
}
