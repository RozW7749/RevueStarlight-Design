// 颜色、记号与系统小图标。画布单位 = dp（360×800，输出时 ×2 = 720×1600）
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), asset = f => path.join(root, 'assets', f);

// 颜色与记号的绘制函数直接取自规范生成脚本，保证两边一致
const spec = fs.readFileSync(path.join(root, 'src/build.js'), 'utf8');
const part = spec.slice(spec.indexOf('const C = {'), spec.indexOf('const icon = (k'));
const { C, G } = new Function('fs', 'asset', part + ';return {C,G};')(fs, asset);

const svg = (w, h, body, style = '', vb) => `<svg viewBox="${vb || `0 0 ${w} ${h}`}" width="${w}" height="${h}" style="display:block;${style}">${body}</svg>`;
const sym = (k, size, c, style = '') => svg(size, size, G[k](c), 'flex:none;' + style, '0 0 100 100');
const nine = (size, c, gap) => `<div style="display:flex;gap:${gap}px;justify-content:center">${Array.from({ length: 9 }, () => sym('flower', size, c)).join('')}</div>`;

/* 系统小图标，24 格，线宽 2 */
const s = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/>`;
const f = d => `<path d="${d}" fill="currentColor"/>`;
const o = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="2"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
const U = {
  wifi: f('M12 20L1.5 8.5C7.5 3 16.5 3 22.5 8.5Z'),
  signal: f('M3 21V16h3v5zM8 21V12h3v9zM13 21V8h3v13zM18 21V3h3v18z'),
  bt: s('M6 7L18 17L12 22V2L18 7L6 17'),
  data: s('M8 21V4M3 9L8 4L13 9M16 3v17M11 15l5 5l5-5'),
  plane: f('M11 2h2l1 7l8 5v2l-8-2l-1 6l3 2v1l-4-1l-4 1v-1l3-2l-1-6l-8 2v-2l8-5z'),
  torch: f('M7 2h10v4l-3 4v12h-4V10L7 6z'),
  mute: f('M12 3a6 6 0 016 6v6l3 3v1H3v-1l3-3V9a6 6 0 016-6zM9.5 20h5v2h-5z') + `<path d="M3 3l18 18" stroke="currentColor" stroke-width="2.5"/>`,
  bell: f('M12 3a6 6 0 016 6v6l3 3v1H3v-1l3-3V9a6 6 0 016-6zM9.5 20h5v2h-5z'),
  rotate: s('M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5') + f('M20 3v6h-6zM4 21v-6h6z'),
  location: s('M12 22L5.5 12.5a7.5 7.5 0 1113 0z') + dot(12, 9, 2.5),
  moon: f('M13 2a10 10 0 109 13a8 8 0 01-9-13z'),
  eye: s('M2 12C7 4 17 4 22 12C17 20 7 20 2 12Z') + dot(12, 12, 3.5),
  hotspot: dot(12, 12, 3) + s('M7 17a7 7 0 010-10M17 7a7 7 0 010 10M4 20a11 11 0 010-16M20 4a11 11 0 010 16'),
  battery: s('M7 5h10v16H7z') + f('M10 2h4v3h-4zM9 12h6v7H9z'),
  shot: s('M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5') + o(12, 12, 4),
  search: o(10.5, 10.5, 6.5) + s('M15.5 15.5L21 21'),
  gear: s('M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3') + o(12, 12, 6),
  edit: s('M4 20h5L20 9l-5-5L4 15z'),
  chev: s('M9 5l7 7l-7 7'), back: s('M15 4l-8 8l8 8'), up: s('M5 15l7-7l7 7'), close: s('M5 5l14 14M19 5L5 19'),
  play: f('M7 4l13 8l-13 8z'), pause: f('M6 4h4v16H6zM14 4h4v16h-4z'), next: f('M5 5l10 7l-10 7zM16 5h3v14h-3z'), prev: f('M19 5L9 12l10 7zM5 5h3v14H5z'),
  camera: s('M3 7h4l2-3h6l2 3h4v13H3z') + o(12, 13, 4),
  speaker: f('M3 9h4l6-5v16l-6-5H3z') + s('M16 8a5 5 0 010 8M19 5a9 9 0 010 14'),
  wallpaper: s('M3 3h18v18H3zM3 17l5-6l5 6l3-3l5 5'),
  theme: f('M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z'),
  sun: dot(12, 12, 5) + s('M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3'),
  shield: s('M12 2l8 3v7c0 5-4 8-8 10c-4-2-8-5-8-10V5z'),
  power: s('M12 2v10M7 5a9 9 0 1010 0'),
  restart: s('M20 12a8 8 0 11-3-6') + f('M14 2l7 3l-4 6z'),
};
const ui = (k, size, c = 'currentColor', style = '') => svg(size, size, U[k], `color:${c};flex:none;${style}`, '0 0 24 24');

module.exports = { C, G, svg, sym, nine, ui, asset };
