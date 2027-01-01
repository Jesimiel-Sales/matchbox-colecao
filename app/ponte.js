// Faz o papel do google.script para as telas de src/Index.html, que não sabem que saíram do Apps Script.
// Leituras: mostra o que está guardado no aparelho e atualiza por trás. Gravações: direto no servidor, só com internet.
(() => {
  if (!MBX.api || !MBX.token()) { location.replace('./'); return; }
  const GRAVAR = ['saveItem', 'deleteItem', 'restoreItem', 'setFotoRef', 'uploadPhoto', 'removePhoto', 'setCapa', 'setProcura', 'backupAgora', 'corrigirIntegridadeApp', 'restaurarBackupApp', 'gerarPlanilha'];
  const GUARDAR = ['getData', 'getListaMack', 'getReferenceJson', 'getBamca'];
  const sair = () => MBX.esquecer().then(() => location.replace('./'));
  const pedir = corpo => MBX.servidor(corpo).catch(e => { if (e.login) sair(); throw e; });

  /* ---- aviso fixo: sem internet ou dados novos ---- */
  let faixa;
  function avisar(texto, atualizar) {
    if (!document.body) return addEventListener('DOMContentLoaded', () => avisar(texto, atualizar), { once: true });
    if (!faixa) {
      faixa = document.createElement('div'); faixa.id = 'mbxFaixa'; faixa.setAttribute('role', 'status');
      faixa.innerHTML = '<span></span><button type="button">Atualizar</button>';
      faixa.lastChild.onclick = () => location.reload();
      document.body.append(faixa);
    }
    faixa.hidden = !texto; faixa.firstChild.textContent = texto || ''; faixa.lastChild.hidden = !atualizar;
  }
  const quando = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const semData = s => String(s).replace(/"geradoEm":"[^"]*"/, '');

  /* ---- leituras ---- */
  let abriu = false;
  async function ler(fn, args) {
    const k = fn + JSON.stringify(args), g = await MBX.ler('dados', k);
    const rede = () => pedir({ acao: 'chamar', fn, args }).then(async j => { await MBX.gravar('dados', k, { v: j.r, em: Date.now() }); return j.r; });
    if (fn !== 'getData') {
      if (g && Date.now() - g.em < 864e5) return g.v;
      return rede().catch(e => { if (g && e.rede) return g.v; throw e; });
    }
    const semRede = e => { if (e.rede && g) { avisar('Sem conexão. Dados de ' + quando(g.em) + '.'); return g.v; } throw e; };
    if (g && !abriu) { // abertura: mostra já o que está no aparelho
      abriu = true;
      rede().then(v => { if (semData(v) !== semData(g.v)) avisar('A coleção mudou.', true); }).catch(e => { if (e.rede) semRede(e); });
      return g.v;
    }
    abriu = true;
    return rede().then(v => { avisar(''); return v; }, semRede);
  }

  /* ---- gravações: o mesmo pedido repetido depois de uma queda leva o mesmo número e não grava duas vezes ---- */
  const semResposta = new Map(); let copia;
  async function gravar(fn, args) {
    if (fn === 'saveItem' && args[1].id) { // versão que estava na tela, para o servidor recusar edição sobre dados antigos
      const it = (window.__matchbox?.items[args[0]] || []).find(x => x.id === args[1].id);
      args = [args[0], args[1], it ? it.atualizado : ''];
    }
    const k = fn + JSON.stringify(args), pedido = semResposta.get(k) || crypto.randomUUID();
    let r;
    try { r = (await pedir({ acao: 'chamar', fn, args, pedido })).r; semResposta.delete(k); } catch (e) {
      if (e.rede || /ainda está sendo gravado/.test(e.message)) semResposta.set(k, pedido); else semResposta.delete(k);
      throw e.rede ? new Error('sem internet. Espere voltar e toque de novo.') : e;
    }
    if (fn === 'setProcura') {
      const g = await MBX.ler('dados', 'getListaMack[]');
      if (g) await MBX.gravar('dados', 'getListaMack[]', { ...g, v: JSON.stringify({ ...JSON.parse(g.v), procura: JSON.parse(r) }) });
    } else { // a tela já mudou; só renova a cópia do aparelho
      clearTimeout(copia);
      copia = setTimeout(() => pedir({ acao: 'chamar', fn: 'getData', args: [] }).then(j => MBX.gravar('dados', 'getData[]', { v: j.r, em: Date.now() })).catch(() => {}), 2500);
    }
    return r;
  }

  /* ---- fotos da coleção: em grupos, com login, guardadas no aparelho. Miniatura (400 px) para as listas e grande (800 px) para a ficha ---- */
  const filas = { mini: new Map(), grande: new Map() }, GRUPO = { mini: 24, grande: 6 };
  let relogio, ativos = 0;
  const pendentes = new Map();
  function rodarFila() {
    clearTimeout(relogio); relogio = 0;
    while (ativos < 4 && (filas.grande.size || filas.mini.size)) {
      const tipo = filas.grande.size ? 'grande' : 'mini', fila = filas[tipo], grupo = [...fila].slice(0, GRUPO[tipo]); grupo.forEach(([id]) => fila.delete(id)); ativos++;
      pedir({ acao: 'fotos', ids: grupo.map(x => x[0]), mini: tipo === 'mini' }).then(j => grupo.forEach(([id, p]) => {
        if (!j.r[id]) return p.no(new Error('Foto indisponível.'));
        MBX.gravar('fotos', chave(id, tipo), { v: j.r[id], uso: Date.now() }); p.ok(j.r[id]);
      }), e => grupo.forEach(([, p]) => p.no(e))).finally(() => { ativos--; rodarFila(); });
    }
  }
  const chave = (id, tipo) => tipo === 'mini' ? 'm:' + id : id;
  const guardada = async (id, tipo) => {
    const k = chave(id, tipo), g = await MBX.ler('fotos', k);
    if (g && Date.now() - g.uso > 864e5) MBX.gravar('fotos', k, { v: g.v, uso: Date.now() });
    return g && g.v;
  };
  function foto(id, tipo = 'grande') {
    const k = chave(id, tipo);
    if (pendentes.has(k)) return pendentes.get(k);
    const p = guardada(id, tipo).then(v => v || (tipo === 'mini' ? guardada(id, 'grande') : null)).then(v => v || new Promise((ok, no) => {
      filas[tipo].set(id, { ok, no }); relogio = relogio || setTimeout(rodarFila, 40);
    })).catch(async e => { const v = e.rede && tipo === 'grande' && await guardada(id, 'mini'); if (v) return v; throw e; }).finally(() => pendentes.delete(k));
    pendentes.set(k, p);
    return p;
  }
  /** Mantém as fotos vistas por último: todas as miniaturas cabem; das grandes, as 300 mais recentes. */
  const MAX_FOTOS = { mini: 6000, grande: 300 };
  const limpar = () => MBX.pedir('fotos', 'readonly', s => s.index('uso').getAllKeys()).then(ks => {
    const g = ks.filter(k => !String(k).startsWith('m:')), m = ks.filter(k => String(k).startsWith('m:'));
    const fora = [...g.slice(0, Math.max(0, g.length - MAX_FOTOS.grande)), ...m.slice(0, Math.max(0, m.length - MAX_FOTOS.mini))];
    if (fora.length) return MBX.pedir('fotos', 'readwrite', s => { fora.forEach(k => s.delete(k)); });
  }).catch(() => {});
  /** No Wi-Fi, com o aplicativo aberto e parado, adianta as miniaturas que faltam: as listas passam a abrir na hora e sem internet. */
  async function adiantar() {
    const r = navigator.connection;
    if (document.hidden || !navigator.onLine || (r && (r.saveData || r.type === 'cellular'))) return setTimeout(adiantar, 60000);
    const S = window.__matchbox; if (!S || !S.items) return setTimeout(adiantar, 20000);
    if (ativos || filas.mini.size) return setTimeout(adiantar, 3000);
    const tem = new Set(await MBX.pedir('fotos', 'readonly', s => s.getAllKeys()).catch(() => [])), faltam = [];
    for (const it of Object.values(S.items).flat()) { const id = String(it.fotos || '').split(';')[0]; if (id && !tem.has('m:' + id) && !tem.has(id) && !recusadas.has(id)) { faltam.push(id); if (faltam.length === 24) break; } }
    if (!faltam.length) return;
    const ok = await Promise.allSettled(faltam.map(id => foto(id, 'mini')));
    ok.forEach((x, i) => { if (x.status === 'rejected' && !x.reason?.rede) recusadas.add(faltam[i]); });
    setTimeout(adiantar, ok.every(x => x.status === 'rejected') ? 60000 : 2500);
  }
  const recusadas = new Set();

  // imagens do Drive sem tratamento de erro próprio (Carrinho do dia e prévia)
  document.addEventListener('error', e => {
    const i = e.target;
    if (i.tagName !== 'IMG' || i.hasAttribute('onerror')) return;
    const src = i.getAttribute('src'), m = /^https:\/\/drive\.google\.com\/thumbnail\?id=([^&]+)/.exec(src || '');
    if (m) foto(decodeURIComponent(m[1])).then(v => { if (i.getAttribute('src') === src) i.src = v; }).catch(() => {});
  }, true);

  /* ---- google.script ---- */
  async function chamar(fn, args) {
    if (fn === 'getDrivePhoto') {
      if (args[1] === 1) return guardada(args[0], 'mini'); // só o que já está no aparelho
      if (args[1] <= 400) return foto(args[0], 'mini');
      if (!(args[1] > 1000)) return foto(args[0]);
      return pedir({ acao: 'chamar', fn, args }).then(j => j.r, e => { if (e.rede) return foto(args[0]); throw e; });
    }
    if (GUARDAR.includes(fn)) return ler(fn, args);
    if (GRAVAR.includes(fn)) return gravar(fn, args);
    if (['listTrash', 'getSeguranca', 'reconhecerImagem'].includes(fn)) return (await pedir({ acao: 'chamar', fn, args })).r;
    if (fn === 'getImageData') return (await pedir({ acao: 'chamar', fn, args })).r;
    if (fn === 'iaDisponivel') { // sem a chave do Gemini no servidor, o botão da câmera não aparece
      const tem = (await pedir({ acao: 'chamar', fn, args })).r; document.documentElement.classList.toggle('ia', tem); return tem;
    }
    throw new Error('O aplicativo não tem esta função.');
  }
  const corrente = (ok, no) => new Proxy({}, { get: (_, k) => k === 'withSuccessHandler' ? f => corrente(f, no) : k === 'withFailureHandler' ? f => corrente(ok, f)
    : (...args) => { chamar(k, args).then(ok, no); } });
  window.google = { script: {
    run: corrente(() => {}, () => {}),
    url: { getLocation: f => f({ hash: '', parameter: Object.fromEntries(new URLSearchParams(location.search)) }) }
  } };

  /* ---- "Sair" no menu do app ---- */
  addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnMenu').addEventListener('click', () => {
      const b = document.createElement('button'); b.textContent = 'Sair deste aparelho';
      b.onclick = async () => {
        if (!confirm('Sair do Matchbox neste aparelho? Para voltar, será preciso entrar de novo.')) return;
        await MBX.servidor({ acao: 'sair' }).catch(() => {}); sair();
      };
      document.querySelector('#menuNav [data-m=fechar]').before(b);
    });
  });
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  setTimeout(limpar, 20000); setTimeout(adiantar, 15000);
})();
