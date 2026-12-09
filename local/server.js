'use strict';
/*
 * Local server: serves ./public and answers /api/* through the shared core (core/proxy.js).
 *
 * The Hypixel key is read from config.json next to this file, or from the HYPIXEL_API_KEY
 * environment variable if that is set. It never reaches the browser.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const core = require('./core/proxy.js');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

function readConfig() {
  const file = path.join(__dirname, 'config.json');
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error('config.json is not valid JSON: ' + e.message);
  }
}

const cfg = readConfig();
const env = {
  HYPIXEL_API_KEY: process.env.HYPIXEL_API_KEY || cfg.hypixelApiKey || '',
  DISABLE_PROFILE_LOOKUP: process.env.DISABLE_PROFILE_LOOKUP || String(cfg.disableProfileLookup === true),
  PAYPAL_USERNAME: process.env.PAYPAL_USERNAME || cfg.paypalUsername || '',
  DONATE_DESCRIPTION: process.env.DONATE_DESCRIPTION || cfg.donateDescription || '',
};

function sendReply(res, r) {
  res.writeHead(r.status, r.headers);
  res.end(r.body);
}

function serveStatic(pathname, res) {
  let rel;
  try {
    rel = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  } catch (e) {
    res.writeHead(400);
    return res.end();
  }
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405);
    return res.end();
  }
  const url = new URL(req.url, 'http://' + HOST);
  if (url.pathname.startsWith('/api/')) {
    try {
      return sendReply(res, await core.handle(url.pathname, url.searchParams, env));
    } catch (e) {
      return sendReply(res, { status: 500, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'server_error', message: e.message }) });
    }
  }
  return serveStatic(url.pathname, res);
});

server.listen(PORT, HOST, () => {
  console.log('SkyMinions running at http://' + HOST + ':' + PORT);
  if (!env.HYPIXEL_API_KEY) {
    console.log('No Hypixel API key set. Bazaar prices work; player lookups need a key in config.json.');
  }
});
