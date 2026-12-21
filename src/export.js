// node src/export.js  (run after build.js) — every output is flattened: each page is a 2x image
//   release/RevueStarlight-Design-Spec-preview.pdf  all 20 pages, for online preview
//   release/RevueStarlight-Design-Spec-rules.pdf    pages 1–14
//   release/RevueStarlight-Design-Spec-posters.pdf  pages 15–20 (six sample posters)
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { PDFDocument } = require('pdf-lib'), sharp = require('sharp');
const root = path.join(__dirname, '..'), rel = f => path.join(root, 'release', f), tmpDir = path.join(root, 'build', 'pages');
const POSTERS_FROM = 15;                                                    // 1-based index of the first sample poster
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const mb = f => (fs.statSync(f).size / 1048576).toFixed(1) + 'MB';

(async () => {
  const html = fs.readFileSync(path.join(root, 'build', 'specimen.html'), 'utf8')
    .replace(/@media screen\{[^}]*\{[^}]*\}[^}]*\{[^}]*\}\}/, '');          // drop the contact-sheet layout
  const n = (html.match(/<section/g) || []).length, jpgs = [];
  fs.mkdirSync(tmpDir, { recursive: true });
  for (let i = 1; i <= n; i++) {                                            // screenshot each page at 2x
    const h = path.join(root, 'build', `_p${i}.html`), png = path.join(tmpDir, `p${i}.png`);
    fs.writeFileSync(h, html.replace('</style>', `html,body{overflow:hidden}body{margin-top:${-(i - 1) * 210}mm}</style>`));
    fs.rmSync(png, { force: true });
    execFileSync(edge, ['--headless', '--disable-gpu', '--user-data-dir=' + path.join(os.tmpdir(), 'spec-export-' + process.pid), '--virtual-time-budget=20000',
      '--force-device-scale-factor=2', '--hide-scrollbars', '--window-size=1123,794', '--screenshot=' + png, require('url').pathToFileURL(h).href], { stdio: 'ignore' });
    for (let k = 0, last = -1; k < 240; k++, sleep(250)) { const s = fs.existsSync(png) ? fs.statSync(png).size : -2; if (s > 0 && s === last) break; last = s; }
    jpgs.push(await sharp(png).resize(2244, 1587, { fit: 'cover' }).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toBuffer());
    fs.rmSync(h);
  }
  const write = async (name, title, from, to) => {
    const d = await PDFDocument.create(); d.setTitle('Revue Starlight Visual Spec — ' + title); d.setAuthor('Mason Yang · @RozW7749');
    for (const jpg of jpgs.slice(from - 1, to)) d.addPage([841.89, 595.28]).drawImage(await d.embedJpg(jpg), { x: 0, y: 0, width: 841.89, height: 595.28 });
    const f = rel(`RevueStarlight-Design-Spec-${name}.pdf`); fs.writeFileSync(f, await d.save());
    console.log(name, `p${from}-${to}`, mb(f));
  };
  await write('preview', 'preview (flattened)', 1, n);
  await write('rules', 'rules (flattened)', 1, POSTERS_FROM - 1);
  await write('posters', 'sample posters (flattened)', POSTERS_FROM, n);
})();
