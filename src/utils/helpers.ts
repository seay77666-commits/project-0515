export function smoothPath(pts: number[][]) {
  if (!pts.length) return 'M0,200 L600,200';
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export function parseYMD(s: string) {
  const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 0;
  return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
}

export function parseTs(s: string) {
  const m = String(s || '').match(/^(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  if (!m) return 0;
  return new Date(2026, +m[1] - 1, +m[2], +m[3], +m[4]).getTime();
}

export function parsePermLastTs(last: string) {
  const s = String(last || '').trim();
  if (!s || s === '刚刚') return Date.now();
  const m = s.match(/^(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  if (m) {
    const t = new Date(2026, +m[1] - 1, +m[2], +m[3], +m[4]).getTime();
    return Number.isFinite(t) ? t : 0;
  }
  return 0;
}
