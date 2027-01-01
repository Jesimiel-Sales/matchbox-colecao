// Aplicativo montado num celular simulado, contra o servidor de testes/google-falso.mjs.
// Uso: node tools/montar.mjs && node testes/aplicativo.mjs [pasta das capturas]   (precisa do Playwright)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { falso, servidor, rodar, codigo } from './google-falso.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const fotos = process.argv[2], APP = new URL('../dist/app/', import.meta.url), API = 'AKfycb' + 'T'.repeat(40);
const tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json' };
let comApi = true;
const site = createServer((q, r) => {
  const n = new URL(q.url, 'http://x').pathname.replace('/colecao/', '') || 'index.html', f = new URL(n, APP);
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[n.split('.').pop()] });
  r.end(n === 'config.js' ? `self.MBX={api:'${comApi ? API : ''}'}` : readFileSync(f));
}).listen(8124, '127.0.0.1');
const U = 'http://127.0.0.1:8124/colecao/';
const b = await chromium.launch(), erros = [], pedidos = [];
let fora = false;
async function celular(instalado) {
  const c = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'allow' });
  if (instalado) await c.addInitScript(() => { const m = matchMedia; window.matchMedia = q => q.includes('standalone') ? { matches: true } : m.call(window, q); });
  await c.route(/googleapis|gstatic|lh3|bamca|carnahan/, r => r.abort());
  await c.route('https://drive.google.com/**', r => { erros.push('foi ao Drive direto'); return r.abort(); });
  await c.route('https://script.google.com/**', async r => {
    if (fora) return r.abort();
    const q = JSON.parse(r.request().postData()); pedidos.push(q);
    await r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(servidor(q)) });
  });
  const p = await c.newPage(); p.on('pageerror', e => erros.push(e.message)); p.on('dialog', d => d.accept());
  return { c, p };
}
const foto = async (p, n) => fotos && p.screenshot({ path: `${fotos}/${n}.png` });
const pronto = p => p.waitForFunction(() => document.querySelector('#splash') && getComputedStyle(document.querySelector('#splash')).display === 'none');

// login por código no aplicativo instalado
const { c, p } = await celular(true);
await p.goto(U + 'app.html'); await p.waitForSelector('#fEmail:visible'); // sem sessão, volta para a entrada
await foto(p, '1-entrar');
await p.fill('#email', 'marco@exemplo.com'); await p.click('#fEmail button'); await p.waitForSelector('#fCodigo:visible');
await p.fill('#codigo', '12'); await p.click('#fCodigo .prim'); await p.waitForFunction(() => /errado/.test(document.querySelector('#texto').textContent));
await p.fill('#codigo', codigo()); await foto(p, '2-codigo'); await p.click('#fCodigo .prim');
await p.waitForURL('**/app.html'); await pronto(p);
assert.equal(await p.textContent('#qtdLesney'), '(40)');
await p.waitForFunction(() => [...document.querySelectorAll('#lista img')].filter(i => i.src.startsWith('data:')).length > 3);
await p.waitForFunction(() => document.querySelector('#diaFoto').src.startsWith('data:'), null, { timeout: 10000 }); // Carrinho do dia
const grupos = pedidos.filter(x => x.acao === 'fotos'), ids = grupos.flatMap(x => x.ids);
assert.equal(new Set(ids).size, ids.length, 'nenhuma foto pedida duas vezes'); assert.ok(grupos.some(x => x.ids.length > 1), 'fotos em grupos');
await p.waitForTimeout(1500); await foto(p, '3-colecao');

// celular estreito: nada passa da largura; busca vazia não manda tocar no + escondido
const tam = p.viewportSize(); await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(200);
assert.ok(await p.evaluate(() => document.querySelector('#irPara').getBoundingClientRect().right <= 360 && document.documentElement.scrollWidth <= 360), 'cabe em 360 px');
await p.setViewportSize(tam); await p.fill('#q', 'zzzz'); await p.waitForSelector('#lista .vazio'); assert.doesNotMatch(await p.textContent('#lista'), /Toque em \+/);
await p.fill('#q', ''); await p.waitForSelector('#lista [data-id]');

// ficha sem controles de gravação
await p.evaluate(() => document.querySelector('#lista [data-id]').click()); await p.waitForSelector('#pDetalhe.aberto');
await p.waitForTimeout(800); await foto(p, '4-ficha');
const visiveis = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.checkVisibility() && x.closest('#pDetalhe')).map(x => x.textContent.trim() || x.getAttribute('aria-label') || x.dataset.fotoI));
console.log('Botões na ficha:', visiveis.join(' | '));
assert.ok(!visiveis.some(t => /Editar|Excluir|exemplar$|Fotografar|Remover|Usar como|enquadramento|Procurar|Adicionar/.test(t)));
await p.goBack(); await p.waitForFunction(() => !document.querySelector('#pDetalhe').classList.contains('aberto')); // Voltar do Android fecha a ficha
assert.match(p.url(), /app\.html/);
await p.click('#btnMenu'); const menu = await p.evaluate(() => [...document.querySelectorAll('#menuNav button')].filter(x => x.checkVisibility()).map(x => x.textContent));
console.log('Menu:', menu.join(' | ')); assert.ok(menu.includes('Sair deste aparelho') && !menu.some(t => /Lixeira|Segurança|Gerar/.test(t)));
assert.match(await p.textContent('#menuNav'), /para consultar/); await foto(p, '5-menu'); await p.click('#menuNav [data-m=fechar]');
assert.equal(falso.gravou, 0, 'nada foi gravado na planilha');

// dados novos: abre com o que tem e avisa
await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await pronto(p);
falso.abas.Lesney.v[3][4] = 'Nome mudado'; await p.reload(); await pronto(p);
await p.waitForSelector('#mbxFaixa button:visible'); await p.click('#mbxFaixa button'); await pronto(p);
await p.waitForFunction(() => document.body.textContent.includes('Nome mudado')); await p.waitForTimeout(800);
assert.ok(!await p.isVisible('#mbxFaixa'), 'o aviso some depois de atualizar');

// sem internet
fora = true; await c.setOffline(true); await p.goto(U); await p.waitForURL('**/app.html'); await pronto(p);
await p.waitForSelector('#mbxFaixa:visible'); console.log('Faixa:', await p.textContent('#mbxFaixa span'));
await p.waitForFunction(() => [...document.querySelectorAll('#lista img')].some(i => i.src.startsWith('data:')));
await p.waitForTimeout(1000); await foto(p, '6-sem-internet'); fora = false; await c.setOffline(false);

// sair apaga os dados do aparelho
await p.reload(); await pronto(p); await p.click('#btnMenu'); await p.click('text=Sair deste aparelho'); await p.waitForSelector('#fEmail:visible');
assert.deepEqual(await p.evaluate(async () => [localStorage.mbx_token ?? null, (await MBX.pedir('dados', 'readonly', s => s.count())), (await MBX.pedir('fotos', 'readonly', s => s.count()))]), [null, 0, 0]);

// convite num celular ainda sem instalar; sessão cortada no servidor
const o = await celular(false); rodar('gerarConvite');
await o.p.goto(U + '#convite=' + falso.registro.at(-1).split('#convite=')[1]); await o.p.waitForSelector('#aceitar:visible');
assert.equal(await o.p.evaluate(() => location.hash), ''); await foto(o.p, '7-convite');
await o.p.click('#aceitar'); await o.p.waitForSelector('#abrir:visible'); await foto(o.p, '8-instalar');
const cdp = await o.c.newCDPSession(o.p); assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(x => x.errorId !== 'in-incognito'), []);
await o.p.click('#abrir'); await o.p.waitForURL('**/app.html'); await pronto(o.p);
falso.props.USUARIOS = ''; await o.p.reload(); await o.p.waitForSelector('#fEmail:visible');

// convite já usado: oferece a entrada por código em vez de um botão que não resolve
const x = await celular(false); await x.p.goto(U + '#convite=' + 'a'.repeat(64)); await x.p.click('#aceitar'); await x.p.waitForSelector('#fEmail:visible');
assert.ok(!await x.p.isVisible('#aceitar')); assert.match(await x.p.textContent('#titulo'), /não vale mais/);
await x.p.evaluate(() => dispatchEvent(new Event('appinstalled'))); assert.doesNotMatch(await x.p.textContent('#texto'), /Apague/, 'o app de antes ainda é usado para cadastrar');

// sem servidor configurado: continua sendo só o atalho do app antigo
comApi = false; const v = await celular(false); await v.p.goto(U + '#AKfycb' + 'x'.repeat(40)); await v.p.waitForSelector('#abrir:visible');
await v.p.goto(U + 'app.html'); await v.p.waitForURL(U);

assert.deepEqual(erros, []);
await b.close(); site.close(); console.log('Aplicativo: todos os testes passaram.');
