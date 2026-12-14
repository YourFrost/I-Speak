// Sert ./dist sous /I-Speak avec repli SPA (comme GitHub Pages + 404.html). Usage: node serve.js <distDir> <port>
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const [dir, port] = [process.argv[2], +process.argv[3]];
const types = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.wasm': 'application/wasm',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
};
http
  .createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (!p.startsWith('/I-Speak')) {
      res.writeHead(404);
      return res.end('hors /I-Speak');
    }
    p = p.slice('/I-Speak'.length) || '/';
    let f = path.join(dir, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, 'index.html');
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  })
  .listen(port, () => console.log('ok', port));
