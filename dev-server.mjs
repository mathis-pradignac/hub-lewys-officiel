/* Serveur de test local : `npm run dev` puis http://localhost:8888 (données en mémoire, perdues à l'arrêt)
   Sans serveur d'e-mails configuré, les codes de connexion envoyés « par e-mail » ou « par SMS » s'affichent ici, dans le terminal. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { createApi, memoryKv } from './netlify/lib/core.mjs';
const env = process.env, devMailer = env.SMTP_HOST ? null : {
  mail:async (to, subject, text) => console.log(`\n[code e-mail pour ${to}] ${(text.match(/\b\d{6}\b/) || [''])[0]}\n`),
  sms:async (to, text) => console.log(`\n[code SMS pour ${to}] ${(text.match(/\b\d{6}\b/) || [''])[0]}\n`) };
const api = createApi(memoryKv(), { env, mailer:devMailer }), root = path.resolve('public'), port = +env.PORT || 8888;
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.png':'image/png', '.svg':'image/svg+xml' };
http.createServer(async (req, res) => {
  if(req.url.startsWith('/api/')){
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await api(new Request('http://localhost' + req.url, { method:req.method, headers:req.headers, body:['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
  }
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if(f.endsWith(path.sep) || f === root) f = path.join(root, 'index.html');
  if(!f.startsWith(root) || !fs.existsSync(f)){ res.writeHead(404); res.end('Introuvable'); return }
  res.writeHead(200, { 'content-type':types[path.extname(f)] || 'application/octet-stream', 'cache-control':'no-cache' }); fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('Lewys Hub : http://localhost:' + port));
