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
}).listen(0, '127.0.0.1');
await new Promise(ok => site.listening ? ok() : site.once('listening', ok));
const U = `http://127.0.0.1:${site.address().port}/colecao/`;
const b = await chromium.launch(), erros = [], pedidos = [];
let fora = false, perder = '';
rodar('ligarGravacao');
async function celular(instalado) {
  const c = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'allow' });
  if (instalado) await c.addInitScript(() => { const m = matchMedia; window.matchMedia = q => q.includes('standalone') ? { matches: true } : m.call(window, q); });
  await c.route(/googleapis|gstatic|lh3|bamca|carnahan/, r => r.abort());
  await c.route('https://drive.google.com/**', r => { erros.push('foi ao Drive direto'); return r.abort(); });
  await c.route('https://script.google.com/**', async r => {
    if (fora) return r.abort();
    const q = JSON.parse(r.request().postData()); pedidos.push(q);
    const resp = JSON.stringify(servidor(q));
    if (perder && q.fn === perder) { perder = ''; return r.abort(); } // o servidor gravou, mas a resposta se perdeu
    await r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: resp });
  });
  const p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => erros.push(e.message)); p.on('dialog', d => d.accept());
  return { c, p };
}
const foto = async (p, n) => fotos && p.screenshot({ path: `${fotos}/${n}.png` });
const pronto = p => p.waitForFunction(() => document.querySelector('#splash') && getComputedStyle(document.querySelector('#splash')).display === 'none');

// login por código no aplicativo instalado
const { c, p } = await celular(true);
await p.addLocatorHandler(p.locator('dialog.parabens[open]'), d => d.locator('button').last().click()); // cartão de conquista
await p.goto(U + 'app.html'); await p.waitForSelector('#fEmail:visible'); // sem sessão, volta para a entrada
await foto(p, '1-entrar');
await p.fill('#email', 'marco@exemplo.com'); await p.click('#fEmail button'); await p.waitForSelector('#fCodigo:visible');
await p.fill('#codigo', '12'); await p.click('#fCodigo .prim'); await p.waitForFunction(() => /errado/.test(document.querySelector('#texto').textContent));
await p.fill('#codigo', codigo()); await foto(p, '2-codigo'); await p.click('#fCodigo .prim');
await p.waitForURL('**/app.html'); await pronto(p);
assert.equal(await p.textContent('#qtdLesney'), '(40)');
await p.waitForFunction(() => [...document.querySelectorAll('#lista img')].filter(i => i.src.startsWith('data:')).length > 3);
await p.waitForFunction(() => document.querySelector('#diaFoto').src.startsWith('data:'), null, { timeout: 10000 }); // Carrinho do dia
const grupos = pedidos.filter(x => x.acao === 'fotos'), ids = grupos.flatMap(x => x.ids.map(id => id + (x.mini ? ' mini' : '')));
assert.ok(grupos.some(x => x.mini), 'a lista pede miniaturas');
assert.equal(new Set(ids).size, ids.length, 'nenhuma foto pedida duas vezes'); assert.ok(grupos.some(x => x.ids.length > 1), 'fotos em grupos');
await p.waitForTimeout(1500); await foto(p, '3-colecao');

// celular estreito: nada passa da largura; na busca vazia o + está à mão
const tam = p.viewportSize(); await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(200);
assert.ok(await p.evaluate(() => document.querySelector('#irPara').getBoundingClientRect().right <= 360 && document.documentElement.scrollWidth <= 360), 'cabe em 360 px');
await p.setViewportSize(tam); await p.fill('#q', 'zzzz'); await p.waitForSelector('#lista .vazio'); assert.ok(await p.isVisible('#fab'));
await p.fill('#q', ''); await p.waitForSelector('#lista [data-id]');

// ficha com os controles de gravação
await p.evaluate(() => document.querySelector('#lista [data-id]').click()); await p.waitForSelector('#pDetalhe.aberto');
await p.waitForTimeout(800); await foto(p, '4-ficha');
const visiveis = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.checkVisibility() && x.closest('#pDetalhe')).map(x => x.textContent.trim() || x.getAttribute('aria-label') || x.dataset.fotoI));
console.log('Botões na ficha:', visiveis.join(' | '));
for (const x of ['Editar', 'Excluir', 'Outro exemplar', '+']) assert.ok(visiveis.includes(x), x);
await p.goBack(); await p.waitForFunction(() => !document.querySelector('#pDetalhe').classList.contains('aberto')); // Voltar do Android fecha a ficha
assert.match(p.url(), /app\.html/);
await p.click('#btnMenu'); const menu = await p.evaluate(() => [...document.querySelectorAll('#menuNav button')].filter(x => x.checkVisibility()).map(x => x.textContent));
console.log('Menu:', menu.join(' | ')); assert.ok(menu.includes('Sair deste aparelho') && ['Lixeira', 'Segurança', 'Gerar'].every(x => menu.some(t => t.includes(x))) && !await p.isVisible('#btnCam'));
await foto(p, '5-menu'); await p.click('#menuNav [data-m=fechar]');

// cadastrar pelo +: a resposta se perde, ele toca de novo e fica uma só
const itens = () => falso.abas.Lesney.v.filter(r => r[24]).length, linha = id => falso.abas.Lesney.v.find(r => r[24] === id), aviso = t => p.waitForFunction(x => document.querySelector('#toast').textContent.includes(x), t);
await p.click('#fab'); await p.waitForSelector('#pForm.aberto'); await p.fill('#form [name=num]', '7'); await p.fill('#form [name=mack]', '7A1'); await p.fill('#form [name=nome]', 'Trator novo'); await p.fill('#form [name=cor]', 'laranja');
await foto(p, '9-cadastro'); perder = 'saveItem'; const n0 = itens();
await p.click('#fSalvarTopo'); await aviso('sem internet'); assert.ok(await p.isVisible('#pForm.aberto'), 'o que foi digitado continua na tela'); assert.equal(await p.inputValue('#form [name=nome]'), 'Trator novo');
await p.waitForFunction(() => !document.querySelector('#fSalvarTopo').disabled); await p.click('#fSalvarTopo'); await aviso('Miniatura cadastrada'); await p.waitForSelector('#pDetalhe.aberto');
assert.equal(itens(), n0 + 1, 'não duplicou'); assert.equal(linha('L-00041')[4], 'Trator novo');

// foto nova, pelo editor
const jpg = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 200, 300); g.addColorStop(0, '#78909a'); g.addColorStop(1, '#c8e6f0'); x.fillStyle = g; x.fillRect(0, 0, 400, 300); x.fillStyle = '#e60'; x.fillRect(150, 130, 160, 80); return c.toDataURL('image/jpeg').split(',')[1]; });
await p.click('#pDetalhe [data-acao=addFoto]:visible'); await p.waitForSelector('#menuNav [data-r=gal]:visible'); const esc = p.waitForEvent('filechooser'); await p.click('#menuNav [data-r=gal]');
await (await esc).setFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpg, 'base64') }); await p.waitForSelector('#pEditor.aberto'); await p.waitForTimeout(500); await foto(p, '10-foto');
// fundo azulado e com sombra de canto: carrinho no centro e fundo branco neutro; as setas movem o carrinho
const previa = () => p.evaluate(() => {
  const c = document.querySelector('#edPrev canvas'), w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data; let n = 0, sx = 0, sy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] - d[i + 2] > 120) { n++; sx += x; sy += y; } }
  const q = (x, y) => [...d.slice((y * w + x) * 4, (y * w + x) * 4 + 3)];
  return { x: sx / n / w, y: sy / n / h, cantos: [q(3, 3), q(w - 4, 3), q(3, h - 4), q(w - 4, h - 4)] };
});
const p0 = await previa(); assert.ok(Math.abs(p0.x - .5) < .03 && Math.abs(p0.y - .5) < .03, 'centralizado: ' + JSON.stringify(p0));
for (const q of p0.cantos) assert.ok(Math.min(...q) > 220 && Math.max(...q) - Math.min(...q) < 12, 'fundo neutro: ' + q);
const seta = async v => { await p.click(`#edConteudo [data-v=${v}]`); return previa(); };
const cima = await seta('cima'); assert.ok(cima.y < p0.y - .02, 'subir'); const volta = await seta('baixo'); assert.ok(Math.abs(volta.y - p0.y) < .01, 'descer');
const esq = await seta('esq'); assert.ok(esq.x < p0.x - .02, 'esquerda'); const dir = await seta('dir'); assert.ok(Math.abs(dir.x - p0.x) < .01, 'direita');
await p.click('#edConteudo [data-v=inteira]'); const int0 = await previa(), int1 = await seta('cima'); assert.ok(int1.y < int0.y - .01, 'move também a partir da foto inteira');
await p.click('#edConteudo [data-ed=modo][data-v=auto]'); await p.locator('#edPrev').scrollIntoViewIfNeeded(); await foto(p, '10b-setas');
await p.click('#edSalvar'); await aviso('Foto salva'); assert.match(linha('L-00041')[26], /^nova\d+$/);

// trocar a foto principal: a miniatura nova também sai enquadrada
const capa = async ok => { for (let i = 0; i < 40 && !ok(linha('L-00041')[29]); i++) await p.waitForTimeout(150); return String(linha('L-00041')[29]); };
await p.waitForFunction(() => !document.querySelector('#pEditor').classList.contains('aberto')); await capa(v => /\|/.test(v)); const antes = linha('L-00041')[26];
await p.click('#pDetalhe [data-acao=refazerFoto]:visible'); await p.waitForSelector('#edPrev canvas'); await p.click('#edSalvar');
const trocada = await capa(v => /\|/.test(v) && !String(v).startsWith(antes)); assert.notEqual(linha('L-00041')[26], antes);
assert.ok(trocada.startsWith(linha('L-00041')[26] + '|'), 'miniatura da foto trocada sem enquadramento: ' + trocada);

// editar, excluir e restaurar
await p.waitForFunction(() => !document.querySelector('#pEditor').classList.contains('aberto')); await p.click('#dEditar'); await p.waitForSelector('#pForm.aberto'); await p.fill('#form [name=cor]', 'vermelha'); await p.click('#fSalvarTopo'); await aviso('Alterações salvas');
assert.equal(linha('L-00041')[5], 'vermelha'); assert.match(linha('L-00041')[26], /^nova\d+$/, 'editar não perde a foto');
await p.waitForSelector('#pDetalhe.aberto'); await p.click('#pDetalhe [data-acao=excluir]'); await p.waitForTimeout(400); await foto(p, '11-excluir');
await p.click('#menuNav [data-r="1"]'); await aviso('Excluído'); assert.ok(!linha('L-00041'));
await p.click('#btnMenu'); await p.click('#menuNav [data-m=lixeira]'); await p.click('[data-restaurar]'); await aviso('Item restaurado'); assert.ok(linha('L-00041'));
await p.waitForTimeout(3200); // a cópia do aparelho se renova: ao reabrir não aparece "A coleção mudou"
await p.goto(U + 'app.html'); await pronto(p); await p.waitForTimeout(800); assert.ok(!await p.isVisible('#mbxFaixa'), 'sem aviso depois de gravar'); assert.equal(await p.textContent('#qtdLesney'), '(41)');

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
