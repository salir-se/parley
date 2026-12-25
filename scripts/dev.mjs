import http from 'node:http';
import { localDB } from '../tests/memory-db.mjs';
import './build.mjs';
import fs from 'node:fs';
const DB = localDB();
const port =
  Number(process.argv[process.argv.indexOf('--port') + 1]) || Number(process.env.PORT) || 3000;
const worker = (await import('../dist/server/index.js')).default;
http
  .createServer(async (req, res) => {
    try {
      const parts = [];
      for await (const chunk of req) {
        parts.push(chunk);
      }
      if (/^\/(en|sv|ru)?$/.test(req.url)) {
        req.url = '/index.html';
      } // Unbundled, so edits show on reload.
      const url = new URL(req.url, req.headers.origin || 'http://' + req.headers.host);
      if (
        req.method === 'GET' &&
        /^\/[a-zA-Z0-9._-]+$/.test(url.pathname) &&
        fs.existsSync('src/web' + url.pathname) &&
        /\.(js|css|html)$/.test(url.pathname)
      ) {
        res.setHeader(
          'content-type',
          url.pathname.endsWith('.js')
            ? 'text/javascript'
            : url.pathname.endsWith('css')
              ? 'text/css'
              : 'text/html',
        );
        return res.end(fs.readFileSync('src/web' + url.pathname));
      }
      if (
        /^\/[\w-]+\.(avif|webp|woff|jpg|png)$/.test(url.pathname) &&
        fs.existsSync('src/web/assets' + url.pathname)
      ) {
        return res.end(fs.readFileSync('src/web/assets' + url.pathname));
      }
      const response = await worker.fetch(
        new Request(url, {
          method: req.method,
          headers: req.headers,
          body: parts.length ? Buffer.concat(parts) : undefined,
        }),
        { DB },
      );
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.writeHead(500).end();
    }
  })
  .listen(port, '127.0.0.1');
