// Abre as telas do aplicativo montado num celular de 360 px, com dados fictícios, fotografa e mede.
// Uso: node auditar.mjs <pasta das capturas>   (CHROME=/caminho usa o navegador da máquina)
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { falso, servidor, rodar, codigo } from '../../../../testes/google-falso.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const pasta = process.argv[2] || 'capturas', APP = new URL('../../../../dist/app/', import.meta.url), API = 'AKfycb' + 'T'.repeat(40);
mkdirSync(pasta, { recursive: true });
const tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json' };
const site = createServer((q, r) => {
  const n = new URL(q.url, 'http://x').pathname.replace('/colecao/', '') || 'index.html', f = new URL(n, APP);
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[n.split('.').pop()] }); r.end(n === 'config.js' ? `self.MBX={api:'${API}'}` : readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise(ok => site.once('listening', ok));
const U = `http://127.0.0.1:${site.address().port}/colecao/`, b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const achados = new Map(), anotar = (tipo, texto, tela) => { const k = tipo + ': ' + texto; achados.set(k, (achados.get(k) || new Set()).add(tela)); };

const medir = () => {
  const out = [], rgb = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const nome = e => (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || e.title || '').replace(/\s+/g, ' ').trim();
  const id = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '');
  const naTela = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!t && (e.contains(t) || t.contains(e)); };
  const sobra = document.documentElement.scrollWidth - screen.width; // innerWidth cresce junto com a página e esconderia o defeito
   if (sobra > 0) out.push(['rolagem lateral', sobra + ' px']);
  for (const e of document.querySelectorAll('button,a[href],input,select,textarea')) if (naTela(e)) {
    const r = e.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 43.5) out.push(['alvo pequeno', `${id(e)} ${Math.round(r.width)}x${Math.round(r.height)} "${nome(e).slice(0, 24)}"`]);
    if (!nome(e) || /^[←→×+]$/.test(nome(e))) out.push(['sem nome acessível', id(e) + ' "' + nome(e) + '" em ' + (e.closest('[id]:not(button):not(input)')?.id || '?')]);
  }
  for (const i of document.images) if (!i.hasAttribute('alt') && naTela(i)) out.push(['imagem sem alt', id(i.parentElement)]);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode.textContent.trim(), e = w.currentNode.parentElement;
    if (!t || !e || e.closest('svg,script,style,template') || !naTela(e)) continue;
    const s = getComputedStyle(e), px = parseFloat(s.fontSize); if (!px) continue;
    if (px < 13) out.push(['texto pequeno', `${id(e)} ${px}px "${t.slice(0, 24)}"`]);
    let f = e, fundo; while (f) { const q = getComputedStyle(f), c = rgb(q.backgroundColor); if (q.backgroundImage !== 'none' && (c[3] ?? 1) < 1) break; if (c.length && (c[3] ?? 1) === 1) { fundo = c; break; } if ((c[3] ?? 1) > 0) break; f = f.parentElement; }
    if (!fundo) continue; // fundo com foto ou transparência: conferir na captura
    const a = lum(rgb(s.color)), c = lum(fundo), k = (Math.max(a, c) + .05) / (Math.min(a, c) + .05), grande = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (k < (grande ? 3 : 4.5)) out.push(['contraste baixo', `${id(e)} ${k.toFixed(1)}:1 ${px}px "${t.slice(0, 24)}"`]);
  }
  return out;
};
async function celular(instalado, tema) {
  const c = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-BR' }), pr = tema;
  if (instalado) await c.addInitScript(() => { const m = matchMedia; window.matchMedia = q => q.includes('standalone') ? { matches: true } : m.call(window, q); });
  await c.route(/lh3|bamca|carnahan|drive\.google/, r => r.abort());
  await c.route('https://script.google.com/**', r => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(servidor(JSON.parse(r.request().postData()))) }));
  const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => anotar('erro de JavaScript', e.message, pr)); p.on('dialog', d => d.accept());
  const ver = async n => { await p.waitForTimeout(600); n = pr + '-' + n; await p.screenshot({ path: `${pasta}/${n}.png` }); (await p.evaluate(medir)).forEach(([t, x]) => anotar(t, x, n)); };
  return { c, p, ver };
}
const pronto = p => p.waitForFunction(() => document.querySelector('#splash') && getComputedStyle(document.querySelector('#splash')).display === 'none');

async function entrada() {
  const { c, p, ver } = await celular(false, 'entrada'); await p.goto(U); await p.waitForSelector('#fEmail:visible'); await ver('1-email');
  await p.fill('#email', 'marco@exemplo.com'); await p.click('#fEmail button'); await p.waitForSelector('#fCodigo:visible'); await ver('2-codigo');
  await p.fill('#codigo', '1'); await p.click('#fCodigo .prim'); await p.waitForFunction(() => /errado/.test(document.querySelector('#texto').textContent)); await ver('3-codigo-errado');
  rodar('gerarConvite'); const link = U + '#convite=' + falso.registro.at(-1).split('#convite=')[1];
  await p.goto('about:blank'); await p.goto(link); await p.waitForSelector('#aceitar:visible'); await ver('4-convite');
  await p.click('#aceitar'); await p.waitForSelector('#abrir:visible'); await ver('5-instalar');
  const o = await celular(false, 'entrada'); await o.p.goto(link); await o.p.click('#aceitar'); await o.p.waitForFunction(() => /não vale mais/.test(document.querySelector('#titulo').textContent)); await o.ver('6-convite-usado');
  const token = await p.evaluate(() => localStorage.mbx_token); await c.close(); await o.c.close(); return token;
}
async function catalogo(tema, token) {
  const { c, p, ver } = await celular(true, tema), A = U + 'app.html?tema=' + (tema === 'natal' ? 'natal' : 'off');
  await c.addInitScript(t => { localStorage.mbx_token = t; }, token); await p.goto(A); await pronto(p); await ver('1-inicio');
  await p.evaluate(() => document.querySelector('#busca').scrollIntoView()); await ver('2-busca');
  await p.click('[data-vista=lista]'); await ver('3-lista');
  await p.fill('#q', 'zzzz'); await ver('4-sem-resultado'); await p.fill('#q', '');
  await p.waitForSelector('#lista [data-id]'); await p.evaluate(() => document.querySelector('#lista [data-id]').click()); await p.waitForSelector('#pDetalhe.aberto'); await ver('5-ficha');
  await p.evaluate(() => { const d = document.querySelector('#pDetalhe'); d.scrollTop = 700; document.querySelector('#dConteudo').scrollTop = 700; }); await ver('6-ficha-abaixo');
  await p.goBack();
  await p.evaluate(() => document.querySelector('#fab').click()); await p.waitForSelector('#pForm.aberto'); await ver('11-cadastro'); await p.goBack();
  for (const [i, m] of ['menu', 'procura', 'valores', 'conquistas'].entries()) {
    await p.goto(A + '&t=' + i); await pronto(p); await p.evaluate(() => document.querySelector('#btnMenu').click()); await p.waitForSelector('#menuNav button:visible');
    if (m !== 'menu') await p.click(`#menuNav [data-m=${m}]`); await ver(7 + i + '-' + m);
  }
  await c.close();
}
try {
  const token = await entrada();
  for (const r of await Promise.allSettled([catalogo('normal', token), catalogo('natal', token)])) if (r.status === 'rejected') { anotar('auditoria incompleta', r.reason.message.split('\n')[0], '-'); process.exitCode = 1; }
} finally { await b.close(); site.close(); }
for (const [k, t] of [...achados].sort()) console.log(k + '  [' + [...t].slice(0, 3).join(', ') + (t.size > 3 ? ' +' + (t.size - 3) : '') + ']');
console.log(achados.size + ' achado(s). Capturas em ' + pasta + '. Agora olhe as imagens.');
