// node src/build.js [--radius=0]  →  out/screens/*.png (720×1600)、out/icons/*.png、out/sheet-*.png
const fs = require('fs'), path = require('path'), url = require('url');
const puppeteer = require('puppeteer-core');
const { C, nine, asset } = require('./kit');
const { appIcon, NAMES } = require('./icons');
const screens = require('./screens');

const radius = +(process.argv.find(a => a.startsWith('--radius=')) || '=0').split('=')[1];
const out = path.join(__dirname, '..', radius ? `out-r${radius}` : 'out'), tmp = path.join(__dirname, '..', 'build');
for (const d of [out + '/screens', out + '/icons', tmp]) fs.mkdirSync(d, { recursive: true });

const font = (f, file) => `@font-face{font-family:'${f}';src:url('${url.pathToFileURL(asset('fonts/' + file)).href}');font-weight:100 900}`;
const css = `${font('Jost', 'Jost.ttf')}${font('SC', 'NotoSansSC.ttf')}${font('JP', 'NotoSerifJP.ttf')}${font('ZH', 'NotoSerifSC.ttf')}${font('Gara', 'EBGaramond.ttf')}
*{margin:0;padding:0;box-sizing:border-box}
:root{--r:${radius}px}
body{font-family:Jost,'SC',sans-serif;-webkit-font-smoothing:antialiased}
.mincho{font-family:'JP','ZH',serif}.v{writing-mode:vertical-rl}
.num{font-family:Gara,'ZH',serif;line-height:1;font-variant-numeric:lining-nums}
.cap{letter-spacing:.4em;text-transform:uppercase;white-space:nowrap}
.lam{display:inline-block;line-height:normal;letter-spacing:0;margin-right:.4em;transform:rotate(180deg);transform-origin:50% .72em}
i{font-style:normal;display:block}small{font-size:11px;color:var(--mute)}
.screen{width:360px;height:800px;position:relative;overflow:hidden;background:var(--field);color:var(--ink);font-size:13px;line-height:1.45}
.status{position:absolute;left:16px;right:14px;top:0;height:32px;display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:500}
.status .r{display:flex;gap:5px;align-items:center}
.batt{width:19px;height:10px;border:1px solid currentColor;padding:1px;position:relative}.batt i{width:80%;height:100%;background:currentColor}
.batt:after{content:'';position:absolute;right:-3px;top:2px;width:2px;height:4px;background:currentColor}
.drop{position:absolute;left:163px;top:0;width:34px;height:22px;background:#000;border-radius:0 0 17px 17px}
.nav{position:absolute;left:0;right:0;bottom:0;height:36px;display:flex;justify-content:space-around;align-items:center;padding:0 30px}
.app{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;line-height:1.3;white-space:nowrap}
.row{display:flex;justify-content:space-between;align-items:center}
.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
.entry{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.tab{display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--mute)}.tab.on{color:var(--ink);font-weight:700}
.toggle{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px}
.disc{width:48px;height:48px;border-radius:50%;border:1px solid var(--line);display:flex;align-items:center;justify-content:center}
.item{display:flex;align-items:center;gap:12px;height:34px;font-size:13px}
.item+.item{border-top:1px solid var(--line)}
.sw{width:34px;height:18px;border:1px solid var(--mute);padding:2px;display:flex;border-radius:calc(var(--r) * 2)}
.sw i{width:12px;height:12px;background:var(--mute);border-radius:inherit}
.sw.on{background:${C.tomato};border-color:${C.tomato};justify-content:flex-end}.sw.on i{background:${C.cream}}`;

const doc = (body, extra = '') => `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><style>${css}${extra}</style><body>${body}</body></html>`;

/* 展示总览 */
const credit = `Design　Mason Yang · @RozW7749　　©Project Revue Starlight`;
const title = (ja, en) => `<div style="text-align:center;padding:56px 0 36px"><div class="mincho" style="font-size:40px;letter-spacing:.3em;padding-left:.3em;color:${C.tomato};font-weight:700">${ja}</div>
  <div style="font-size:12px;letter-spacing:.5em;padding-left:.5em;margin:8px 0 18px">${en}</div>${nine(8, C.tomato, 7)}</div>`;
const foot = `<div style="text-align:center;font-size:11px;letter-spacing:.2em;padding:40px 0 32px">${credit}</div>`;
const phone = s => `<figure><div class="frame">${s.html}</div><figcaption>${s.title}</figcaption></figure>`;
const board = (ja, en, items, cols) => doc(`${title(ja, en)}<div style="display:grid;grid-template-columns:repeat(${cols},360px);gap:36px 40px;justify-content:center">${items.map(phone).join('')}</div>${foot}`,
  `body{width:${cols * 400 + 40}px;background:#E7E0CF;color:#1E1E1E}.frame{box-shadow:0 8px 28px rgba(12,31,42,.14)}figcaption{text-align:center;font-size:14px;padding-top:12px}`);
const keys = Object.keys(NAMES);
const iconSheet = doc(`${title('图标', 'ICONS')}
  <div style="display:grid;grid-template-columns:repeat(7,110px);row-gap:28px;justify-content:center">${keys.map(x => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px">${appIcon(x, 72)}<span>${NAMES[x]}</span></div>`).join('')}</div>
  <div class="mincho" style="text-align:center;font-size:18px;padding:48px 0 20px;letter-spacing:.3em">角</div>
  <div style="display:flex;justify-content:center;gap:56px">${[[0, '直角（默认）'], [4, '微圆角 4dp'], [12, '系统圆角 12dp']].map(([r, n]) => `<div style="text-align:center;font-size:12px"><div style="display:flex;gap:10px;margin-bottom:10px">${['phone', 'camera', 'calendar'].map(x => appIcon(x, 54, { radius: r + 'px' })).join('')}</div>${n}</div>`).join('')}</div>${foot}`,
  `body{width:900px;background:#F8F4EA;color:#1E1E1E}`);

(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  const load = async (html, w, h, dpr) => {
    const f = path.join(tmp, 'page.html'); fs.writeFileSync(f, html);
    await page.setViewport({ width: w, height: h, deviceScaleFactor: dpr });
    await page.goto(url.pathToFileURL(f).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
  };
  for (const s of screens) {
    await load(doc(s.html), 360, 800, 2);
    await page.screenshot({ path: `${out}/screens/${s.id}.png` });
  }
  for (const x of keys) {   // 单个图标 192×192
    await load(doc(appIcon(x, 96), 'body{width:96px;height:96px;background:transparent}'), 96, 96, 2);
    await page.screenshot({ path: `${out}/icons/${x}.png`, omitBackground: true });
  }
  const sheets = [['overview-1', board('舞台の幕開け', 'SYSTEM', screens.filter(s => s.group === '系统'), 3)],
    ['overview-2', board('舞台少女の日常', 'APPLICATIONS', screens.filter(s => s.group === '应用'), 3)],
    ['overview-3', board('幕間', 'STATES AND NIGHT', screens.filter(s => s.group === '状态' || s.group === '深色'), 3)],
    ['icons', iconSheet]];
  for (const [name, html] of sheets) {
    await load(html, name === 'icons' ? 900 : 1240, 800, name === 'icons' ? 2 : 1.5);
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  }
  await browser.close();
  console.log(`${screens.length} screens, ${keys.length} icons → ${out}`);
})();
