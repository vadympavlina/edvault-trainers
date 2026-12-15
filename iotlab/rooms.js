// Each room has 6 × 4 mounting points. World units are shared by both renderers.
export const rooms = ['Вітальня', 'Кухня', 'Спальня', 'Теплиця'];
export const capacity = 24;
export const isSpot = (n) => Number.isInteger(n) && n >= 0 && n < capacity * rooms.length;
export const roomOf = (n) => Math.floor(n / capacity);
export const center = (r) => (r < 0 ? [0, 0] : [r % 2 ? 3 : -3, r < 2 ? -2.25 : 2.25]);
export function point(n) {
  const [x, z] = center(roomOf(n));
  return [x + ((n % 6) - 2.5) * 0.95, z + (Math.floor((n % 24) / 6) - 1.5) * 1.04];
}
export function locate(x, z) {
  if (Math.abs(x) > 6 || Math.abs(z) > 4.5) return null;
  const room = (x >= 0 ? 1 : 0) + (z >= 0 ? 2 : 0);
  const [a, b] = center(room);
  const index = (value, max) => Math.min(max, Math.max(0, Math.round(value)));
  return room * capacity + index((x - a) / 0.95 + 2.5, 5) + 6 * index((z - b) / 1.04 + 1.5, 3);
}
const defaults = [12, 25, 51, 79, 11, 41, 28, 87, 0, 18, 76, 42, 54, 65, 34, 70, 49, 32, 68];
export function nearest(wanted, used) {
  const [x, z] = point(wanted);
  let best = Infinity,
    spot;
  for (let n = roomOf(wanted) * capacity; n < (roomOf(wanted) + 1) * capacity; n++) {
    if (used.has(n)) continue;
    const [a, b] = point(n),
      dist = (x - a) ** 2 + (z - b) ** 2;
    if (dist < best) {
      spot = n;
      best = dist;
    }
  }
  return spot;
}
// Prefer explicit placements. Old projects get deterministic defaults, without changing their graph.
export function layout(devices) {
  const items = devices.filter((d) => d.id);
  const used = new Set(items.map((d) => d.spot).filter(isSpot));
  return items.map((d) => {
    const spot = d.spot ?? nearest(defaults[d.t], used);
    used.add(spot);
    return { ...d, spot };
  });
}
export function place(devices, id, wanted) {
  const positions = layout(devices);
  const used = new Set(positions.filter((o) => o.id !== id).map((o) => o.spot));
  const n = nearest(wanted, used);
  for (const o of positions) devices.find((d) => d.id === o.id).spot = o.id === id ? n : o.spot;
  return n;
}
