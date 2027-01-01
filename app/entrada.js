// Entrada: login, instalação e abertura. Sem MBX.api (config.js), só instala o ícone do app antigo,
// cujo endereço chega depois do # no link e fica guardado apenas no aparelho.
(() => {
  const $ = id => document.getElementById(id), CHAVE = 'colecao_app', TELAS = ['fEmail', 'fCodigo', 'aceitar', 'instalar', 'passos', 'abrir'];
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const dizer = (t, p) => { $('titulo').textContent = t; $('texto').textContent = p; };
  const mostrar = (...ids) => TELAS.forEach(i => { $(i).hidden = !ids.includes(i); });
  let convite = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (!$('passos').hidden) mostrar('instalar', 'abrir'); });
  addEventListener('appinstalled', () => { mostrar('abrir'); dizer('Pronto', MBX.api ? 'O Matchbox está na tela do celular. Ele é para consultar. Para cadastrar ou mudar algo, continue usando o app de antes.'
    : 'O Matchbox está na tela do celular. Apague o atalho antigo, sem a imagem.'); });
  $('instalar').onclick = async () => {
    if (!convite) return;
    const c = convite; convite = null; c.prompt();
    if ((await c.userChoice).outcome !== 'accepted') mostrar('passos', 'abrir');
  };
  function telaInstalar(abrir) {
    $('abrir').onclick = abrir;
    dizer('Instalar o Matchbox', 'O ícone da caixa amarela vai para a tela do celular.');
    mostrar(convite ? 'instalar' : 'passos', 'abrir');
  }

  if (MBX.api) {
    const abrir = () => location.replace('app.html');
    const dentro = () => { if (instalado) abrir(); else telaInstalar(abrir); };
    navigator.serviceWorker?.register('sw.js').catch(() => {});
    const m = /^#convite=([0-9a-f]{64})$/.exec(location.hash);
    if (m) history.replaceState(null, '', location.pathname); // o convite não fica no histórico
    if (MBX.token()) return dentro();

    const ocupar = async (botao, espera, f) => {
      const t = botao.textContent; botao.disabled = true; botao.textContent = espera;
      try { await f(); } catch (e) { $('texto').textContent = e.message + (/^Código errado/.test(e.message) ? ' Confira os números ou toque em “Receber outro código”.' : ''); } finally { botao.disabled = false; botao.textContent = t; }
    };
    const pedirEmail = () => { dizer('Entrar no Matchbox', 'Você recebe um código por e-mail. É só uma vez neste aparelho.'); mostrar('fEmail'); };
    if (m) {
      // entra só com um toque: a prévia do link no WhatsApp não gasta o convite
      dizer('Bem-vindo', 'Toque no botão para entrar na coleção.'); mostrar('aceitar');
      $('aceitar').onclick = () => ocupar($('aceitar'), 'Entrando...', async () => { 
        let r;
        try { r = await MBX.servidor({ acao: 'convite', convite: m[1] }); }
        catch (e) {
          if (e.rede) throw e; // sem internet o convite continua valendo
          dizer('Este convite não vale mais', 'Digite seu e-mail para receber um código, ou peça outro convite ao Je.'); mostrar('fEmail'); return;
        }
        MBX.entrou(r.token); dentro();
      });
    } else pedirEmail();
    $('fEmail').onsubmit = e => {
      e.preventDefault();
      ocupar(e.submitter || $('fEmail').querySelector('button'), 'Enviando...', async () => {
        await MBX.servidor({ acao: 'pedirCodigo', email: $('email').value });
        dizer('Digite o código', 'Se este e-mail tiver acesso, o código chega em instantes e vale 10 minutos. Veja também a caixa de spam.');
        mostrar('fCodigo'); $('codigo').value = ''; $('codigo').focus();
      });
    };
    $('fCodigo').onsubmit = e => {
      e.preventDefault();
      ocupar($('fCodigo').querySelector('button'), 'Entrando...', async () => {
        MBX.entrou((await MBX.servidor({ acao: 'entrar', email: $('email').value, codigo: $('codigo').value })).token); dentro();
      });
    };
    $('outro').onclick = pedirEmail;
    return;
  }

  /* ---- enquanto o servidor novo não existe: atalho com ícone para o app antigo ---- */
  const valido = v => /^AKfycb[\w-]{20,120}$/.test(v || '');
  const guardado = () => { try { const v = localStorage.getItem(CHAVE); return valido(v) ? v : ''; } catch { return ''; } };
  const recebido = valido(location.hash.slice(1)) ? location.hash.slice(1) : '';
  let id = guardado();
  // um link de outra pessoa não troca o app já guardado sem confirmação
  if (recebido && recebido !== id && (!id || confirm('Este link é de outro endereço do app. Usar o novo endereço?'))) {
    id = recebido;
    try { localStorage.setItem(CHAVE, id); } catch { /* sem armazenamento: vale só para esta visita */ }
  }
  if (!id) { dizer('Falta um passo', 'Abra o app da coleção pelo link de sempre, toque no menu, em “Ícone do app no celular”, e depois em “Instalar com o ícone”.'); return; }
  const abrir = () => { location.href = 'https://script.google.com/macros/s/' + id + '/exec'; };
  if (!instalado) return telaInstalar(abrir);
  // ao voltar do app para esta página, mostra o botão em vez de abrir de novo sozinho
  let jaAbriu = false;
  try { jaAbriu = !!sessionStorage.getItem('abriu'); sessionStorage.setItem('abriu', '1'); } catch { /* segue */ }
  if (!jaAbriu) return abrir();
  $('abrir').onclick = abrir; mostrar('abrir'); dizer('Matchbox', 'Toque no botão para voltar à coleção.');
})();
