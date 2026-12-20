// 三个页面共用的"材料"：封套、番茄、小封套图标
const { C, G } = require('../src/kit');
const RED = C.tomato, PAPER = C.paper, NIGHT = C.night, SLATE = C.slate, SKY = C.sky, CREAM = C.cream;
const WHITE = '#FFFDF8';

const sym = (k, cx, cy, s, c) => `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 100})">${G[k](c)}</g>`;

// 俯视的番茄：平涂，只留硬边投影（实物）
const tomato = (cx, cy, r, shadow = '#0C3A57') => `<g transform="translate(${cx} ${cy}) scale(${r / 50})">${shadow ? `<circle cx="7" cy="10" r="50" fill="${shadow}" opacity=".22"/>` : ''}<circle r="50" fill="#DD2A1B"/>
  <path d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - 1.2, q = i % 2 ? 6 : 25 + (i % 4) * 2; return [Math.cos(a) * q, Math.sin(a) * q].map(v => v.toFixed(1)); }).join('L')}Z" fill="#2F6B3A" stroke="#2F6B3A" stroke-width="3" stroke-linejoin="round"/></g>`;

/** 摆正或倾斜的封套。art 画在 vb×vb 内；spine 为角色色侧封 */
function sleeve(size, bg, art, { spine = null, lift = .055, shade = 'rgba(12,31,42,.17)', edge = .048, vb = 96 } = {}) {
  const b = size * edge, s = spine ? size * .1 : 0, iw = size - 2 * b - s, ih = size - 2 * b;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:block;overflow:visible">
    <rect x="${size * lift * .75}" y="${size * lift}" width="${size}" height="${size}" fill="${shade}"/>
    <rect width="${size}" height="${size}" fill="${WHITE}"/>${spine ? `<rect width="${s + b * .2}" height="${size}" fill="${spine}"/>` : ''}
    <svg x="${b + s}" y="${b}" width="${iw}" height="${ih}" viewBox="0 0 ${vb} ${vb}" preserveAspectRatio="xMidYMid slice"><rect width="${vb}" height="${vb}" fill="${bg}"/>${art}</svg></svg>`;
}

/* ---------- 图标：192 格。压平规则 = 底色之外最多两色 + 一处舞台红点缀；无暗面、高光、内部投影、透明度；层次只靠叠压，前后之间留一圈底色 ---------- */
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const R = (x, y, w, h, c, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;
const O = (x, y, r, c, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
const E = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const K = (d, c, w, cap = 'round', e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" ${e}/>`;
const ring = (x, y, r, c, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const gap = (c, w = 14) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const spark = (x, y, s, c) => sym('star', x, y, s, c);
const jost = (s, x, y, size, c, w = 500) => `<text x="${x}" y="${y}" font-family="Jost" font-weight="${w}" font-size="${size}" text-anchor="middle" fill="${c}">${s}</text>`;
const gear = (cx, cy, r, Rr, n = 8) => { const p = []; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n - Math.PI / 2;
  for (const [d, q] of [[-.36, r], [-.2, Rr], [.2, Rr], [.36, r]]) p.push(`${(cx + q * Math.cos(a + d * 8 / n)).toFixed(2)} ${(cy + q * Math.sin(a + d * 8 / n)).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const at = (x, y, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;
const around = (n, f, cx = 96, cy = 96) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} ${cx} ${cy})">${f(i)}</g>`).join('');

const HANDSET = 'M54 38H70C74 38 77 40 78 44L86 68C87 71.5 86 75 83 77L72 87C81 104 90 113 107 122L116 111C118.5 108 122 107 125.5 108.5L142 115C146 117 148 120 148 124V138C148 146 142 150 134 150C83 150 40 107 40 56C40 45 46 38 54 38Z';
const BUBBLE = 'M96 40C132 40 160 63 160 92S132 144 96 144C88 144 81 143 74 141L46 156L54 128C40 119 32 106 32 92C32 63 60 40 96 40Z';
const CLOUD = 'M56 146C37 146 24 134 24 117C24 102 35 91 50 89C53 70 70 56 91 56C110 56 125 67 130 83C151 80 168 95 168 113C168 132 153 146 132 146Z';
const TV = 'M48 56H144C156 56 164 64 164 76V136C164 148 156 156 144 156H48C36 156 28 148 28 136V76C28 64 36 56 48 56Z';
const BODY = 'M64 40H118L130 56H164C170 56 174 60 174 66V144C174 150 170 154 164 154H28C22 154 18 150 18 144V66C18 60 22 56 28 56H52Z';
const SHEET = 'M-62 -76H40L60 -56V74H-62Z';
const CHAT = 'M124 80C153 80 176 99 176 123C176 135 170 145 160 153L167 172L146 161C139 164 132 166 124 166C95 166 72 147 72 123S95 80 124 80Z';

const ICONS = {
  // 纸 + 红、夜
  calendar: ['日历', () => R(0, 0, 192, 192, PAPER) + R(0, 0, 192, 62, RED) +
    `<text x="96" y="49" font-family="ZH" font-weight="700" font-size="27" text-anchor="middle" fill="${PAPER}">周一</text>` +
    [42, 150].map(x => R(x - 6, 6, 12, 30, NIGHT, 6)).join('') + jost('21', 96, 144, 94, NIGHT) +
    Array.from({ length: 7 }, (_, i) => i ? O(42 + i * 18, 170, 4, NIGHT) : spark(42, 170, 20, RED)).join('')],

  // 空 + 生成、白
  weather: ['天气', () => R(0, 0, 192, 192, SKY) + ring(124, 70, 58, WHITE, 2.5) + ring(124, 70, 72, WHITE, 1.5) + spark(124, 70, 118, CREAM) +
    P(CLOUD, SKY, gap(SKY)) + P(CLOUD, WHITE) + spark(36, 38, 24, WHITE) + K('M62 166H118M132 166H142', WHITE, 5)],

  // 红 + 纸、空
  gallery: ['相册', () => R(0, 0, 192, 192, RED) + spark(28, 28, 26, PAPER) + spark(173, 22, 18, PAPER) + spark(30, 170, 12, PAPER) +
    at(76, 90, R(-50, -58, 100, 112, PAPER) + R(-42, -50, 84, 84, SKY), -15) +
    at(108, 102, R(-56, -64, 112, 130, PAPER, 0, gap(RED, 12)) + R(-56, -64, 112, 130, PAPER) + R(-47, -55, 94, 94, SKY) +
      spark(18, -26, 36, PAPER) + P('M-47 39V14C-28 -2 -10 2 6 16C20 4 34 4 47 14V39Z', RED) + K('M-20 52H14', SKY, 5), 7)],

  // 生成 + 夜，红心
  settings: ['设置', () => R(0, 0, 192, 192, CREAM) + around(24, () => K('M92 27V35', NIGHT, 3, 'butt'), 92, 108) +
    P(gear(150, 47, 20, 29), CREAM, gap(CREAM)) + P(gear(150, 47, 20, 29), NIGHT) + O(150, 47, 9, CREAM) +
    P(gear(92, 108, 52, 68), CREAM, gap(CREAM, 10)) + P(gear(92, 108, 52, 68), NIGHT) +
    ring(92, 108, 39, CREAM, 4) + O(92, 108, 27, RED) + spark(92, 108, 38, CREAM)],

  // 夜 + 纸，红针
  clock: ['时钟', () => R(0, 0, 192, 192, NIGHT) + spark(24, 26, 18, PAPER) + spark(170, 168, 12, PAPER) +
    O(96, 96, 78, PAPER) + ring(96, 96, 66, NIGHT, 2) +
    around(12, i => i === 0 ? '' : K(i % 3 ? 'M96 40V47' : 'M96 38V52', NIGHT, i % 3 ? 3.5 : 7, 'butt')) + spark(96, 47, 24, RED) +
    K('M96 96H56', NIGHT, 10) + K('M96 96L133 69', NIGHT, 7) + K('M84 80L118 126', RED, 4) + O(96, 96, 10, RED) + O(96, 96, 3.5, PAPER)],

  // 生成 + 白、夜，红勾
  notes: ['便签', () => R(0, 0, 192, 192, CREAM) + [28, 52, 76, 100, 124, 148, 172].map(y => K(`M0 ${y}H192`, WHITE, 2.5)).join('') +
    at(92, 98, P(SHEET, CREAM, gap(CREAM, 10)) + P(SHEET, WHITE) + P('M40 -76L60 -56H40Z', CREAM) +
      R(-46, -54, 58, 9, NIGHT) + [-26, -4, 18].map((y, i) => R(-24, y, i === 2 ? 46 : 70, 5, NIGHT) + R(-46, y - 5, 14, 14, 'none', 0, `stroke="${NIGHT}" stroke-width="3"`)).join('') +
      K('M-44 -27L-39 -22L-29 -37', RED, 5) + R(-46, 40, 92, 5, NIGHT), -5) +
    at(134, 126, R(-11, -62, 22, 94, CREAM, 3, gap(CREAM, 10)) + P('M-11 32H11L0 58Z', CREAM, gap(CREAM, 10)) +
      R(-11, -48, 22, 80, NIGHT) + R(-11, -62, 22, 12, RED, 3) + P('M-11 32H11L0 58Z', WHITE) + P('M-4.5 47.5H4.5L0 58Z', NIGHT), 42)],

  // 钝青 + 白、生成（全套唯一保留钝青的图标）
  wechat: ['微信', () => R(0, 0, 192, 192, SLATE) + [34, 47].map(r => ring(0, 192, r, CREAM, 2.5)).join('') +
    P('M78 34C111 34 138 56 138 84S111 134 78 134C71 134 65 133 59 131L34 145L42 120C27 111 18 98 18 84C18 56 45 34 78 34Z', WHITE) +
    [58, 98].map(x => E(x, 66, 8, 9, SLATE)).join('') + P(CHAT, SLATE, gap(SLATE)) + P(CHAT, CREAM) +
    [108, 141].map(x => E(x, 109, 6.5, 7.5, SLATE)).join('') + spark(163, 34, 28, CREAM) + spark(142, 54, 13, CREAM)],

  // 空 + 白、生成
  alipay: ['支付宝', () => R(0, 0, 192, 192, SKY) + ring(96, 92, 74, WHITE, 2.5) + ring(96, 92, 86, WHITE, 1.2) +
    `<text x="96" y="122" font-family="SC" font-weight="900" font-size="108" text-anchor="middle" fill="${WHITE}">支</text>` +
    K('M34 148C62 172 122 174 162 140', SKY, 20) + K('M34 148C62 172 122 174 162 140', WHITE, 10) + spark(163, 36, 32, CREAM) + spark(27, 56, 16, CREAM)],

  // 红 + 纸、夜
  phone: ['电话', () => R(0, 0, 192, 192, RED) + [0, 1, 2].map(i => K(`M${124 + i * 24} 198L198 ${124 + i * 24}`, NIGHT, 8, 'butt')).join('') +
    P(HANDSET, PAPER) + K('M112 58C126 61 135 70 138 84', PAPER, 9) + K('M115 34C140 38 158 56 162 81', PAPER, 9)],

  // 夜 + 纸、空，中间一颗红星
  sms: ['信息', () => R(0, 0, 192, 192, NIGHT) + [[24, 34, 3], [46, 170, 2.5], [172, 150, 3], [96, 18, 2]].map(([x, y, r]) => O(x, y, r, SKY)).join('') + spark(170, 178, 14, SKY) +
    P('M138 18C162 18 180 33 180 52S162 86 138 86C133 86 129 85.5 125 84.5L108 94L113 76C102 70 96 62 96 52C96 33 114 18 138 18Z', SKY) +
    `<g transform="translate(-8 8)">${P(BUBBLE, NIGHT, gap(NIGHT, 13))}${P(BUBBLE, PAPER)}${spark(64, 92, 30, NIGHT)}${spark(96, 92, 30, RED)}${spark(128, 92, 30, NIGHT)}</g>`],

  // 纸 + 夜，红指针
  browser: ['浏览器', () => R(0, 0, 192, 192, PAPER) + O(96, 96, 76, NIGHT) + O(96, 96, 64, PAPER) + ring(96, 96, 54, NIGHT, 1.8) +
    around(32, i => i % 8 ? K('M96 36V42', NIGHT, i % 4 ? 2 : 3.5, 'butt') : '') + [[96, 39], [153, 96], [96, 153], [39, 96]].map(([x, y]) => spark(x, y, 15, NIGHT)).join('') +
    at(96, 96, P('M0 -62L15 0H-15Z', RED) + P('M0 62L15 0H-15Z', NIGHT), 45) + O(96, 96, 9, PAPER) + O(96, 96, 3.5, NIGHT)],

  // 空 + 纸、夜，红快门
  camera: ['相机', () => R(0, 0, 192, 192, SKY) + [0, 1, 2, 3].map(i => K(`M${120 + i * 22} -6L198 ${72 - i * 22}`, NIGHT, 6, 'butt')).join('') +
    P(BODY, PAPER) + R(18, 82, 156, 52, NIGHT) + R(34, 43, 18, 13, RED, 3) + R(142, 65, 20, 11, NIGHT, 2) + R(30, 64, 26, 12, NIGHT, 2) +
    O(96, 108, 48, PAPER) + O(96, 108, 39, NIGHT) + ring(96, 108, 27, SKY, 4) + spark(96, 108, 34, PAPER)],

  // 纸 + 红、夜
  bilibili: ['哔哩哔哩', () => R(0, 0, 192, 192, PAPER) + [[20, 20], [44, 32], [168, 30], [20, 172], [172, 172], [96, 180], [178, 52]].map(([x, y]) => O(x, y, 2.8, RED)).join('') +
    K('M68 26L90 58M124 26L102 58', RED, 11) + O(66, 24, 9, RED) + O(126, 24, 9, RED) + R(52, 152, 18, 18, RED, 4) + R(122, 152, 18, 18, RED, 4) +
    P(TV, RED) + R(42, 70, 90, 72, PAPER, 10) + K('M56 94L76 87M118 94L98 87', NIGHT, 8) + K('M70 114Q78.5 124 87 114Q95.5 124 104 114', NIGHT, 6.5) +
    E(58, 112, 8, 5, RED) + E(116, 112, 8, 5, RED) + O(148, 88, 7, PAPER) + O(148, 112, 7, PAPER) + K('M142 130H154M142 138H154', PAPER, 3.5)],
};
// 应用图标都是封套，左侧一条角色色。取色规则：按图标主色定组，侧封只从“同组色”或“对比色”里取
//   红组：华恋 #FB5458 / 香子 #E08696　　　对比 → 绿 まひる #61BF99
//   蓝组（含夜色）：ひかり #6292E9 / 纯那 #95CAEE　对比 → 橙黄 なな #FDD162 / クロ #FE9952
//   暖黄组（生成底）：なな / クロ　　　　对比 → ひかり蓝 / 双叶紫 #8C67AA
//   墨绿组（钝青底）：まひる　　　　　　对比 → 华恋 / 香子
const SPINE = {
  calendar: '#FB5458' /* 红·同 */, gallery: '#E08696' /* 红·同 */, phone: '#61BF99' /* 红·对 */, bilibili: '#E08696' /* 红·同 */,
  weather: '#FDD162' /* 蓝·对 */, alipay: '#6292E9' /* 蓝·同 */, camera: '#FDD162' /* 蓝·对 */, clock: '#FE9952' /* 蓝·对 */, sms: '#95CAEE' /* 蓝·同 */, browser: '#FE9952' /* 蓝·对 */,
  settings: '#6292E9' /* 暖·对 */, notes: '#8C67AA' /* 暖·对 */, wechat: '#61BF99' /* 绿·同 */ };
const icon = (key, size, opt = {}) => sleeve(size, 'none', ICONS[key][1](), { vb: 192, spine: SPINE[key], ...opt });
const name = key => ICONS[key][0];

module.exports = { sym, tomato, sleeve, icon, name, WHITE, KEYS: Object.keys(ICONS) };
