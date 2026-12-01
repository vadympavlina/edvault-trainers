// Спільне для всіх тренажерів: журнал спроб і картинка «Мої результати» у форматі 16:9 (1920×1080).
// Кожна спроба — { at, s: зірки 0..3, v: число для квадратика (точність, кроки…) або null, t: секунди або null }.

const KEEP = 40;

// Нормалізує журнал спроб із localStorage: тільки очікувані поля й межі, щоб зіпсований файл нічого не ламав
export function cleanAttempts(a) {
  const out = {};
  if (!a || typeof a !== 'object') return out;
  for (const [id, list] of Object.entries(a)) {
    if (!Array.isArray(list)) continue;
    out[id] = list.slice(-KEEP).map(x => ({
      at: Number.isFinite(x?.at) ? x.at : 0,
      s: Math.max(0, Math.min(3, Math.round(+x?.s || 0))),
      v: Number.isFinite(x?.v) ? x.v : null,
      t: Number.isFinite(x?.t) ? x.t : null,
    }));
  }
  return out;
}
export function addAttempt(progress, id, { stars, v = null, t = null }) {
  const m = progress.attempts || (progress.attempts = {});
  const list = m[id] || (m[id] = []);
  list.push({ at: Date.now(), s: Math.max(0, Math.min(3, stars | 0)), v: Number.isFinite(v) ? Math.round(v * 10) / 10 : null, t: Number.isFinite(t) ? Math.round(t * 10) / 10 : null });
  if (list.length > KEEP) list.splice(0, list.length - KEEP);
}

const COL = { 0: '#e5e7eb', 1: '#f08a82', 2: '#f5b942', 3: '#34c38f' };
const fmtT = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} год ${m} хв` : m ? `${m} хв ${s % 60} с` : `${s} с`; };
const font = (w, s, mono) => `${w} ${s}px ${mono ? 'JetBrains Mono, monospace' : 'Inter, system-ui, sans-serif'}`;
function starPath(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath();
}
function fit(x, text, w) { if (x.measureText(text).width <= w) return text; while (text.length > 1 && x.measureText(text + '…').width > w) text = text.slice(0, -1); return text + '…'; }

// cfg: { title, accent, name, levels:[{id,name,chapter}], chapters:[{id,name}], attempts(id), best(id), valueLabel }
export function reportImage(cfg) {
  const W = 1920, H = 1080, PAD = 48, accent = cfg.accent || '#4F6BF4';
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  // у старих збережених результатах журналу спроб немає: показуємо найкращий як одну спробу без числа
  const tries = l => { const a = cfg.attempts(l.id) || []; if (a.length) return a; const b = cfg.best(l.id); return b?.stars ? [{ at: b.at || 0, s: b.stars, v: null, t: null, old: true }] : []; };
  const stars = l => cfg.best(l.id)?.stars || 0;
  const all = cfg.levels.map(l => tries(l));
  const nAtt = all.reduce((s, a) => s + a.filter(q => !q.old).length, 0);
  const days = new Set(all.flat().filter(q => q.at).map(q => new Date(q.at).toDateString())).size;
  const secs = all.flat().reduce((s, q) => s + (q.t || 0), 0);
  const done = cfg.levels.filter(l => stars(l) >= 1).length, st = cfg.levels.reduce((s, l) => s + stars(l), 0);

  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.fillStyle = accent; x.fillRect(0, 0, W, 10);
  x.fillStyle = '#1a1d23'; x.font = font(800, 40); x.fillText(`${cfg.title} — результати`, PAD, 76);
  x.font = font(600, 26); x.fillStyle = '#4b5563'; x.fillText(cfg.name, PAD, 118);
  x.font = font(500, 18); x.fillStyle = '#9ca3af'; x.fillText(new Date().toLocaleString('uk-UA', { dateStyle: 'long', timeStyle: 'short' }), PAD, 148);
  const kp = [['Пройдено', `${done} / ${cfg.levels.length}`], ['Зірки', `${st} / ${cfg.levels.length * 3}`], ['Спроб', String(nAtt || '—')], ['Днів занять', String(days || '—')]];
  if (secs) kp.push(['Час у вправах', fmtT(secs)]);
  const kw = 196, kg = 12;
  kp.forEach(([k, v], i) => {
    const bx = W - PAD - (kp.length - i) * (kw + kg) + kg;
    x.fillStyle = '#f3f5f9'; x.beginPath(); x.roundRect(bx, 34, kw, 112, 16); x.fill();
    x.fillStyle = '#9ca3af'; x.font = font(600, 15); x.fillText(k, bx + 18, 66);
    x.fillStyle = '#1a1d23'; x.font = font(800, v.length > 8 ? 26 : 36); x.fillText(v, bx + 18, 116);
  });

  // легенда
  const ly = 190;
  x.font = font(600, 15); x.fillStyle = '#6b7280'; x.fillText('Кожен квадратик — одна спроба, зліва направо від першої:', PAD, ly + 5);
  let lx = PAD + 480;
  [[3, '3 зірки'], [2, '2 зірки'], [1, '1 зірка'], [0, 'без зірок']].forEach(([s, t]) => { x.fillStyle = COL[s]; x.beginPath(); x.roundRect(lx, ly - 11, 24, 20, 5); x.fill(); x.fillStyle = '#4b5563'; x.font = font(500, 15); x.fillText(t, lx + 32, ly + 5); lx += 32 + x.measureText(t).width + 26; });
  x.strokeStyle = '#1a1d23'; x.lineWidth = 2; x.beginPath(); x.roundRect(lx, ly - 11, 24, 20, 5); x.stroke(); x.fillStyle = '#4b5563'; x.fillText('найкраща спроба', lx + 32, ly + 5);
  x.fillStyle = '#9ca3af'; x.font = font(500, 15); x.textAlign = 'right'; x.fillText(`Число в квадратику: ${cfg.valueLabel || 'результат'}`, W - PAD, ly + 5); x.textAlign = 'left';

  // рядки: заголовки розділів і рівні
  const rows = [];
  for (const ch of cfg.chapters) {
    const ls = cfg.levels.filter(l => l.chapter === ch.id); if (!ls.length) continue;
    rows.push({ h: ch, ls }); ls.forEach(l => rows.push({ l }));
  }
  const top = 222, bottom = H - 56, avail = bottom - top;
  let cols = 1;
  for (; cols < 4; cols++) { const per = Math.ceil(rows.length / cols); if (avail / per >= 40 && (W - PAD * 2) / cols >= 600) break; }
  const colW = (W - PAD * 2 - (cols - 1) * 28) / cols, per = Math.ceil(rows.length / cols);
  const rowH = Math.min(52, avail / per);
  // розрив колонки не повинен лишати заголовок розділу внизу сам
  const colRows = Array.from({ length: cols }, () => []); let ci = 0;
  rows.forEach((r, i) => { if (colRows[ci].length >= per && ci < cols - 1) ci++; colRows[ci].push(r); });
  for (let k = 0; k < cols - 1; k++) { const last = colRows[k].at(-1); if (last?.h) { colRows[k + 1].unshift(colRows[k].pop()); } }
  const chipW = Math.min(40, Math.max(30, rowH - 8 + 8)), chipH = Math.min(28, rowH - 14), gap = 4;
  let n = 0;
  colRows.forEach((list, k) => {
    const ox = PAD + k * (colW + 28);
    list.forEach((r, i) => {
      const oy = top + i * rowH, mid = oy + rowH / 2;
      if (r.h) {
        const ls = r.ls, d = ls.filter(l => stars(l) >= 1).length, s = ls.reduce((q, l) => q + stars(l), 0);
        x.fillStyle = '#f1f3f8'; x.beginPath(); x.roundRect(ox, oy + 3, colW, rowH - 6, 8); x.fill();
        x.fillStyle = accent; x.fillRect(ox, oy + 3, 5, rowH - 6);
        x.fillStyle = '#1a1d23'; x.font = font(800, Math.min(18, rowH * 0.4)); x.fillText(fit(x, r.h.name, colW - 220), ox + 18, mid + 6);
        x.fillStyle = '#6b7280'; x.font = font(600, 14); x.textAlign = 'right'; x.fillText(`${d}/${ls.length} рівнів · ${s}/${ls.length * 3} зірок`, ox + colW - 12, mid + 5); x.textAlign = 'left';
        return;
      }
      n++;
      const l = r.l, a = tries(l), bs = stars(l);
      x.fillStyle = '#9ca3af'; x.font = font(700, 13, true); x.fillText(String(cfg.levels.indexOf(l) + 1).padStart(2, '0'), ox + 2, mid + 5);
      const nameW = Math.min(330, colW * 0.4);
      x.fillStyle = a.length ? '#1a1d23' : '#9ca3af'; x.font = font(600, Math.min(16, rowH * 0.36)); x.fillText(fit(x, l.name, nameW - 40), ox + 36, mid + 5);
      const sx = ox + 36 + nameW - 30;
      for (let q = 0; q < 3; q++) { starPath(x, sx + q * 17 + 8, mid, 7); x.fillStyle = q < bs ? '#f5b942' : '#e2e5ea'; x.fill(); }
      const cx0 = sx + 64, room = ox + colW - 44 - cx0, fitN = Math.max(1, Math.floor((room + gap) / (chipW + gap)));
      if (!a.length) { x.fillStyle = '#b0b6c2'; x.font = font(500, 14); x.fillText('не починали', cx0, mid + 5); return; }
      const shown = a.length > fitN ? a.slice(a.length - (fitN - 1)) : a, hidden = a.length - shown.length;
      let px = cx0;
      if (hidden) { x.fillStyle = '#6b7280'; x.font = font(700, 13); x.fillText(`+${hidden}`, px, mid + 5); px += chipW - 6; }
      const bestIdx = a.reduce((bi, q, i) => (q.s > a[bi].s || (q.s === a[bi].s && (q.v || 0) > (a[bi].v || 0)) ? i : bi), 0);
      shown.forEach((q, i) => {
        const gi = hidden + i;
        x.fillStyle = COL[q.s]; x.beginPath(); x.roundRect(px, mid - chipH / 2, chipW, chipH, 6); x.fill();
        if (gi === bestIdx && a.length > 1) { x.strokeStyle = '#1a1d23'; x.lineWidth = 2; x.beginPath(); x.roundRect(px, mid - chipH / 2, chipW, chipH, 6); x.stroke(); }
        x.fillStyle = '#1a1d23'; x.font = font(700, 13, true); x.textAlign = 'center'; x.fillText(q.v == null ? (q.old ? '·' : String(q.s)) : String(Math.round(q.v)), px + chipW / 2, mid + 4.5); x.textAlign = 'left';
        px += chipW + gap;
      });
      x.fillStyle = '#6b7280'; x.font = font(700, 14); x.textAlign = 'right'; x.fillText(`×${a.filter(q => !q.old).length || 1}`, ox + colW - 4, mid + 5); x.textAlign = 'left';
    });
  });
  x.fillStyle = '#9ca3af'; x.font = font(500, 14); x.fillText(`Edvault · ${cfg.title}`, PAD, H - 22);
  x.textAlign = 'right'; x.fillText('Збережено в браузері учня', W - PAD, H - 22); x.textAlign = 'left';
  return new Promise(r => c.toBlob(r, 'image/png'));
}
