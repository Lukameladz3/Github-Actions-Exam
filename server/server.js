// Zero-dependency Node.js server for the QA Todo App.
// - Serves static files from APP_DIR (default: ./app, in CI: ./dist built by the "build" job)
// - Exposes a small JSON API that the Playwright API tests call.
//
// Run: node server/server.js        (PORT and APP_DIR are optional env vars)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const APP_DIR = path.resolve(process.cwd(), process.env.APP_DIR || 'app');
const VERSION = require('../package.json').version;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

// In-memory "database" for the API tests.
let todos = [];
let nextId = 1;

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
  });
}

async function handleApi(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', version: VERSION, appDir: path.basename(APP_DIR) });
  }

  if (req.method === 'GET' && url.pathname === '/api/todos') {
    return sendJson(res, 200, todos);
  }

  if (req.method === 'POST' && url.pathname === '/api/todos') {
    let payload;
    try {
      payload = JSON.parse((await readBody(req)) || '{}');
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON' });
    }
    if (typeof payload.text !== 'string' || payload.text.trim() === '') {
      return sendJson(res, 400, { error: 'Field "text" is required' });
    }
    const todo = { id: nextId++, text: payload.text.trim(), done: false };
    todos.push(todo);
    return sendJson(res, 201, todo);
  }

  const match = url.pathname.match(/^\/api\/todos\/(\d+)$/);
  if (req.method === 'DELETE' && match) {
    const id = Number(match[1]);
    const before = todos.length;
    todos = todos.filter((t) => t.id !== id);
    if (before === todos.length) return sendJson(res, 404, { error: 'Not found' });
    res.writeHead(204);
    return res.end();
  }

  return sendJson(res, 404, { error: 'Unknown endpoint' });
}

function serveStatic(res, url) {
  const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const filePath = path.resolve(APP_DIR, relative);

  // Block path traversal (../../etc/passwd).
  if (!filePath.startsWith(APP_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch((e) => sendJson(res, 500, { error: e.message }));
  } else {
    serveStatic(res, url);
  }
});

server.listen(PORT, () => {
  console.log(`QA Todo App running at http://localhost:${PORT} (serving ${APP_DIR})`);
});
