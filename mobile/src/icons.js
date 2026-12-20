// 应用图标，96 格。红地 + 生成色大图形为骨架，夜色做结构细节，黄色只给一点星光。
// 活动区 16–80；大图形居中对称，细节取原作记号（四角星、六瓣花、定位 T）。
const { C, G } = require('./kit');
const RED = C.tomato, CREAM = C.cream, NIGHT = C.night, PAPER = C.paper, YEL = '#F6C945';

const P = (d, c) => `<path d="${d}" fill="${c}"/>`;
const R = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const K = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const star = (x, y, s, c) => `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})">${G.star(c)}</g>`;
const flower = (x, y, s, c, hole) => `<g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})">${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="81" cy="50" r="19" fill="${c}" transform="rotate(${a} 50 50)"/>`).join('')}${O(50, 50, 32, c)}${O(50, 50, 19, hole)}</g>`;
const han = (ch, c) => `<text x="48" y="70" font-family="SC" font-weight="900" font-size="60" text-anchor="middle" fill="${c}">${ch}</text>`;
const gear = (cx, cy, r, Rr, n) => { const p = []; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n - Math.PI / 2;
  for (const [d, q] of [[-.30, r], [-.18, Rr], [.18, Rr], [.30, r]]) p.push(`${(cx + q * Math.cos(a + d)).toFixed(2)} ${(cy + q * Math.sin(a + d)).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const HANDSET = 'M26 18H36C38.5 18 40 19 40.7 21.4L45 34.5C45.6 36.6 45 38.4 43.4 39.8L37.5 45C42 54 47.5 60 56 64.5L60.5 58.6C61.9 56.8 63.9 56.2 66 57L75 60.8C77 61.7 78 63.2 78 65.4V72C78 75.6 75 78 71 78C42 78 18 54 18 26C18 21 21.4 18 26 18Z';

// p = { bg 地, fg 主形, det 主形上的细节, acc 星光 }
const GLYPH = {
  phone: p => P(HANDSET, p.fg) + star(64, 30, 26, p.acc),
  sms: p => P('M48 17C66.8 17 82 29.3 82 44.5S66.800 72 48 72C44 72 40 71.4 36.500 70.4L22 79L26 64C18.500 59 14 52.2 14 44.5C14 29.3 29.2 17 48 17Z', p.fg) + [32, 48, 64].map((x, i) => star(x, 44.5, 14, i === 1 ? RED === p.fg ? p.det : RED : p.det)).join(''),
  contacts: p => O(48, 33, 15, p.fg) + P('M19 79C19 62 31.500 52 48 52S77 62 77 79Z', p.fg) + star(48, 68, 18, p.det),
  browser: p => O(48, 48, 32, p.fg) + `<g transform="rotate(45 48 48)">${P('M48 20C50 36 53 45 57 48C53 51 50 60 48 76C46 60 43 51 39 48C43 45 46 36 48 20Z', p.det)}</g>` + O(48, 48, 4.5, p.acc),
  camera: p => P('M34 22H62L68 31H80Q82 31 82 33V72Q82 74 80 74H16Q14 74 14 72V33Q14 31 16 31H28Z', p.fg) + O(48, 52, 17, p.det) + star(48, 52, 22, p.fg) + O(72, 41, 4, p.acc === p.det ? p.det : RED === p.fg ? p.det : RED),
  gallery: p => flower(48, 48, 70, p.fg, p.det) + star(48, 48, 22, p.acc),
  settings: p => P(gear(48, 48, 26, 34, 8), p.fg) + O(48, 48, 15, p.det) + star(48, 48, 22, p.acc),
  clock: p => O(48, 48, 32, p.fg) + K('M48 48H29', p.det, 5.5) + K('M48 48L65 30', p.det, 3.500) + O(48, 48, 5, p.det) + star(48, 72, 9, p.det),
  calendar: p => R(17, 21, 62, 57, p.fg, 2) + R(17, 21, 62, 16, p.det) + R(29, 15, 5, 13, p.fg, 2.5) + R(62, 15, 5, 13, p.fg, 2.5) + `<text x="48" y="70" font-family="Gara" font-weight="600" font-size="36" text-anchor="middle" fill="${p.bg}" style="font-variant-numeric:lining-nums">21</text>`,
  weather: p => star(62, 32, 38, p.acc) + P('M29 73C20.500 73 14 67 14 59C14 51.500 20 45.500 27.500 45.500C28.500 36 36.500 29 46 29C54.500 29 61.500 34.500 63.500 42.500C73 42.500 80 49 80 57.500C80 66.500 73 73 64 73Z', p.fg),
  calculator: p => K('M21 31H41M31 21V41M55 31H75M24 58L38 72M38 58L24 72', p.fg, 7, 'butt') + K('M55 59H75M55 71H75', p.acc, 7, 'butt'),
  notes: p => P('M22 16H60L74 30V80H22Z', p.fg) + P('M60 16L74 30H60Z', p.acc) + [40, 51, 62].map(y => R(31, y, y === 62 ? 20 : 34, 4.5, p.det)).join(''),
  recorder: p => [[20, 12], [29, 26], [38, 46], [58, 46], [67, 26], [76, 12]].map(([x, h]) => R(x - 3, 48 - h / 2, 6, h, p.fg, 3)).join('') + R(45, 16, 6, 64, p.acc, 3),
  files: p => P('M15 22H39L46 30H79V42H15Z', p.det) + P('M15 36H81V75Q81 77 79 77H17Q15 77 15 75Z', p.fg) + star(48, 56, 24, p.det),
  music: p => P('M35 27L72 19V62H65V33L42 38V68H35Z', p.fg) + `<ellipse cx="30" cy="69" rx="12" ry="9.5" fill="${p.fg}"/><ellipse cx="60" cy="63" rx="12" ry="9.5" fill="${p.fg}"/>` + star(26, 28, 20, p.acc),
  video: p => R(14, 40, 68, 38, p.fg, 2) + P('M14 20H82V35H14Z', p.fg) + [22, 40, 58].map(x => P(`M${x + 6} 20H${x + 16}L${x + 8} 35H${x - 2}Z`, p.det)).join('') + P('M40 49L62 59L40 69Z', p.det),
  store: p => K('M35 36V30C35 22.800 40.800 17 48 17S61 22.800 61 30V36', p.fg, 5.500) + P('M19 33H77L73 80H23Z', p.fg) + flower(48, 57, 26, p.det, p.acc),
  games: p => P('M29 28H67C76 28 82 38 84 54C86 68 83 74 76 74C70 74 66 66 60 61H36C30 66 26 74 20 74C13 74 10 68 12 54C14 38 20 28 29 28Z', p.fg) + R(23, 42, 18, 6, p.det) + R(29, 36, 6, 18, p.det) + star(64, 45, 20, p.det),
  manager: p => P('M48 14L79 25V47C79 64 66 76 48 83C30 76 17 64 17 47V25Z', p.fg) + P('M48 22L71 30.500V47C71 59 62 68 48 74.500C34 68 25 59 25 47V30.500Z', p.det) + star(48, 47, 34, p.fg),
  theme: p => star(45, 51, 62, p.fg) + star(72, 25, 24, p.acc) + star(23, 22, 12, p.acc),
  wechat: p => P('M37 18C51 18 62 27 62 39S51 60 37 60C34 60 31.500 59.500 29 59L18 65L21 54C15.500 50 12 45 12 39C12 27 23 18 37 18Z', p.fg) + O(28, 34, 3.600, p.bg) + O(46, 34, 3.600, p.bg) +
    `<path d="M60 39C74 39 85 47.500 85 59C85 64.500 82.500 69 78 72.500L80.500 81L71 76.500C68 77.500 64.500 78 60 78C46 78 36 69.500 36 58.500S46 39 60 39Z" fill="${p.acc}" stroke="${p.bg}" stroke-width="4"/>` + O(52, 54, 3.200, p.det) + O(68, 54, 3.200, p.det),
  qq: p => P('M48 13C62 13 69 23 69 36C69 39 74 47 78 55C81 63 80 70 76 67C74 66 73 63 72 61C71 66 68 71 65 73H31C28 71 25 66 24 61C23 63 22 66 20 67C16 70 15 63 18 55C22 47 27 39 27 36C27 23 34 13 48 13Z', NIGHT) +
    `<ellipse cx="48" cy="60" rx="18" ry="16" fill="${PAPER}"/><ellipse cx="41" cy="28" rx="4.500" ry="6.500" fill="${PAPER}"/><ellipse cx="55" cy="28" rx="4.500" ry="6.500" fill="${PAPER}"/><ellipse cx="48" cy="39.500" rx="12" ry="4.500" fill="${YEL}"/>` +
    P('M27 45C38 52 58 52 69 45L71 51C58 59 38 59 25 51Z', p.fg) + P('M32 53H40V65H32Z', p.fg) + `<ellipse cx="34" cy="77" rx="12" ry="5" fill="${YEL}"/><ellipse cx="62" cy="77" rx="12" ry="5" fill="${YEL}"/>`,
  alipay: p => han('支', p.fg),
  bilibili: p => K('M33 16L42 29M63 16L54 29', p.fg, 6) + R(13, 28, 70, 50, p.fg, 10) + K('M27 49L39 45M69 49L57 45', p.det, 5.500) + K('M37 62Q42.500 67 48 62Q53.500 67 59 62', p.det, 4),
  douyin: p => { const note = c => K('M50 19V60C50 68 44 74 36 74S23 68 23 60.500S29 47 37 47M50 20C52 32 61 40 73 40', c, 10, 'butt'); return `<g transform="translate(4 3)">${note(p.det)}</g>` + note(p.fg); },
  taobao: p => han('淘', p.fg),
  amap: p => P('M48 13L80 79L48 63Z', p.det) + P('M48 13L16 79L48 63Z', p.fg) + O(48, 48, 5.500, p.acc),
  netease: p => K('M63 18C52 17 44 24 46 34L52 57C54 65 48 70 42 68C35 66 34 56 40 51C50 43 72 49 72 64C72 75 61 82 47 82C30 82 19 70 19 54C19 41 27 32 37 28', p.fg, 6.500),
};
const NAMES = {
  phone: '电话', sms: '信息', contacts: '通讯录', browser: '浏览器', camera: '相机', gallery: '相册', settings: '设置',
  clock: '时钟', calendar: '日历', weather: '天气', calculator: '计算器', notes: '便签', recorder: '录音', files: '文件管理',
  music: '音乐', video: '视频', store: '软件商店', games: '游戏中心', manager: '手机管家', theme: '主题商店',
  wechat: '微信', qq: 'QQ', alipay: '支付宝', bilibili: '哔哩哔哩', douyin: '抖音', taobao: '淘宝', amap: '高德地图', netease: '网易云音乐',
};
const STD = { bg: RED, fg: CREAM, det: NIGHT, acc: YEL };
const INV = { bg: CREAM, fg: RED, det: CREAM, acc: NIGHT };   // 红色场上使用
/** 圆角是主题参数：默认直角；inverted 用于红色场 */
function appIcon(key, size, { radius = 'var(--r)', inverted = false } = {}) {
  const p = inverted ? INV : STD;
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" style="display:block;flex:none;border-radius:${radius};background:${p.bg}">${GLYPH[key](p)}</svg>`;
}
module.exports = { appIcon, NAMES };
