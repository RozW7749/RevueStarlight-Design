// Specification pages (rules for theme development). Also writes spec/tokens.json.
const fs = require('fs'), path = require('path');
module.exports = (h, posters) => {
  const { C, G, icon, sym, nine, logo, traced, L, page, head, credit, full, txt, Tpath, kirin, ratio, mid } = h;
  const col = i => 16 + i * 22.4, span = n => n * 22.4 - 4;
  const at = (x, y, w, body, extra = '') => `<div class="abs" style="left:${x}mm;top:${y}mm;width:${w}mm;${extra}">${body}</div>`;
  const sheet = (ja, en, body) => (n => page(C.paper, C.ink, `${head(ja, en)}${body}${credit(n, ja)}`));

  const tokens = {
    color: {
      light: { bg: C.paper, surface: '#EFE9DC', text: C.ink, textMuted: '#6B655F', brand: C.tomato, onBrand: '#FFFFFF', brandText: '#B3121B', link: '#1F7264',
        hover: '#E7E0CF', selected: '#F3D9D3', border: '#CFC8B8', success: '#1F7264', warning: '#8A5A00', error: '#B3121B', disabled: '#A8A199' },
      dark: { bg: C.night, surface: '#142B38', text: '#EEE9E0', textMuted: '#93A3AD', brand: C.tomato, onBrand: '#FFFFFF', brandText: '#FF6B6B', link: C.sky,
        hover: '#1A3443', selected: '#3A2530', border: '#2E4652', success: '#61BF99', warning: '#FDD162', error: '#FF6B6B', disabled: '#5B6E79' },
    },
    positionZero: { color: C.mark, width: 12, height: 10, bar: 5, stem: 5 },
    fontSize: { caption: 11, body: 13, emphasis: 15, subtitle: 18, title: 24, display: 32, hero: 48 },
    lineHeight: { body: 1.6, title: 1.25, display: 1.1 },
    space: [4, 8, 12, 16, 24, 32, 48, 64],
    stroke: { ui: 1, activeMark: 8 },
    stroke: { ui: 1, focus: 2, activeMark: 8 },
    radius: 0,
    font: { ui: "'Segoe UI', 'Microsoft YaHei UI', 'Yu Gothic UI', sans-serif", display: "Jost, sans-serif", mincho: "'Noto Serif JP', serif", serif: "'EB Garamond', serif", code: "'Cascadia Code', Consolas, monospace" },
  };
  const textKeys = ['text', 'textMuted', 'brandText', 'link', 'success', 'warning', 'error'];
  for (const [theme, t] of Object.entries(tokens.color)) {
    for (const k of textKeys) for (const bg of ['bg', 'surface']) if (ratio(t[k], t[bg]) < 4.5) throw new Error(`${theme} ${k} on ${bg}: ${ratio(t[k], t[bg]).toFixed(2)}`);
    if (ratio(t.onBrand, t.brand) < 4.5) throw new Error(theme + ' onBrand');
  }
  fs.writeFileSync(path.join(__dirname, '../release/tokens.json'), JSON.stringify(tokens, null, 2));

  /* colour rules */
  const combos = [['舞台紅', C.tomato, '#FFFFFF', '#FFFFFF', '封面、宣言、主按钮'], ['紙', C.paper, C.ink, C.tomato, '规范、正文、浅色界面'], ['夜', C.night, C.cream, C.gold, '观众、徽章、深色界面'],
    ['鈍青', C.slate, C.cream, C.cream, '塔、约定：单色处理'], ['珊瑚', C.coral, C.paper, C.tomato, '红场的明亮变奏'], ['空', C.sky, '#FFFFFF', C.tomato, '轻快的物语场景']];
  const colourRules = sheet('配色', 'COLOUR RULES', `
    ${combos.map(([ja, bg, fg, accent, use], i) => at(col((i % 3) * 4), 38 + Math.floor(i / 3) * 62, span(4), `
      <div style="height:46mm;background:${bg};position:relative;${bg === C.paper ? 'box-shadow:inset 0 0 0 .3mm #cfc8b8;' : ''}">
        <div class="mincho" style="position:absolute;left:6mm;top:6mm;font-size:20pt;color:${fg}">${ja}</div>
        <div class="cap" style="position:absolute;left:6mm;bottom:6mm;font-size:8pt;color:${fg}">${L('STARLIGHT')}</div>
        <svg viewBox="0 0 100 100" style="position:absolute;right:8mm;top:12mm;width:22mm;height:22mm"><path fill="${accent}" d="${Tpath(0, 8, 100)}"/></svg></div>
      <div class="note" style="margin-top:2mm">场 ${bg}　字 ${fg}　强调 ${accent}<br>${use}</div>`)).join('')}
    ${at(col(0), 165, span(8), `<div class="h3">面積の比率</div><div style="display:flex;height:12mm;font-size:8pt"><div style="width:70%;background:${C.tomato};color:#fff;padding:3.5mm 3mm" class="mincho">色場 70</div><div style="width:25%;background:${C.cream};padding:3.5mm 3mm" class="mincho">文字 25</div><div style="width:5%;background:${C.night}"></div></div><div class="note" style="margin-top:1.5mm">强调色约占 5%，只用在最需要被看到的一处。色场决定情绪，强调色决定视线。</div>`)}
    ${at(col(8), 165, span(4), `<div class="h3">例外</div><div class="note">九人九色：九个角色色同时出现。<br>物語：堆叠的唱片使用多色封面。<br>两者都只用于海报，不进入界面。<br>除此之外只用上面六组搭配。</div>`)}`);

  /* theme tokens */
  const rows = [['bg', '页面底色'], ['surface', '面板'], ['text', '正文'], ['textMuted', '次要文字'], ['brand', '主操作底色'], ['brandText', '强调文字'], ['link', '链接'], ['hover', '悬停'], ['selected', '选中'], ['border', '分隔线'], ['success', '成功'], ['warning', '警告'], ['error', '错误'], ['disabled', '禁用']];
  const column = (x, title, t) => at(x, 36, span(6), `<div style="background:${t.bg};color:${t.text};padding:4mm 5mm;box-shadow:inset 0 0 0 .3mm ${t.border}">
      <div class="mincho" style="font-size:13pt;margin-bottom:2mm">${title}</div>
      ${rows.map(([k, zh]) => `<div style="display:flex;align-items:center;height:9.8mm;border-top:.2mm solid ${t.border};font-size:8pt"><span style="width:9mm;height:6.4mm;background:${t[k]};box-shadow:inset 0 0 0 .2mm ${t.border}"></span>
        <span class="note" style="width:20mm;margin-left:3mm;font-size:8pt">${zh}</span><span style="width:26mm">${k}</span><span style="width:20mm">${t[k]}</span>
        <span style="flex:1;text-align:right;${textKeys.includes(k) ? `color:${t[k]}` : ''}">${textKeys.includes(k) ? '舞台　' + ratio(t[k], t.bg).toFixed(1) : ''}</span></div>`).join('')}</div>`);
  const themes = sheet('两个舞台', 'THEMES', `${column(col(0), '紙　— light', tokens.color.light)}${column(col(6), '夜　— dark', tokens.color.dark)}<div class="abs note" style="left:16mm;bottom:5mm">两套主题使用同一套名称；文字色在底色与面板上都 ≥ 4.5 : 1（禁用态除外）。</div>`);

  /* type scale: rows are spaced by equal white space, not by equal row height */
  const fam = { display: 'font-family:Jost;letter-spacing:.3em', mincho: "font-family:'JP';letter-spacing:.15em", ui: "font-family:Jost,'SC',sans-serif" };
  const row = ([name, px, f, s, font]) => `<div style="display:flex;align-items:center;margin-bottom:5mm"><span class="note" style="width:34mm">${name}　${px}px</span><span style="${fam[f]};font-size:${px}px;white-space:nowrap;line-height:1">${s}</span><span class="note" style="margin-left:auto">${font}</span></div>`;
  const group = (t, hint) => `<div style="margin-bottom:6mm"><span class="zh" style="font-size:12pt;color:${C.tomato}">${t}</span><span class="note" style="margin-left:4mm">${hint}</span></div>`;
  const side = [['行高', '正文 1.6<br>标题 1.25<br>大字 1.1'], ['字距', '宽字距只用于 18px 以上的标题与欧文大写。中文、日文界面文字不加字距。'], ['混排', '同一行内，日文用日文字形；欧文与和文之间空四分之一字。'], ['单位', '界面用像素，海报用磅。']];
  const typeScale = sheet('字号层级', 'TYPE SCALE', `
    ${at(col(0), 42, span(8), group('标题', '规范字体') + [['hero', 48, 'display', 'STARLIGHT', 'Jost'], ['display', 32, 'mincho', '舞台少女', 'Noto Serif JP'], ['title', 24, 'mincho', '再生産の時間', 'Noto Serif JP']].map(row).join('')
      + '<div style="height:7mm"></div>' + group('界面', '实际跟随操作系统字体；此处以 Jost 与思源黑体示意')
      + [['subtitle', 18, 'ui', '设置　Settings　設定', ''], ['emphasis', 15, 'ui', '打开文件夹　Open Folder', ''], ['body', 13, 'ui', '界面文字跟随系统语言。Open a new window.', ''], ['caption', 11, 'ui', '最后保存于 2 分钟前　Saved 2 minutes ago', '']].map(row).join(''))}
    ${at(col(9), 42, span(3), side.map(([t, b]) => `<div class="zh" style="font-size:11pt;margin-bottom:1.5mm">${t}</div><div class="note" style="margin-bottom:8mm">${b}</div>`).join(''))}
    ${at(col(0), 158, span(12), `<div class="zh" style="font-size:12pt;color:${C.tomato}">海报只分三级</div>`)}
    ${[['巨字　96pt', 0, 4, '<div class="mincho" style="font-size:54pt;line-height:1;white-space:nowrap;font-weight:600;color:' + C.tomato + '">舞台少女</div>'],
      ['标题　18pt', 5, 3, '<div class="mincho" style="font-size:18pt;letter-spacing:.2em;padding-top:9mm">再生産の時間</div>'],
      ['小字　7–9pt', 9, 3, '<div class="mincho" style="font-size:8pt;letter-spacing:.35em;line-height:2.2;padding-top:6mm">幕が上がる　その前の静けさ。<br>第九十九回　聖翔祭</div>']]
      .map(([label, c, n, body]) => at(col(c), 168, span(n), `<div style="height:24mm">${body}</div><div class="note">${label}</div>`)).join('')}`);

  /* layout: grid, spacing, lines, corners */
  const layout = sheet('网格与线条', 'GRID, SPACING, LINES', `
    ${at(col(0), 40, span(7), `<div class="h3">十二欄</div><svg viewBox="0 0 297 210" style="width:${span(7)}mm;height:${span(7) * 210 / 297}mm;box-shadow:0 0 0 .3mm ${C.ink}">${Array.from({ length: 12 }, (_, i) => `<rect x="${col(i)}" y="16" width="18.4" height="178" fill="${C.coral}" opacity=".18"/>`).join('')}
      <rect x="16" y="16" width="264.8" height="178" fill="none" stroke="${C.tomato}" stroke-width=".6"/><path d="M148.4 0V210" stroke="${C.tomato}" stroke-width=".6" stroke-dasharray="4 3"/>
      ${txt(152, 11, '中軸', 8, C.tomato, 'font-family="JP"')}${txt(18, 204, '页脚区：出处与页码', 7, C.tomato, 'font-family="JP"')}</svg>
      <div class="note" style="margin-top:3mm">A4 横版，四边 16mm；栏距 4mm，栏宽 18.4mm。<br>正文与图形对齐栏线；标题左对齐第 1 栏；页脚固定在下边距内。</div>`)}
    ${at(col(7), 40, span(5), `<div class="h3">間隔の段階</div>${tokens.space.map(s => `<div style="display:flex;align-items:center;height:7.6mm;font-size:8pt;border-bottom:.2mm solid #d8d1c0"><span style="width:${span(1) + 4}mm">${s}px</span><span style="width:${s}px;height:4.4mm;background:${C.tomato}"></span></div>`).join('')}<div class="note" style="margin-top:2mm">界面以 4px 为基本单位。组内 4–12，组间 16–32，版块 48–64。</div>`)}
    ${at(col(7), 128, span(3), `<div class="h3">線</div>${[['1px　分隔、线框', 1], ['2px　焦点框', 2], ['8px　选中标记', 8]].map(([n, w]) => `<div style="margin-bottom:4mm"><div style="height:${w}px;background:${C.ink}"></div><div class="note">${n}</div></div>`).join('')}<div class="note">印刷 0.25 / 0.5mm。</div>`)}
    ${at(col(10), 128, span(2), `<div class="h3">角</div><div style="width:${span(2)}mm;height:18mm;border:.4mm solid ${C.ink}"></div><div style="width:12mm;height:12mm;border-radius:50%;border:.4mm solid ${C.ink};margin-top:4mm"></div><div class="note" style="margin-top:3mm">半径 0。徽章与圆点为正圆。</div>`)}`);

  /* compositions, shown with the actual posters */
  const thumb = html => `<div style="width:${span(4)}mm;height:${span(4) * 210 / 297}mm;overflow:hidden"><div style="width:297mm;height:210mm;transform:scale(${span(4) / 297});transform-origin:0 0">${html.replace(/<div class="abs" style="right:12mm;bottom:6mm[^>]*>[\s\S]*?<\/div>/, '').replace('<section', '<div class="sec"').replace(/<\/section>$/, '</div>')}</div></div>`;
  const kinds = [['tokyo', '仰視と放射', '自下而上的结构向中心收束，题字压在下缘。'], ['tales', '中央集積', '杂而不乱的堆叠，文字前后穿插。'], ['reborn', '紋様と帯', '淡纹样铺满，中央色带放字标。'], ['tower', '左右分割', '图形占一侧，题字占另一侧。'], ['still', '余白と地平', '大面积留白，只在下方给一个落点。'], ['grid', '巨字と分割', '一组巨大的字作主体，多色只在字内切分。']];
  const compositions = sheet('构图类型', 'COMPOSITION', kinds.map(([k, name, use], i) => at(col((i % 3) * 4), 40 + Math.floor(i / 3) * 78, span(4),
    `${thumb(posters[k])}<div class="mincho" style="font-size:11pt;margin-top:2mm">${name}</div><div class="note">${use}</div>`)).join('') + '<div class="abs note" style="left:16mm;bottom:5mm">每张海报只用其中一种骨架。</div>');

  /* icons and their smallest sizes */
  const icons = [['flower', '舞台少女', 12], ['star', 'キラメキ', 12], ['t', '定位', 12], ['tomato', 'トマト', 16], ['tower', '塔', 24], ['crest', '星章', 32], ['kirin', 'キリン', 48]];
  const draw = (k, px, ink) => `<svg viewBox="0 0 100 100" style="width:${px}px;height:${px}px">${k === 'kirin' ? kirin(0, 0, 100, ink) : G[k](k === 'tomato' ? '#C8161D' : ink)}</svg>`;
  const iconPage = sheet('图标', 'ICONS', `
    ${at(col(0), 40, span(4), `<div class="h3">格子　24 × 24</div><svg viewBox="0 0 24 24" style="width:${span(4)}mm;height:${span(4)}mm;box-shadow:0 0 0 .2mm #d8d1c0">${Array.from({ length: 25 }, (_, i) => `<path d="M${i} 0V24M0 ${i}H24" stroke="#d8d1c0" stroke-width=".05"/>`).join('')}<rect x="2" y="2" width="20" height="20" fill="none" stroke="${C.tomato}" stroke-width=".12"/>${sym('star', 12, 12, 20, C.ink)}</svg>
      <div class="note" style="margin-top:3mm">实心、单色（番茄除外），细节越多最小尺寸越大。<br>四周留 2 格，图形画在 20 × 20 内。<br>线框图标的线宽为 2 格。</div>`)}
    ${at(col(5), 40, span(7), `<div class="h3">最小寸法</div><div style="display:grid;grid-template-columns:28mm repeat(5,1fr) 16mm;align-items:center;justify-items:center;font-size:8pt">
      <span></span>${[12, 16, 24, 32, 48].map(p => `<span style="padding-bottom:2mm">${p}px</span>`).join('')}<span style="padding-bottom:2mm">下限</span>
      ${icons.map(([k, n, min]) => `<span class="mincho" style="justify-self:stretch;height:17.5mm;display:flex;align-items:center;border-top:.2mm solid #d8d1c0">${n}</span>${[12, 16, 24, 32, 48].map(p => `<span style="justify-self:stretch;height:17.5mm;display:flex;align-items:center;justify-content:center;border-top:.2mm solid #d8d1c0"><span style="display:flex;opacity:${p < min ? .22 : 1}">${draw(k, Math.min(p, 40), C.ink)}</span></span>`).join('')}<span style="justify-self:stretch;height:17.5mm;display:flex;align-items:center;justify-content:flex-end;border-top:.2mm solid #d8d1c0">${min}px</span>`).join('')}</div>
      <div class="note" style="margin-top:2mm">浅色表示低于下限，不要使用。</div>`)}`);

  /* logo usage */
  const box = (i, bg, colour, label) => at(col(i), 40, span(4), `<div style="height:42mm;background:${bg};display:flex;align-items:center;justify-content:center;${bg === C.paper ? 'box-shadow:inset 0 0 0 .3mm #cfc8b8' : ''}">${logo('logo-stacked', 'width:66mm;height:18mm', colour)}</div><div class="note">${label}</div>`);
  const rule = (i, y, n, title, body) => at(col(i), y, span(n), `<div class="h3" style="border-top:.3mm solid ${C.ink};padding-top:2mm;margin-bottom:3mm">${title}</div>${body}`);
  const logoUse = sheet('标志用法', 'LOGO', `
    ${box(0, C.paper, C.logo, 'ロゴ紅 × 紙')}${box(4, C.tomato, '#FFFFFF', '白 × 舞台紅')}${box(8, C.night, C.cream, '生成 × 夜')}
    ${rule(0, 96, 6, '余白', `<div style="height:34mm;display:flex;align-items:center;justify-content:center;background:#F5DCD6"><div style="outline:.3mm dashed ${C.tomato};padding:1mm">${logo('logo-stacked', 'width:60mm;height:16mm', C.logo)}</div></div><div class="note" style="margin-top:2mm">四周至少留出 H（「少女」二字的高度），其中不放其他元素。标识不拉伸、不描边、不加效果。</div>`)}
    ${rule(6, 96, 6, '最小寸法', `<div style="height:34mm;display:flex;gap:14mm;align-items:center">${logo('logo-stacked', 'width:40mm;height:11mm', C.ink)}${logo('mark-theatre', 'width:12mm;height:6mm', C.ink)}</div><div class="note" style="margin-top:2mm">日文 logo 宽 ≥ 40mm（界面 200px）；蝴蝶结徽标宽 ≥ 12mm（界面 64px）。</div>`)}
    ${rule(0, 148, 6, '王冠の位置', `<div style="height:26mm;background:${C.tomato};display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 120 22" style="width:110mm;height:20mm">${txt(30, 14, '少　女', 9, '#fff', mid + ' font-family="JP" font-weight="700"')}${traced('crown', 52.5, 3.6, 15, '#fff')}${txt(90, 14, '歌　劇', 9, '#fff', mid + ' font-family="JP" font-weight="700"')}</svg></div><div class="note" style="margin-top:2mm">居于「少女」与「歌劇」正中，宽约为汉字高度的 1.7 倍。</div>`)}
    ${rule(6, 148, 6, '組み合わせ', `<div style="height:26mm;display:flex;gap:14mm;align-items:center">${logo('gate-film', 'width:28mm;height:22mm', C.ink)}${logo('mark-theatre', 'width:36mm;height:18mm', C.ink)}</div><div class="note" style="margin-top:2mm">幕与三环用于章节与片尾；蝴蝶结单独用于顶部色带居中处。</div>`)}`);

  /* components */
  const kit = (x, t, title) => {
    const btn = (label, bg, fg, border, extra = '') => `<div style="width:21mm;height:8mm;background:${bg};color:${fg};border:1px solid ${border};display:flex;align-items:center;justify-content:center;font-size:8.5pt;${extra}">${label}</div>`;
    const row = (n, body) => `<div style="margin-bottom:4.5mm"><div style="font-size:7.5pt;color:${t.textMuted};margin-bottom:1.2mm">${n}</div><div style="display:flex;gap:2.6mm;align-items:flex-start">${body}</div></div>`;
    const state = (s, el) => `<div>${el}<div style="font-size:6.8pt;text-align:center;color:${t.textMuted};margin-top:.8mm">${s}</div></div>`;
    return at(x, 34, span(6), `<div style="background:${t.bg};color:${t.text};padding:4mm 5mm;height:164mm;box-shadow:inset 0 0 0 .3mm ${t.border};font-family:'Segoe UI','Microsoft YaHei UI',sans-serif">
      <div class="mincho" style="font-size:12pt;margin-bottom:3mm">${title}</div>
      ${row('主按钮　悬停 #A51813 · 按下 #87130F', state('默认', btn('保存', t.brand, t.onBrand, t.brand)) + state('悬停', btn('保存', '#A51813', t.onBrand, '#A51813')) + state('按下', btn('保存', '#87130F', t.onBrand, '#87130F')) + state('焦点', btn('保存', t.brand, t.onBrand, t.brand, `outline:2px solid ${t.brandText};outline-offset:2px`)) + state('禁用', btn('保存', t.surface, t.disabled, t.border)))}
      ${row('次按钮　状态靠色面与线区分，不靠阴影', state('默认', btn('取消', 'transparent', t.text, t.text)) + state('悬停', btn('取消', t.hover, t.text, t.text)) + state('按下', btn('取消', t.selected, t.text, t.text)) + state('焦点', btn('取消', 'transparent', t.text, t.text, `outline:2px solid ${t.brandText};outline-offset:2px`)) + state('禁用', btn('取消', 'transparent', t.disabled, t.border)))}
      ${row('标签页：当前页下方一个 T', ['说明', '设置', '终端'].map((n, i) => `<div style="width:30mm;text-align:center;background:${i ? t.surface : t.bg};color:${i ? t.textMuted : t.text};padding:2mm 0 1mm;font-size:8.5pt;border-bottom:1px solid ${t.border}">${n}<div style="height:2.6mm;margin-top:.8mm">${i ? '' : icon('t', 2.6, C.mark)}</div></div>`).join(''))}
      ${row('列表', `<div style="width:112mm">${[['README.md', 'transparent', t.text], ['悬停中的项目', t.hover, t.text], ['选中的项目', t.selected, t.text]].map(([n, bg, fg], i) => `<div style="height:7mm;background:${bg};color:${fg};display:flex;align-items:center;gap:2.5mm;padding:0 2.5mm;font-size:8.5pt;${i === 2 ? `box-shadow:inset 3px 0 0 ${t.brand}` : ''}">${icon('star', 3, i === 2 ? t.brandText : t.textMuted)}${n}</div>`).join('')}</div>`)}
      ${row('输入框与开关', `<div style="width:56mm;height:8mm;background:${t.surface};border:1px solid ${t.border};font-size:8.5pt;color:${t.textMuted};padding:1.6mm 2.5mm">搜索…</div><div style="width:13mm;height:7mm;background:${t.brand};position:relative"><div style="position:absolute;right:1mm;top:1mm;width:5mm;height:5mm;background:${t.onBrand}"></div></div><div style="width:13mm;height:7mm;border:1px solid ${t.textMuted};position:relative"><div style="position:absolute;left:1mm;top:1mm;width:4.6mm;height:4.6mm;background:${t.textMuted}"></div></div>`)}
      ${row('状态', [['success', '已保存'], ['warning', '未提交'], ['error', '构建失败'], ['link', '查看详情']].map(([k, n]) => `<div style="display:flex;align-items:center;gap:1.5mm;font-size:8.5pt;color:${t[k]};margin-right:3mm"><span style="width:2.6mm;height:2.6mm;border-radius:50%;background:currentColor"></span>${n}</div>`).join(''))}</div>`);
  };
  const components = sheet('组件与状态', 'COMPONENTS', `${kit(col(0), tokens.color.light, '紙')}${kit(col(6), tokens.color.dark, '夜')}`);

  /* don'ts */
  const svg = body => `<svg viewBox="0 0 100 70" style="width:58mm;height:41mm">${body}</svg>`;
  const five = `<g fill="${C.tomato}">${[0, 72, 144, 216, 288].map(a => `<circle cx="50" cy="19" r="13" transform="rotate(${a} 50 35)"/>`).join('')}<circle cx="50" cy="35" r="14"/></g>`;
  const bad = [
    ['一个画面两个色场', svg(`<rect width="50" height="70" fill="${C.tomato}"/><rect x="50" width="50" height="70" fill="${C.sky}"/>`)],
    ['渐变、投影、发光', svg(`<defs><linearGradient id="bad-g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${C.coral}"/><stop offset="1" stop-color="#7A3FA0"/></linearGradient><filter id="bad-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs><rect x="20" y="24" width="62" height="40" fill="#000" opacity=".4" filter="url(#bad-b)"/><rect x="18" y="10" width="62" height="40" fill="url(#bad-g)"/>`)],
    ['浅角色色当正文字色（看不清）', `<div class="mincho" style="width:58mm;height:41mm;background:${C.paper};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3mm;font-size:10pt;font-weight:600">${[['#95CAEE', '星見純那のキラメキ'], ['#FDD162', '大場ななのキラメキ'], ['#CBC6CC', '天堂真矢のキラメキ']].map(([c, s]) => `<div style="color:${c}">${s}</div>`).join('')}</div>`],
    ['拉伸或压扁 logo', `<div style="height:41mm;display:flex;align-items:center;justify-content:center"><div style="transform:scale(.55,1.7)">${logo('logo-stacked', 'width:50mm;height:14mm', C.logo)}</div></div>`],
    ['给 logo 换别的颜色', `<div style="height:41mm;display:flex;align-items:center;justify-content:center">${logo('logo-stacked', 'width:52mm;height:15mm', C.teal)}</div>`],
    ['细长的 T（比例错误）', svg(`<path fill="${C.mark}" d="M30 10H70V20H55V62H45V20H30Z"/>`)],
    ['五瓣花（应为六瓣带孔）', svg(five)],
    ['中文界面文字加宽字距', `<div style="height:41mm;display:flex;align-items:center;justify-content:center;font-family:'SC';font-size:10pt;letter-spacing:.6em;white-space:nowrap">打开最近的文件</div>`],
  ];
  const donts = sheet('禁用做法', "DON'T", bad.map(([name, art], i) => at(col((i % 4) * 3), 40 + Math.floor(i / 4) * 76, span(3), `
    <div style="height:60mm;background:#fff;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden">${art}
      <svg viewBox="0 0 10 10" style="position:absolute;left:3mm;top:3mm;width:6mm;height:6mm"><path d="M1 1L9 9M9 1L1 9" stroke="${C.tomato}" stroke-width="1.6"/></svg></div>
    <div class="note" style="margin-top:2mm;font-size:8.5pt">${name}</div>`)).join(''));

  return { colourRules, themes, typeScale, icons: iconPage, layout, compositions, logoUse, components, donts };
};
