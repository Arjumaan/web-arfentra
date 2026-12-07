import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4'};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) throw Error('Invalid path');
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(308, { Location:url.pathname + '/' + url.search }).end();
        return;
      }
      file = resolve(file, 'index.html');
    }
    const size = (await stat(file)).size;
    const headers = { 'Content-Type':types[extname(file)] || 'application/octet-stream' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(range[2] ? Number(range[2]) : size-1, size-1);
      if (start > end) {
        res.writeHead(416, { 'Content-Range':`bytes */${size}` }).end();
        return;
      }
      Object.assign(headers, { 'Content-Range':`bytes ${start}-${end}/${size}`, 'Content-Length':end-start+1 });
      res.writeHead(206, headers);
      createReadStream(file, {start,end}).pipe(res);
      return;
    }
    res.writeHead(200, {...headers,'Content-Length':size,'Accept-Ranges':'bytes'});
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(404).end('Page unavailable');
    else res.end();
  }
}).listen(Number(process.env.PORT) || 4173, '127.0.0.1', function () {
  console.log(`Preview at http://127.0.0.1:${this.address().port}`);
});
