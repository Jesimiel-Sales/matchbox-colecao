// Enfeites: datas, varal, cena do dia, recado da planilha e aniversariante. Uso: node testes/festas.mjs [pasta das telas] [pasta com fotos reais S-xxxxx_*.jpg]
import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { createRequire } from 'node:module';
import { servidor, rodar, codigo, falso } from './google-falso.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const [telas, reais] = process.argv.slice(2), APP = new URL('../dist/app/', import.meta.url);
const tipos = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/manifest+json' };
const site = createServer((q, r) => {
  const n = new URL(q.url, 'http://x').pathname.replace('/colecao/', '') || 'index.html', f = new URL(n, APP);
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[n.split('.').pop()] }); r.end(n === 'config.js' ? `self.MBX={api:'AKfycb${'T'.repeat(40)}'}` : readFileSync(f));
}).listen(0, '127.0.0.1');
await new Promise(ok => site.listening ? ok() : site.once('listening', ok));
const U = `http://127.0.0.1:${site.address().port}/colecao/`;

const linha = (id, nome, cor, ano) => { const r = Array(30).fill(''); r[0] = 99; r[3] = '1A3'; r[5] = nome; r[6] = cor; r[13] = ano; r[24] = id; r[26] = 'f' + id; return r; };
falso.abas.Superfast.v.push(linha('S-00002', 'Mercedes Truck', 'Dourado', 1970), linha('S-00005', 'Mercedes Truck', 'Vermelho', 1976), linha('S-00008', 'Mercedes Truck', 'Azul claro', 1976), linha('S-02247', 'Ford Transit', 'Laranja', 1977));
falso.abas._Config.v.push(['festas', JSON.stringify({ namorados: 'Um <b>recado</b> de teste' })]);
falso.abas.Superfast.v.find(r => r[24] === 'S-00008')[14] = '2019-01-21';
rodar('ligarGravacao');
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), erros = []; let semFotos = false;

// foto de mentira: caminhão vermelho sobre fundo claro
const q = await b.newPage();
const desenho = await q.evaluate(() => { const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#eef0f2'; x.fillRect(0, 0, 800, 600); x.fillStyle = '#c02020'; x.fillRect(150, 200, 500, 200); x.fillStyle = '#111'; x.fillRect(220, 390, 70, 50); x.fillRect(520, 390, 70, 50); x.fillRect(20, 560, 12, 12); return c.toDataURL('image/jpeg'); });
await q.close();
const imagem = id => { const f = reais && readdirSync(reais).find(n => n.startsWith(id.slice(1) + '_')); return f ? 'data:image/jpeg;base64,' + readFileSync(reais + '/' + f).toString('base64') : desenho; };

async function celular(extra = {}) {
  const c = await b.newContext({ ...devices['Pixel 7'], viewport: { width: 360, height: 740 }, ...extra });
  await c.addInitScript(() => { const m = matchMedia; window.matchMedia = x => x.includes('standalone') ? { matches: true } : m.call(window, x); });
  await c.route(/googleapis|gstatic|lh3|bamca|carnahan/, r => telas && /googleapis|gstatic/.test(r.request().url()) ? r.continue() : r.abort());
  await c.route('https://drive.google.com/**', r => r.abort());
  await c.route('https://script.google.com/**', async r => {
    const p = JSON.parse(r.request().postData()), j = servidor(p);
    if (p.acao === 'fotos' && j.r) for (const id in j.r) j.r[id] = semFotos ? null : imagem(id);
    await r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(j) });
  });
  const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => /enfeite|aniversariante/.test(m.text()) && erros.push(m.text()));
  await p.goto(U); await p.fill('#email', 'marco@exemplo.com'); await p.click('#fEmail button'); await p.waitForSelector('#fCodigo:visible');
  await p.fill('#codigo', codigo()); await p.click('#fCodigo .prim'); await p.waitForURL('**/app.html');
  return { c, p };
}
const abrir = async (p, quando) => { await p.clock.setFixedTime(new Date(quando + 'T10:00:00')); await p.goto(U + 'app.html'); await p.waitForFunction(() => document.querySelector('#splash')?.style.display === 'none'); };
const foto = async (p, n) => telas && p.screenshot({ path: `${telas}/${n}.png` });
const parabens = p => p.evaluate(() => document.querySelectorAll('dialog.parabens[open]').forEach(d => d.close()));
const { p } = await celular(); await p.addLocatorHandler(p.locator('dialog.parabens[open]'), d => d.locator('button').last().click());

// datas: véspera e dia, e mais nada
await abrir(p, '2027-01-20');
const datas = await p.evaluate(() => ['2026-02-16', '2026-02-17', '2026-02-18', '2026-04-05', '2026-05-10', '2027-02-07', '2027-02-08', '2027-02-09', '2027-03-27', '2027-03-28', '2027-05-08', '2027-05-09', '2027-06-12', '2027-06-24', '2027-08-08', '2027-09-06', '2027-10-04', '2027-10-12', '2027-10-13', '2028-02-29', '2028-04-16', '2028-05-14'].map(d => Festas.festaDe(d) || ''));
assert.deepEqual(datas, ['carnaval véspera', 'carnaval', '', 'pascoa', 'maes', '', 'carnaval véspera', 'carnaval', 'pascoa véspera', 'pascoa', 'maes véspera', 'maes', 'namorados', 'saojoao', '', 'independencia véspera', 'animais', 'criancas', '', 'carnaval', 'pascoa', 'maes']);
await p.waitForTimeout(800); assert.equal(await p.locator('#fsVaral,.fs-cena').count(), 0, 'dia comum sem enfeite');

// véspera: avisa "amanhã" e não mostra o recado
await abrir(p, '2027-06-11'); await p.waitForSelector('.fs-cena[open]');
assert.match(await p.textContent('.fs-cena b'), /^Amanhã é Dia dos Namorados$/); assert.ok(!await p.isVisible('.fs-cena i')); await p.click('.fs-cena button');

// no dia: recado como texto, caminhão recortado, toque fecha e não volta no mesmo dia
await abrir(p, '2027-06-12'); await p.waitForSelector('.fs-cena[open]'); await p.waitForTimeout(2600); await foto(p, '1-cena');
assert.equal(await p.textContent('.fs-cena i'), 'Um <b>recado</b> de teste');
assert.ok(await p.evaluate(() => document.querySelector('.fs-cena img')?.naturalWidth > 200), 'foto do caminhão recortada');
await p.click('.fs-cena button'); await p.waitForSelector('.fs-cena', { state: 'detached' });
await p.waitForTimeout(1500); await foto(p, '2-varal');
assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360), 'cabe em 360 px');
const larg = await p.evaluate(() => [document.querySelector('.fs-fio').getBoundingClientRect().width, document.querySelector('.fs-pista').clientWidth]); assert.ok(Math.abs(larg[0] - larg[1]) < 2, 'o fio vai de ponta a ponta');
const mexe = async s => { const t = () => p.evaluate(s => document.querySelector(s).getAnimations({ subtree: true }).map(a => a.currentTime).join(), s), a = await t(); await p.waitForTimeout(250); return a !== await t(); };
assert.ok(await mexe('#fsVaral')); await p.click('#fsVaral'); await p.waitForTimeout(100); assert.ok(!await mexe('#fsVaral'), 'toque para'); assert.ok(await p.isVisible('.fs-aviso')); await foto(p, '3-parado');
await abrir(p, '2027-06-12'); await p.waitForSelector('#fsVaral.fs-parada'); await p.waitForTimeout(800); assert.equal(await p.locator('.fs-cena').count(), 0, 'uma vez por dia');
await p.click('#fsVaral'); assert.ok(await mexe('#fsVaral'), 'toque continua');

// um carrinho só por dia: comprado na data > idade redonda de lançamento (com moldura) > número do dia
assert.equal(await p.locator('.fs-niver').count(), 0, 'Lesney de 1960 não faz idade redonda em 2027');
await abrir(p, '2027-01-20'); await p.click('[data-aba="Superfast"]'); await p.waitForSelector('.fs-niver');
assert.equal(await p.textContent('#diaNome'), 'Ford Transit'); assert.equal(await p.textContent('#diaMotivo'), 'Aniversário de lançamento: 50 anos em 2027'); assert.equal(await p.textContent('.fs-n'), '50');
assert.equal(await p.locator('.dia:visible').count(), 1, 'um cartão só');
assert.ok(await p.evaluate(() => document.querySelector('#fsParar').getBoundingClientRect().right < document.querySelector('#fab').getBoundingClientRect().left), 'o + não cobre o botão');
await p.locator('#dia').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('#diaFoto').src.startsWith('data:')); await p.waitForTimeout(2800); await foto(p, '4-aniversariante');
assert.ok(await p.evaluate(() => { const j = document.querySelector('.fs-janela').getBoundingClientRect(), c = document.querySelector('.fs-caixa').getBoundingClientRect(); return j.left >= c.left && j.right <= c.right; }), 'moldura dentro do cartão');
assert.ok(await mexe('#dia')); await p.click('#fsParar'); await p.waitForTimeout(100); assert.ok(!await mexe('#dia')); assert.equal(await p.textContent('#fsParar'), 'Continuar');
await p.click('#diaPeca'); await p.waitForSelector('#pDetalhe.aberto'); assert.match(await p.textContent('#pDetalhe'), /Ford Transit/); await p.goBack();
await p.click('[data-aba="Lesney"]'); await p.waitForSelector('.fs-niver', { state: 'detached' }); assert.ok(await p.isVisible('.dia-foto > #diaFoto')); assert.equal(await p.locator('#fsParar,.fs-luva').count(), 0, 'sem aniversário, volta ao cartão comum');
await abrir(p, '2027-01-21'); await p.click('[data-aba="Superfast"]'); await p.waitForSelector('#dia:visible');
assert.match(await p.textContent('#diaMotivo'), /^Chegou à coleção em .*faz 8 anos hoje$/); assert.equal(await p.locator('.fs-niver').count(), 0, 'aniversário de compra: só a frase'); await foto(p, '6-compra');
await p.click('#diaOcultar'); await p.waitForSelector('#dia', { state: 'hidden' });
await abrir(p, '2026-12-30'); await p.click('[data-aba="Superfast"]'); await p.waitForSelector('.fs-niver'); assert.equal(await p.textContent('#diaNome'), 'Mercedes Truck'); assert.match(await p.textContent('#diaDados'), /1976/); // em 2026, 1976 faz 50; o de 1977 faz 49 e não conta

// sem foto: entra o desenho; com "reduzir movimento", nada se mexe
semFotos = true; const r = await celular({ reducedMotion: 'reduce' }); await r.p.addLocatorHandler(r.p.locator('dialog.parabens[open]'), d => d.locator('button').last().click());
await abrir(r.p, '2027-02-09'); await r.p.waitForSelector('.fs-cena[open]'); await r.p.waitForTimeout(300); await foto(r.p, '5-desenho-parado');
assert.ok(await r.p.isVisible('.fs-cena .fs-desenho')); assert.equal(await r.p.evaluate(() => document.querySelector('.fs-cena').getAnimations({ subtree: true }).length + document.querySelector('#fsVaral').getAnimations({ subtree: true }).length), 0);
assert.deepEqual(erros, []); await b.close(); site.close(); console.log('Festas: todos os testes passaram.');
