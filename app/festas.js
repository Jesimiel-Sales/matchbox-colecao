// Enfeites do aplicativo: aniversariante do dia, varal e caminhão dos feriados (só na véspera e no dia).
// Prévia de qualquer data: app.html?festa=2027-02-09
(() => {
  const SIMBOLOS = '<symbol id="fs-ovo" viewBox="0 0 36 46" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"><path d="M18 2c9 0 15 14 15 24s-7 17-15 17S3 36 3 26 9 2 18 2z" fill="var(--c,#F5C400)"/><path d="M4 20l7 5 7-5 7 5 7-5M4 30l7 5 7-5 7 5 7-5" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 2c9 0 15 14 15 24s-7 17-15 17S3 36 3 26 9 2 18 2z" fill="none"/></g></symbol><symbol id="fs-coelho" viewBox="0 0 44 54" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" fill="#fff"><path d="M14 26C6 14 8 2 13 2s7 12 7 22M30 26c8-12 6-24 1-24s-7 12-7 22"/><circle cx="22" cy="36" r="15"/><path d="M19 38h6l-3 4z" fill="#E98AA0"/><path d="M15 33v.1M29 33v.1" stroke-width="4" stroke-linecap="round"/></g></symbol><symbol id="fs-masc" viewBox="0 0 58 40" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"><path d="M44 12c2-10 8-12 11-10 0 6-4 12-9 14z" fill="#1a9c8b"/><path d="M4 12c9-6 17-3 23 1 6-4 14-7 23-1 2 14-6 24-14 22-5-1-7-6-9-6s-4 5-9 6C10 36 2 26 4 12z" fill="var(--c,#8a3ab9)"/><path d="M11 18c4-3 9-2 11 2-3 4-9 4-11-2zM43 18c-4-3-9-2-11 2 3 4 9 4 11-2z" fill="#fff"/></g></symbol><symbol id="fs-serp" viewBox="0 0 24 64" overflow="visible" preserveAspectRatio="xMidYMin meet"><path d="M12 0c-14 10 14 14 0 24s14 14 0 24 10 10 2 16" fill="none" stroke="var(--c,#C8201E)" stroke-width="5" stroke-linecap="round"/></symbol><symbol id="fs-flam" viewBox="0 0 34 40" overflow="visible" preserveAspectRatio="xMidYMin meet"><path d="M2 2h30L17 37z" fill="var(--c,#1a8f4a)" stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"/></symbol><symbol id="fs-band" viewBox="0 0 34 40" overflow="visible" preserveAspectRatio="xMidYMin meet"><path d="M2 2h30v34L17 24 2 36z" fill="var(--c,#C8201E)" stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"/></symbol><symbol id="fs-bras" viewBox="0 0 48 54" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 3v50" stroke-width="3.5"/><path d="M5 4h40v27H5z" fill="#1a8f4a"/><path d="M25 7l16 10.500-16 10.500L9 17.500z" fill="#F5C400" stroke="none"/><circle cx="25" cy="17.500" r="5.500" fill="#16348A" stroke="none"/></g></symbol><symbol id="fs-milho" viewBox="0 0 30 56" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"><path d="M15 2c8 4 9 20 7 34H8C6 22 7 6 15 2z" fill="#F5C400"/><path d="M10 12h10M9 20h12M8 28h14M15 4v30" stroke-width="1.5"/><path d="M15 54C4 50 2 34 4 24c6 4 10 12 11 18 1-6 5-14 11-18 2 10 0 26-11 30z" fill="#3f9b4a"/></g></symbol><symbol id="fs-balao" viewBox="0 0 44 58" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"><path d="M22 2l19 18-12 24H15L3 20z" fill="#F5C400"/><path d="M22 2l8 18-5 24h-6l-5-24z" fill="#C8201E"/><path d="M3 20h38" /><path d="M16 44h12l-2 7h-8z" fill="#fff"/></g></symbol><symbol id="fs-flor" viewBox="0 0 34 54" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M17 24v28" fill="none" stroke="#2f7d3b" stroke-width="4"/><path d="M17 44c-8 0-11-4-12-9 7 0 11 3 12 9z" fill="#3f9b4a"/><circle cx="17" cy="8" r="6.5" fill="var(--c,#E2557A)" transform="rotate(0 17 17)"/><circle cx="17" cy="8" r="6.5" fill="var(--c,#E2557A)" transform="rotate(72 17 17)"/><circle cx="17" cy="8" r="6.5" fill="var(--c,#E2557A)" transform="rotate(144 17 17)"/><circle cx="17" cy="8" r="6.5" fill="var(--c,#E2557A)" transform="rotate(216 17 17)"/><circle cx="17" cy="8" r="6.5" fill="var(--c,#E2557A)" transform="rotate(288 17 17)"/><circle cx="17" cy="17" r="5.5" fill="#F5C400"/></g></symbol><symbol id="fs-flo" viewBox="0 0 34 46" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round"><path d="M17 0v8" stroke-width="2"/><circle cx="17" cy="14" r="6.5" fill="var(--c,#E2557A)" transform="rotate(0 17 23)"/><circle cx="17" cy="14" r="6.5" fill="var(--c,#E2557A)" transform="rotate(72 17 23)"/><circle cx="17" cy="14" r="6.5" fill="var(--c,#E2557A)" transform="rotate(144 17 23)"/><circle cx="17" cy="14" r="6.5" fill="var(--c,#E2557A)" transform="rotate(216 17 23)"/><circle cx="17" cy="14" r="6.5" fill="var(--c,#E2557A)" transform="rotate(288 17 23)"/><circle cx="17" cy="23" r="5.5" fill="#F5C400"/></g></symbol><symbol id="fs-cora" viewBox="0 0 40 46" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M20 42C6 30 2 22 3 14 5 3 17 3 20 12 23 3 35 3 37 14c1 8-3 16-17 28z" fill="var(--c,#C8201E)"/><path d="M10 15c0-4 3-5 5-5" fill="none" stroke="#fff" stroke-width="3"/></g></symbol><symbol id="fs-cao" viewBox="0 0 46 54" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M10 54V34h26v20" fill="#C98B4B"/><path d="M8 18c0-10 7-15 15-15s15 5 15 15v7c0 9-7 14-15 14S8 34 8 25z" fill="#C98B4B"/><path d="M10 8C2 8 0 20 4 29c5 0 8-5 8-12zM36 8c8 0 10 12 6 21-5 0-8-5-8-12z" fill="#7a4a22"/><path d="M16 29c0-5 3-7 7-7s7 2 7 7-3 8-7 8-7-3-7-8z" fill="#fff"/><path d="M20 25h6l-3 3.500z" fill="#1b2450"/><path d="M23 29v3M17 18v.1M29 18v.1" stroke-width="3.800"/><path d="M12 41h22" stroke="#C8201E" stroke-width="5"/></g></symbol><symbol id="fs-porq" viewBox="0 0 52 60" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 60V24C4 12 13 5 26 5s22 7 22 19v36" fill="var(--c,#fff)"/><path d="M4 60V24C4 14 10 8 19 6c4 12 3 38-2 54z" fill="#8a5426"/><path d="M8 12C2 10 1 17 5 21zM44 12c6-2 7 5 3 9z" fill="#E9A3A8"/><path d="M15 21v.1M37 21v.1" stroke-width="5"/><path d="M23 27h6l-3 3z" fill="#E98AA0"/><path d="M26 30v4M21 36q2.500 2 5-2 2.500 4 5 2" fill="none"/></g></symbol><symbol id="fs-pata" viewBox="0 0 44 46" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 20c8 0 15 9 15 16 0 5-5 7-9 5-4-1-8-1-12 0-4 2-9 0-9-5 0-7 7-16 15-16z" fill="var(--c,#8a5426)"/><g fill="var(--c,#8a5426)"><ellipse cx="6" cy="20" rx="4.500" ry="6.500"/><ellipse cx="15.500" cy="9" rx="5" ry="7"/><ellipse cx="28.500" cy="9" rx="5" ry="7"/><ellipse cx="38" cy="20" rx="4.500" ry="6.500"/></g></g></symbol><symbol id="fs-osso" viewBox="0 0 54 30" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M14 10h26c-1-6 4-9 8-7 3 2 3 5 1 7 4 1 5 5 2 8-3 4-9 3-11-1H14c-2 4-8 5-11 1-3-3-2-7 2-8-2-2-2-5 1-7 4-2 9 1 8 7z" fill="#fff"/></g></symbol><symbol id="fs-pipa" viewBox="0 0 40 56" overflow="visible" preserveAspectRatio="xMidYMin meet"><g stroke="#1b2450" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M20 2l17 20-17 24L3 22z" fill="var(--c,#F5C400)"/><path d="M20 2v44M3 22h34" stroke-width="1.8"/><path d="M20 46c-7 4 6 6 0 10" fill="none"/></g></symbol><symbol id="fs-cam" viewBox="0 0 204 108"><path d="M4 92V46q0-6 6-8l8-26q2-6 8-6h32v86z" fill="var(--c,#C8201E)" stroke="#1b2450" stroke-width="3"/><path d="M18 40l8-22h20v22z" fill="#CFE6F5" stroke="#1b2450" stroke-width="3"/><path d="M62 4h134v64H62z" fill="#F5C400" stroke="#1b2450" stroke-width="3"/><path d="M58 68h142v22H58z" fill="var(--c,#C8201E)" stroke="#1b2450" stroke-width="3"/><g fill="#1b1b1b"><circle cx="44" cy="92" r="15"/><circle cx="160" cy="92" r="15"/></g><g fill="#d9d9d9"><circle cx="44" cy="92" r="6"/><circle cx="160" cy="92" r="6"/></g></symbol>';
  const SELO = '<svg class="fs-selo" aria-hidden="true" viewBox="0 0 76 76" overflow="visible" preserveAspectRatio="xMidYMin meet"><path d="M38 2l7 6 9-3 4 8 9 1v10l8 6-5 8 5 8-8 6v10l-9 1-4 8-9-3-7 6-7-6-9 3-4-8-9-1V52l-8-6 5-8-5-8 8-6V14l9-1 4-8 9 3z" fill="#C8201E" stroke="#8d1211" stroke-width="2"/><circle cx="38" cy="38" r="25" fill="#F5C400"/><text class="fs-n" x="38" y="42" text-anchor="middle" font-family="\'Alfa Slab One\',Rockwell,serif" font-size="23" fill="#16348A">50</text><text x="38" y="55" text-anchor="middle" font-family="Oswald,sans-serif" font-weight="600" font-size="12" fill="#16348A">ANOS</text></svg>';
  const previa = (/^\d{4}-\d{2}-\d{2}$/.exec(new URLSearchParams(location.search).get('festa') || '') || [''])[0];
  const hoje = () => previa ? new Date(previa + 'T12:00:00') : new Date();
  const dia = d => new Intl.DateTimeFormat('sv-SE').format(d);
  const ler = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
  const el = (t, c, html) => { const e = document.createElement(t); e.className = c; if (html) e.innerHTML = html; return e; };

  /* ---- datas ---- */
  function pascoa(a) { // algoritmo de Meeus
    const g = a % 19, c = a / 100 | 0, d = a % 100, h = (19 * g + c - (c >> 2) - ((c - ((c + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
    const l = (32 + 2 * (c % 4) + 2 * (d >> 2) - h - d % 4) % 7, m = (g + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114;
    return new Date(a, (n / 31 | 0) - 1, n % 31 + 1, 12);
  }
  const mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const fixa = (m, d) => a => new Date(a, m - 1, d, 12);
  // carga: [desenho, cor, largura, altura]; varal: [desenho, cor, largura]
  const FESTAS = [
    { id: 'carnaval', nome: 'Carnaval', quando: a => mais(pascoa(a), -47), frase: 'Bom Carnaval, Marco!', cam: /azul/i, ceu: '#ffe9b0', chao: '#d99a3d',
      carga: [['masc', '#8a3ab9', 46, 32], ['serp', '#C8201E', 18, 48], ['masc', '#1a9c8b', 46, 32]], varal: [['masc', '#8a3ab9', 50], ['serp', '#C8201E', 20], ['masc', '#C8201E', 50], ['serp', '#1a9c8b', 20], ['masc', '#1a9c8b', 50]] },
    { id: 'pascoa', nome: 'Páscoa', quando: pascoa, frase: 'Feliz Páscoa, Marco!', cam: /dourado/i, ceu: '#cfeaf7', chao: '#8cc27a',
      carga: [['ovo', '#C8201E', 34, 44], ['ovo', '#16348A', 34, 44], ['coelho', '#fff', 40, 50]], varal: [['ovo', '#C8201E', 34], ['coelho', '#fff', 42], ['ovo', '#F5C400', 34], ['coelho', '#fff', 42], ['ovo', '#16348A', 34]] },
    { id: 'maes', nome: 'Dia das Mães', quando: a => { const d = new Date(a, 4, 1, 12); return mais(d, (7 - d.getDay()) % 7 + 7); }, frase: 'Dia das Mães', cam: /vermelho/i, ceu: '#fde6ec', chao: '#8cc27a',
      carga: [['flor', '#E2557A', 32, 52], ['flor', '#8a3ab9', 32, 52], ['flor', '#C8201E', 32, 52], ['flor', '#F08A24', 32, 52]], varal: [['flo', '#E2557A', 36], ['flo', '#8a3ab9', 36], ['flo', '#C8201E', 36], ['flo', '#F08A24', 36], ['flo', '#E2557A', 36]] },
    { id: 'namorados', nome: 'Dia dos Namorados', quando: fixa(6, 12), frase: 'Feliz Dia dos Namorados!', cam: /vermelho/i, ceu: '#fff1e6', chao: '#d98a8a',
      carga: [['cora', '#C8201E', 38, 44], ['cora', '#E2557A', 38, 44], ['cora', '#C8201E', 38, 44]], varal: [['cora', '#C8201E', 38], ['cora', '#E2557A', 38], ['cora', '#C8201E', 38], ['cora', '#E2557A', 38], ['cora', '#C8201E', 38]] },
    { id: 'saojoao', nome: 'São João', quando: fixa(6, 24), frase: 'Viva São João!', cam: /verde/i, ceu: '#1f2c66', chao: '#6b4a2b', texto: '#fff',
      carga: [['milho', '', 28, 52], ['milho', '', 28, 52], ['balao', '', 38, 52]], varal: [['band', '#F5C400', 32], ['band', '#C8201E', 32], ['band', '#1a9c8b', 32], ['band', '#F5C400', 32], ['band', '#C8201E', 32]] },
    { id: 'independencia', nome: '7 de Setembro', quando: fixa(9, 7), frase: 'Viva o 7 de Setembro!', cam: /verde/i, ceu: '#cfeaf7', chao: '#8cc27a',
      carga: [['bras', '', 46, 52], ['bras', '', 46, 52]], varal: [['flam', '#1a8f4a', 32], ['flam', '#F5C400', 32], ['flam', '#1a8f4a', 32], ['flam', '#F5C400', 32], ['flam', '#1a8f4a', 32]] },
    { id: 'animais', nome: 'Dia dos Animais', quando: fixa(10, 4), frase: 'Viva os bichos!', cam: /azul/i, ceu: '#dff1e2', chao: '#8cc27a',
      carga: [['cao', '', 42, 50], ['porq', '#fff', 40, 46], ['porq', '#F0C27A', 40, 46]], varal: [['pata', '#8a5426', 40], ['osso', '', 52], ['pata', '#C8201E', 40], ['osso', '', 52], ['pata', '#16348A', 40]] },
    { id: 'criancas', nome: 'Dia das Crianças', quando: fixa(10, 12), frase: 'Feliz Dia das Crianças!', cam: /dourado/i, ceu: '#bfe3f5', chao: '#8cc27a',
      carga: [['pipa', '#C8201E', 36, 52], ['pipa', '#F5C400', 36, 52], ['pipa', '#1a9c8b', 36, 52]], varal: [['pipa', '#C8201E', 34], ['pipa', '#F5C400', 34], ['pipa', '#1a9c8b', 34], ['pipa', '#16348A', 34], ['pipa', '#C8201E', 34]] }
  ];
  function festaDe(d) {
    const a = d.getFullYear(), h = dia(d), am = dia(mais(d, 1));
    for (const f of FESTAS) if (dia(f.quando(a)) === h) return { f, vespera: false };
    for (const f of FESTAS) if (dia(f.quando(a)) === am) return { f, vespera: true };
    return null;
  }
  const frase = x => x.vespera ? 'Amanhã é ' + x.f.nome : x.f.frase;

  /* ---- recorte do caminhão: tira o fundo claro da foto guardada no aparelho. Recorte duvidoso = null (entra o desenho) ---- */
  async function recortar(url) {
    const im = new Image(); im.src = url; await im.decode();
    const W = 400, H = Math.round(W * im.naturalHeight / im.naturalWidth), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H), p = d.data, N = W * H, fora = new Uint8Array(N), pilha = [];
    const fundo = i => { const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mn = Math.min(r, g, b); return (mn > 168 && Math.max(r, g, b) - mn < 34) || (i % W < 30 && i < 30 * W && mn > 150); };
    const entra = i => { if (!fora[i] && fundo(i)) { fora[i] = 1; pilha.push(i); } };
    for (let i = 0; i < W; i++) { entra(i); entra(N - 1 - i); } for (let i = 0; i < H; i++) { entra(i * W); entra(i * W + W - 1); }
    while (pilha.length) { const i = pilha.pop(), q = i % W; if (q) entra(i - 1); if (q < W - 1) entra(i + 1); if (i >= W) entra(i - W); if (i < N - W) entra(i + W); }
    // fica só o maior pedaço
    const lab = new Int32Array(N); let n = 0, maior = 0, qual = 0;
    for (let s = 0; s < N; s++) {
      if (fora[s] || lab[s]) continue;
      let t = 0; lab[s] = ++n; pilha.push(s);
      const vai = i => { if (!fora[i] && !lab[i]) { lab[i] = n; pilha.push(i); } };
      while (pilha.length) { const i = pilha.pop(), q = i % W; t++; if (q) vai(i - 1); if (q < W - 1) vai(i + 1); if (i >= W) vai(i - W); if (i < N - W) vai(i + W); }
      if (t > maior) { maior = t; qual = n; }
    }
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < N; i++) {
      const q = i % W, l = i / W | 0, dentro = lab[i] === qual;
      if (dentro) { x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, l); y1 = Math.max(y1, l); }
      const viz = dentro ? [i - 1, i + 1, i - W, i + W].filter(j => lab[j] === qual).length : 0;
      p[i * 4 + 3] = !dentro ? 0 : viz === 4 ? 255 : viz === 3 ? 110 : 0; // borda suave
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, area = maior / N;
    if (area < .1 || area > .6 || x0 < 3 || y0 < 3 || x1 > W - 4 || y1 > H - 4 || w / h < 1.5 || w / h > 2.6) return null;
    x.putImageData(d, 0, 0);
    const s = document.createElement('canvas'); s.width = w; s.height = h; s.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
    return s.toDataURL('image/webp', .85);
  }
  const foto = id => new Promise((ok, no) => google.script.run.withSuccessHandler(ok).withFailureHandler(no).getDrivePhoto(id, 800));
  /** Um caminhão da coleção, da cor da festa. */
  async function caminhao(S, f) {
    const todos = (S.items.Superfast || []).filter(i => /^mercedes truck$/i.test(String(i.nome).trim()) && i.fotos && f.cam.test(i.cor)).slice(0, 3);
    for (const it of todos) {
      const id = it.fotos.split(';')[0], k = 'mbx_fs_' + id, g = ler(k);
      if (g) return g;
      try { const r = await recortar(await foto(id)); if (r) { guardar(k, r); return r; } } catch { /* sem foto: entra o desenho */ }
    }
    return '';
  }

  /* ---- desenho ---- */
  const usar = (s, x, y, w, h, cor) => `<use href="#fs-${s}" x="${x}" y="${y}" width="${w}" height="${h}" style="--c:${cor || '#fff'}"/>`;
  function carga(c) {
    const v = (140 - c.reduce((t, i) => t + i[2], 0)) / (c.length + 1); let x = v;
    return '<svg class="fs-carga" viewBox="0 0 140 60">' + c.map((i, n) => {
      const g = `<g class="fs-item" style="animation-delay:${n * .09}s">${usar(i[0], x, i[0] === 'masc' ? 10 : 56 - i[3], i[2], i[3], i[1])}</g>`; x += i[2] + v; return g;
    }).join('') + '</svg>';
  }
  const veiculo = (f, img) => carga(f.carga) + (img ? `<img src="${img}" alt="">` : `<svg class="fs-desenho" viewBox="0 0 204 108">${usar('cam', 0, 0, 204, 108, f.cam.test('azul') ? '#3d8fd1' : f.cam.test('verde') ? '#4f7a3a' : f.cam.test('dourado') ? '#B98A2F' : '#C8201E')}</svg>`);
  const olho = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fs-fora', !e.isIntersecting)));

  function varal(x, img, recado) {
    const fio = '<path d="M0 4q168 30 336 0" fill="none" stroke="#1b2450" stroke-width="2.5"/>' + x.f.varal.map((s, i) => `<g class="fs-peca" style="animation-delay:${i * .1}s">${usar(s[0], 34 + i * 67 - s[2] / 2, [8, 15, 18, 15, 8][i], s[2], 52, s[1])}</g>`).join('');
    const vagao = `<span class="fs-vagao"><span class="fs-mini">${veiculo(x.f, img)}</span><svg class="fs-corda" viewBox="0 0 34 93"><path d="M1 52Q16 40 32 4" fill="none" stroke="#1b2450" stroke-width="2.5"/></svg><svg class="fs-ponta" viewBox="0 0 20 40"><path d="M0 4q9 5 7 16t5 14" fill="none" stroke="#1b2450" stroke-width="2.5" stroke-linecap="round"/></svg><svg class="fs-fio" viewBox="0 0 336 84" preserveAspectRatio="xMidYMin meet">${fio}</svg></span>`;
    const b = el('button', 'fs-varal', `<span class="fs-pista" aria-hidden="true"><span class="fs-trem">${vagao}${vagao}</span><span class="fs-aviso">Parado. Toque para continuar</span></span><span class="fs-frase"><b></b><i></i></span>`);
    b.type = 'button'; b.id = 'fsVaral';
    b.querySelector('b').textContent = frase(x); b.querySelector('i').textContent = recado; b.querySelector('i').hidden = !recado;
    const k = 'mbx_fs_parado', marcar = p => { b.classList.toggle('fs-parada', p); b.setAttribute('aria-label', frase(x) + (recado ? '. ' + recado : '') + '. Toque para ' + (p ? 'mover' : 'parar') + ' o enfeite.'); };
    marcar(ler(k) === dia(hoje()));
    b.onclick = () => { const p = !b.classList.contains('fs-parada'); marcar(p); guardar(k, p ? dia(hoje()) : ''); };
    olho.observe(b);
    return b;
  }

  function cena(x, img, recado) {
    const d = el('dialog', 'fs-cena', `<button type="button" aria-label="Fechar"><span class="fs-palco" style="background:${x.f.ceu};color:${x.f.texto || '#16348A'}"><span class="fs-frase"><b></b><i></i></span><span class="fs-chao" style="background:${x.f.chao}"></span><span class="fs-grande" aria-hidden="true">${veiculo(x.f, img)}</span></span><span class="fs-fechar">Toque para fechar</span></button>`);
    d.querySelector('b').textContent = frase(x); d.querySelector('i').textContent = recado; d.querySelector('i').hidden = !recado;
    const fim = setTimeout(() => d.close(), 9000);
    d.onclick = () => d.close(); d.onclose = () => { clearTimeout(fim); d.remove(); };
    document.body.append(d); d.showModal();
  }

  /** Chamada quando a coleção terminou de abrir. */
  async function abrir(S) {
    const x = festaDe(hoje()); if (!x || document.getElementById('fsVaral')) return;
    if (!document.getElementById('fsSimbolos')) document.body.insertAdjacentHTML('beforeend', `<svg id="fsSimbolos" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${SIMBOLOS}</defs></svg>`);
    const recado = x.vespera ? '' : String((S.festas || {})[x.f.id] || '');
    const img = await Promise.race([caminhao(S, x.f), new Promise(ok => setTimeout(ok, 6000, ''))]);
    document.getElementById('topo').after(varal(x, img, recado));
    const k = 'mbx_fs_cena', h = dia(hoje());
    if (!previa && ler(k) === h) return;
    for (let i = 0; i < 20 && document.querySelector('dialog[open],.painel.aberto'); i++) await new Promise(ok => setTimeout(ok, 1000));
    if (document.querySelector('dialog[open],.painel.aberto') || document.hidden) return;
    guardar(k, h); cena(x, img, recado);
  }

  /* ---- aniversariante do dia: 40, 50 ou 60 anos do ano de lançamento. Só o ano é conhecido; nenhuma data é inventada ---- */
  let ultima = '';
  function aniversariante(S, aba, abrirFicha) {
    const h = dia(hoje()), ano = +h.slice(0, 4), velho = document.getElementById('fsNiver');
    const some = () => { velho?.remove(); ultima = ''; };
    if (!previa && ler('mbx_dia_oculto') === h) return some();
    const doDia = document.getElementById('diaPeca').dataset.id;
    const l = (S.items[aba] || []).filter(i => i.fotos && i.id !== doDia && [40, 50, 60].includes(ano - Number(i.ano)));
    if (!l.length) return some();
    let n = 0; for (const c of 'niver' + h + aba) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0;
    const it = l[n % l.length], anos = ano - Number(it.ano), marca = h + it.id + it.fotos;
    if (marca === ultima && velho) return; // não recomeça a animação a cada busca
    some(); ultima = marca;
    const s = el('section', 'dia fs-niver', `<h2 id="fsNiverT">Aniversariante do dia</h2><button class="dia-peca" type="button"><span class="fs-caixa"><span class="fs-janela"><img width="720" height="405" decoding="async" referrerpolicy="no-referrer"><span class="fs-luva" aria-hidden="true"></span></span>${SELO}</span><strong></strong><span class="dia-dados"></span></button><div class="dia-acoes"><button type="button"></button></div>`);
    s.id = 'fsNiver'; s.setAttribute('aria-labelledby', 'fsNiverT');
    s.querySelector('.fs-n').textContent = anos; s.querySelector('strong').textContent = it.nome || 'Miniatura';
    s.querySelector('.dia-dados').textContent = [`${anos} anos em ${ano}`, it.num && 'Nº ' + it.num, it.cor, 'lançado em ' + Number(it.ano)].filter(Boolean).join(' · ');
    const im = s.querySelector('img'); im.alt = [it.nome || 'Miniatura', it.cor].filter(Boolean).join(', ');
    s.querySelector('.dia-peca').onclick = () => abrirFicha(it.id, aba);
    const b = s.querySelector('.dia-acoes button'), k = 'mbx_fs_niver', marcar = p => { s.classList.toggle('fs-parada', p); b.textContent = p ? 'Continuar animação' : 'Parar animação'; };
    marcar(ler(k) === '1'); b.onclick = () => { const p = !s.classList.contains('fs-parada'); marcar(p); guardar(k, p ? '1' : ''); };
    document.getElementById('dia').after(s); olho.observe(s);
    im.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(it.fotos.split(';')[0]) + '&sz=w720'; // ponte.js troca pela foto do servidor
  }
  window.Festas = { abrir: S => abrir(S).catch(e => console.warn('enfeite', e)), dia: (...a) => queueMicrotask(() => { try { aniversariante(...a); } catch (e) { console.warn('aniversariante', e); } }), festaDe: s => { const x = festaDe(new Date(s + 'T12:00:00')); return x && x.f.id + (x.vespera ? ' véspera' : ''); }, recortar };
})();
