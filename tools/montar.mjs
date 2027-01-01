// Monta o aplicativo instalável e o servidor dele a partir do mesmo código do app.
// Uso: node tools/montar.mjs [pasta do aplicativo]   (padrão: dist/app; o servidor vai para dist/api)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const R = fileURLToPath(new URL('..', import.meta.url)), ler = p => readFileSync(join(R, p), 'utf8');
const app = process.argv[2] || join(R, 'dist/app'), api = join(R, 'dist/api');
function trocar(txt, de, para) {
  if (txt.split(de).length !== 2) throw new Error('Esperava uma ocorrência de: ' + de);
  return txt.replace(de, () => para);
}

/* ---- aplicativo: as mesmas telas de src/Index.html com outra ponte para o servidor ---- */
mkdirSync(app, { recursive: true });
cpSync(join(R, 'app'), app, { recursive: true });
const CSP = "default-src 'none';script-src 'self' 'unsafe-inline';style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;font-src https://fonts.gstatic.com;" +
  // drive.google.com fica de fora de propósito: as fotos privadas vêm pelo servidor, com login (ver ponte.js)
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://www.bamca.org https://www.fcarnahan.com https://fcarnahan.com https://vbd2-archive.in-nz.com;" +
  "connect-src 'self' data: blob: https://script.google.com https://script.googleusercontent.com;manifest-src 'self';worker-src 'self';form-action 'self'";
// na etapa de consulta não há botão de cadastrar nem de procurar: os avisos não podem mandar tocar neles
const telas = trocar(trocar(ler('src/Index.html'), 'Toque em + para cadastrar.', 'Confira a palavra ou apague a busca.'),
  'A lista está vazia.<br>Na aba "O que falta", toque em "Procurar" nas variações que deseja.', 'A lista está vazia.');
writeFileSync(join(app, 'app.html'), trocar(telas, '<head>', `<head>
  <meta charset="utf-8"><title>Matchbox</title>
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
  <link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="icones/192.png"><link rel="apple-touch-icon" href="icones/apple-180.png">
  <link rel="stylesheet" href="ponte.css"><script src="config.js"></script><script src="comum.js"></script><script src="ponte.js"></script>`));
// a versão do cache muda sozinha quando qualquer arquivo muda
const h = createHash('sha256');
readdirSync(app, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && f.name !== 'sw.js').map(f => join(f.parentPath, f.name)).sort().forEach(f => h.update(readFileSync(f)));
h.update(ler('app/sw.js'));
writeFileSync(join(app, 'sw.js'), trocar(ler('app/sw.js'), '__VERSAO__', h.digest('hex').slice(0, 12)));

/* ---- servidor: o código do app sem a página HTML, mais a porta de entrada com login ---- */
rmSync(api, { recursive: true, force: true });
mkdirSync(api, { recursive: true });
writeFileSync(join(api, 'Codigo.gs'), trocar(ler('src/Codigo.gs'), 'function doGet(e) {', 'function doGetAntigo_(e) {'));
for (const f of ['src/Referencia.gs', 'api/Api.gs', 'api/appsscript.json']) cpSync(join(R, f), join(api, f.split('/').pop()));
console.log('Aplicativo em ' + app + '\nServidor em ' + api);
