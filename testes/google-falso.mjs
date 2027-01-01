// Imita o mínimo do Apps Script para rodar o servidor montado (dist/api) no Node, com dados fictícios.
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
class Aba {
  constructor(v, colunas = 30) { this.v = v; this.colunas = colunas; }
  getLastRow() { return this.v.length; }
  getMaxColumns() { return this.colunas; }
  insertRowAfter(l) { falso.gravou++; this.v.splice(l, 0, Array(this.colunas).fill('')); }
  deleteRow(l) { falso.gravou++; this.v.splice(l - 1, 1); }
  appendRow(r) { falso.gravou++; this.v.push([...r]); }
  getRange(l, c, nl = 1, nc = 1) {
    const ler = () => Array.from({ length: nl }, (_, i) => Array.from({ length: nc }, (_, j) => this.v[l - 1 + i]?.[c - 1 + j] ?? ''));
    return {
      getValues: ler, getValue: () => ler()[0][0], getDisplayValues: () => ler().map(x => x.map(String)),
      setValue: x => { falso.gravou++; this.v[l - 1][c - 1] = x; },
      setValues: m => { falso.gravou++; m.forEach((r, i) => r.forEach((x, j) => { this.v[l - 1 + i][c - 1 + j] = x; })); },
      createTextFinder: t => ({ matchEntireCell: () => ({ findNext: () => { const i = ler().findIndex(r => r[0] === t); return i < 0 ? null : { getRow: () => l + i }; } }) })
    };
  }
}
const TEC = ['ID', 'Foto ref.', 'Fotos coleção', 'Atualizado em', 'Alterado manualmente', 'Foto principal'];
const linha = o => { const r = Array(30).fill(''); Object.entries(o).forEach(([c, v]) => { r[c - 1] = v; }); return r; };
const cab = linha(Object.fromEntries(TEC.map((t, i) => [25 + i, t])));
const lesney = Array.from({ length: 40 }, (_, i) => linha({ 1: i + 1, 3: i + 1 + 'A1', 5: 'Carro teste ' + (i + 1), 6: 'verde', 13: 1960, 25: 'L-' + String(i + 1).padStart(5, '0'), 27: 'foto' + (i + 1) }));
const sf = [linha({ 1: 1, 4: '1A1', 6: 'Superfast teste', 7: 'azul', 14: 1970, 25: 'S-00001', 27: 'fotoS1' })];

export const falso = {
  gravou: 0, arquivos: {}, emails: [], pedidos: [], agora: 0, props: { SS_ID: 'planilha', USUARIOS: 'marco@exemplo.com, JE@exemplo.com', CONVITE_PARA: 'marco@exemplo.com' }, cache: new Map(), registro: [],
  abas: { Lesney: new Aba([[], [], cab, ...lesney]), Superfast: new Aba([[], [], [...cab], ...sf]), _Config: new Aba([['lista_procura', '[]'], ['pasta_fotos_id', 'pastaFotos']]), _Log: new Aba([['log']]), _Lixeira: new Aba([['lixeira']]),
    _Ref: new Aba([['chave', 'data', 'json'], ['fc:1A', '', JSON.stringify({ cod: '1A', nome: 'Road Roller', ano: 1953, vars: { 1: { desc: 'green body' }, 2: { desc: 'red body' } } })]]), _BAMCA: new Aba([['c']]) }
};
const blob = (b, t) => ({ getBytes: () => b, getContentType: () => t });
class Data extends Date { constructor(...a) { a.length ? super(...a) : super(Date.now() + falso.agora); } static now() { return Date.now() + falso.agora; } }
const ctx = vm.createContext({
  Date: Data, console: { log: x => falso.registro.push(String(x)), error: x => falso.registro.push('ERRO ' + x) },
  SpreadsheetApp: { getActiveSpreadsheet: () => null, openById: id => { if (id !== 'planilha') throw new Error('id'); return { getSheetByName: n => falso.abas[n] || null, getId: () => id }; }, flush() {} },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => falso.props[k] ?? null, setProperty: (k, v) => { falso.props[k] = String(v); }, deleteProperty: k => { delete falso.props[k]; }, getProperties: () => ({ ...falso.props }), getKeys: () => Object.keys(falso.props) }) },
  CacheService: { getScriptCache: () => ({ get: k => falso.cache.get(k) ?? null, put: (k, v) => { falso.cache.set(k, v); }, remove: k => { falso.cache.delete(k); } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  Utilities: { getUuid: () => randomUUID(), DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' }, Charset: { UTF_8: 'utf8' }, computeDigest: (a, t) => createHash(a).update(t).digest(),
    base64Decode: b => [...Buffer.from(b, 'base64')], newBlob: () => ({}),
    base64Encode: b => Buffer.from(b).toString('base64'), base64EncodeWebSafe: b => Buffer.from(b).toString('base64url'), formatDate: d => d.toISOString().slice(0, 10) },
  MailApp: { sendEmail: (para, assunto) => falso.emails.push({ para, assunto }), getRemainingDailyQuota: () => 100 },
  ScriptApp: { getOAuthToken: () => 'oauth' },
  UrlFetchApp: { fetchAll: rs => rs.map(r => { falso.pedidos.push(r); return { getResponseCode: () => /foto2&/.test(r.url) ? 403 : 200, getBlob: () => blob(PNG, 'image/png') }; }), fetch: url => { falso.pedidos.push({ url }); return { getResponseCode: () => 200, getBlob: () => blob(PNG, 'image/png') }; } },
  DriveApp: { getFolderById: () => ({ getName: () => 'Fotos', createFile: () => { const id = 'nova' + (Object.keys(falso.arquivos).length + 1); falso.arquivos[id] = { lixo: false }; return { getId: () => id, setDescription() {}, setTrashed: v => { falso.arquivos[id].lixo = v; } }; } }),
    getFileById: id => { falso.pedidos.push({ drive: id }); return { setTrashed: v => { (falso.arquivos[id] ||= {}).lixo = v; }, setDescription() {}, setName() {}, getName: () => 'x.jpg', getBlob: () => blob(PNG, 'image/png') }; } },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ t, setMimeType() { return this; } }) }
});
for (const f of ['Codigo.gs', 'Referencia.gs', 'Api.gs']) vm.runInContext(readFileSync(new URL('../dist/api/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
export const servidor = corpo => JSON.parse(ctx.doPost({ postData: { contents: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) } }).t);
export const rodar = nome => ctx[nome]();
export const codigo = () => falso.emails.at(-1).assunto.replace(/\D/g, '');
