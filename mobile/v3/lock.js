// node v3/lock.js → v3/lock.png (720×1600)。第三版方向样张：「物語」——九张封套与穿插的数字
const fs = require('fs'), path = require('path'), url = require('url');
const puppeteer = require('puppeteer-core');
const { C, G, ui, asset } = require('../src/kit');

const PAPER = C.paper, SKY = C.sky;
const { COVERS, CAST } = require('./covers');
const { tomato } = require('./parts');
const sym = (k, cx, cy, s, c) => `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 100})">${G[k](c)}</g>`;

/* 一张封套：纸色窄边、角色色侧封、平涂错位投影 */
function sleeve([x, y, side, rot, n]) {
  const colour = CAST[n], [bg, art] = COVERS[n], h = side / 2, obi = side * .095, b = side * .028;
  const inner = side - obi - b * 2;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${-h + 4}" y="${-h + 6}" width="${side}" height="${side}" fill="#0C3A57" opacity=".2"/>
    <rect x="${-h}" y="${-h}" width="${side}" height="${side}" fill="${PAPER}"/>
    <rect x="${-h}" y="${-h}" width="${obi}" height="${side}" fill="${colour}"/>
    <svg x="${-h + obi + b}" y="${-h + b}" width="${inner}" height="${side - 2 * b}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${bg}"/>${art()}</svg></g>`;
}
// 时间的数字：逐个斜放，像海报里散开的字母
const digit = ([ch, x, y, rot]) => `<text transform="translate(${x} ${y}) rotate(${rot})" y="66" font-family="Jost" font-weight="500" font-size="188" text-anchor="middle" fill="#fff">${ch}</text>`;

/* ---------- 版面：时间沿对角线读，封套堆在中间，右上与左下留空 ---------- */
const HOUR = [['0', 80, 196, -9], ['9', 180, 220, 7]];
const MINUTE = [['0', 172, 596, -6], ['9', 282, 578, 10]];
// [x, y, 边长, 角度, 谁]，按自下而上的顺序
const BACK = [[88, 334, 100, -16, 6], [158, 310, 96, 6, 5], [284, 340, 96, 14, 2]];
const PILE = [[86, 432, 108, -8, 3], [148, 394, 118, -5, 4], [236, 402, 112, 9, 1], [134, 490, 108, 8, 7], [226, 486, 114, -10, 0], [304, 450, 98, 9, 8]];

const art = `<svg width="360" height="800" viewBox="0 0 360 800" style="position:absolute;left:0;top:0">
  ${BACK.map(sleeve).join('')}
  ${HOUR.map(digit).join('')}
  ${PILE.slice(0, 4).map(sleeve).join('')}
  ${MINUTE.slice(1).map(digit).join('')}
  ${PILE.slice(4).map(sleeve).join('')}
  ${MINUTE.slice(0, 1).map(digit).join('')}
  ${tomato(196, 312, 36)}
  ${sym('star', 276, 232, 20, '#fff')}${sym('star', 296, 258, 9, '#fff')}${sym('star', 38, 530, 13, '#FDD162')}${sym('star', 334, 536, 9, '#FB5458')}${sym('star', 36, 276, 8, '#fff')}
</svg>`;

const font = (f, file) => `@font-face{font-family:'${f}';src:url('${url.pathToFileURL(asset('fonts/' + file)).href}');font-weight:100 900}`;
const html = `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><style>${font('Jost', 'Jost.ttf')}${font('SC', 'NotoSansSC.ttf')}${font('JP', 'NotoSerifJP.ttf')}${font('ZH', 'NotoSerifSC.ttf')}
*{margin:0;padding:0;box-sizing:border-box}body{width:360px;height:800px;overflow:hidden;background:${SKY};color:#fff;font-family:Jost,'ZH',serif;font-weight:500;position:relative;-webkit-font-smoothing:antialiased}
div{position:absolute;white-space:nowrap}.v{writing-mode:vertical-rl;font-family:'JP'}
.status{left:24px;right:24px;top:0;height:32px;display:flex;justify-content:space-between;align-items:center;font-size:11px}.status span{display:flex;gap:5px;align-items:center}
.drop{left:163px;top:0;width:34px;height:22px;background:#000;border-radius:0 0 17px 17px}</style><body>
${art}
<div class="status"><span>中国移动</span><span>${ui('wifi', 11)}${ui('signal', 11)}89%</span></div><div class="drop"></div>
<div style="right:24px;top:66px;text-align:right;font-size:13px;line-height:2">12月21日<br>星期一</div>
<div class="v" style="right:24px;top:128px;font-size:9.5px;letter-spacing:.22em">幕が上がる　その前の静けさ</div>
<div class="v" style="left:24px;top:588px;font-size:9.500px;letter-spacing:.55em">九人の物語</div>
<div style="left:24px;top:694px;font-size:8px;letter-spacing:.5em">ST<span style="display:inline-block;transform:rotate(180deg);margin-right:.5em;letter-spacing:0">V</span>R T<span style="display:inline-block;transform:rotate(180deg);margin-right:.5em;letter-spacing:0">V</span>LES</div>
<div style="left:24px;top:752px;color:#CDEAF8">${ui('torch', 20)}</div><div style="right:24px;top:752px;color:#CDEAF8">${ui('camera', 20)}</div>
<svg width="24" height="14" viewBox="0 0 24 14" style="position:absolute;left:168px;top:770px"><path d="M1 2H23M1 7H23M1 12H23" stroke="#A9DBF4" stroke-width="1.6" stroke-linecap="round"/></svg>
</body></html>`;

(async () => {
  const f = path.join(__dirname, '../build/v3.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  await p.setViewport({ width: 360, height: 800, deviceScaleFactor: 2 });
  await p.goto(url.pathToFileURL(f).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'lock.png') });
  await b.close();
})();
