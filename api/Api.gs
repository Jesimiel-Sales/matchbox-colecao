/**
 * Porta de entrada do aplicativo instalável da coleção.
 *
 * Roda num projeto Apps Script SEPARADO do app antigo, como o dono da planilha, e aceita pedidos
 * da internet. Por isso: nada sai sem sessão, só passam as funções de LEITURA e nenhuma página
 * HTML é servida aqui (uma página HTML daria acesso a google.script.run com as permissões do dono).
 *
 * Propriedades do script (Configurações do projeto):
 *   SS_ID         id da planilha Matchbox_Colecao_Marco
 *   USUARIOS      e-mails autorizados, separados por vírgula
 *   CONVITE_PARA  opcional: e-mail de quem vai entrar por convite (ver gerarConvite)
 */

const ACESSO = { CODIGO_MIN: 10, TENTATIVAS: 5, ENVIOS: 3, SESSAO_DIAS: 180, CONVITE_H: 24, APARELHOS: 5, FOTOS: 6 };
const LEITURA = {
  getData: a => getData(),
  getListaMack: a => getListaMack(),
  getReferenceJson: a => getReferenceJson(aba_(a[0]), a[1] && typeof a[1] === 'object' ? a[1] : {}),
  getBamca: a => getBamca(aba_(a[0]), String(a[1] || '')),
  getDrivePhoto: a => { fotosPermitidas_([a[0]]); return getDrivePhoto(a[0], 1200); },
  getImageData: a => getImageData(urlReferencia_(a[0]))
};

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
      else if (p.acao === 'fotos') r = { ok: true, r: fotos_(p.ids) };
      else if (p.acao === 'chamar' && Object.prototype.hasOwnProperty.call(LEITURA, p.fn)) r = { ok: true, r: LEITURA[p.fn](Array.isArray(p.args) ? p.args : []) };
      else r = { erro: 'Nesta fase o aplicativo é só para consulta.' };
    }
  } catch (err) {
    console.error(err && err.stack || err);
    r = { erro: err && err.publico ? err.message : 'O servidor não conseguiu responder. Tente de novo.' };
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
  const c = CacheService.getScriptCache(), hit = c.get('ids_fotos');
  if (hit) { const m = JSON.parse(hit); if (ids.every(id => m.indexOf(id) >= 0)) return; }
  const m = idsDeFotos_(), txt = JSON.stringify(Object.keys(m));
  if (txt.length < 95000) c.put('ids_fotos', txt, 3600);
  if (!ids.every(id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(m, id))) throw falha_('Foto fora da coleção.');
}

function urlReferencia_(u) {
  if (!/^https?:\/\/(www\.)?(fcarnahan\.com|vbd2-archive\.in-nz\.com|bamca\.org)\/[^\s@]*$/i.test(String(u || ''))) throw falha_('Endereço de imagem não permitido.');
  return u;
}

/** Várias fotos reduzidas (800 px) num pedido só. Devolve { id: data URL ou null }. */
function fotos_(ids) {
  ids = Array.isArray(ids) ? ids.slice(0, ACESSO.FOTOS) : [];
  if (!ids.length) return {};
  fotosPermitidas_(ids);
  const auth = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, out = {};
  let rs = [];
  try {
    rs = UrlFetchApp.fetchAll(ids.map(id => ({ url: 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w800', headers: auth, muteHttpExceptions: true })));
  } catch (e) { /* cai no arquivo original */ }
  ids.forEach((id, i) => {
    try {
      const b = rs[i] && rs[i].getResponseCode() === 200 ? rs[i].getBlob() : null;
      out[id] = b && /^image\//.test(b.getContentType() || '') ? 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()) : getDrivePhoto(id, 800);
    } catch (e) { out[id] = null; }
  });
  return out;
}
