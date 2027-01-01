// Envio de fotos de peças já cadastradas: servidor (src/Codigo.gs) e tela (salvarEditor), com Drive simulado.
// Uso: node testes/fotos.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const JPEG = 'data:image/jpeg;base64,' + Buffer.from([0xFF, 0xD8, 0xFF, 0xD9]).toString('base64');
let falhas = 0;
async function caso(nome, fn) {
  try { await fn(); console.log('ok    ' + nome); } catch (e) { falhas++; console.log('FALHA ' + nome + '\n      ' + e.message.split('\n')[0]); }
}

/* ---------- servidor: duas contas, pasta de fotos dividida só com uma */
function montar(conta) {
  const m = { conta, pastas: { fotos: { nome: 'fotos', acesso: ['dono', 'marcoA'] } }, arquivos: {}, trava: true, quebrar: null,
    cfg: [['pasta_fotos_id', 'fotos']], linha: Array(30).fill('') };
  m.linha[24] = 'S-00001';
  const pasta = id => ({ getId: () => id, createFile: () => {
    const a = { id: 'arq' + (Object.keys(m.arquivos).length + 1), pasta: id, lixo: false }; m.arquivos[a.id] = a;
    return { getId: () => a.id, setDescription() {}, setTrashed: v => { a.lixo = v; } };
  } });
  const celula = c => ({ getValue: () => m.linha[c - 1], getValues: () => [m.linha], setValue: v => { if (m.quebrar === 'planilha') throw new Error('Service Spreadsheets timed out'); m.linha[c - 1] = v; } });
  const ctx = vm.createContext({ console,
    DriveApp: {
      getFolderById: id => { if (!m.pastas[id]?.acesso.includes(m.conta)) throw new Error('No item with the given ID could be found'); return pasta(id); },
      getFileById: () => ({ getParents: () => ({ hasNext: () => m.conta === 'dono', next: () => criador }) }), getRootFolder: () => criador
    },
    LockService: { getScriptLock: () => ({ tryLock: () => m.trava, releaseLock() {} }) },
    SpreadsheetApp: { flush: () => { if (m.quebrar === 'flush') throw new Error('Service Spreadsheets timed out'); } },
    Utilities: { formatDate: () => '20260101-000000', base64Decode: b => [...Buffer.from(b, 'base64')], newBlob: () => ({}), sleep() {} }
  });
  const criador = { createFolder: nome => { const id = 'nova' + Object.keys(m.pastas).length; m.pastas[id] = { nome, acesso: [m.conta] }; return pasta(id); } };
  vm.runInContext(src('Codigo.gs'), ctx);
  Object.assign(ctx, { ss_: () => ({ getId: () => 'p' }), sheet_: () => ({ getRange: (l, c) => celula(c) }), findRow_: (s, id) => id === 'S-00001' ? 4 : 0,
    rowToItem_: () => ({ id: 'S-00001', nome: 'Teste' }), log_: () => { if (m.quebrar === 'log') throw new Error('log'); },
    cfgGet_: k => m.cfg.find(x => x[0] === k)?.[1] || '', cfgSet_: (k, v) => { const r = m.cfg.find(x => x[0] === k); if (r) r[1] = v; else m.cfg.push([k, v]); } });
  m.ctx = ctx;
  m.enviar = () => ctx.uploadPhoto('Superfast', 'S-00001', JPEG);
  m.pasta = (k, n) => ctx.folder_(k, n).getId();
  m.soltas = () => Object.values(m.arquivos).filter(a => !a.lixo && !m.linha[26].includes(a.id));
  m.perdidas = () => m.linha[26].split(';').filter(id => id && m.arquivos[id].lixo);
  return m;
}
await caso('conta com acesso grava na pasta certa', () => { const m = montar('marcoA'); m.enviar(); assert.equal(m.arquivos.arq1.pasta, 'fotos'); assert.equal(m.linha[26], 'arq1'); });
await caso('conta sem acesso não troca a pasta de todos', () => {
  const m = montar('marcoB');
  assert.throws(m.enviar, /acesso/i);
  assert.equal(m.cfg[0][1], 'fotos'); assert.equal(Object.keys(m.pastas).length, 1);
});
await caso('falha do Drive na conta do dono não troca a pasta de fotos', () => { const m = montar('dono'); m.pastas.fotos.acesso = []; assert.throws(m.enviar); assert.equal(m.cfg[0][1], 'fotos'); });
await caso('dono cria a pasta que ainda não existe; os outros não', () => {
  const m = montar('dono'); assert.equal(m.pasta('pasta_export_id', 'x'), m.cfg[1][1]);
  const n = montar('marcoB'); assert.throws(() => n.pasta('pasta_export_id', 'x'), /acesso/i); assert.equal(n.cfg.length, 1);
});
await caso('planilha ocupada não deixa foto solta', () => { const m = montar('marcoA'); m.trava = false; assert.throws(m.enviar, /ocupada/); assert.equal(m.soltas().length, 0); });
await caso('erro ao gravar não deixa foto solta', () => { const m = montar('marcoA'); m.quebrar = 'planilha'; assert.throws(m.enviar); assert.equal(m.soltas().length, 0); });
for (const q of ['log', 'flush']) await caso(`erro depois de gravar (${q}) não apaga foto já ligada à peça`, () => { const m = montar('marcoA'); m.quebrar = q; try { m.enviar(); } catch (e) { /* esperado */ } assert.equal(m.perdidas().length, 0); assert.equal(m.linha[26], 'arq1'); });
await caso('depois da virada, o app antigo não grava', () => { const m = montar('dono'); m.cfg.push(['gravar_em', 'novo']); assert.throws(m.enviar, /aplicativo novo/); assert.equal(m.linha[26], ''); assert.equal(m.soltas().length, 0);
  assert.throws(() => m.ctx.deleteItem('Superfast', 'S-00001'), /aplicativo novo/); });

/* ---------- tela: refazer uma foto (envia a nova, remove a antiga) */
function tela(respostas) {
  const html = src('Index.html'), corpo = html.match(/function salvarEditor\(\) \{[\s\S]*?\n\}/)[0];
  const t = { chamadas: [], avisos: [], proximas: 0 };
  const it = { fotos: 'velha', capa: 'velha' };
  const ctx = vm.createContext({
    S: { ed: { ctx: { aba: 'Superfast', it, substituir: 'velha' } } },
    renderEditor: () => ({ canvas: { toDataURL: () => JPEG } }), principalMarco: i => i.capa, capaInfo: () => ({ k: 'foto' }),
    fotosMarco: i => i.fotos.split(';'), atualizarConquistas() {}, renderDetalhe() {}, renderLista() {}, proximoEditor: () => { t.proximas++; },
    toast: (m, erro) => t.avisos.push([m, !!erro]),
    api: (fn, ...a) => { t.chamadas.push(fn); const r = respostas[fn].shift(); return r instanceof Error ? Promise.reject(r) : Promise.resolve(r); }
  });
  vm.runInContext(corpo, ctx);
  t.it = it; t.salvar = async () => { ctx.salvarEditor(); await new Promise(r => setTimeout(r, 5)); };
  return t;
}
await caso('refazer foto: nova tentativa também remove a antiga', async () => {
  const t = tela({ uploadPhoto: [new Error('rede'), 'velha;nova'], removePhoto: ['nova'], setCapa: ['nova'] });
  await t.salvar(); assert.match(t.avisos.at(-1)[0], /Falha/);
  await t.salvar(); assert.deepEqual(t.chamadas, ['uploadPhoto', 'uploadPhoto', 'removePhoto', 'setCapa']);
  assert.equal(t.it.fotos, 'nova'); assert.equal(t.it.capa, 'nova'); assert.equal(t.proximas, 1);
});
await caso('refazer foto: se só a troca falhar, a nova não é enviada duas vezes', async () => {
  const t = tela({ uploadPhoto: ['velha;nova', 'velha;nova;nova2'], removePhoto: [new Error('rede'), 'nova'], setCapa: ['nova'] });
  await t.salvar(); assert.equal(t.proximas, 0); assert.match(t.avisos.at(-1)[0], /foto nova foi salva/i);
  await t.salvar(); assert.equal(t.chamadas.filter(x => x === 'uploadPhoto').length, 1);
  assert.equal(t.it.fotos, 'nova'); assert.equal(t.proximas, 1);
});
if (falhas) { console.error(falhas + ' falha(s)'); process.exit(1); }
console.log('Fotos: tudo certo.');
