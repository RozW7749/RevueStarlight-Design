// 东京塔正立面。单位 = 米：高 333、塔脚间距 88、主甲板约 125、顶部甲板约 224、其上为天线；
// 主甲板以上橙白 7 段。所有杆件的端点都落在另一根杆件上，结构整体连通。
const PROFILE = [[0, 46], [20, 36.5], [40, 29], [60, 23.5], [80, 19.5], [100, 16.5], [125, 13.5], [150, 10.5], [175, 8.3], [200, 6.5], [223, 5.2], [253, 3.4]];

// 保单调三次插值，塔身曲线不出折角
const slope = PROFILE.slice(1).map(([h, w], i) => (w - PROFILE[i][1]) / (h - PROFILE[i][0]));
const tangent = PROFILE.map((_, i) => i === 0 ? slope[0] : i === PROFILE.length - 1 ? slope[i - 1] : 2 / (1 / slope[i - 1] + 1 / slope[i]));
function half(h) {
  let i = 0; while (i < PROFILE.length - 2 && PROFILE[i + 1][0] < h) i++;
  const [a, x] = PROFILE[i], [b, y] = PROFILE[i + 1], d = b - a, t = (h - a) / d, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * d * tangent[i] + (-2 * t3 + 3 * t2) * y + (t3 - t2) * d * tangent[i + 1];
}

let count = 0;
/** px：从地面到天线尖的像素高度。svg 宽 = 120m，中线即塔轴。 */
function tower(px, { orange = '#C41E1A', white = null, window = null, weight = 1, simple = false } = {}) {
  const id = 'paint' + count++, k = px / 333, W = 120 * k, cx = W / 2;
  const X = m => +(cx + m * k).toFixed(2), Y = h => +(px - h * k).toFixed(2);
  const s = Math.max(.55, Math.min(1.7, px / 500)) * weight;
  const paint = `url(#${id})`;
  const line = (d, w) => `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${(w * s).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const chord = (side, f, from, to) => 'M' + Array.from({ length: Math.ceil(to - from) + 1 }, (_, i) => { const h = Math.min(to, from + i); return `${X(side * f(h))} ${Y(h)}`; }).join('L');

  const GIRDER = 46;                                   // 塔脚与塔身交接的大梁
  const inner = h => half(h) - (10.5 - 5 * h / GIRDER); // 塔脚内弦，一直接到大梁
  let out = '';
  for (const side of [-1, 1]) {
    out += line(chord(side, half, 0, 253), 1.9);
    out += line(chord(side, inner, 0, GIRDER), 1.3);
    // 塔脚腹杆：之字从地面接到大梁
    const steps = simple ? 3 : 6;
    let zig = `M${X(side * inner(0))} ${Y(0)}L${X(side * half(0))} ${Y(0)}`;
    for (let i = 0; i < steps; i++) { const a = GIRDER * i / steps, m = GIRDER * (i + .5) / steps, b = GIRDER * (i + 1) / steps;
      zig += `L${X(side * inner(m))} ${Y(m)}L${X(side * half(b))} ${Y(b)}`; }
    out += line(zig + `L${X(side * inner(GIRDER))} ${Y(GIRDER)}`, .75);
  }
  // 大拱：从内弦起拱，顶点与大梁之间用短柱相连
  const SPRING = 6, APEX = 40, f = inner(SPRING);
  const arch = t => { const u = 1 - t; return [u * u * u * -f + 3 * u * u * t * -(f - 9) + 3 * u * t * t * -12 + t * t * t * 0, u * u * u * SPRING + 3 * u * u * t * 28 + 3 * u * t * t * APEX + t * t * t * APEX]; };
  for (const side of [-1, 1]) {
    out += line('M' + Array.from({ length: 33 }, (_, i) => { const [x, h] = arch(i / 32); return `${X(-side * x)} ${Y(h)}`; }).join('L'), 1.6);
    if (!simple) for (const t of [.48, .64, .8]) { const [x, h] = arch(t); out += line(`M${X(-side * x)} ${Y(h)}V${Y(GIRDER)}`, .7); }
  }
  out += line(`M${X(0)} ${Y(APEX)}V${Y(122)}`, .8);
  out += line(`M${X(-half(GIRDER))} ${Y(GIRDER)}H${X(half(GIRDER))}`, 1.6);
  // 塔身交叉斜撑
  const groups = simple
    ? [[GIRDER, 74, 100, 122], [134, 160, 184, 204, 222], [222, 253]]
    : [[GIRDER, 62, 77, 91, 103, 113, 122], [122, 134, 147, 159, 170, 180, 190, 199, 207, 215, 222], [222, 229, 237, 245, 253]];
  for (const lv of groups) for (let i = 0; i < lv.length - 1; i++) {
    const a = lv[i], b = lv[i + 1], p = half(a), q = half(b);
    out += line(`M${X(-p)} ${Y(a)}L${X(q)} ${Y(b)}M${X(p)} ${Y(a)}L${X(-q)} ${Y(b)}M${X(-q)} ${Y(b)}H${X(q)}`, .8);
  }
  const deck = (lo, hi, w, fill) => `<path fill="${fill}" d="M${X(-w)} ${Y(hi)}H${X(w)}L${X(w - 2)} ${Y(lo)}H${X(-w + 2)}Z"/>`;
  const slit = (h, w, t) => window ? `<rect x="${X(-w)}" y="${Y(h + t)}" width="${2 * w * k}" height="${t * k}" fill="${window}"/>` : '';
  out += deck(119, 134, 18.5, white || orange) + slit(122.5, 16, 2.8) + slit(128, 16.6, 2.8);
  out += deck(219, 229, 8.8, orange) + slit(223, 7.2, 2.4);
  // 天线：坐在顶端横梁上，三段逐级收细
  out += line(`M${X(-half(253))} ${Y(253)}H${X(half(253))}`, 1.6);
  for (const [lo, hi, w] of [[253, 282, 2.4], [282, 310, 1.5], [310, 333, .7]])
    out += `<rect x="${X(-w)}" y="${Y(hi)}" width="${2 * w * k}" height="${(hi - lo) * k + .3}" fill="${paint}"/><rect x="${X(-w - 1.6)}" y="${Y(lo + 1.4)}" width="${2 * (w + 1.6) * k}" height="${1.4 * k}" fill="${paint}"/>`;

  // 涂装：主甲板以上自顶向下 橙白橙白橙白橙
  const seg = (333 - 134) / 7, stops = [];
  for (let i = 0; i < 7; i++) { const c = i % 2 && white ? white : orange; stops.push([i * seg, c], [(i + 1) * seg, c]); }
  stops.push([199, orange], [333, orange]);
  return `<svg width="${W}" height="${px}" viewBox="0 0 ${W} ${px}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${px}">${stops.map(([d, c]) => `<stop offset="${d / 333}" stop-color="${c}"/>`).join('')}</linearGradient></defs>${out}</svg>`;
}
/** 以塔轴为 x、塔尖为 top 摆放 */
const placeTower = (top, px, opt, extra = '', x = 180) => `<div style="position:absolute;left:${x - 60 * px / 333}px;top:${top}px;${extra}">${tower(px, opt)}</div>`;

module.exports = { tower, placeTower };
