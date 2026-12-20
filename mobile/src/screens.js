// 全部手机页面，按规范海报页的做法排版：一屏一个色场、大字、叠压、中轴对称，不用线框卡片
const { C, sym, nine, ui, svg } = require('./kit');
const { tower, placeTower } = require('./tower');
const { appIcon, NAMES } = require('./icons');

const RED = C.tomato, CREAM = C.cream, NIGHT = C.night, PAPER = C.paper, INK = C.ink, YEL = '#F6C945';
const ORANGE = '#E5482A', SNOW = '#F4EDE0';
const PAINT = { orange: ORANGE, white: SNOW, window: NIGHT };          // 夜间涂装
const SOLID = c => ({ orange: c });

/* ---------- 色场：每屏一套 field(底) ink(字) accent(强调) mute(次要) line(分隔线) ---------- */
const FIELDS = {
  paper: { field: PAPER, ink: INK, accent: RED, mute: '#6B655F', line: '#D9D1BF' },
  red: { field: RED, ink: CREAM, accent: CREAM, mute: '#F2C9B0', line: 'rgba(248,227,188,.32)' },
  night: { field: NIGHT, ink: '#EEE9E0', accent: '#FF6B6B', mute: '#93A3AD', line: '#2E4652' },
  black: { field: '#000', ink: '#D8D3C8', accent: '#8E2A2C', mute: '#77756F', line: '#222' },
};
const vars = f => `--field:${f.field};--ink:${f.ink};--accent:${f.accent};--mute:${f.mute};--line:${f.line}`;
const screen = (f, body) => `<div class="screen" style="${vars(FIELDS[f])}">${body}</div>`;
// 屏内换一个色场的区块
const band = (f, top, height, body = '') => `<div style="position:absolute;left:0;top:${top}px;width:360px;height:${height}px;overflow:hidden;background:var(--field);color:var(--ink);${vars(FIELDS[f])}">${body}</div>`;

const at = (x, y, html, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${extra}">${html}</div>`;
const mid = (y, html, extra = '') => `<div style="position:absolute;left:0;right:0;top:${y}px;display:flex;flex-direction:column;align-items:center;text-align:center;${extra}">${html}</div>`;
// 以 (cx, y) 为中心的一段文字
const on = (cx, y, html, extra = '') => `<div style="position:absolute;left:${cx - 180}px;top:${y}px;width:360px;text-align:center;white-space:nowrap;${extra}">${html}</div>`;
const L = s => s.replace(/A/g, '<span class="lam">V</span>');          // 欧文大写的 A 一律用倒置的 V
const cap = (s, size = 10, extra = '') => `<span class="cap" style="font-size:${size}px;${extra}">${L(s)}</span>`;
const num = (s, size, extra = '') => `<div class="num" style="font-size:${size}px;${extra}">${s}</div>`;
const vert = (x, y, s, size = 13, extra = '') => `<div class="mincho v" style="position:absolute;left:${x - size}px;top:${y}px;width:${size * 2}px;line-height:${size * 2}px;font-size:${size}px;letter-spacing:.5em;white-space:nowrap;${extra}">${s}</div>`;

const status = ({ pct = '89%', color = 'var(--ink)' } = {}) => `<div class="status" style="color:${color}"><span>9:09</span><span class="r">${ui('wifi', 12)}${ui('signal', 12)}<span class="batt"><i></i></span><span>${pct}</span></span></div><div class="drop"></div>`;
// ColorOS 三键：多任务 · 主页 · 返回
const nav = (color = 'var(--ink)') => `<div class="nav" style="color:${color}">
  ${svg(14, 14, '<path d="M0 2h14M0 7h14M0 12h14" stroke="currentColor" stroke-width="1.5"/>')}
  ${svg(14, 14, '<rect x="1" y="1" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"/>')}
  ${svg(14, 14, '<path d="M10 1L4 7l6 6" fill="none" stroke="currentColor" stroke-width="1.5"/>')}</div>`;

const app = (key, { label = true, size = 54, inverted = false } = {}) => `<div class="app">${appIcon(key, size, { inverted })}${label ? `<span>${NAMES[key]}</span>` : ''}</div>`;
const grid = (items, y, { rowGap = 22, cols = 4, label = true, inverted = false, inset = 12 } = {}) =>
  `<div style="position:absolute;left:${inset}px;right:${inset}px;top:${y}px;display:grid;grid-template-columns:repeat(${cols},1fr);row-gap:${rowGap}px">${items.map(x => !x ? '<div></div>' : x.html ? x.html : app(x, { label, inverted })).join('')}</div>`;
const DOCK = ['phone', 'sms', 'browser', 'camera'];
const HOME = ['calendar', 'weather', 'gallery', 'settings', 'clock', 'notes', 'store', 'theme'];
const dock = () => grid(DOCK, 682, { label: false });
const pager = (i, n, y) => mid(y, `<div style="display:flex;gap:10px;align-items:center">${Array.from({ length: n }, (_, j) => j === i ? sym('star', 13, 'var(--accent)') : `<i style="width:4px;height:4px;border-radius:2px;background:var(--mute)"></i>`).join('')}</div>`);

/* ---------- 锁屏：东京塔就是时刻的冒号 ---------- */
const lockBody = opt => `${placeTower(56, 744, opt)}
  ${on(82, 222, num('09', 136))}${on(278, 222, num('09', 136))}
  ${on(82, 358, '<span style="font-size:13px">12月21日</span>')}${on(278, 358, '<span style="font-size:13px">星期一</span>')}
  ${vert(34, 438, '舞台に立つ')}${vert(326, 438, '星を摑む')}
  ${at(28, 748, ui('torch', 22))}${at(310, 748, ui('camera', 22))}`;
const lock = theme => theme === 'dark'
  ? screen('night', `${lockBody(PAINT)}${status()}`)
  : screen('red', `${lockBody({ orange: CREAM, window: RED })}${status()}`);

/* ---------- 通知条目：不用卡片，时刻用大号数字，细线分隔 ---------- */
const entry = ([time, key, from, body]) => `<div class="entry"><div class="num" style="font-size:22px;width:54px;color:var(--accent)">${time}</div>
  <div style="flex:1;min-width:0"><div class="row"><span class="mincho" style="font-size:15px;font-weight:700">${from}</span><span style="font-size:10px;color:var(--mute)">${NAMES[key]}</span></div><div class="ell">${body}</div></div></div>`;
const NOTES = [['9:02', 'wechat', '舞台创作科', '明天的排练改到三点，记得带剧本。'], ['8:47', 'sms', '快递', '包裹已到达驿站，取件码 9-9-9。'],
  ['8:30', 'calendar', '聖翔祭', '10:00 脚本读合，第一排练室。'], ['8:00', 'weather', '今日天气', '多云，4° / 9°，傍晚有风。'], ['昨天', 'bilibili', '哔哩哔哩', '你关注的 UP 主更新了新视频。']];
const feed = (y, list) => `<div style="position:absolute;left:24px;right:24px;top:${y}px">${list.map(entry).join('')}</div>`;
// 播放器：曲名居中，作为版面的标题
const player = y => mid(y, `<div class="mincho" style="font-size:22px;font-weight:700;letter-spacing:.08em">星のダイアログ</div>
  <div style="font-size:11px;color:var(--mute);margin-top:2px">スタァライト九九組</div>
  <div style="display:flex;gap:44px;align-items:center;margin-top:12px">${ui('prev', 18)}${ui('pause', 26)}${ui('next', 18)}</div>`);

const lockNotes = () => screen('paper', `${band('red', 0, 344, `
    ${placeTower(40, 198, { orange: CREAM, window: RED, weight: 1.2 })}
    ${on(80, 96, num('09', 104))}${on(280, 96, num('09', 104))}
    ${on(80, 200, '<span style="font-size:12px">12月21日</span>')}${on(280, 200, '<span style="font-size:12px">星期一</span>')}
    <div style="position:absolute;left:0;top:238px;width:360px;height:106px;background:var(--field);border-top:1px solid var(--line)"></div>
    ${player(252)}`)}
  ${status({ color: CREAM })}
  ${feed(360, NOTES.slice(0, 4))}
  ${at(28, 748, ui('torch', 22))}${mid(748, ui('up', 18, 'var(--mute)'))}${at(310, 748, ui('camera', 22))}`);

/* ---------- 桌面：红日与塔 ---------- */
const sun = (theme, { pct } = {}) => `${at(30, 56, `<div style="width:300px;height:300px;border-radius:150px;background:${RED}"></div>`)}
  ${placeTower(62, 280, { orange: theme === 'dark' ? SNOW : CREAM, window: RED, weight: 1.25 })}
  ${on(94, 148, num('09', 88, `color:${CREAM}`))}${on(266, 148, num('09', 88, `color:${CREAM}`))}
  ${on(94, 240, `<span style="font-size:11px;color:${CREAM}">12月21日</span>`)}${on(266, 240, `<span style="font-size:11px;color:${CREAM}">多云 6°</span>`)}`;
const homeBase = theme => `${sun(theme)}${grid(HOME, 408)}${pager(0, 2, 628)}${dock()}${status()}${nav()}`;
const home1 = theme => screen(theme === 'dark' ? 'night' : 'paper', homeBase(theme));

const folderTile = { html: `<div class="app"><div style="width:54px;height:54px;background:${NIGHT};display:grid;grid-template-columns:repeat(3,14px);gap:2px;place-content:center;border-radius:var(--r)">${['calculator', 'recorder', 'files', 'manager', 'video', 'games', 'contacts'].map(x => appIcon(x, 14, { radius: 'calc(var(--r) / 4)' })).join('')}</div><span>工具</span></div>` };
const home2 = () => screen('paper', `
  ${mid(372, '<div class="mincho" style="font-size:150px;font-weight:900;line-height:1;color:#EFDFD2">約束</div>')}
  ${mid(540, `<div class="mincho" style="font-size:12px;letter-spacing:.6em;padding-left:.6em;color:${RED}">ふたりで、あの塔の頂へ。</div>`)}
  ${grid(['wechat', 'qq', 'alipay', 'taobao', 'bilibili', 'douyin', 'netease', 'amap', 'music', 'contacts', folderTile], 60)}
  ${pager(1, 2, 628)}${dock()}${status()}${nav()}`);

/* ---------- 文件夹 ---------- */
const folder = () => screen('red', `
  ${mid(70, '<div class="mincho" style="font-size:112px;font-weight:900;line-height:1.1">道具</div>')}
  ${mid(206, `<span style="font-size:14px">工具</span>`)}${mid(236, nine(7, CREAM, 6))}
  ${grid(['calculator', 'recorder', 'files', 'manager', 'video', 'games', null, 'contacts'], 300, { cols: 3, inverted: true, inset: 30, rowGap: 30 })}
  ${mid(678, ui('close', 22))}${status()}${nav()}`);

/* ---------- 应用抽屉 ---------- */
const drawer = () => screen('paper', `
  ${mid(46, `<div class="num" style="font-size:44px;letter-spacing:.14em;padding-left:.14em;color:${RED}">STARLIGHT</div>`)}
  <div style="position:absolute;left:28px;right:28px;top:104px;height:34px;border-bottom:1px solid var(--ink);display:flex;justify-content:center;align-items:center;gap:8px;color:var(--mute)">${ui('search', 16)}<span>搜索应用</span></div>
  <div style="position:absolute;left:0;right:0;top:150px;display:flex;justify-content:center;gap:46px;font-size:13px">
    <div class="tab on">全部${sym('star', 10, RED)}</div><div class="tab">常用</div><div class="tab">最近安装</div></div>
  ${grid(['alipay', 'bilibili', 'recorder', 'phone', 'amap', 'douyin', 'calculator', 'calendar', 'sms', 'contacts', 'browser', 'netease', 'clock', 'manager', 'settings', 'qq', 'store', 'weather', 'taobao', 'files', 'wechat', 'camera', 'gallery', 'video'], 196, { rowGap: 9 })}
  ${status()}${nav()}`);

/* ---------- 负一屏：版面像一页场刊 ---------- */
const program = [['10:00', '脚本读合', '第一排练室'], ['15:00', '排练', '第一舞台'], ['19:30', '道具确认', '舞台创作科']];
const shelf = () => screen('paper', `${band('red', 0, 300, `
    ${mid(48, cap('SHANGHAI', 10))}
    ${mid(62, num('6°', 170))}
    ${mid(232, '<span style="font-size:13px">多云　最高 9°　最低 4°</span>')}
    ${mid(264, nine(6, CREAM, 5))}`)}
  ${mid(322, '<span class="mincho" style="font-size:12px;letter-spacing:.5em;padding-left:.5em">公演まで</span>')}
  ${mid(336, num('9', 150, `color:${RED}`))}
  ${vert(82, 352, '聖翔祭', 24, 'font-weight:700')}${vert(278, 362, 'あと九日', 18)}
  <div style="position:absolute;left:24px;right:24px;top:496px">${program.map(([t, n, p]) => `<div class="entry" style="align-items:baseline"><span class="num" style="font-size:24px;width:64px;color:var(--accent)">${t}</span><span class="mincho" style="flex:1;font-size:16px;font-weight:700">${n}</span><span style="font-size:11px;color:var(--mute)">${p}</span></div>`).join('')}</div>
  <div style="position:absolute;left:24px;right:24px;top:682px"><div class="row" style="align-items:baseline"><span style="font-size:12px">今日步数</span><span class="num" style="font-size:30px">3,909<span style="font-size:14px;color:var(--mute)">　/ 8,000</span></span></div>
    <div style="height:3px;background:var(--line);margin-top:6px"><div style="width:49%;height:3px;background:${RED}"></div></div></div>
  ${status({ color: CREAM })}${nav()}`);

/* ---------- 最近任务 ---------- */
const thumb = (inner, x) => at(x, 160, `<div style="width:232px;height:516px;overflow:hidden;border-radius:var(--r)"><div style="transform:scale(.6444);transform-origin:0 0;width:360px;height:800px">${inner}</div></div>`);
const galleryApp = () => screen('paper', `${mid(52, '<div class="mincho" style="font-size:28px;font-weight:700">相册</div>')}
  <div style="position:absolute;left:0;top:110px;width:360px;display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${[RED, NIGHT, CREAM, NIGHT, RED, NIGHT, CREAM, NIGHT, RED, NIGHT, CREAM, RED, RED, NIGHT, CREAM].map((c, i) =>
    `<div style="height:118px;background:${c};display:flex;align-items:center;justify-content:center">${sym(['flower', 'star', 't', 'tower'][i % 4], 46, c === CREAM ? RED : CREAM, `--bg:${c}`)}</div>`).join('')}</div>${status()}${nav()}`);
const recents = () => screen('night', `
  ${mid(70, '<div class="mincho" style="font-size:40px;font-weight:700;letter-spacing:.3em;padding-left:.3em">设置</div>')}
  ${mid(130, nine(6, RED, 5))}
  ${thumb(settings('light'), 64)}${thumb(galleryApp(), -184)}${thumb(shelf(), 312)}
  ${mid(690, ui('close', 24))}${mid(726, '<span style="font-size:11px;color:var(--mute)">可用 1.9 GB｜总共 3 GB</span>')}
  ${status()}${nav()}`);

/* ---------- 通知中心 / 控制中心 ---------- */
const Q = [['wifi', 'WLAN', 1], ['data', '移动数据', 1], ['bt', '蓝牙', 0], ['torch', '手电筒', 0], ['mute', '静音', 0], ['rotate', '自动旋转', 0],
  ['plane', '飞行模式', 0], ['location', '位置信息', 1], ['moon', '深色模式', 0], ['eye', '护眼模式', 0], ['shot', '截屏', 0], ['hotspot', '个人热点', 0]];
const toggle = (label, disc = CREAM, mark = RED) => ([ic, name, active]) => `<div class="toggle"><div class="disc" style="${active ? `background:${disc};color:${mark};border-color:${disc}` : ''}">${ui(ic, 22)}</div>${label ? `<span>${name}</span>` : ''}</div>`;
const tools = y => `<div style="position:absolute;right:20px;top:${y}px;display:flex;gap:18px">${ui('edit', 18)}${ui('gear', 18)}</div>`;
const shade = () => screen('paper', `${band('red', 0, 268, `
    ${placeTower(40, 116, { orange: CREAM, simple: true, weight: 1.3 })}
    ${on(92, 54, num('09', 82))}${on(268, 54, num('09', 82))}
    ${on(92, 140, '<span style="font-size:12px">12月21日</span>')}${on(268, 140, '<span style="font-size:12px">星期一</span>')}
    <div style="position:absolute;left:12px;right:12px;top:178px;display:grid;grid-template-columns:repeat(6,1fr)">${Q.slice(0, 6).map(toggle(false)).join('')}</div>
    ${mid(244, '<i style="width:28px;height:2px;background:var(--ink)"></i>')}`)}
  ${status({ color: CREAM })}
  ${at(24, 286, '<span class="mincho" style="font-size:24px;font-weight:700">通知</span>')}${at(296, 296, `<span style="font-size:12px;color:${RED}">全部清除</span>`)}
  ${feed(330, NOTES)}${nav()}`);
// 亮度：一排高度渐增的立柱，取自塔身的节间
const bars = (v, on_, off) => `<svg width="312" height="44" viewBox="0 0 312 44">${Array.from({ length: 33 }, (_, i) => { const h = 8 + i * 1.1;
  return `<rect x="${i * 9.5}" y="${44 - h}" width="5" height="${h}" fill="${i / 33 < v ? on_ : off}"/>`; }).join('')}</svg>`;
const control = theme => { const dark = theme === 'dark', disc = dark ? RED : CREAM, mark = dark ? CREAM : RED, lit = dark ? RED : CREAM, off = dark ? '#24404F' : 'rgba(248,227,188,.28)';
  return screen(dark ? 'night' : 'red', `
  ${on(92, 50, num('09', 96))}${on(268, 50, num('09', 96))}
  ${placeTower(42, 122, { orange: dark ? ORANGE : CREAM, white: dark ? SNOW : null, simple: true, weight: 1.3 })}
  ${on(92, 150, '<span style="font-size:12px">12月21日</span>')}${on(268, 150, '<span style="font-size:12px">星期一</span>')}
  <div style="position:absolute;left:14px;right:14px;top:196px;display:grid;grid-template-columns:repeat(4,1fr);row-gap:18px">${Q.map(toggle(true, disc, mark)).join('')}</div>
  ${at(24, 454, bars(.56, lit, off))}
  ${at(24, 504, ui('sun', 12))}${at(318, 501, ui('sun', 18))}
  ${player(546)}
  ${mid(664, nine(7, dark ? RED : CREAM, 6))}
  ${mid(706, ui('up', 18))}${status()}${nav()}`); };

/* ---------- 设置 ---------- */
const row = (ic, name, value = '', right) => `<div class="item">${ic ? ui(ic, 18, 'var(--accent)') : ''}<span style="flex:1">${name}</span><small>${value}</small>${right ?? ''}</div>`;
const sw = v => `<div class="sw ${v ? 'on' : ''}"><i></i></div>`;
const section = (zh, en, rows) => `<div style="margin-bottom:14px"><div class="row" style="align-items:baseline;border-bottom:2px solid var(--ink);padding-bottom:3px"><span class="mincho" style="font-size:16px;font-weight:700">${zh}</span>${cap(en, 9, 'color:var(--accent)')}</div>${rows.join('')}</div>`;
function settings(theme) { const dark = theme === 'dark';
  return screen(dark ? 'night' : 'paper', `${band('red', 0, 236, `
    ${placeTower(36, 160, { orange: CREAM, window: RED, weight: 1.2 })}
    ${on(88, 62, '<div class="mincho" style="font-size:96px;font-weight:900;line-height:1.15">設</div>')}
    ${on(272, 62, '<div class="mincho" style="font-size:96px;font-weight:900;line-height:1.15">定</div>')}
    ${mid(204, '<span style="font-size:13px;letter-spacing:.3em;padding-left:.3em">设置</span>')}`)}
  ${status({ color: CREAM })}
  <div style="position:absolute;left:24px;right:24px;top:250px;height:30px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:8px;color:var(--mute)">${ui('search', 15)}<span>搜索设置项</span></div>
  <div style="position:absolute;left:24px;right:24px;top:296px">
    ${section('连接', 'CONNECT', [row('plane', '飞行模式', '', sw(0)), row('wifi', 'WLAN', 'Seisho-101'), row('bt', '蓝牙', '已关闭'), row('signal', '移动网络')])}
    ${section('个性化', 'STAGE', [row('wallpaper', '壁纸'), row('theme', '主题与个性化', 'Starlight'), row('sun', '显示与亮度'), row('speaker', '声音与振动')])}
    ${section('系统', 'SYSTEM', [row('bell', '通知与状态栏'), row('battery', '电池', '89%')])}
  </div>${nav()}`); }

/* ---------- 主题与个性化 ---------- */
const preview = inner => `<div style="width:148px;height:329px;overflow:hidden;border-radius:var(--r)"><div style="transform:scale(.4111);transform-origin:0 0;width:360px;height:800px">${inner}</div></div>`;
const radiusOpt = (r, name, active) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:80px">${appIcon('theme', 40, { radius: r + 'px' })}<span style="font-size:11px;${active ? 'font-weight:700' : 'color:var(--mute)'}">${name}</span>${active ? sym('star', 11, RED) : ''}</div>`;
const personal = () => screen('paper', `
  ${at(20, 46, ui('back', 20))}${mid(42, '<div class="mincho" style="font-size:20px;font-weight:700">主题与个性化</div>')}
  <div style="position:absolute;left:24px;top:86px;display:flex;gap:16px">${preview(lock('light'))}${preview(home1('light'))}</div>
  <div style="position:absolute;left:24px;right:24px;top:432px">${section('图标圆角', 'CORNER', [`<div style="display:flex;justify-content:space-between;padding:14px 14px 4px">${radiusOpt(0, '直角', 1)}${radiusOpt(4, '微圆角', 0)}${radiusOpt(12, '系统圆角', 0)}</div>`])}
    ${section('外观', 'LOOK', [row('', '跟随系统深浅色', '', sw(1)), row('', '壁纸', '舞台少女'), row('', '充电动画', '塔灯点亮')])}</div>
  <div style="position:absolute;left:0;top:704px;width:360px;height:56px;background:${RED};color:${CREAM};display:flex;align-items:center;justify-content:center;gap:10px">${sym('star', 16, CREAM)}<span style="font-size:16px;letter-spacing:.3em">应用主题</span></div>
  ${status()}${nav()}`);

/* ---------- 音量 / 权限 / 电源 / 充电 / 息屏 ---------- */
// 音量条是一段塔身：自下而上点亮
const volume = () => screen('paper', `${homeBase('light')}
  <div style="position:absolute;right:0;top:64px;width:76px;height:320px;background:${NIGHT};color:${CREAM}">
    ${at(27, 16, ui('bell', 22))}
    ${at(12, 54, `<svg width="52" height="220" viewBox="0 0 52 220">${Array.from({ length: 13 }, (_, i) => { const y = i * 17, a = 12 + i * 2.8, b = a + 2;
      return `<path d="M${26 - a / 2} ${y}h${a}L${26 + b / 2} ${y + 12}h${-b}Z" fill="${i >= 5 ? CREAM : '#2E4652'}"/>`; }).join('')}</svg>`)}
    ${at(29, 288, ui('gear', 18))}</div>`);

const dialog = () => screen('paper', `${sun('light')}
  <div style="position:absolute;inset:0;background:rgba(12,31,42,.62)"></div>
  ${band('red', 392, 408, `
    ${mid(28, appIcon('camera', 48, { inverted: true }))}
    ${mid(96, '<div class="mincho" style="font-size:21px;font-weight:700;line-height:1.7">允许“相机”<br>访问位置信息吗？</div>')}
    ${mid(180, '<span style="font-size:12px;color:var(--mute)">用于在照片中记录拍摄地点</span>')}
    <div style="position:absolute;left:24px;right:24px;top:212px;text-align:center;font-size:15px">
      <div style="height:48px;line-height:48px;background:${CREAM};color:${RED};font-weight:700;border-radius:var(--r)">仅使用期间允许</div>
      <div style="height:48px;line-height:48px;border-bottom:1px solid var(--line)">仅本次允许</div>
      <div style="height:48px;line-height:48px">禁止</div></div>`)}
  ${status({ color: '#EEE9E0' })}${nav(CREAM)}`);

const ring = (size, ic, name, fill = 'transparent', color = 'var(--ink)') => `<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><div style="width:${size}px;height:${size}px;border-radius:50%;background:${fill};color:${color};border:1px solid ${fill === 'transparent' ? 'var(--ink)' : fill};display:flex;align-items:center;justify-content:center">${ui(ic, size * .36)}</div><span style="font-size:13px">${name}</span></div>`;
const power = () => screen('night', `
  ${placeTower(46, 540, { orange: '#294A59', white: '#3C6272', window: NIGHT })}
  ${on(76, 240, '<div class="mincho" style="font-size:88px;font-weight:900">終</div>')}${on(284, 240, '<div class="mincho" style="font-size:88px;font-weight:900">幕</div>')}
  <div style="position:absolute;left:26px;right:26px;top:602px;display:flex;justify-content:space-between;align-items:center">${ring(68, 'restart', '重启')}${ring(92, 'power', '关机', RED, CREAM)}${ring(68, 'shield', '紧急呼叫')}</div>
  ${mid(732, ui('close', 20))}${status()}${nav()}`);

// 充电：塔灯按电量自下而上点亮
const charging = () => { const lv = .67, top = 70, px = 700;
  return screen('night', `${placeTower(top, px, { orange: '#203F4F', window: NIGHT })}
    ${placeTower(top, px, PAINT, `clip-path:inset(${(1 - lv) * 100}% 0 0 0)`)}
    ${on(72, 188, num('67', 112))}${on(288, 188, num('%', 112, `color:${CREAM}`))}
    ${vert(62, 380, '正在充电', 13)}${vert(298, 380, 'アタシ再生産', 13, `color:${CREAM}`)}
    ${status({ pct: '67%' })}`); };

const aod = () => screen('black', `
  ${placeTower(96, 620, { orange: '#7A2224', simple: true })}
  ${on(78, 246, num('09', 120, 'color:#B9B4AA'))}${on(282, 246, num('09', 120, 'color:#B9B4AA'))}
  ${on(78, 366, '<span style="font-size:12px;color:var(--mute)">12月21日</span>')}${on(282, 366, '<span style="font-size:12px;color:var(--mute)">星期一</span>')}
  ${mid(742, `<div style="display:flex;gap:18px;align-items:center;color:var(--mute)">${ui('bell', 13)}${ui('wifi', 13)}<span style="font-size:11px">89%</span></div>`)}
  <div class="drop"></div>`);

const list = [
  ['01-lock', '锁屏', '系统', lock('light')], ['02-lock-notify', '锁屏 · 通知', '系统', lockNotes()],
  ['03-home-1', '桌面 · 第一页', '应用', home1('light')], ['04-home-2', '桌面 · 第二页', '应用', home2()],
  ['05-folder', '文件夹展开', '应用', folder()], ['06-drawer', '应用抽屉', '应用', drawer()],
  ['07-shelf', '负一屏', '应用', shelf()], ['08-recents', '最近任务', '应用', recents()],
  ['09-notifications', '通知中心', '系统', shade()], ['10-control', '控制中心', '系统', control('light')],
  ['11-settings', '设置', '系统', settings('light')], ['12-personalize', '主题与个性化', '系统', personal()],
  ['13-volume', '音量条', '状态', volume()], ['14-permission', '权限弹窗', '状态', dialog()],
  ['15-power', '电源菜单', '状态', power()], ['16-charging', '充电', '状态', charging()], ['17-aod', '息屏显示', '状态', aod()],
  ['18-lock-dark', '锁屏 · 深色', '深色', lock('dark')], ['19-home-dark', '桌面 · 深色', '深色', home1('dark')],
  ['20-control-dark', '控制中心 · 深色', '深色', control('dark')], ['21-settings-dark', '设置 · 深色', '深色', settings('dark')],
];
module.exports = list.map(([id, title, group, html]) => ({ id, title, group, html }));
