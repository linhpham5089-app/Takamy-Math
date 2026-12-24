const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname);
const PORT = 7777;
const HOST = '127.0.0.1';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.mp3':  'audio/mpeg'
};

const ALLOWED_ROOT_FILES = new Set(['index.html', 'manifest.json', 'sw.js']);
const ALLOWED_DIRS = new Set(['css', 'js', 'assets', 'takamy_icons']);

function isAllowedPublicPath(relPath) {
  if (!relPath || relPath.startsWith('..') || path.isAbsolute(relPath)) return false;
  const segments = relPath.split(/[\\/]/).filter(Boolean);
  if (segments.length === 0) return false;
  if (segments.some(seg => seg.startsWith('.'))) return false;
  if (segments.length === 1) return ALLOWED_ROOT_FILES.has(segments[0]);
  return ALLOWED_DIRS.has(segments[0]);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end('Method not allowed');
    return;
  }

  let rawUrl = (req.url || '/').split('?')[0];
  try {
    rawUrl = decodeURIComponent(rawUrl);
  } catch (e) {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }

  const reqRel = rawUrl === '/' ? 'index.html' : rawUrl.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, reqRel);
  const relPath = path.relative(ROOT, filePath);

  if (!isAllowedPublicPath(relPath)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = mime[ext];
  if (!contentType) {
    res.writeHead(403);
    res.end('Forbidden file type');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});

server.listen(PORT, HOST, () => {
  console.log('====================================');
  console.log('  Tykamy Math App dang chay!');
  console.log('  Mo trinh duyet tai:');
  console.log('  http://' + HOST + ':' + PORT);
  console.log('====================================');
});
