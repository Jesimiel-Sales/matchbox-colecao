/**
 * Porta de entrada do aplicativo instalável da coleção.
 *
 * Roda num projeto Apps Script SEPARADO do app antigo, como o dono da planilha, e aceita pedidos
 * da internet. Por isso: nada sai sem sessão, só passam as funções de LEITURA e GRAVACAO e nenhuma página
 * HTML é servida aqui (uma página HTML daria acesso a google.script.run com as permissões do dono).
 *
 * Propriedades do script (Configurações do projeto):
 *   SS_ID         id da planilha Matchbox_Colecao_Marco
 *   USUARIOS      e-mails autorizados, separados por vírgula
 *   CONVITE_PARA  opcional: e-mail de quem vai entrar por convite (ver gerarConvite)
 */

const ACESSO = { CODIGO_MIN: 10, TENTATIVAS: 5, ENVIOS: 3, SESSAO_DIAS: 180, CONVITE_H: 24, APARELHOS: 5, FOTOS: 6, MINIATURAS: 24 };
const LEITURA = {
  getData: a => comFestas_(getData()),
  getListaMack: a => getListaMack(),
  getReferenceJson: a => getReferenceJson(aba_(a[0]), a[1] && typeof a[1] === 'object' ? a[1] : {}),
  getBamca: a => getBamca(aba_(a[0]), String(a[1] || '')),
  getDrivePhoto: a => { fotosPermitidas_([a[0]]); return getDrivePhoto(a[0], 1200); },
  getImageData: a => getImageData(urlReferencia_(a[0])),
  listTrash: a => listTrash(),
  getSeguranca: a => getSeguranca(),
  iaDisponivel: a => iaDisponivel(),
  reconhecerImagem: a => reconhecerImagem(jpeg_(a[0]))
};
/* As funções de src/ confiam em quem chama; aqui cada argumento é conferido antes. */
const GRAVACAO = {
  saveItem: a => { const n = aba_(a[0]), it = itemLimpo_(n, a[1]); if (it.id) semMudanca_(n, it.id, a[2]); return saveItem(n, it); },
  deleteItem: a => deleteItem(aba_(a[0]), idItem_(a[0], a[1])),
  restoreItem: a => { if (!Number.isInteger(a[0]) || a[0] < 2) throw falha_('Item da lixeira inválido.'); return restoreItem(a[0]); },
  setFotoRef: a => setFotoRef(aba_(a[0]), idItem_(a[0], a[1]), a[2] ? urlReferencia_(a[2]) : '', idDrive_(a[3]), a[4] === true),
  uploadPhoto: a => { const n = aba_(a[0]), id = idItem_(n, a[1]); itemAtual_(n, id); return uploadPhoto(n, id, jpeg_(a[2])); },
  removePhoto: a => { const n = aba_(a[0]), id = idItem_(n, a[1]); fotoDoItem_(n, id, a[2]); const r = removePhoto(n, id, a[2]); CacheService.getScriptCache().remove('ids_fotos'); return r; },
  setCapa: a => { const n = aba_(a[0]), id = idItem_(n, a[1]); return setCapa(n, id, capaLimpa_(n, id, a[2])); },
  backupAgora: a => backupAgora(),
  corrigirIntegridadeApp: a => corrigirIntegridadeApp(),
  gerarPlanilha: a => gerarPlanilha(),
  restaurarBackupApp: a => { // só cópia da pasta de cópias: com outro id, daria para trazer qualquer planilha do dono
    if (!listarBackups_().some(b => b.id === a[0] && b.atual)) throw falha_('Cópia não encontrada.');
    const r = restaurarBackupApp(a[0]); CacheService.getScriptCache().remove('ids_fotos'); return r;
  },
  setProcura: a => setProcura((Array.isArray(a[0]) ? a[0] : []).filter(x => x && typeof x === 'object'))
};

/** Mensagens de src/ que podem chegar à tela; as outras ficam só no registro. */
const AVISOS = /^(Informe o nome|Item [LS]-|Item não encontrado|Este item já está|A planilha está ocupada|Os cadastros |Formato de imagem|A foto não está|A cópia )/;

function doGet() { return ContentService.createTextOutput('Servidor da coleção: no ar.'); }

function doPost(e) {
  let r;
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.acao === 'pedirCodigo') r = pedirCodigo_(p.email);
    else if (p.acao === 'entrar') r = entrar_(p.email, p.codigo);
    else if (p.acao === 'convite') r = usarConvite_(p.convite);
    else {
      const s = sessao_(p.token);
      if (!s) r = { erro: 'Entre de novo no aplicativo.', login: true };
      else if (p.acao === 'sair') { props_().deleteProperty(s.chave); r = { ok: true }; }
      else if (p.acao === 'fotos') r = { ok: true, r: fotos_(p.ids, p.mini === true) };
      else if (p.acao === 'chamar' && Object.prototype.hasOwnProperty.call(LEITURA, p.fn)) r = { ok: true, r: LEITURA[p.fn](Array.isArray(p.args) ? p.args : []) };
      else if (p.acao === 'chamar' && Object.prototype.hasOwnProperty.call(GRAVACAO, p.fn)) r = { ok: true, r: umaVez_(s.email, p.pedido, () => GRAVACAO[p.fn](Array.isArray(p.args) ? p.args : [])) };
      else r = { erro: 'O aplicativo não tem esta função.' };
    }
  } catch (err) {
    console.error(err && err.stack || err);
    r = { erro: err && (err.publico || AVISOS.test(err.message)) ? err.message : 'O servidor não conseguiu responder. Tente de novo.' };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------------------------------------------------------- acesso */

function props_() { return PropertiesService.getScriptProperties(); }
function falha_(msg) { const e = new Error(msg); e.publico = true; return e; }
function hash_(v) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(v), Utilities.Charset.UTF_8)); }
function email_(v) { return String(v || '').trim().toLowerCase().slice(0, 120); }
function autorizado_(email) { return !!email && String(props_().getProperty('USUARIOS') || '').split(',').map(email_).indexOf(email) >= 0; }
function travar_(fn) {
  const l = LockService.getScriptLock();
  if (!l.tryLock(10000)) throw falha_('Servidor ocupado. Tente de novo em alguns segundos.');
  try { return fn(); } finally { l.releaseLock(); }
}

/** A resposta é a mesma para e-mail autorizado ou não, para não revelar quem usa o app. */
function pedirCodigo_(v) {
  const email = email_(v);
  if (!autorizado_(email)) return { ok: true };
  const codigo = travar_(() => {
    const c = CacheService.getScriptCache(), kE = 'env:' + hash_(email), n = Number(c.get(kE) || 0);
    if (n >= ACESSO.ENVIOS) return '';
    c.put(kE, String(n + 1), 900);
    // 8 algarismos tirados de um UUID aleatório
    const cod = String(parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1e8).padStart(8, '0');
    c.put('cod:' + hash_(email), JSON.stringify({ h: hash_(email + cod), t: 0, ate: Date.now() + ACESSO.CODIGO_MIN * 60000 }), ACESSO.CODIGO_MIN * 60);
    return cod;
  });
  if (codigo) MailApp.sendEmail(email, 'Código do Matchbox: ' + codigo.slice(0, 4) + ' ' + codigo.slice(4),
    'Seu código para entrar no aplicativo da coleção: ' + codigo.slice(0, 4) + ' ' + codigo.slice(4) +
    '\n\nEle vale ' + ACESSO.CODIGO_MIN + ' minutos. Se você não pediu, ignore este e-mail.', { name: 'Matchbox' });
  return { ok: true };
}

function entrar_(v, codigo) {
  const email = email_(v), k = 'cod:' + hash_(email), c = CacheService.getScriptCache();
  return travar_(() => {
    const g = JSON.parse(c.get(k) || 'null'), erro = 'Código errado ou vencido.';
    if (!g || g.ate < Date.now() || !autorizado_(email)) throw falha_(erro);
    if (g.h !== hash_(email + String(codigo || '').replace(/\D/g, ''))) {
      g.t++;
      if (g.t >= ACESSO.TENTATIVAS) c.remove(k); else c.put(k, JSON.stringify(g), Math.max(1, Math.ceil((g.ate - Date.now()) / 1000)));
      throw falha_(erro);
    }
    c.remove(k);
    return abrirSessao_(email);
  });
}

function usarConvite_(v) {
  return travar_(() => {
    const g = JSON.parse(props_().getProperty('convite') || 'null');
    if (!v || !g || g.ate < Date.now() || g.h !== hash_(v) || !autorizado_(g.e)) throw falha_('Este convite já foi usado ou venceu. Peça outro ao Je.');
    props_().deleteProperty('convite');
    return abrirSessao_(g.e);
  });
}

/** Guarda só o hash do token. Mantém no máximo APARELHOS sessões por pessoa. */
function abrirSessao_(email) {
  const p = props_(), todas = p.getProperties(), token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  Object.keys(todas).filter(k => k.indexOf('s:') === 0).map(k => [k, JSON.parse(todas[k])]).filter(x => x[1].e === email)
    .sort((a, b) => b[1].u - a[1].u).slice(ACESSO.APARELHOS - 1).forEach(x => p.deleteProperty(x[0]));
  p.setProperty('s:' + hash_(token), JSON.stringify({ e: email, u: Date.now() }));
  return { ok: true, token: token };
}

function sessao_(token) {
  if (!/^[0-9a-f]{64}$/.test(token || '')) return null;
  const chave = 's:' + hash_(token), s = JSON.parse(props_().getProperty(chave) || 'null');
  if (!s) return null;
  if (!autorizado_(s.e) || Date.now() - s.u > ACESSO.SESSAO_DIAS * 864e5) { props_().deleteProperty(chave); return null; }
  if (Date.now() - s.u > 864e5) { s.u = Date.now(); props_().setProperty(chave, JSON.stringify(s)); }
  return { chave: chave, email: s.e };
}

/** Rode no editor para quem não vai digitar código: o link aparece no registro e vale uma vez, por 24 horas. */
function gerarConvite() {
  const email = email_(props_().getProperty('CONVITE_PARA'));
  if (!autorizado_(email)) throw new Error('Preencha CONVITE_PARA com um e-mail que esteja em USUARIOS.');
  const v = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  props_().setProperty('convite', JSON.stringify({ h: hash_(v), e: email, ate: Date.now() + ACESSO.CONVITE_H * 36e5 }));
  console.log('Envie este link só para ' + email + ':\nhttps://jesimiel-sales.github.io/colecao/#convite=' + v);
}

/** Rode no editor se um celular for perdido: todos os aparelhos precisam entrar de novo. */
function encerrarSessoes() { const p = props_(); p.getKeys().filter(k => k.indexOf('s:') === 0).forEach(k => p.deleteProperty(k)); }

/** Rode uma vez no editor, para autorizar o projeto e conferir a instalação. */
function conferir() {
  const d = JSON.parse(getData());
  console.log(d.sheets.Lesney.length + ' Lesney, ' + d.sheets.Superfast.length + ' Superfast');
  console.log('Quem grava: ' + (cfgGet_('gravar_em') === 'novo' ? 'o aplicativo novo' : 'o app antigo') + '. Pasta das fotos: ' + folder_('pasta_fotos_id', 'Matchbox • Fotos da coleção').getName());
  const ids = Object.keys(idsDeFotos_()).slice(0, 2);
  console.log('Fotos de teste: ' + Object.values(fotos_(ids)).map(x => x ? Math.round(x.length / 1024) + ' KB' : 'falhou').join(', '));
  console.log('E-mails autorizados: ' + String(props_().getProperty('USUARIOS') || '').split(',').filter(email_).length + '. Envios de e-mail restantes hoje: ' + MailApp.getRemainingDailyQuota());
}

/* ---------------------------------------------------------------- limites do que pode ser lido */

function aba_(n) { if (!Object.prototype.hasOwnProperty.call(SCHEMA, n)) throw falha_('Aba desconhecida.'); return n; }

function idsDeFotos_() {
  const m = {};
  Object.keys(SCHEMA).forEach(n => {
    const sh = sheet_(n), last = sh.getLastRow();
    if (last >= APP.FIRST) sh.getRange(APP.FIRST, APP.TECH_COL + 2, last - APP.FIRST + 1, 1).getValues()
      .forEach(r => String(r[0] || '').split(';').forEach(id => { if (id) m[id] = 1; }));
  });
  return m;
}

/** O script roda como o dono: sem esta conferência, daria para pedir qualquer arquivo do Drive dele. */
function fotosPermitidas_(ids) {
  // cada entrada do cache aceita 100 KB: a lista vai em partes, para continuar cabendo com a coleção crescendo
  const c = CacheService.getScriptCache(), n = Number(c.get('ids_fotos') || 0);
  if (n) {
    const m = new Set();
    for (let i = 0; i < n; i++) String(c.get('ids_fotos' + i) || '').split(' ').forEach(id => m.add(id));
    if (ids.every(id => typeof id === 'string' && id && m.has(id))) return;
  }
  const m = idsDeFotos_(), lista = Object.keys(m), partes = Math.ceil(lista.length / 1500);
  for (let i = 0; i < partes; i++) c.put('ids_fotos' + i, lista.slice(i * 1500, (i + 1) * 1500).join(' '), 3600);
  c.put('ids_fotos', String(partes), 3600);
  if (!ids.every(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(m, id))) throw falha_('Foto fora da coleção.');
}

/** Recados das datas comemorativas: chave "festas" da aba _Config, em JSON ({"namorados":"..."}). Ficam na planilha porque o código é público. */
function comFestas_(dados) {
  let f = {};
  try { f = JSON.parse(cfgGet_('festas') || '{}') || {}; } catch (e) { console.error('festas: ' + e.message); }
  const ok = {};
  Object.keys(f).forEach(k => { if (/^[a-z]{1,20}$/.test(k) && typeof f[k] === 'string' && f[k]) ok[k] = f[k].slice(0, 120); });
  return Object.keys(ok).length ? dados.slice(0, -1) + ',"festas":' + JSON.stringify(ok) + '}' : dados;
}

function urlReferencia_(u) {
  if (!/^https?:\/\/(www\.)?(fcarnahan\.com|vbd2-archive\.in-nz\.com|bamca\.org)\/[^\s@]*$/i.test(String(u || ''))) throw falha_('Endereço de imagem não permitido.');
  return u;
}

/* ---------------------------------------------------------------- limites do que pode ser gravado */

/** Se a internet cair no meio, o aplicativo repete o pedido com o mesmo número: a resposta guardada evita gravar duas vezes. */
function umaVez_(email, pedido, fn) {
  if (!/^[0-9a-f-]{36}$/.test(pedido || '')) throw falha_('Pedido inválido. Recarregue o aplicativo.');
  const c = CacheService.getScriptCache(), k = 'ped:' + hash_(email + pedido);
  const antes = travar_(() => { const v = c.get(k); if (!v) c.put(k, '...', 400); return v; });
  if (antes === '...') throw falha_('O pedido anterior ainda está sendo gravado. Espere um minuto e tente de novo.');
  if (antes) return JSON.parse(antes).r;
  let r;
  try { r = fn(); } catch (e) { c.remove(k); throw e; }
  try { c.put(k, JSON.stringify({ r: r }), 21600); } catch (e) { c.put(k, '...', 21600); }
  return r;
}
function idItem_(n, id) { if (typeof id !== 'string' || !/^[LS]-\d{5,}$/.test(id) || id[0] !== SCHEMA[aba_(n)].prefix) throw falha_('Item inválido.'); return id; }
function idDrive_(id) { if (id == null || id === '') return null; if (typeof id !== 'string' || !/^[\w-]{10,100}$/.test(id)) throw falha_('Foto inválida.'); return id; }
function itemAtual_(n, id) {
  const sh = sheet_(n), row = findRow_(sh, id);
  if (!row) throw falha_('Item não encontrado: ' + id);
  return rowToItem_(n, sh.getRange(row, 1, 1, width_()).getValues()[0]);
}
/** Só campos do cadastro. "fotos" fica de fora: com ele daria para apontar para qualquer arquivo do Drive do dono. */
function itemLimpo_(n, o) {
  if (!o || typeof o !== 'object') throw falha_('Cadastro inválido.');
  const it = {}, ok = (k, v) => {
    if (v === null || v === undefined) v = '';
    if (typeof v !== 'string' && typeof v !== 'number') throw falha_('Cadastro inválido.');
    if (String(v).length > 1000) throw falha_('Texto longo demais.');
    it[k] = typeof v === 'string' ? v.replace(/^[\s=]+/, '') : v; // texto que começa com "=" viraria fórmula na planilha
  };
  SCHEMA[n].fields.map(f => f[0]).concat('manuais').forEach(k => { if (Object.prototype.hasOwnProperty.call(o, k)) ok(k, o[k]); });
  if (o.id) it.id = idItem_(n, o.id);
  return it;
}
/** O aplicativo abre com a cópia do aparelho: não deixa uma edição feita sobre dados antigos apagar outra mais nova. */
function semMudanca_(n, id, visto) {
  if (String(itemAtual_(n, id).atualizado || '') !== String(visto || ''))
    throw falha_('Esta miniatura mudou em outro aparelho. No menu, toque em “Recarregar dados da planilha” e edite de novo.');
}
function jpeg_(d) {
  if (typeof d !== 'string' || d.length > 8e6 || !/^data:image\/jpeg;base64,\/9j\//.test(d.slice(0, 40)) || /[^A-Za-z0-9+\/=]/.test(d.slice(23))) throw falha_('Foto inválida ou grande demais.');
  return d;
}
/** removePhoto apaga o arquivo pedido: aqui só passa foto que está neste item. */
function fotoDoItem_(n, id, foto) {
  if (typeof foto !== 'string' || !foto || String(itemAtual_(n, id).fotos || '').split(';').indexOf(foto) < 0) throw falha_('A foto não está neste item.');
  return foto;
}
function capaLimpa_(n, id, v) {
  v = String(v || '');
  if (v === '' || v === 'ref') return v;
  if (!/^[\w-]+(\|([\d.]{1,8}(,[\d.]{1,8}){3})?)?$/.test(v)) throw falha_('Enquadramento inválido.');
  fotoDoItem_(n, id, v.split('|')[0]);
  return v;
}

/* ---------------------------------------------------------------- rotinas: cópia diária e conferência semanal */

/** Rode uma vez no editor: traz para cá a cópia diária (3h) e a conferência semanal (segunda, 4h) e faz a primeira cópia. */
function instalarRotinas() {
  const feita = backupDiario(true); // antes de assumir, prova que este projeto consegue copiar
  ScriptApp.getProjectTriggers().filter(t => /^rotina(Diaria|Semanal)$/.test(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('rotinaDiaria').timeBased().everyDays(1).atHour(3).inTimezone(APP.TZ).create();
  ScriptApp.newTrigger('rotinaSemanal').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(4).inTimezone(APP.TZ).create();
  props_().setProperty('gatilho_backup', new Date().toISOString());
  withLock_(() => cfgSet_('rotinas_em', 'novo'));
  rotinaDiaria();
  console.log('Rotinas ligadas aqui. Cópias feitas: "' + feita + '", a de hoje e a do mês. Na pasta: ' + listarBackups_().length + '.');
  conferir();
}
function rotinaDiaria() { comAviso_('A cópia diária', () => backupDiario()); }
function rotinaSemanal() {
  comAviso_('A conferência semanal', () => {
    const r = verificacaoSemanal();
    if (r && r.copiaRefeita) throw new Error('A cópia diária estava atrasada e foi refeita agora.');
    if (r && !r.ok) throw new Error('Há ' + r.repetidos + ' identificação(ões) repetida(s). Veja "Segurança dos dados" no aplicativo.');
  });
}
/** Falha silenciosa é o pior defeito de uma cópia de segurança: o dono da planilha recebe um e-mail. */
function comAviso_(nome, fn) {
  try { fn(); } catch (e) {
    try { MailApp.sendEmail(DriveApp.getFileById(ss_().getId()).getOwner().getEmail(), 'Matchbox: ' + nome.toLowerCase() + ' precisa de atenção', nome + ' avisou:\n\n' + e.message); } catch (x) { console.error(x); }
    throw e;
  }
}

/** Rode no editor SÓ depois de o app antigo estar publicado com esta mesma versão de src/. Daí em diante só o aplicativo novo grava. */
function ligarGravacao() { withLock_(() => cfgSet_('gravar_em', 'novo')); conferir(); }
/** Volta tudo: quem grava é o app antigo. */
function desligarGravacao() { withLock_(() => cfgSet_('gravar_em', 'antigo')); conferir(); }

/** Várias fotos reduzidas (800 px) num pedido só. Devolve { id: data URL ou null }. */
function fotos_(ids, mini) {
  ids = Array.isArray(ids) ? ids.slice(0, mini ? ACESSO.MINIATURAS : ACESSO.FOTOS) : [];
  if (!ids.length) return {};
  fotosPermitidas_(ids);
  const auth = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, out = {};
  let rs = [];
  try {
    rs = UrlFetchApp.fetchAll(ids.map(id => ({ url: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (mini ? 400 : 800), headers: auth, muteHttpExceptions: true })));
  } catch (e) { /* cai no arquivo original */ }
  ids.forEach((id, i) => {
    try {
      const b = rs[i] && rs[i].getResponseCode() === 200 ? rs[i].getBlob() : null;
      out[id] = b && /^image\//.test(b.getContentType() || '') ? 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) : getDrivePhoto(id, 800);
    } catch (e) { out[id] = null; }
  });
  return out;
}
