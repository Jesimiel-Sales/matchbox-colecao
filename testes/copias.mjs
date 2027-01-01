// Cópias de segurança: rodízio, conferência e passagem das rotinas do app antigo para o servidor do aplicativo.
// Uso: node tools/montar.mjs && node testes/copias.mjs   (testes/servidor.mjs também roda este arquivo)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const DIA = 864e5, ler = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const m = { agora: Date.parse('2027-01-01T06:30:00Z'), cfg: { pasta_backup_id: 'b' }, arquivos: [], seq: 0, emails: [], falhar: false, curta: false, itens: 40 };
class Data extends Date { constructor(...a) { a.length ? super(...a) : super(m.agora); } static now() { return m.agora; } }
const fmt = (d, tz, f) => { const x = new Date(d - 3 * 36e5); return { u: String(x.getUTCDay() || 7), MM: x.toISOString().slice(5, 7), 'yyyy-MM': x.toISOString().slice(0, 7) }[f] || x.toISOString().slice(0, 16); };
const vivos = () => m.arquivos.filter(a => !a.lixo), iter = l => { let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] }; };
const pasta = { getFilesByName: n => iter(vivos().filter(a => a.nome === n)), getFiles: () => iter(vivos()), getUrl: () => 'u', getName: () => 'Backups' };
function projeto(novo) {
  const gatilhos = [], props = {};
  const ctx = vm.createContext({ Date: Data, console: { log() {}, warn() {}, error() {} },
    ScriptApp: { WeekDay: { MONDAY: 1 }, getProjectTriggers: () => [...gatilhos], deleteTrigger: t => gatilhos.splice(gatilhos.indexOf(t), 1),
      newTrigger: n => { const t = { getHandlerFunction: () => n }, c = new Proxy({}, { get: (_, k) => k === 'create' ? () => { gatilhos.push(t); } : () => c }); return c; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {}, remove() {} }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: { formatDate: fmt }, MailApp: { sendEmail: (...a) => m.emails.push(a), getRemainingDailyQuota: () => 9 },
    DriveApp: { getFileById: () => ({ getOwner: () => ({ getEmail: () => 'dono@exemplo.com' }) }) },
    HtmlService: { createHtmlOutput: h => ({ h, setTitle() { return this; }, addMetaTag() { return this; } }) },
    SpreadsheetApp: { flush() {}, openById: id => ({ getSheetByName: () => ({ n: m.arquivos.find(a => a.id === id).itens }) }) } });
  for (const f of novo ? ['Codigo.gs', 'Referencia.gs', 'Api.gs'] : ['Codigo.gs', 'Referencia.gs']) vm.runInContext(ler((novo ? '../dist/api/' : '../src/') + f), ctx, { filename: f });
  Object.assign(ctx, { ss_: () => ({ getId: () => 'p', getUrl: () => 'u' }), sheet_: () => ({ n: m.itens }), lastDataRow_: s => s.n, folder_: () => pasta, conferir() {}, log_() {},
    cfgGet_: k => m.cfg[k] || '', cfgSet_: (k, v) => { m.cfg[k] = v; }, verificarIntegridade: () => ({ problemas: 0, abas: { Lesney: { semId: [], duplicados: m.dup || [] } } }),
    copiarSemScript_: nome => { if (m.falhar) throw new Error('Drive fora do ar'); const criada = new Data(), a = { id: 'c' + ++m.seq, nome, itens: m.curta ? 3 : m.itens, lixo: false, getId: () => a.id, getName: () => nome, getUrl: () => 'u', getDateCreated: () => criada, setTrashed: v => { a.lixo = v; }, setDescription() {} }; m.arquivos.push(a); return a; } });
  ctx.gatilhos = gatilhos; return ctx;
}
const antigo = projeto(false), novo = projeto(true), nomes = () => vivos().map(a => a.nome.replace('Cópia Matchbox — ', '')).sort();

// antes da passagem quem copia é o antigo
antigo.ScriptApp.newTrigger('backupDiario').create(); antigo.ScriptApp.newTrigger('verificacaoSemanal').create();
antigo.backupDiario({}); assert.deepEqual(nomes(), ['Mês 01', 'Sexta']);

// passagem: se a primeira cópia falhar, nada muda de mãos
m.falhar = true; assert.throws(() => novo.instalarRotinas()); assert.equal(m.cfg.rotinas_em, undefined); assert.equal(novo.gatilhos.length, 0); m.falhar = false;
novo.instalarRotinas(); novo.instalarRotinas(); assert.deepEqual(novo.gatilhos.map(t => t.getHandlerFunction()), ['rotinaDiaria', 'rotinaSemanal'], 'rodar de novo não duplica');
let n = m.seq; antigo.backupDiario({}); assert.equal(m.seq, n, 'o antigo não copia mais'); assert.equal(antigo.gatilhos.length, 0, 'e apaga os próprios gatilhos');
assert.equal(antigo.backupDiario(true), 'Cópia Matchbox — Manual', 'o menu da planilha continua servindo numa emergência');

// 14 meses: o número de cópias não cresce
for (let i = 0; i < 425; i++) { m.agora += DIA; novo.rotinaDiaria(); }
assert.equal(vivos().length, 7 + 12 + 1); assert.equal(new Set(nomes()).size, 20);
assert.ok(vivos().filter(a => /Mês/.test(a.nome)).every(a => m.agora - a.getDateCreated() < 366 * DIA)); assert.equal(m.emails.length, 0);

// cópia incompleta ou Drive fora do ar: a anterior fica e o dono é avisado
m.agora += DIA; const antes = vivos().map(a => a.id).sort();
m.curta = true; assert.throws(() => novo.rotinaDiaria(), /incompleta/); m.curta = false; m.falhar = true; assert.throws(() => novo.rotinaDiaria()); m.falhar = false;
assert.deepEqual(vivos().map(a => a.id).sort(), antes); assert.equal(m.emails.length, 2); assert.equal(m.emails[0][0], 'dono@exemplo.com');
m.agora += 2 * DIA; assert.throws(() => novo.rotinaSemanal(), /atrasada/); novo.rotinaSemanal(); m.dup = ['x']; assert.throws(() => novo.rotinaSemanal(), /repetida/); m.dup = null;

// restaurar pelo aplicativo: só arquivo da pasta de cópias
novo.restaurarBackup = id => ({ id }); const G = vm.runInContext('GRAVACAO', novo);
for (const id of ['documento-particular', null, 'planilha']) assert.throws(() => G.restaurarBackupApp([id]), /não encontrada/);
assert.equal(JSON.parse(G.restaurarBackupApp([vivos()[0].id])).id, vivos()[0].id);

// app antigo encerrado mostra só o caminho do novo
m.cfg.gravar_em = 'novo'; const pg = antigo.doGet({}).h; assert.match(pg, /jesimiel-sales\.github\.io\/colecao/); assert.doesNotMatch(pg, /<script/);
console.log('Cópias: todos os testes passaram.');
