export function art(t, on = true) {
  let c = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>',
    r = (x, y, w, h, a, f) =>
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + a + '" fill="' + f + '"/>',
    p = (d, f = 'none') => '<path d="' + d + '" fill="' + f + '"/>',
    w = '#fff',
    b = '#85c5ff',
    y = '#ffda56',
    g = '#60dfb0',
    s = '#bfcede',
    z = '#233953',
    rays = [0, 45, 90, 135, 180, 225, 270, 315]
      .map((a) => '<path transform="rotate(' + a + ' 50 47)" d="M50 6v6"/>')
      .join(''),
    pic = [
      r(18, 20, 64, 67, 21, '#c3b5ff') +
        r(18, 16, 64, 65, 21, '#edeaff') +
        c(50, 47, 23, '#a690ed') +
        c(50, 47, 17, z) +
        c(50, 47, 10, '#66ceff') +
        c(46, 43, 4, w) +
        p('M11 32Q3 46 11 60M89 32Q97 46 89 60') +
        c(50, 74, 2, on ? g : s),
      p('M36 56V21a14 14 0 0 1 28 0v35a22 22 0 1 1-28 0Z', w) +
        p('M72 20h11M72 32h6M72 44h11') +
        '<path stroke="#fc6855" stroke-width="10" d="M50 70V' +
        (on ? 23 : 49) +
        '"/>' +
        c(50, 73, 13, '#ff735c') +
        p('M44 71l2-3'),
      on
        ? c(50, 48, 32, '#a899ff') +
          p('M57 18Q33 52 79 59Q64 85 38 74Q17 65 19 45Q21 22 57 18', '#c7bbff') +
          p('M73 12l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z', y)
        : rays + c(50, 47, 26, y) + p('M36 40Q38 34 45 32'),
      p('M50 6C40 25 18 44 18 60a32 32 0 0 0 64 0C82 44 60 25 50 6Z', '#69ccfa') +
        '<path stroke="white" stroke-width="6" d="M31 57l9-15"/>' +
        c(42, 56, 5, w) +
        c(59, 71, 5, w) +
        p('M41 74l19-22'),
      (on ? '<g stroke="#efa513">' + rays + '</g>' : '') +
        r(39, 70, 22, 24, 9, s) +
        p('M36 74C36 60 24 60 24 42a26 26 0 1 1 52 0C76 60 64 60 64 74Z', on ? y : '#e4edf5') +
        p('M46 72V57L39 48l11 4 11-4-7 9v15') +
        r(34, 72, 32, 13, 6, s) +
        '<path d="M35 39Q36 31 44 29" stroke="white" stroke-width="5"/>',
      r(43, 62, 14, 25, 5, s) +
        r(26, 83, 48, 10, 5, b) +
        c(50, 42, 35, b) +
        c(50, 42, 30, '#e2f5ff') +
        '<g class="' +
        (on ? 'spin' : '') +
        '">' +
        [0, 120, 240]
          .map(
            (a) =>
              '<path transform="rotate(' + a + ' 50 42)" fill="#48b5fc" d="M50 42Q29 26 46 19Q67 14 54 42Z"/>',
          )
          .join('') +
        c(50, 42, 7, w) +
        '</g>',
      p('M21 75L26 41a24 24 0 0 1 48 0L79 75Z', on ? '#ff625c' : '#e59d9b') +
        r(14, 73, 72, 14, 6, s) +
        p('M11 34l-6-5M89 34l6-5M50 8V3M16 13l6 7M84 13l-6 7') +
        '<path d="M36 46Q36 35 42 33" stroke="white" stroke-width="6"/>',
      r(39, 49, 22, 39, 5, g) +
        r(22, 42, 56, 16, 7, g) +
        p('M15 88h70M50 34V11M39 34Q22 10 9 33M61 34Q78 10 91 33') +
        c(9, 42, 4, b) +
        c(91, 42, 4, b) +
        c(50, 10, 4, b),
      p('M21 56L14 26M79 56L86 26M34 18Q50 4 66 18M41 26Q50 18 59 26') +
        c(50, 33, 2, z) +
        r(8, 46, 84, 43, 15, '#68dbb7') +
        r(8, 40, 84, 41, 15, w) +
        r(19, 48, 62, 25, 12, z) +
        '<g stroke="#6affcf" stroke-width="4">' +
        p('M35 58v4M65 58v4M45 61q5 7 10 0') +
        '</g>',
      r(21, 10, 58, 80, 5, '#f5dbb9') +
        r(29, 18, 42, 71, 1, on ? z : '#ffb970') +
        p(on ? 'M29 18L59 9V94L29 89Z' : 'M29 18H71V89H29Z', '#ffb970') +
        c(on ? 51 : 61, 56, 4, y) +
        p('M12 90H87'),
      p('M23 60a17 17 0 0 1-1-34a24 24 0 0 1 46 2a16 16 0 1 1 5 32Z', on ? '#98b7ff' : w) +
        p('M29 69l-6 11M53 69l-9 19M76 69l-6 11'),
      r(9, 17, 52, 19, 5, b) +
        r(25, 10, 9, 33, 2, s) +
        r(53, 10, 12, 32, 2, s) +
        p('M65 16Q88 16 88 44H69Q69 36 65 36Z', s) +
        p('M79 52Q61 74 79 74Q96 74 79 52Z', b) +
        r(10, 74, 48, 14, 6, on ? '#ff9284' : g) +
        p('M7 90H91'),
      r(19, 8, 62, 83, 16, w) +
        r(27, 17, 46, 46, 9, '#dcf3ff') +
        p('M50 23Q23 55 50 55Q77 55 50 23Z', b) +
        p('M32 76H50M58 76H67'),
      c(50, 50, 41, '#baaafc') +
        c(50, 50, 34, w) +
        p('M50 21V25M22 50H26M74 50H78M50 74V78') +
        p(on ? 'M50 31V50H32' : 'M50 31V50L35 61') +
        c(50, 50, 4, y),
      r(36, 10, 28, 53, 14, '#ffa0b8') +
        p('M28 45a22 25 0 0 0 44 0M50 70V87M36 88H64M16 29V52M6 35V46M84 29V52M94 35V46'),
      r(12, 26, 76, 54, 10, w) +
        r(19, 34, 62, 35, 4, on ? '#ff9765' : s) +
        p('M25 80V89M75 80V89M30 43V60M43 43V60M56 43V60M69 43V60M31 17l4-8M51 17l4-8M71 17l4-8'),
      r(16, 17, 68, 66, 1, '#abe3ff') +
        p('M50 18V83M16 50H84M7 15H93') +
        p(on ? 'M12 18H37L27 57L32 87H12ZM88 18H63L73 57L68 87H88Z' : 'M12 18H88V87H12Z', '#cbb7ff') +
        p(on ? 'M14 56H26M74 56H86' : 'M50 18V87M31 26V75M69 26V75'),
      r(12, 10, 76, 79, 16, w) + c(50, 50, 27, on ? g : s) + c(40, 49, 4, z) + c(60, 49, 4, z) + p('M43 62H57'),
      r(18, 38, 64, 50, 17, b) +
        r(18, 54, 64, 34, 14, w) +
        c(50, 70, 7, on ? g : s) +
        p('M35 29Q21 20 35 10M50 29Q64 20 50 6M65 29Q79 20 65 10'),
    ];
  return (
    '<svg class="art" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#22354e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="92" rx="31" ry="5" fill="#18395712" stroke="none"/>' +
    pic[t] +
    '</svg>'
  );
}
const cache = new Map();
export function picture(t, v = true) {
  const key = t + ':' + !!v;
  if (!cache.has(key)) cache.set(key, art(t, v));
  return cache.get(key);
}
const paths = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  folder: 'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 10h18',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.1',
  moon: 'M20.8 14A9 9 0 0 1 10 3.2a9 9 0 1 0 10.8 10.8Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  edit: 'M4 16l12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
  eye: 'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden: 'M3 3l18 18M4 9l-2 3q6 9 14 6M9 6q7-3 13 6l-2 3',
  house: 'M3 10 12 3l9 7v10H3zM9 20v-6h6v6',
  move: 'M3 12h18M12 3v18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
  minus: 'M5 12h14',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  check: 'M4 12l5 5L20 6',
  network: 'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3',
  wave: 'M2 12h5l3-9 4 18 3-9h5',
  undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3',
  more: 'M4 12h.2M12 12h.2M20 12h.2',
  refresh: 'M4 10a8 8 0 0 1 13-4l3 3M20 4v5h-5M20 14a8 8 0 0 1-13 4l-3-3M4 20v-5h5',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  play: 'M6 4v16l13-8Z',
  wifi: 'M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-4 8 0M12 20h.1',
  book: 'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1ZM12 6v14',
  verify: 'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
};
export const icon = (k) =>
  `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === 'more' ? 4 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
