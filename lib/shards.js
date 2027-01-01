import earcut from 'earcut';

// Every emblem is cut into exactly COUNT triangles, so one can reshape into any other.
export const COUNT = 48;
const ring = (cx, cy, rx, ry, n, from = 0, to = Math.PI * 2) => Array.from({ length: n }, (_, i) => {
  const a = from + ((to - from) * i) / (to - from >= Math.PI * 2 ? n : n - 1);
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const band = (cx, cy, r, w) => Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2, b = ((i + 1) / 9) * Math.PI * 2;
  const p = (ang, rad) => [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
  return [p(a, r), p(b, r), p(b, r - w), p(a, r - w)];
});
const heart = (cx, cy, s, n = 22) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2;
  return [cx + s * 16 * Math.sin(t) ** 3 / 16, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16];
});
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const star = (cx, cy, R, r, n) => Array.from({ length: n * 2 }, (_, i) => {
  const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, d = i % 2 ? r : R;
  return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
});

export const SHAPES = {
  anniversary: () => [...band(36, 56, 28, 9), ...band(64, 56, 28, 9), [[42, 22], [50, 10], [58, 22], [50, 30]]],
  birthday: () => [rect(16, 66, 68, 24), rect(26, 44, 48, 22), rect(34, 24, 5, 20), rect(48, 20, 5, 24), rect(62, 24, 5, 20), heart(36.5, 16, 6, 8), heart(50.5, 12, 6, 8), heart(64.5, 16, 6, 8), [[12, 90], [88, 90], [84, 95], [16, 95]]],
  newyear: () => [star(50, 50, 46, 19, 12)],
  valentine: () => [heart(50, 46, 44, 30)],
  firstmet: () => [[[18, 46], [46, 46], [43, 74], [37, 84], [27, 84], [21, 74]], [[54, 46], [82, 46], [79, 74], [73, 84], [63, 84], [57, 74]], heart(50, 27, 17, 18), rect(10, 89, 80, 4)],
  boishakh: () => Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2, p = (d, o) => [50 + Math.cos(a + o) * d, 50 + Math.sin(a + o) * d];
    return [p(11, 0), p(32, -0.3), p(47, 0), p(32, 0.3)];
  }).concat([ring(50, 50, 9, 9, 8)]),
  eid: () => [[...ring(48, 52, 42, 42, 20, 0.35 * Math.PI, 1.65 * Math.PI), ...ring(64, 52, 30, 33, 14, 1.6 * Math.PI, 0.4 * Math.PI)], star(72, 44, 14, 6, 5)],
  justbecause: () => [[[6, 48], [94, 10], [44, 58]], [[94, 10], [68, 88], [44, 58]], [[44, 58], [46, 88], [58, 74]]],
};

const area = ([a, b, c]) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
const split = (t) => {
  const len = (i) => Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1]);
  const i = [0, 1, 2].sort((x, y) => len(y) - len(x))[0];
  const a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return [[a, m, c], [m, b, c]];
};

export function shatter(kind) {
  let tris = (SHAPES[kind] || SHAPES.justbecause)().flatMap((poly) => {
    const idx = earcut(poly.flat());
    return Array.from({ length: idx.length / 3 }, (_, i) => [0, 1, 2].map((k) => poly[idx[i * 3 + k]]));
  });
  while (tris.length < COUNT) {
    let big = 0;
    tris.forEach((t, i) => { if (area(t) > area(tris[big])) big = i; });
    tris.splice(big, 1, ...split(tris[big]));
  }
  if (tris.length > COUNT) tris = tris.sort((a, b) => area(b) - area(a)).slice(0, COUNT);
  const angle = (t) => Math.atan2((t[0][1] + t[1][1] + t[2][1]) / 3 - 50, (t[0][0] + t[1][0] + t[2][0]) / 3 - 50);
  return tris.sort((a, b) => angle(a) - angle(b));
}
