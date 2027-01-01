// Faz o papel do google.script para as telas de src/Index.html, que não sabem que saíram do Apps Script.
// Leituras: mostra o que está guardado no aparelho e atualiza por trás. Gravações: ficam para a etapa 2.
(() => {
  if (!MBX.api || !MBX.token()) { location.replace('./'); return; }
  const GUARDAR = ['getData', 'getListaMack', 'getReferenceJson', 'getBamca'], MAX_FOTOS = 800;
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

  /* ---- fotos da coleção: em grupos, com login, guardadas no aparelho ---- */
  let fila = new Map(), relogio, ativos = 0;
  const pendentes = new Map();
  function rodarFila() {
    clearTimeout(relogio); relogio = 0;
    while (ativos < 3 && fila.size) {
      const grupo = [...fila].slice(0, 6); grupo.forEach(([id]) => fila.delete(id)); ativos++;
      pedir({ acao: 'fotos', ids: grupo.map(x => x[0]) }).then(j => grupo.forEach(([id, p]) => {
        if (!j.r[id]) return p.no(new Error('Foto indisponível.'));
        MBX.gravar('fotos', id, { v: j.r[id], uso: Date.now() }); p.ok(j.r[id]);
      }), e => grupo.forEach(([, p]) => p.no(e))).finally(() => { ativos--; rodarFila(); });
    }
  }
  function foto(id) {
    if (pendentes.has(id)) return pendentes.get(id);
    const p = MBX.ler('fotos', id).then(g => {
      if (g) { MBX.gravar('fotos', id, { v: g.v, uso: Date.now() }); return g.v; }
      return new Promise((ok, no) => { fila.set(id, { ok, no }); relogio = relogio || setTimeout(rodarFila, 60); });
    }).finally(() => pendentes.delete(id));
    pendentes.set(id, p);
    return p;
  }
  /** Mantém as fotos vistas por último. */
  const limpar = () => MBX.pedir('fotos', 'readwrite', s => {
    const n = s.count();
    n.onsuccess = () => { let sobra = n.result - MAX_FOTOS; if (sobra > 0) s.index('uso').openCursor().onsuccess = e => { const c = e.target.result; if (c && sobra-- > 0) { c.delete(); c.continue(); } }; };
  }).catch(() => {});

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
      if (!(args[1] > 1000)) return foto(args[0]);
      return pedir({ acao: 'chamar', fn, args }).then(j => j.r, e => { if (e.rede) return foto(args[0]); throw e; });
    }
    if (GUARDAR.includes(fn)) return ler(fn, args);
    if (fn === 'getImageData') return (await pedir({ acao: 'chamar', fn, args })).r;
    if (fn === 'iaDisponivel') return false;
    throw new Error('Nesta fase o aplicativo é só para consulta.');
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
      const n = document.createElement('div'); n.className = 'info'; n.textContent = 'Este aplicativo é para consultar. Para cadastrar ou mudar algo, use o app de antes.';
      document.querySelector('#menuNav h3').after(n);
    });
  });
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  setTimeout(limpar, 20000);
})();
