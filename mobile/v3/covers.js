// 九张封面，100×100，每张都是一张小海报。锁屏、播放器、设置页共用
const fs = require('fs');
const { C, G, asset } = require('../src/kit');
const { tower } = require('../src/tower');

const RED = C.tomato, PAPER = C.paper, NIGHT = C.night, SLATE = C.slate, SKY = C.sky, CREAM = C.cream;
const CAST = ['#FB5458', '#6292E9', '#61BF99', '#95CAEE', '#FDD162', '#8C67AA', '#E08696', '#CBC6CC', '#FE9952'];

const sym = (k, cx, cy, s, c) => `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 100})">${G[k](c)}</g>`;
const trace = (name, cx, cy, w, c) => { const s = fs.readFileSync(asset(`vector/${name}.svg`), 'utf8');
  const [vw, vh] = s.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number), k = w / vw;
  return `<path transform="translate(${cx - w / 2} ${cy - vh * k / 2}) scale(${k})" fill="${c}" fill-rule="evenodd" d="${s.match(/ d="([^"]+)"/)[1]}"/>`; };
const latin = (x, y, s, size, c, extra = '') => `<text x="${x}" y="${y}" font-family="Jost" font-size="${size}" fill="${c}" ${extra}>${s}</text>`;

const COVERS = [
  // 0 塔：夜色上的东京塔
  [NIGHT, () => `${sym('star', 74, 24, 15, CREAM)}${sym('star', 26, 46, 6, CREAM)}<g transform="translate(${50 - 60 * 92 / 333} 8)">${tower(92, { orange: '#E5482A', white: PAPER, simple: true, weight: 1.1 })}</g>`],
  // 1 舞台少女：出血的六瓣花
  [PAPER, () => `${sym('flower', 66, 68, 96, RED)}${latin(9, 18, 'REVUE', 7, NIGHT, 'letter-spacing="3"')}${latin(9, 29, 'ST<tspan>Λ</tspan>RLIGHT', 7, NIGHT, 'letter-spacing="3"')}`],
  // 2 約束：条纹塔（唯一保留钝青的封套）
  [SLATE, () => `${Array.from({ length: 8 }, (_, i) => { const y = 27 + i * 9.4, a = 5 + i * 4.6, b = a + 2.8; return `<path d="M${50 - a / 2} ${y}h${a}L${50 + b / 2} ${y + 5.4}h${-b}Z" fill="${CREAM}"/>`; }).join('')}${sym('star', 50, 15, 17, CREAM)}`],
  // 3 二重の輪の塔
  [CREAM, () => `<g transform="translate(7 7) scale(.86)" fill="none" stroke="${RED}" stroke-width="2.2"><circle cx="50" cy="25" r="23"/><circle cx="50" cy="54" r="32"/><path d="M26 98L50 25L74 98"/></g>`],
  // 4 九：九色斜切
  [NIGHT, () => `<clipPath id="kyu"><text x="50" y="80" font-family="ZH" font-weight="900" font-size="84" text-anchor="middle">九</text></clipPath><g clip-path="url(#kyu)">${CAST.map((c, i) => `<path d="M${-6 + i * 12.5} 100L${20 + i * 12.5} 0h13L${7 + i * 12.5} 100Z" fill="${c}"/>`).join('')}</g>`],
  // 5 キリン
  [PAPER, () => trace('kirin-badge', 50, 50, 70, NIGHT)],
  // 6 王冠
  [RED, () => `${trace('crown', 50, 54, 56, PAPER)}${sym('star', 79, 22, 16, PAPER)}${sym('star', 20, 77, 9, PAPER)}`],
  // 7 静けさ：地平线与定位点
  [PAPER, () => `<path d="M0 60H100" stroke="${NIGHT}" stroke-width=".6"/><g stroke="${NIGHT}" stroke-width=".35">${[-95, -48, -16, 16, 48, 95].map(d => `<path d="M${50 + d * .25} 60L${50 + d} 100"/>`).join('')}</g><path d="M39 71h22l3 8h-9l2 13h-14l2-13h-9Z" fill="${RED}"/>${Array.from({ length: 9 }, (_, i) => sym('flower', 26 + i * 6, 28, 4, NIGHT)).join('')}`],
  // 8 キラメキ
  [CREAM, () => `${sym('star', 37, 60, 92, RED)}${sym('star', 76, 24, 30, SKY)}`],
];

module.exports = { COVERS, CAST, trace };
