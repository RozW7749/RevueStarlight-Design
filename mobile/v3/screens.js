// node v3/screens.js → v3/{home,notify,settings,player,charge,icons,overview}.png（锁屏先用 node v3/lock.js）
const path = require('path'), url = require('url'), fs = require('fs');
const puppeteer = require('puppeteer-core');
const { C, ui, asset } = require('../src/kit');
const { sym, tomato, sleeve, icon, name, WHITE, KEYS } = require('./parts');
const { COVERS } = require('./covers');

const RED = C.tomato, PAPER = C.paper, NIGHT = C.night, SKY = C.sky, CREAM = C.cream, SURFACE = '#EFE9DC', INK = C.ink, MUTE = '#6B655F';
/* 网格：页边距 24，基线 8；图形左缘贴 x24，图文间距固定 12，尾部右缘 336；四列图标 60、列距 24
   带 40 图标的行（通知、账号）文字列 x76；带 20 记号的行（设置项、搜索）文字列 x56 */
const M = 24, TEXT = 76, TEXT_S = 56, COL = [24, 108, 192, 276], LINE = '#D9D0BC';
// 提示性符号（导航栏、三横线、翻页点）统一减淡
const HINT = '#ACA28C', HINT_NIGHT = '#586A74';
const rule = (x, y, w = 336 - x, c = LINE) => `<div style="left:${x}px;top:${y}px;width:${w}px;height:1px;background:${c}"></div>`;
const handle = (y, c) => svg(24, 14, `<path d="M1 2H23M1 7H23M1 12H23" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`, 168, y);
const clock = () => at(M, 40, '09:09', 'font-size:56px;font-weight:500;line-height:1.2')
const at = (x, y, html, extra = '') => `<div style="left:${x}px;top:${y}px;${extra}">${html}</div>`;
const right = (r, y, html, extra = '') => `<div style="right:${r}px;top:${y}px;text-align:right;${extra}">${html}</div>`;
const svg = (w, h, body, x, y) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:${x}px;top:${y}px;overflow:visible">${body}</svg>`;
const status = color => `<div class="status" style="color:${color}"><span>9:09</span><span>${ui('wifi', 11)}${ui('signal', 11)}89%</span></div><div class="drop"></div>`;
const nav = color => `<div class="nav" style="color:${color}">
  <svg width="13" height="13"><path d="M0 1.5h13M0 6.5h13M0 11.5h13" stroke="currentColor" stroke-width="1.1"/></svg>
  <svg width="13" height="13"><rect x=".7" y=".7" width="11.6" height="11.6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>
  <svg width="13" height="13"><path d="M9 1L3 6.5L9 12" fill="none" stroke="currentColor" stroke-width="1.1"/></svg></div>`;

/* ---------- 色阶：纸 → 纸二 → 纸三 → 纸四，平涂叠压出层次 ---------- */
const PAPER2 = '#E9E1CD', PAPER3 = '#E2D7BF', PAPER4 = '#D9CCAD', GOLD = '#BBA272';

/* ---------- 桌面壁纸：二重の輪の塔缩小放在下半屏，不与进度条交叠 ---------- */
const twin = (cx, oy, k, legs = true) => { const X = v => cx + (v - 50) * k, Y = v => oy + v * k;
  return `<g fill="none" stroke="${GOLD}" stroke-width="1.6"><circle cx="${X(50)}" cy="${Y(25)}" r="${23 * k}"/><circle cx="${X(50)}" cy="${Y(54)}" r="${32 * k}"/>${legs ? `<path d="M${X(26)} ${Y(98)}L${X(50)} ${Y(25)}L${X(74)} ${Y(98)}"/>` : ''}</g>`; };
// 舞台：塔完整地立在台沿上，台面用纸二
const FLOOR = 642, TK = 2.4, TOY = FLOOR - 98 * TK;
const wall = svg(360, 800, `<rect y="${FLOOR}" width="360" height="${800 - FLOOR}" fill="${PAPER2}"/><rect y="${FLOOR}" width="360" height="1.2" fill="${RED}"/>
  ${twin(180, TOY, TK)}${sym('star', 180, TOY + 25 * TK, 15, RED)}`, 0, 0);

/* ---------- 桌面 ---------- */
const SIZE = 60;
const row = (keys, y) => keys.map((k, i) => at(COL[i], y, icon(k, SIZE)) + `<div class="label" style="left:${COL[i] + SIZE / 2 - 40}px;top:${y + SIZE + 8}px">${name(k)}</div>`).join('');
// 大封套：天蓝从锁屏收进这里，散开的字母也一起收进来
const letters = [['S', 17, 30, -14], ['T', 41, 19, 9], ['Λ', 66, 27, -7], ['R', 83, 49, 14]];
const cover = `${[30, 38].map(r => `<circle cx="78" cy="20" r="${r}" fill="none" stroke="#fff" stroke-width=".5" opacity=".45"/>`).join('')}
  ${letters.map(([ch, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><text y="9" font-family="Jost" font-weight="600" font-size="26" text-anchor="middle" fill="#fff"${ch === 'Λ' ? ' transform="rotate(180)"' : ''}>${ch === 'Λ' ? 'V' : ch}</text></g>`).join('')}
  <g transform="translate(32 65) rotate(-9)"><rect x="-17" y="-15" width="34" height="34" fill="rgba(12,31,42,.2)"/><rect x="-19" y="-18" width="34" height="34" fill="${WHITE}"/><rect x="-17" y="-16" width="30" height="30" fill="${NIGHT}"/>${sym('star', -2, -1, 21, CREAM)}${sym('star', 7, -10, 6, CREAM)}</g>
  <g transform="translate(58 67) rotate(11)"><rect x="-15" y="-15" width="34" height="34" fill="rgba(12,31,42,.2)"/><rect x="-17" y="-18" width="34" height="34" fill="${WHITE}"/><rect x="-15" y="-16" width="30" height="30" fill="${RED}"/>${sym('flower', 0, -1, 20, PAPER)}</g>
  ${sym('star', 85, 18, 9, '#fff')}${sym('star', 14, 82, 7, '#fff')}
  <text x="48" y="92.5" font-family="Jost" font-size="4" letter-spacing="2" text-anchor="middle" fill="#fff">REVUE　STARLIGHT</text>`;
const record = (cx, cy, r, { disc = NIGHT, groove = '#2E4652', label = CREAM } = {}) => `<circle cx="${cx + 4}" cy="${cy + 7}" r="${r}" fill="rgba(12,31,42,.17)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${disc}"/>
  ${[.93, .87, .81, .75, .69, .63, .57, .51].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="${groove}" stroke-width="${i % 3 ? .5 : .9}"/>`).join('')}
  <circle cx="${cx}" cy="${cy}" r="${r * .43}" fill="${label}"/>${tomato(cx, cy, r * .34, null)}`;

const homeBody = () => `${wall}
  ${clock()}
  ${right(M, 56, '12月21日 星期一<br>多云 6°', 'font-size:11px;line-height:1.8')}
  ${svg(360, 240, record(250, 100, 86), 0, 122)}
  ${at(M, 126, sleeve(192, SKY, cover, { spine: '#FB5458', lift: .032, edge: .026 }))}
  ${at(M, 334, '星のダイアログ', "font-family:'JP';font-weight:700;font-size:15px;letter-spacing:.06em")}
  ${at(M, 358, 'スタァライト九九組', `font-family:'JP';font-size:10px;color:${MUTE}`)}
  ${right(M, 342, `<span style="display:flex;gap:24px;align-items:center">${ui('prev', 14)}${ui('pause', 20)}${ui('next', 14)}</span>`)}
  <div style="left:24px;top:384px;width:312px;height:2px;background:${LINE}"><div style="left:0;top:0;width:118px;height:2px;background:${RED}"></div>${svg(12, 12, sym('star', 6, 6, 12, RED), 112, -5)}</div>
  ${row(['calendar', 'weather', 'gallery', 'settings'], 408)}
  ${row(['clock', 'notes', 'wechat', 'alipay'], 504)}
  ${svg(40, 14, sym('star', 13, 7, 11, HINT) + `<circle cx="28" cy="7" r="2" fill="${HINT}"/>`, 160, 650)}
  ${['phone', 'sms', 'browser', 'camera'].map((k, i) => at(COL[i], 672, icon(k, SIZE))).join('')}`;
const home = `<body style="background:${SURFACE}">${status(INK)}${homeBody()}${nav('#948971')}</body>`;

/* ---------- 下拉面板：磨砂玻璃盖在桌面上 ---------- */
const Q = [['wifi', 'WLAN', 1], ['data', '移动数据', 1], ['bt', '蓝牙', 0], ['torch', '手电筒', 0], ['mute', '静音', 0], ['rotate', '自动旋转', 0]];
const NOTES = [['wechat', '舞台创作科', '明天的排练改到三点，记得带剧本。', '9:02'], ['sms', '快递', '包裹已到达驿站，取件码 9-9-9。', '8:47'],
  ['calendar', '聖翔祭', '10:00 脚本读合，第一排练室。', '8:30'], ['weather', '今日天气', '多云，4° / 9°，傍晚有风。', '8:00'], ['bilibili', '哔哩哔哩', '你关注的 UP 主更新了新视频。', '昨天']];
const SHEET = 656;
const notify = `<body style="background:${SURFACE};color:${NIGHT}">
  <div style="left:0;top:0;width:360px;height:800px;filter:blur(4px);color:${INK}">${homeBody()}</div>
  <div style="left:0;top:${SHEET}px;width:360px;height:${800 - SHEET}px;background:rgba(12,31,42,.3)"></div>
  <div style="left:0;top:0;width:360px;height:${SHEET}px;background:rgba(239,233,220,.93);backdrop-filter:blur(18px)"></div>
  <div style="left:0;top:0;width:360px;height:272px;background:${PAPER2}"></div>
  <div style="left:0;top:272px;width:360px;height:1px;background:${RED}"></div>
  <div style="left:${318 - 48}px;top:${94 - 48}px;width:96px;height:96px;transform:rotate(15deg)">${sleeve(96, RED, COVERS[6][1](), { vb: 100, spine: '#E08696', edge: .032, lift: .05 })}</div>
  ${status(NIGHT)}
  ${clock()}
  ${at(M, 112, '12月21日 星期一', 'font-size:12px')}
  ${Q.map(([ic, label, on], i) => at(M + i * 54, 152, `<span class="toggle"><span class="disc" style="background:${on ? RED : PAPER};color:${on ? PAPER : NIGHT}">${ui(ic, 18)}</span>${label}</span>`)).join('')}
  ${at(M, 234, ui('sun', 13))}${at(318, 232, ui('sun', 18))}
  <div style="left:48px;top:239px;width:258px;height:4px;background:${PAPER4}"><div style="left:0;top:0;width:144px;height:4px;background:${RED}"></div><div style="left:138px;top:-8px;width:12px;height:20px;background:${RED}"></div></div>
  ${at(M, 286, '通知', 'font-weight:700;font-size:16px')}
  ${right(M, 291, '全部清除', `font-size:11px;color:${RED}`)}
  ${NOTES.slice(0, 4).map(([k, from, body, time], i) => { const y = 320 + i * 64;
    return (i ? rule(TEXT, y) : '') + at(M, y + 12, icon(k, 40)) + at(TEXT, y + 12, from, 'font-weight:700;font-size:13px') + at(TEXT, y + 36, body, `font-size:11px;color:${MUTE}`) + right(M, y + 14, time, `font-size:10px;color:${MUTE}`); }).join('')}
  ${handle(608, HINT)}
  ${at(0, 628, '上滑收起', `width:360px;text-align:center;font-size:10px;color:${HINT}`)}
  ${nav('#D6D0C2')}</body>`;

/* ---------- 设置：密集页 = 页眉一张斜放封套 + 行首小封套 ---------- */
const glyph = (k, c) => k === 'info' ? `<svg viewBox="0 0 24 24" width="20" height="20" style="display:block"><circle cx="12" cy="5" r="2.8" fill="${c}"/><rect x="9.5" y="10" width="5" height="12" fill="${c}"/></svg>` : ui(k, 20, c);
const tilted = (size, cx, cy, deg, n, spine, opt = {}) => `<div style="left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px;transform:rotate(${deg}deg)">${sleeve(size, COVERS[n][0], COVERS[n][1](), { vb: 100, spine, edge: .03, lift: .045, ...opt })}</div>`;
const ROWS = [
  [[NIGHT, 'wifi', 'WLAN', 'Starlight-9'], [NIGHT, 'bt', '蓝牙', '已关闭'], [NIGHT, 'data', '移动网络', '']],
  [[RED, 'theme', '个性化', '物語'], [RED, 'sun', '显示与亮度', ''], [RED, 'speaker', '声音与振动', '']],
  [[NIGHT, 'battery', '电池', '67%'], [NIGHT, 'info', '关于手机', 'ColorOS 11']],
];
const settingsList = (top, h) => { let y = top, out = '', d = (h - 48) / 2;
  ROWS.forEach((group, g) => { if (g) { out += rule(M, y + (h - 32) / 2 - 2); y += h - 32; }
    group.forEach(([c, k, label, value], i) => { out += (i ? rule(TEXT_S, y) : '') + at(M, y + 14 + d, glyph(k, c)) + at(TEXT_S, y + 13 + d, label, 'font-size:14px') + right(44, y + 16 + d, value, `font-size:11px;color:${MUTE}`) + at(324, y + 18 + d, ui('chev', 12, '#A89E88')); y += h; }); });
  return out; };
/* 设置页底纹：一条曲线分隔页眉与列表，塔立在曲线上，定位点和字母贴着曲线走 */
const CURVE = [[-10, 194], [120, 200], [240, 166], [370, 84]];
const bez = t => [0, 1].map(k => (1 - t) ** 3 * CURVE[0][k] + 3 * (1 - t) ** 2 * t * CURVE[1][k] + 3 * (1 - t) * t * t * CURVE[2][k] + t ** 3 * CURVE[3][k]);
const curveD = `M${CURVE[0]}C${CURVE[1]} ${CURVE[2]} ${CURVE[3]}`;
// 小字与标题的字面左缘都落在页边距上，右缘对齐（数值按渲染出的像素校正）
const LOCKUP = { sx: -.5, tx: -1.5, w: 78.5 };
const settingsDeco = (() => {
  const k = 1.55, X = v => 226 + (v - 50) * k, Y = v => 34 + v * k;
  const above = `${curveD}V0H-10Z`;
  return svg(360, 220, `<clipPath id="up"><path d="${above}"/></clipPath><path d="${above}" fill="${PAPER2}"/>
    <g clip-path="url(#up)" fill="none" stroke="#C7B288" stroke-width="1.2"><circle cx="${X(50)}" cy="${Y(25)}" r="${23 * k}"/><circle cx="${X(50)}" cy="${Y(54)}" r="${32 * k}"/><path d="M${X(26)} ${Y(98)}L${X(50)} ${Y(25)}L${X(74)} ${Y(98)}"/></g>
    <path id="cv" d="${curveD}" fill="none" stroke="${RED}" stroke-width="1.2"/>
    ${Array.from({ length: 9 }, (_, i) => { const [x, y] = bez(.4 + i * .058); return `<circle cx="${x}" cy="${y}" r="6" fill="${PAPER2}"/>` + sym('flower', x, y, 8, RED); }).join('')}
    ${sym('star', X(50), Y(25), 14, RED)}`, 0, 0);
})();
const settings = `<body style="background:${SURFACE}">
  ${settingsDeco}
  ${status(INK)}
  ${svg(360, 200, `<text x="${M + LOCKUP.sx}" y="86" font-family="Jost" font-weight="500" font-size="9" textLength="${LOCKUP.w}" lengthAdjust="spacing" fill="${MUTE}">SETTINGS</text><text x="${M + LOCKUP.tx}" y="134" font-family="ZH" font-weight="700" font-size="40" fill="${INK}">设置</text>`, 0, 0)}
  <div style="left:24px;top:208px;width:312px;height:40px;background:${WHITE}"></div>
  ${at(34, 221, ui('search', 14, MUTE))}${at(TEXT_S, 219, '搜索设置项', `font-size:12px;color:${MUTE}`)}
  ${at(M, 268, sleeve(40, RED, COVERS[6][1](), { vb: 100, spine: '#FB5458', edge: .05 }))}
  ${at(TEXT, 267, '爱城华恋', 'font-weight:700;font-size:15px')}${at(TEXT, 291, '账号、云服务与备份', `font-size:11px;color:${MUTE}`)}
  ${at(324, 282, ui('chev', 12, '#A89E88'))}
  ${rule(M, 328)}
  ${settingsList(336, 48)}
  ${nav(HINT)}</body>`;

/* ---------- 播放器：桌面上的大封套展开成一整页 ---------- */
const QUEUE = [[6, '#FB5458'], [0, '#6292E9'], [3, '#FE9952'], [8, '#95CAEE']];
const player = `<body style="background:${NIGHT};color:${PAPER}">
  ${svg(360, 800, record(232, 176, 104, { disc: PAPER, groove: '#C9C1AE', label: SKY }) +
    [[46, 120, 20], [70, 142, 9], [330, 420, 16], [20, 488, 9], [318, 456, 7]].map(([x, y, d]) => sym('star', x, y, d, CREAM)).join(''), 0, 0)}
  <div style="left:32px;top:222px;width:250px;height:250px;transform:rotate(-4deg)">${sleeve(250, SKY, cover, { spine: '#FB5458', edge: .026, lift: .032, shade: 'rgba(0,0,0,.3)' })}</div>
  ${status(PAPER)}
  ${at(M, 46, `<div style="position:static;transform:rotate(90deg)">${ui('chev', 16, PAPER)}</div>`)}
  ${at(0, 46, '正在播放', 'width:360px;text-align:center;font-size:12px')}
  ${at(M, 498, '星のダイアログ', "font-family:'JP';font-weight:700;font-size:26px;line-height:1.35")}
  ${at(M, 540, 'スタァライト九九組', `font-family:'JP';font-size:11px;color:${CREAM}`)}
  ${at(314, 510, ui('theme', 22, RED))}
  <div style="left:24px;top:576px;width:312px;height:2px;background:#2E4652"><div style="left:0;top:0;width:106px;height:2px;background:${RED}"></div>${svg(14, 14, sym('star', 7, 7, 14, PAPER), 99, -6)}</div>
  ${at(M, 586, '1:24', 'font-size:10px')}${right(M, 586, '4:06', 'font-size:10px')}
  ${at(M, 627, ui('rotate', 18, PAPER))}
  ${at(91, 625, ui('prev', 22, PAPER))}
  <div style="left:150px;top:606px;width:60px;height:60px;background:${PAPER};display:flex;align-items:center;justify-content:center">${ui('pause', 26, NIGHT)}</div>
  ${at(247, 625, ui('next', 22, PAPER))}
  ${svg(18, 18, '<path d="M1 3H17M1 9H17M1 15H11" stroke="' + PAPER + '" stroke-width="2"/>', 318, 627)}
  ${at(M, 672, '接下来', `font-size:11px;color:${CREAM}`)}
  ${QUEUE.map(([n, c], i) => at(COL[i], 692, sleeve(60, COVERS[n][0], COVERS[n][1](), { vb: 100, spine: c, edge: .04, shade: 'rgba(0,0,0,.35)' }))).join('')}
  ${nav(HINT_NIGHT)}</body>`;

/* ---------- 充电：アタシ再生産 ---------- */
const spec = fs.readFileSync(path.join(__dirname, '../../src/build.js'), 'utf8');
const logo = new Function('fs', 'asset', 'let uid=0;' + spec.slice(spec.indexOf('function logo('), spec.indexOf('\n}', spec.indexOf('function logo(')) + 2) + ';return logo;')(fs, asset);
const CY = 316, RING = 132, END = 2 * Math.PI * .67, EX = 180 + RING * Math.sin(END), EY = CY - RING * Math.cos(END);
const charge = `<body style="background:${SURFACE}">
  ${status(INK)}
  ${at(0, 56, '09:09　12月21日 星期一', 'width:360px;text-align:center;font-size:12px')}
  ${at(0, 112, '正在充电', 'width:360px;text-align:center;font-weight:700;font-size:15px')}
  ${svg(360, 800, `<circle cx="180" cy="${CY}" r="${RING}" fill="none" stroke="${LINE}" stroke-width="1.5"/>
    <path d="M180 ${CY - RING}A${RING} ${RING} 0 1 1 ${EX} ${EY}" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>
    <text x="170" y="${CY + 30}" font-family="Jost" font-weight="500" font-size="112" text-anchor="middle" fill="${NIGHT}">67</text><text x="248" y="${CY + 30}" font-family="Jost" font-weight="500" font-size="26" text-anchor="middle" fill="${NIGHT}">%</text>
    ${tomato(EX, EY, 22)}${sym('star', 180, CY - RING, 22, RED)}
    <rect y="492" width="360" height="1" fill="${RED}"/><rect y="499" width="360" height="150" fill="${RED}"/><rect y="655" width="360" height="1" fill="${RED}"/>`, 0, 0)}
  ${at(0, CY + 48, '预计 58 分钟后充满', `width:360px;text-align:center;font-size:11px;color:${MUTE}`)}
  ${logo('atashi-saiseisan', 'position:absolute;left:56px;top:532px;width:248px;height:85px', PAPER)}
  <div style="left:20px;top:507px;height:134px;writing-mode:vertical-rl;font-family:'JP';font-size:9.5px;letter-spacing:.2em;text-align:center;color:${PAPER}">燃やして、また生まれる。</div>
  <div style="left:293px;top:568px;width:90px;text-align:center;transform:rotate(90deg);font-size:8px;letter-spacing:.3em;color:${PAPER}">REPRODUCTION</div>
  ${handle(732, HINT)}
  ${at(0, 752, '上滑解锁', `width:360px;text-align:center;font-size:10px;color:${HINT}`)}</body>`;

/* ---------- 图标细节总表 ---------- */
const sheet = `<body style="width:1100px;height:auto;overflow:visible;background:${SURFACE};padding:44px 40px">
  <div style="position:static;display:grid;grid-template-columns:repeat(5,176px);gap:40px 35px">${KEYS.map(k => `<div style="position:static;text-align:center;font-size:14px">${icon(k, 176)}<div style="position:static;padding-top:18px">${name(k)}</div></div>`).join('')}</div>
  <div style="position:static;display:flex;justify-content:space-between;padding-top:44px">${KEYS.map(k => icon(k, SIZE)).join('')}</div></body>`;

const font = (f, file) => `@font-face{font-family:'${f}';src:url('${url.pathToFileURL(asset('fonts/' + file)).href}');font-weight:100 900}`;
const doc = body => `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><style>${font('Jost', 'Jost.ttf')}${font('SC', 'NotoSansSC.ttf')}${font('JP', 'NotoSerifJP.ttf')}${font('ZH', 'NotoSerifSC.ttf')}
*{margin:0;padding:0;box-sizing:border-box}body{width:360px;height:800px;overflow:hidden;position:relative;color:${INK};font-family:Jost,'ZH',serif;font-weight:500;-webkit-font-smoothing:antialiased}
div{position:absolute;white-space:nowrap}
.status{left:24px;right:24px;top:0;height:32px;display:flex;justify-content:space-between;align-items:center;font-size:11px}.status span{display:flex;gap:5px;align-items:center}
.drop{left:163px;top:0;width:34px;height:22px;background:#000;border-radius:0 0 17px 17px}
.label{width:80px;text-align:center;font-size:10px}
.toggle{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;width:42px}.disc{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.nav{left:0;right:0;bottom:0;height:36px;display:flex;justify-content:space-around;align-items:center;padding:0 40px}</style>${body}`;

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(), tmp = path.join(__dirname, '../build/v3.html');
  const shoot = async (html, w, h, out, fullPage = false) => { fs.writeFileSync(tmp, html); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
    await p.goto(url.pathToFileURL(tmp).href, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, out), fullPage }); };
  await shoot(doc(home), 360, 800, 'home.png');
  await shoot(doc(notify), 360, 800, 'notify.png');
  for (const [n, h] of Object.entries({ settings, player, charge })) await shoot(doc(h), 360, 800, n + '.png');
  await shoot(doc(sheet), 1100, 400, 'icons.png', true);
  await shoot(`<body style="margin:0;background:#D9D3C5;display:grid;grid-template-columns:repeat(3,360px);gap:36px;padding:36px">${['lock', 'home', 'notify', 'settings', 'player', 'charge'].map(n => `<img src="${url.pathToFileURL(path.join(__dirname, n + '.png')).href}" width="360" height="800" style="box-shadow:0 10px 30px rgba(12,31,42,.18)">`).join('')}`, 1224, 1708, 'overview.png');
  await b.close();
})();
