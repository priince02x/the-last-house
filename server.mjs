// The standalone server keeps ephemeral rooms in RAM. No downloads, account or API keys required.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { POST } from './rooms.mjs';
export function newGameServer() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('./drizzle/0000_workable_iceman.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(query) {
      const stmt = sql.prepare(query);
      return {
        bind(...args) {
          return {
            first() {
              return stmt.get(...args);
            },
            run() {
              return { meta: stmt.run(...args) };
            },
          };
        },
      };
    },
  };
  const types = {
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.html': 'text/html',
    '.css': 'text/css',
    '.woff2': 'font/woff2',
    '.webp': 'image/webp',
    '.mp3': 'audio/mpeg',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain',
  };
  const server = createServer(async (req, res) => {
    const end = (status, text) => {
      res.writeHead(status);
      res.end(text);
    };
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;
      if (path === '/api/room' && req.method === 'POST') {
        let body = '';
        req.setEncoding('utf8');
        for await (let chunk of req) {
          body += chunk;
          if (body.length > 16000) return end(413, 'Request too large');
        }
        const reply = await POST(
          new Request(url, {
            method: 'POST',
            headers: { 'content-type': req.headers['content-type'] || '' },
            body,
          }),
          { DB },
        );
        res.writeHead(reply.status, Object.fromEntries(reply.headers));
        res.end(await reply.text());
        return;
      }
      const file = path === '/' ? '/index.html' : '/public' + path;
      if (
        !['GET', 'HEAD'].includes(req.method) ||
        !/^\/[a-zA-Z0-9_./-]+$/.test(file) ||
        file.includes('..') ||
        !types[extname(file)]
      )
        return end(404, 'Missing asset');
      const data = readFileSync(new URL('.' + file, import.meta.url));
      res.writeHead(200, {
        'Content-Type': types[extname(file)],
        'Content-Length': data.length,
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (e) {
      end(e.code === 'ENOENT' ? 404 : 500, 'Request unavailable');
    }
  });
  server.on('close', () => sql.close());
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1',
    port = Number(process.env.PORT) || 8080;
  newGameServer().listen(port, host, () => console.log('Open http://' + host + ':' + port + '/'));
}
