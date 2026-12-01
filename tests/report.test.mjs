// Журнал спроб: запис, межі, очищення зіпсованих даних (спільний модуль shared/report.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { addAttempt, cleanAttempts } from '../shared/report.js';

test('addAttempt: пише спробу з округленням і межами зірок', () => {
  const p = {};
  addAttempt(p, 'a', { stars: 5, v: 84.26, t: 12.34 });
  addAttempt(p, 'a', { stars: -1 });
  assert.equal(p.attempts.a.length, 2);
  assert.deepEqual([p.attempts.a[0].s, p.attempts.a[0].v, p.attempts.a[0].t], [3, 84.3, 12.3]);
  assert.deepEqual([p.attempts.a[1].s, p.attempts.a[1].v, p.attempts.a[1].t], [0, null, null]);
});

test('addAttempt: зберігає лише останні 40 спроб', () => {
  const p = {};
  for (let i = 0; i < 55; i++) addAttempt(p, 'a', { stars: 1, v: i });
  assert.equal(p.attempts.a.length, 40);
  assert.equal(p.attempts.a[0].v, 15);
});

test('cleanAttempts: відкидає сміття зі сховища й не падає на чужих даних', () => {
  assert.deepEqual(cleanAttempts(null), {});
  assert.deepEqual(cleanAttempts('x'), {});
  const c = cleanAttempts({ a: [{ at: 5, s: 9, v: 'ой', t: 3 }, null], b: 'не масив', c: [] });
  assert.deepEqual(Object.keys(c), ['a', 'c']);
  assert.deepEqual(c.a[0], { at: 5, s: 3, v: null, t: 3 });
  assert.deepEqual(c.a[1], { at: 0, s: 0, v: null, t: null });
});
