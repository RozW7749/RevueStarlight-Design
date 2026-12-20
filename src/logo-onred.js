// node src/logo-onred.js → assets/logos/logo-ja-onred.png : the official lockup recoloured for red grounds,
// keeping the three light-ray facets as white → pink
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const svg = fs.readFileSync(path.join(__dirname, '../assets/logos/logo-ja.svg')).toString('base64');
const html = `<body style="margin:0"><canvas id="c" width="2382" height="710" style="display:block"></canvas><script>const i=new Image();i.onload=()=>{const g=c.getContext('2d');g.drawImage(i,0,0,c.width,c.height);
const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let n=0;n<p.length;n+=4){if(!p[n+3])continue;const k=Math.max(0,Math.min(1,(p[n+1]-30)/225));p[n]=255;p[n+1]=p[n+2]=255-k*190;}
g.putImageData(d,0,0);};i.src='data:image/svg+xml;base64,${svg}';</script>`;
const tmp = path.join(os.tmpdir(), 'onred-' + process.pid); fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, 'a.html'), html);
const out = path.join(__dirname, '../assets/logos/logo-ja-onred.png'); fs.rmSync(out, { force: true });
execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless', '--disable-gpu', '--user-data-dir=' + path.join(tmp, 'p'), '--virtual-time-budget=10000', '--default-background-color=00000000', '--window-size=2382,710', '--screenshot=' + out, require('url').pathToFileURL(path.join(tmp, 'a.html')).href], { stdio: 'ignore' });
for (let i = 0, last = -1; i < 120; i++) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); const n = fs.existsSync(out) ? fs.statSync(out).size : -2; if (n > 0 && n === last) break; last = n; } // Edge detaches
