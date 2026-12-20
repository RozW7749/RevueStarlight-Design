// node src/build.js  →  release/RevueStarlight-Design-Spec.pdf (+ tokens.json); intermediates in build/
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const dir = __dirname, asset = f => path.join(dir, '../assets', f);

const C = {
  logo: '#E5072F', tomato: '#C41E1A', coral: '#EE5A55', paper: '#F8F4EA', night: '#0C1F2A', slate: '#3F5A5E',
  sky: '#4CB3E6', ink: '#1E1E1E', gold: '#A98457', cream: '#F8E3BC', teal: '#2E9C8A', mark: '#D4506F',
};
const roles = [['愛城 華恋', '#FB5458'], ['神楽 ひかり', '#6292E9'], ['露崎 まひる', '#61BF99'], ['星見 純那', '#95CAEE'], ['大場 なな', '#FDD162'],
  ['石動 双葉', '#8C67AA'], ['花柳 香子', '#E08696'], ['天堂 真矢', '#CBC6CC'], ['西條 クロディーヌ', '#FE9952']];

let uid = 0;
// inline an official SVG, optionally recoloured to one flat colour
function logo(name, style, colour) {
  let s = fs.readFileSync(asset('logos/' + name + '.svg'), 'utf8').replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<!--[\s\S]*?-->/g, '');
  if (colour && s.includes('<image')) {                      // bitmap inside SVG: recolour through its alpha
    const href = s.match(/href="(data:image[^"]+)"/)[1], im = s.match(/<image[\s\S]*?>/)[0];
    const w = +im.match(/\swidth="([\d.]+)/)[1], h = +im.match(/\sheight="([\d.]+)/)[1], id = 'm' + uid++;
    return `<svg viewBox="0 0 ${w} ${h}" style="${style}"><mask id="${id}" style="mask-type:alpha"><image href="${href}" width="${w}" height="${h}"/></mask><rect width="${w}" height="${h}" fill="${colour}" mask="url(#${id})"/></svg>`;
  }
  const tag = s.match(/<svg[\s\S]*?>/)[0], num = a => (tag.match(new RegExp('\\s' + a + '="([\\d.]+)')) || [])[1];
  const vb = /viewBox=/.test(tag) ? '' : ` viewBox="0 0 ${num('width')} ${num('height')}"`;
  s = s.replace(tag, tag.replace(/\s(width|height|style|id)="[^"]*"/g, '').replace('<svg', `<svg${vb} style="${style}"`));
  const p = 'l' + uid++ + '_';
  s = s.replace(/\bid="/g, `id="${p}`).replace(/url\(#/g, `url(#${p}`).replace(/href="#/g, `href="#${p}`);
  if (colour) s = s.replace(/fill:(?!none)[^;"]+/g, `fill:${colour}`).replace(/fill="(?!none)[^"]*"/g, `fill="${colour}"`)
    .replace(/<path(?![^>]*fill[:=])/g, `<path fill="${colour}"`);
  return s;
}

/* ---------- symbols, redrawn from official goods; all on a 100×100 canvas ---------- */
// Position Zero: width 12, height 10, bar thickness = stem width = 5
const Tpath = (x, y, w) => { const u = w / 12; return `M${x} ${y}h${w}v${5 * u}h${-3.5 * u}v${5 * u}h${-5 * u}v${-5 * u}h${-3.5 * u}Z`; };
const G = {
  flower: c => { const id = 'f' + uid++; return `<mask id="${id}"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="19" fill="#000"/></mask>
    <g fill="${c}" mask="url(#${id})">${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="81" cy="50" r="19" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="32"/></g>`; },
  star: c => `<path fill="${c}" d="M47 0H53C55 28 72 45 100 47.5V52.5C72 55 55 72 53 100H47C45 72 28 55 0 52.5V47.5C28 45 45 28 47 0Z"/>`,
  t: c => `<path fill="${c}" d="${Tpath(0, 8.33, 100)}"/>`,
  lambda: c => `<text x="50" y="92" font-family="Jost" font-weight="600" font-size="120" text-anchor="middle" fill="${c}" transform="rotate(180 50 50)">V</text>`,
  tower: c => [[2, 8, 16, 18], [15, 9, 22, 25], [29, 10, 29, 32], [44, 11, 36, 40], [61, 12, 45, 50], [79, 14, 55, 62]]
    .map(([y, h, a, b]) => `<path fill="${c}" d="M${50 - a / 2} ${y}h${a}L${50 + b / 2} ${y + h}h${-b}Z"/>`).join(''),
  tomato: c => `<circle cx="50" cy="50" r="50" fill="${c}"/><path fill="${C.teal}" d="M30 30Q50 40 70 30Q60 50 70 70Q50 60 30 70Q40 50 30 30Z"/>`,
};
// 聖翔星章: traced from the official mark, fitted and centred on the 100×100 canvas
G.crest = c => { const [w, h] = vector('crest').box, k = 100 / Math.max(w, h); return traced('crest', (100 - w * k) / 2, (100 - h * k) / 2, w * k, c); };
const vector = name => { const s = fs.readFileSync(asset('vector/' + name + '.svg'), 'utf8'); return { box: s.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number), d: s.match(/ d="([^"]+)"/)[1] }; };
// traced artwork fitted to width w with its top-left at x,y (units of the surrounding svg)
const traced = (name, x, y, w, c) => { const v = vector(name), k = w / v.box[0]; return `<path transform="translate(${x} ${y}) scale(${k})" fill="${c}" fill-rule="evenodd" d="${v.d}"/>`; };
const kirin = (x, y, w, ink, disc) => `${disc ? `<circle cx="${x + w / 2}" cy="${y + w / 2}" r="${w / 2}" fill="${disc}"/>` : ''}${traced('kirin-badge', x, y, w, ink)}`;

const icon = (k, size, c, style = '') => `<svg viewBox="0 0 100 100" style="width:${size}mm;height:${size}mm;${style}">${G[k](c)}</svg>`;
const sym = (k, cx, cy, s, c) => `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 100})">${G[k](c)}</g>`;
const nine = (k, size, c, gap = 2) => `<div style="display:flex;gap:${gap}mm;justify-content:center">${Array.from({ length: 9 }, () => icon(k, size, c)).join('')}</div>`;
const L = s => s.replace(/A/g, '<i class="lam"></i>');       // display latin: every A is a turned V
const flatTomato = style => `<svg viewBox="0 0 200 180" style="${style}">
  <ellipse cx="100" cy="164" rx="70" ry="9" fill="#000" opacity=".22"/>
  <path d="M100 38C132 22 184 38 184 96C184 144 146 166 100 166C54 166 16 144 16 96C16 38 68 22 100 38Z" fill="#DD2A1B"/>
  <path d="M184 96C184 144 146 166 100 166C68 166 40 155 27 134C74 160 160 148 172 66C180 74 184 84 184 96Z" fill="#A81712"/>
  <ellipse cx="55" cy="74" rx="11" ry="19" transform="rotate(34 55 74)" fill="#FF8A72"/>
  <path d="M100 42L70 24L93 32L96 8L107 30L134 20L112 40L140 56L108 48L96 66L93 46L62 52Z" fill="#2F6B3A"/></svg>`;
const tom = (x, y, w) => flatTomato(`position:absolute;left:${x}mm;top:${y}mm;width:${w}mm;height:${w * .9}mm`);

/* ---------- page helpers ---------- */
const full = body => `<svg class="abs" viewBox="0 0 297 210" style="left:0;top:0;width:297mm;height:210mm">${body}</svg>`;
const txt = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
const la = 'font-family="Jost" letter-spacing="1.2"', mid = 'text-anchor="middle"';
const page = (bg, fg, body) => `<section style="--bg:${bg};color:${fg}">${body}</section>`;
const credit = (n, theme) => `<div class="abs" style="right:12mm;bottom:6mm;font:6.5pt Jost,'JP';letter-spacing:.2em;z-index:9">${theme ? theme + '　／　' : ''}${n === '01' ? 'Design　Mason Yang · @RozW7749' : '@RozW7749'}　　©Project Revue Starlight　${n}</div>`;
const head = (ja, en) => `<div class="abs zh" style="left:16mm;top:12mm;font-size:30pt;color:${C.tomato};font-weight:700">${ja}</div><div class="abs cap" style="left:16mm;top:28mm;font-size:8pt">${L(en)}</div><div class="abs" style="right:16mm;top:19mm">${nine('flower', 2.4, C.tomato, 2.2)}</div>`;

// official title lockup (TV colours, light-ray facets) with its crown; x,y,w in mm
const lockup = (x, y, w, onRed) => { const cw = w * .098, box = `position:absolute;left:${x}mm;top:${y}mm;width:${w}mm;height:${w * 236.61 / 793.9}mm`;
  return (onRed ? `<img src="../assets/logos/logo-ja-onred.png" style="${box}">` : logo('logo-ja', box))
    + full(traced('crown', x + w * .503 - cw / 2, y + w * .05 - cw * .493, cw, onRed ? '#fff' : C.logo)); };

/* 01 cover */
const cover = page(C.tomato, '#fff', `
  <div class="abs cap" style="left:16mm;top:14mm;font-size:9pt">${L('VISUAL IDENTITY SPECIMEN')}</div>
  <div class="abs mincho v" style="right:15mm;top:14mm;font-size:12pt;letter-spacing:.55em">舞台に立つための、視覚の約束。</div>
  ${lockup(32, 40, 233, true)}
  ${tom(112, 92, 74)}
  <div class="abs" style="left:0;right:0;top:165mm;text-align:center;font-size:25pt"><span class="it">po(s)ition </span><b style="font-weight:700">zero</b></div>
  <div class="abs" style="left:0;right:0;top:181mm">${nine('flower', 3.2, '#fff', 3)}</div>
  <div class="abs cap" style="left:16mm;bottom:9mm;font-size:8pt">${L('REVUE STARLIGHT')}</div>${credit('01')}`);

/* 02 colour */
const lum = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const fields = [['舞台紅', 'THEATRE RED', C.tomato, '#fff'], ['紙', 'PAPER', C.paper, C.ink], ['夜', 'NIGHT', C.night, '#EEE9E0'], ['鈍青', 'SLATE', C.slate, C.cream], ['空', 'SKY', C.sky, C.ink]];
const pairs = [['本文　墨 / 紙', C.ink, C.paper], ['強調文字　深紅 / 紙', '#B3121B', C.paper], ['補足文字 / 紙', '#6B655F', C.paper], ['リンク　深青緑 / 紙', '#1F7264', C.paper],
  ['ボタン　白 / 舞台紅', '#FFFFFF', C.tomato], ['本文 / 夜', '#EEE9E0', C.night], ['見出し　生成 / 鈍青', C.cream, C.slate]];
pairs.forEach(([n, f, b]) => { if (ratio(f, b) < 4.5) throw new Error('contrast below 4.5: ' + n + ' ' + ratio(f, b).toFixed(2)); });
const colour = page(C.paper, C.ink, `${head('色彩', 'COLOUR')}
  <div class="abs" style="left:16mm;top:38mm;display:flex">${fields.map(([ja, en, bg, fg]) => `<div style="width:53mm;height:62mm;background:${bg};color:${fg};padding:5mm;position:relative;${bg === C.paper ? 'box-shadow:inset 0 0 0 .3mm #cfc8b8' : ''}">
    <div class="mincho" style="font-size:21pt">${ja}</div><div class="cap" style="font-size:7.5pt;margin-top:2mm">${L(en)}</div><div style="position:absolute;left:5mm;bottom:4mm;font-size:10pt;letter-spacing:.1em">${bg}</div></div>`).join('')}</div>
  <div class="abs" style="left:16mm;top:106mm;display:flex;gap:4.5mm">${[['ロゴ紅', C.logo, '仅用于官方标识'], ['珊瑚', C.coral, '海报变奏色场'], ['青緑', C.teal, '红场上的互补点缀'], ['金茶', C.gold, '仅用于徽章'], ['墨', C.ink, '文字与线'], ['生成', C.cream, '浅底与深场上的字'], ['定位桃', C.mark, '仅用于 Position Zero']]
    .map(([n, h, u]) => `<div style="width:34mm"><div style="height:13mm;background:${h}"></div><div class="mincho" style="font-size:10.5pt;margin-top:2mm">${n}　<span style="font:8pt Jost">${h}</span></div><div class="note">${u}</div></div>`).join('')}</div>
  <div class="abs" style="left:16mm;top:136mm;width:120mm"><div class="h3">コントラスト　<span class="note">文字组合，全部 ≥ 4.5:1</span></div>
    ${pairs.map(([n, f, b]) => `<div style="display:flex;align-items:center;height:6.6mm;border-bottom:.2mm solid #d8d1c0;font-size:8pt"><span class="mincho" style="width:16mm;background:${b};color:${f};text-align:center;line-height:5mm">舞台</span><span class="mincho" style="margin-left:4mm;flex:1">${n}</span><span>${f} / ${b}　<b>${ratio(f, b).toFixed(1)}</b></span></div>`).join('')}</div>
  <div class="abs" style="left:148mm;top:136mm;width:133mm"><div class="h3">キラメキ　<span class="note">角色色：只作色块与图形，不作小字</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3mm 4mm">${roles.map(([n, h]) => `<div style="display:flex;align-items:center;gap:3mm"><div style="width:11mm;height:11mm;background:${h};display:flex;align-items:center;justify-content:center">${icon('star', 6.5, '#fff')}</div>
      <div><div class="mincho" style="font-size:9pt;white-space:nowrap">${n}</div><div style="font-size:7.5pt;color:#6B655F">${h}</div></div></div>`).join('')}</div></div>${credit('02', '色彩')}`);

/* 03 type, with the official 舞台少女 ground pattern */
const type = page(C.paper, C.ink, `${head('字体', 'TYPOGRAPHY')}
  <div class="abs mincho" style="left:9mm;top:36mm;font-size:176pt;line-height:1;color:${C.tomato};font-weight:600;transform:scaleX(.82);transform-origin:left;white-space:nowrap">舞台少女</div>
  ${full(`<g stroke="${C.ink}" stroke-width=".22" fill="none">${[18, 66, 114, 162].map(x => `<ellipse cx="${x}" cy="74" rx="4" ry="13"/>`).join('')}
    <path d="M18 61L66 87M18 87L66 61M66 61L114 87M66 87L114 61M114 61L162 87M114 87L162 61"/></g>${[42, 90, 138].map(x => sym('flower', x, 74, 9, C.ink)).join('')}`)}
  <div class="abs mincho v" style="right:17mm;top:32mm;font-size:12pt;letter-spacing:.2em">眩しいから、目をそらさない。</div>
  <div class="abs note" style="right:34mm;top:36mm;width:36mm">汉字是图形主角：明朝体可放大到满版，横向压缩至 80–85%，细线与花可叠在字上。日文一律用日文字形。</div>
  <div class="abs" style="left:16mm;top:112mm;right:16mm;border-top:.3mm solid ${C.ink}"></div>
  ${[['見出し　欧文', 'Jost · 全大写 · 字距 0.45em · A 用倒置的 V', `<div class="cap" style="font-size:21pt">${L('REVUE STARLIGHT')}</div>`],
    ['題字　欧文', 'EB Garamond · 紧字距 · 大小悬殊', `<div class="serif" style="font-size:24pt">STARLIGHT <span style="font-size:13pt">Gatherer</span></div>`],
    ['見出し　和文', 'Noto Serif JP 600 · 字距 0.2em', `<div class="mincho" style="font-size:21pt;font-weight:600;letter-spacing:.2em">再生産・約束・運命</div>`],
    ['台詞', 'Noto Serif JP 300 · 字距 0.3em', `<div class="mincho" style="font-size:13pt;font-weight:300;letter-spacing:.3em">幕が上がる　その前の　静けさ</div>`],
    ['副題', 'EB Garamond Italic 与 Jost Bold 混排', `<div style="font-size:20pt"><span class="it">wi(l)d-screen </span><b>baroque</b></div>`],
  ].map(([role, spec, sample], i) => `<div class="abs" style="left:16mm;right:16mm;top:${115 + i * 15.4}mm;height:15.4mm;border-bottom:.2mm solid #d8d1c0;display:flex;align-items:center">
    <div class="mincho" style="width:36mm;font-size:10pt;color:${C.tomato}">${role}</div><div style="width:138mm">${sample}</div><div class="note">${spec}</div></div>`).join('')}${credit('03', '字体')}`);

/* symbols: two sheets of eight, story-critical motifs first */
const art = (w, h, body, vb = '0 0 100 100') => `<svg viewBox="${vb}" style="width:${w}mm;height:${h}mm">${body}</svg>`;
const GOLD = '#C9A24E', RED = '#C8161D';
// an assets/vector drawing placed as a tile
const drawing = (name, w, h) => { const f = fs.readFileSync(asset('vector/' + name + '.svg'), 'utf8'); return art(w, h, f.slice(f.indexOf('>') + 1, f.lastIndexOf('</svg>')), f.match(/viewBox="([^"]+)"/)[1]); };
const sheetOf = (no, ja, items, pageNo) => page(C.paper, C.ink, `${head(ja, 'SYMBOLS ' + no)}
  ${items.map(([body, name, use], i) => `<div class="abs" style="left:${16 + (i % 4) * 67.6}mm;top:${42 + Math.floor(i / 4) * 78}mm;width:62mm;height:72mm;border-top:.3mm solid ${C.ink}">
    <div class="fit" style="height:54mm;display:flex;align-items:center;justify-content:center;--bg:${C.paper}">${body}</div><div class="mincho" style="font-size:11pt">${name}</div><div class="note">${use}</div></div>`).join('')}
  <div class="abs note" style="left:16mm;bottom:5mm">依官方周边、徽章与标题标识重绘为矢量。</div>
  ${credit(pageNo, '记号')}`);
const symbols = sheetOf('I', '记号　一', [
  [art(34, 34, G.flower(C.tomato)), '舞台少女', '六瓣花。九个一排作分隔。'],
  [art(34, 34, G.star('#4F6FC4')), 'キラメキ', '四角星，尖端为平头。'],
  [art(52, 46, `<path class="core" fill="${C.mark}" d="${Tpath(20, 14, 60)}"/><g stroke="${C.ink}" stroke-width=".5" fill="none"><path d="M20 8H80M20 6v4M80 6v4M86 14V64M84 14h4M84 39h4M84 64h4M37.5 70H62.5M37.5 68v4M62.5 68v4"/></g>${txt(50, 6, '12', 6, C.ink, mid)}${txt(89, 29, '5', 6, C.ink)}${txt(89, 54, '5', 6, C.ink)}${txt(50, 78, '5', 6, C.ink, mid)}`, '0 0 100 82'), 'ポジション・ゼロ', '宽 12 ∶ 高 10；横与竖同为 5。'],
  [art(32, 32, G.tomato(RED)), 'トマト', '糧。官方扁平图标。'],
  [art(40, 40, traced('crown', 0, 0, 100, C.logo), '0 0 100 98.6'), 'タイトルの王冠', '标题中「少女」与「歌劇」之间。'],
  [art(40, 44, `<g fill="none" stroke="#5A4234" stroke-width="2.6"><circle cx="50" cy="25" r="23"/><circle cx="50" cy="54" r="32"/><path d="M26 98L50 25L74 98"/></g>`), '二重の輪の塔', '两圆两线。细线使用，不填色。'],
  [drawing('hairpin-karen', 46, 40), '華恋の髪飾り', '红芯黄边的四瓣皇冠。'],
  [drawing('hairpin-hikari', 40, 46), 'ひかりの髪飾り', '一大一小相连的双星。'],
], '07');
const symbols2 = sheetOf('II', '记号　二', [
  [art(38, 38, G.crest('#2B2B2B')), '聖翔星章', '校章。单色使用。'],
  [art(40, 40, kirin(2, 2, 96, C.ink)), 'キリン', '观众。由位图描为矢量。'],
  [art(30, 48, traced('kirin-card', 0, 0, 100, C.gold), '0 0 100 162'), 'キリン　立像', '周边版造型，作插图。'],
  [art(32, 42, traced('cloak', 0, 0, 100, C.tomato), '0 0 100 136'), '上掛け', '披肩。角色物件。'],
  [logo('atashi-saiseisan', 'width:48mm;height:14mm', C.tomato), 'アタシ再生産', '再生产一幕的专用字标。'],
  [logo('gate-film', 'width:44mm;height:32mm', C.logo), '幕と三つの輪', '官方组合标识。'],
  [art(50, 20, `<g fill="none" stroke="#D9662B" stroke-width="5"><path d="M0 20H100"/>${[18, 50, 82].map(x => `<circle cx="${x}" cy="20" r="13"/>`).join('')}</g>`, '0 0 100 40'), '三つの輪', '横线串起三环，可作分隔。'],
  [art(38, 44, G.tower(C.tomato)), '横纹塔', '向上收窄。作装饰图形。'],
], '08');

/* Tokyo Tower seen from below, restored from the first round */
const tokyo = page(C.night, '#EEE9E0', `
  ${fs.readFileSync(asset('vector/tokyotower.svg'), 'utf8')}
  ${lockup(87.5, 158, 122)}
  <div class="abs mincho v" style="left:12mm;top:158mm;font-size:8.5pt;letter-spacing:.4em">塔の下で待つ</div>
  <div class="abs cap" style="right:16mm;top:192mm;font-size:6.5pt">${L('TOKYO TOWER')}</div>${credit('14', '塔')}`);

/* 06 the tower: stripes and serif title, after the boxed-goods artwork */
const stripes = Array.from({ length: 11 }, (_, i) => { const y = 36 + i * 13.6 + i * i * .28, h = 6.5 + i * .5, a = 7 + i * 4.6, b = a + 3;
  return `<path d="M${72 - a / 2} ${y}h${a}L${72 + b / 2} ${y + h}h${-b}Z" fill="${C.cream}"/>`; }).join('');
const tower = page(C.slate, C.cream, `
  ${full(`${stripes}<g style="--bg:${C.slate}">${sym('star', 72, 20, 22, C.cream)}${sym('flower', 16, 194, 11, C.cream)}${sym('flower', 128, 194, 11, C.cream)}</g>`)}
  <div class="abs serif" style="left:142mm;top:22mm;font-size:20pt">REVUE</div>
  <div class="abs serif" style="left:140mm;top:32mm;font-size:112pt;line-height:.86;letter-spacing:-.01em">STAR<br>LIGHT</div>
  <div class="abs mincho" style="left:142mm;top:108mm;font-size:19pt;letter-spacing:.3em">スタァライト</div>
  <div class="abs mincho" style="left:142mm;top:125mm;font-size:11pt;letter-spacing:.3em;line-height:2.1">あの塔の頂で、<br>もう一度　手をつなぐ。</div>
  <div class="abs it" style="left:142mm;top:152mm;font-size:10pt">And it shall be bestowed upon you, the Star which you have longed for—</div>
  <div class="abs" style="left:142mm;right:14mm;top:172mm;display:flex;align-items:center;font-size:14pt">${[...'POSITION'].map(c => `<span>${c}</span>`).join('<span style="flex:1;border-top:.3mm solid;margin:0 1.2mm"></span>')}</div>
  ${credit('06', '約束')}`);

/* 08 reproduction: isometric T blocks, after the disc-case spine */
const block = (x, y, w) => { const u = w / 12, d = [w * .2, -w * .15];
  const p = [[0, 0], [12, 0], [12, 5], [8.5, 5], [8.5, 10], [3.5, 10], [3.5, 5], [0, 5]].map(([a, b]) => [x + a * u, y + b * u]);
  const sides = p.map((a, i) => { const b = p[(i + 1) % p.length], n = [b[1] - a[1], a[0] - b[0]];
    if (n[0] * d[0] + n[1] * d[1] <= 0) return '';
    return `<path fill="${Math.abs(n[0]) > Math.abs(n[1]) ? C.tomato : C.coral}" d="M${a}L${b}L${b[0] + d[0]},${b[1] + d[1]}L${a[0] + d[0]},${a[1] + d[1]}Z"/>`; }).join('');
  return `<g stroke="${C.tomato}" stroke-width=".35" stroke-linejoin="round">${sides}<path d="M${p.join('L')}Z" fill="${C.paper}"/></g>`; };

let blocks = '';
for (let r = 0; r < 9; r++) for (let c = -2; c < 10; c++) blocks += block(c * 40 + (r % 2) * 20, r * 34 - 40, 27);
const reborn = page(C.paper, C.night, `
  ${full(`<g transform="rotate(-8 148 105)" opacity=".34">${blocks}</g><rect y="72" width="297" height="66" fill="${C.tomato}"/><path d="M0 68H297M0 142H297" stroke="${C.tomato}" stroke-width="1"/>`)}
  ${logo('atashi-saiseisan', 'position:absolute;left:52mm;top:77mm;width:193mm;height:56mm', C.paper)}
  <div class="abs mincho v" style="left:16mm;top:72mm;height:66mm;display:flex;align-items:center;justify-content:center;color:${C.paper};font-size:10.5pt;letter-spacing:.25em">燃やして、また生まれる。</div>
  <div class="abs" style="right:12mm;top:72mm;width:10mm;height:66mm;color:${C.paper}"><div class="cap" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg);font-size:8.5pt">${L('REPRODUCTION')}</div></div>
  ${credit('08', '再生産').replace('z-index:9', 'z-index:9;background:' + C.paper + ';padding:1mm 2mm')}`);

/* nine girls: one giant 九 on night, cut into nine slanted slices 1–9 from left to right; the cutting
   lines run on across the field to a horizontal split, and each colour has its name below */
const K = Math.tan(12 * Math.PI / 180), BASE = 166, LEFT = 56 + 18, W = 22;
// boundaries measured on the glyph so that each colour gets the same area inside it
const CUT = [-60, 100.8, 107.8, 114.7, 122.8, 163.3, 174.5, 184, 209, 360].map((v, i) => (i > 0 && i < 9 ? v + 18 : v));
const edgeAt = (i, y) => CUT[i] + (i > 0 && i < 9 ? (BASE - y) * K : 0);
const glyph = 'x="176" y="158" font-family="ZH" font-weight="900" font-size="184" text-anchor="middle"';
const slices = roles.map(([, c], i) => `<path fill="${c}" d="M${edgeAt(i, 0)} 0L${edgeAt(i + 1, 0) + .2} 0L${edgeAt(i + 1, BASE) + .2} ${BASE}L${edgeAt(i, BASE)} ${BASE}Z"/>`).join('');
const rays = roles.slice(1).map(([, c], i) => `<path d="M${edgeAt(i + 1, 0)} 0L${edgeAt(i + 1, BASE)} ${BASE}" stroke="${c}" stroke-width=".35" opacity=".75"/>`).join('');
const cast = roles.map(([name, c], i) => { const x = LEFT + (i + .5) * W;
  return `<div class="abs" style="left:${x - 9}mm;top:${BASE + 2.5}mm;width:18mm;height:1.6mm;background:${c}"></div>
    <div class="abs mincho v" style="left:${x - 3}mm;top:${BASE + 6}mm;width:6mm;line-height:6mm;font-size:8.8pt;white-space:nowrap;color:${C.cream}">${name.split(' ')[1]}</div>`; }).join('');
const grid = page(C.night, C.cream, `
  ${full(`<clipPath id="kyu"><text ${glyph}>九</text></clipPath>${rays}<g fill="none" stroke="${C.cream}" stroke-width=".8" opacity=".24"><circle cx="39.6" cy="110" r="11"/><circle cx="39.6" cy="124" r="18"/><path d="M${39.6 - (BASE - 110) * K} ${BASE}L39.6 110L${39.6 + (BASE - 110) * K} ${BASE}"/></g><text ${glyph} fill="${C.night}">九</text><g clip-path="url(#kyu)">${slices}</g><path d="M0 ${BASE}H297" stroke="${C.cream}" stroke-width=".3" opacity=".6"/>`)}
  <div class="abs zh v" style="left:16mm;top:15mm;font-size:48pt;font-weight:900;letter-spacing:.08em;line-height:1">九人九色</div>
  <div class="abs mincho v" style="left:38mm;top:92mm;font-size:8pt;letter-spacing:.45em">それぞれの色で、ひとつの舞台。</div>
  ${cast}
  ${credit('09', 'キラメキ')}`);

/* 10 whitespace */
const still = page(C.paper, C.ink, `
  <div class="abs" style="left:0;right:0;top:44mm">${nine('flower', 2.8, C.ink, 1.6)}</div>
  <div class="abs mincho" style="left:0;right:0;top:56mm;text-align:center;font-size:14pt;font-weight:300;letter-spacing:.45em">遠いから　何度でも　手を伸ばす　あの星へ</div>
  <div class="abs" style="left:144.5mm;top:71mm">${icon('t', 8, C.ink)}</div>
  <div class="abs it" style="left:0;right:0;top:84mm;text-align:center;font-size:9pt">Au milieu de la scène, je t'attends.</div>
  ${full(`<path d="M0 148H297" stroke="${C.ink}" stroke-width=".25"/><g stroke="${C.ink}" stroke-width=".15" opacity=".35">${[-260, -170, -95, -30, 30, 95, 170, 260].map(d => `<path d="M${148.5 + d * .28} 148L${148.5 + d} 210"/>`).join('')}</g>
    <path d="M125.6 165H171.4L177.7 176.3H160.7L165.2 196H131.8L136.3 176.3H119.3Z" fill="${C.mark}"/>`)}
  <div class="abs cap" style="left:16mm;bottom:9mm;font-size:8pt">${L('POSITION ZERO')}</div>${credit('10', '静けさ')}`);

/* star tales: flat covers, depth comes only from what overlaps what */
const sleeve = [
  [C.tomato, sym('flower', 0, 0, 1.2, C.paper)], [C.night, sym('star', 0, 0, 1.45, C.cream)], [C.slate, kirin(-.65, -.65, 1.3, C.slate, C.cream)],
  [C.cream, sym('tower', 0, 0, 1.45, C.tomato)], [C.coral, sym('t', 0, 0, 1.25, C.paper)], [C.paper, sym('tomato', 0, 0, 1.1, '#C8161D')], [C.gold, sym('crest', 0, 0, 1.35, C.paper)],
];
// x, y, side, rotation, cover — bottom of the hill first
const hill = [[84, 168, 40, -14, 0], [214, 166, 40, 12, 1], [118, 172, 42, 7, 3], [180, 174, 41, -9, 2], [150, 168, 44, 2, 4],
  [98, 146, 41, 9, 6], [200, 143, 39, -16, 5], [134, 148, 45, -6, 1], [170, 144, 42, 14, 0],
  [116, 122, 40, -17, 2], [186, 119, 38, 8, 3], [151, 124, 46, 5, 6],
  [134, 101, 38, 11, 4], [170, 100, 37, -12, 1]];
const cover1 = ([x, y, a, r, k]) => { const [bg, deco] = sleeve[k]; return `<g transform="translate(${x} ${y}) rotate(${r})">
  <rect x="${-a / 2 + 1.6}" y="${-a / 2 + 2}" width="${a}" height="${a}" fill="#0B3A55" opacity=".2"/><rect x="${-a / 2}" y="${-a / 2}" width="${a}" height="${a}" fill="${C.paper}"/>
  <g transform="scale(${a / 2 - 1.3})" style="--bg:${bg}"><rect x="-1" y="-1" width="2" height="2" fill="${bg}"/>${deco}</g></g>`; };
const big = ([ch, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><text y="17.5" font-family="Jost" font-weight="600" font-size="50" text-anchor="middle" fill="#fff"${ch === 'A' ? ' transform="rotate(180)"' : ''}>${ch === 'A' ? 'V' : ch}</text></g>`;
const behind = [['S', 55, 126, -15], ['A', 116, 66, -10], ['R', 188, 72, 12], ['I', 242, 143, 14], ['T', 56, 171, -12]];
const front = [['T', 81, 88, -16], ['L', 223, 104, 18], ['G', 188, 185, 8], ['H', 121, 189, -5]];
// tomato from above: round shoulders, calyx in the middle
const topTomato = (cx, cy, r) => `<g transform="translate(${cx} ${cy}) scale(${r / 50})">
  <circle cx="5" cy="7" r="50" fill="#0B3A55" opacity=".2"/><circle r="50" fill="#DD2A1B"/>
  <path d="M49 -10A50 50 0 0 1 -10 49C20 40 42 20 49 -10Z" fill="#A81712"/>
  <g stroke="#B81D12" stroke-width="2.5" fill="none" stroke-linecap="round">${[20, 92, 164, 236, 308].map(a => `<path d="M0 -14Q5 -30 0 -44" transform="rotate(${a})"/>`).join('')}</g>
  <ellipse cx="-24" cy="-25" rx="13" ry="7" fill="#FF8A72" transform="rotate(-45 -24 -25)"/>
  <path d="${'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - 1.2, k = i % 2 ? 6 : 25 + (i % 4) * 2; return [Math.cos(a) * k, Math.sin(a) * k].map(v => v.toFixed(1)); }).join('L') + 'Z'}" fill="#2F6B3A" stroke="#2F6B3A" stroke-width="3" stroke-linejoin="round"/>
  <circle r="6" fill="#1F4A28"/></g>`;
const tales = page(C.sky, '#fff', `
  ${full(`<g transform="translate(0 -21)">${behind.map(big).join('')}${hill.map(cover1).join('')}
    ${topTomato(152, 108, 23)}${front.map(big).join('')}</g>`)}
  <div class="abs cap" style="left:14mm;top:12mm;font-size:8pt">${L('STAR TALES')}</div>${credit('11', '物語')}`);

/* ---------- assemble ---------- */
const spec = require('./pages')({ C, G, icon, sym, nine, logo, traced, L, page, head, credit, full, txt, Tpath, kirin, ratio, mid },
  { tower, tokyo, reborn, grid, still, tales });
const renumber = (html, n) => html.replace(/(©Project Revue Starlight　)\d\d/, (m, p) => p + String(n).padStart(2, '0'));
const pages = [cover, colour, spec.colourRules, spec.themes, type, spec.typeScale, symbols, symbols2, spec.icons, spec.logoUse,
  spec.layout, spec.compositions, spec.components, spec.donts, tokyo, tales, reborn, tower, still, grid]
  .map((p, i) => renumber(typeof p === 'function' ? p(String(i + 1).padStart(2, '0')) : p, i + 1));
const font = (f, file, style = 'normal') => `@font-face{font-family:'${f}';src:url('../assets/fonts/${file}');font-weight:100 900;font-style:${style}}`;
const html = `<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>Revue Starlight Visual Identity — Specimen</title><style>
${font('Jost', 'Jost.ttf')}${font('ZH', 'NotoSerifSC.ttf')}${font('JP', 'NotoSerifJP.ttf')}${font('SC', 'NotoSansSC.ttf')}${font('Gara', 'EBGaramond-Italic.ttf', 'italic')}${font('Gara', 'EBGaramond.ttf')}
@page{size:297mm 210mm;margin:0}
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Jost,'SC',sans-serif}
section{width:297mm;height:210mm;position:relative;overflow:hidden;background:var(--bg);break-after:page}
.zh{font-family:'ZH',serif}.abs{position:absolute}.mincho{font-family:'JP',serif}.serif{font-family:Gara,serif}.it{font-family:Gara,serif;font-style:italic}.v{writing-mode:vertical-rl}
.cap{--ls:.45em;letter-spacing:.45em;text-transform:uppercase;white-space:nowrap}
.note{font-family:'SC',sans-serif;font-size:7.8pt;line-height:1.6;font-weight:300}
.h3{font-family:'JP';font-size:11pt;margin-bottom:3mm}
.lam{display:inline-block;font-style:normal;line-height:normal;letter-spacing:0;margin-right:var(--ls,.45em);transform:rotate(180deg);transform-origin:50% .72em}.lam::before{content:"V"}
.sec{width:297mm;height:210mm;position:relative;overflow:hidden;background:var(--bg)}
@media screen{body{width:1123px;display:flex;flex-wrap:wrap}section{zoom:.5}}
</style><body>${pages.join('')}<script>
document.fonts.ready.then(() => document.querySelectorAll('.fit > svg').forEach(el => {
  const all = el.getBBox(), c = (el.querySelector('.core') || el).getBBox(), pad = Math.max(all.width, all.height) * .03;
  const k = Math.min(34 / Math.sqrt(c.width * c.height), 48 / c.width, 44 / c.height);      // mm per drawing unit
  el.setAttribute('viewBox', [all.x - pad, all.y - pad, all.width + 2 * pad, all.height + 2 * pad].join(' '));
  el.style.width = (all.width + 2 * pad) * k + 'mm'; el.style.height = (all.height + 2 * pad) * k + 'mm';
}));
</script></body></html>`;

const out = f => path.join(dir, '../build', f), pdf = path.join(dir, '../release/RevueStarlight-Design-Spec.pdf');
fs.mkdirSync(path.join(dir, '../build'), { recursive: true });
fs.writeFileSync(out('specimen.html'), html);
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url = require('url').pathToFileURL(out('specimen.html')).href;
const tmp = path.join(os.tmpdir(), 'spec-edge');
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
let runs = 0;
function run(target, a) {
  fs.rmSync(target, { force: true });
  execFileSync(edge, ['--headless', '--disable-gpu', '--user-data-dir=' + tmp + '-' + process.pid + '-' + runs++, '--virtual-time-budget=20000', ...a, url], { stdio: 'ignore' });
  for (let i = 0, last = -1; i < 240; i++, sleep(500)) {          // Edge may return before the file is written
    const n = fs.existsSync(target) ? fs.statSync(target).size : -2;
    if (n > 0 && n === last) return;
    last = n;
  }
  throw new Error('not written: ' + target);
}
run(pdf, ['--print-to-pdf=' + pdf, '--no-pdf-header-footer']);
run(out('preview.png'), ['--screenshot=' + out('preview.png'), '--window-size=1123,' + Math.ceil(pages.length / 2) * 397, '--hide-scrollbars']);
console.log('pdf', (fs.statSync(pdf).size / 1024 | 0) + 'KB');
