// Egyetlen önálló HTML fájl készítése (GitHub Pages / előnézet): node build-preview.js → docs/index.html
const fs = require('fs'), path = require('path');
const P = f => path.join(__dirname, 'public', f);
let html = fs.readFileSync(P('index.html'), 'utf8');
const fontsCss = fs.readFileSync(P('css/fonts.css'), 'utf8').replace(/url\(\.\.\/vendor\/fonts\/([^)]+)\)/g,
  (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(P('vendor/fonts/' + f)).toString('base64')})`);
html = html.replace('<link rel="stylesheet" href="css/fonts.css">', `<style>${fontsCss}</style>`);
html = html.replace('<link rel="stylesheet" href="css/style.css">', () => `<style>${fs.readFileSync(P('css/style.css'), 'utf8')}</style>`);
html = html.replace(/<script src="((?:vendor|js)\/[^"]+)"><\/script>/g, (_, src) =>
  `<script>${fs.readFileSync(P(src), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
fs.mkdirSync(path.join(__dirname, 'docs'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), html);
console.log('Kész: docs/index.html (' + (html.length / 1024).toFixed(0) + ' KB)');
