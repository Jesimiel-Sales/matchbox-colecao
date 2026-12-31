// Usado pela entrada e pelo aplicativo: guarda os dados no aparelho e fala com o servidor.
(() => {
  const banco = new Promise((ok, no) => {
    const r = indexedDB.open('matchbox', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('dados'); r.result.createObjectStore('fotos').createIndex('uso', 'uso'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const pedir = (loja, modo, f) => banco.then(b => new Promise((ok, no) => {
    const t = b.transaction(loja, modo), q = f(t.objectStore(loja));
    t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error);
  }));
  Object.assign(MBX, {
    pedir,
    ler: (loja, k) => pedir(loja, 'readonly', s => s.get(k)).catch(() => undefined),
    gravar: (loja, k, v) => pedir(loja, 'readwrite', s => s.put(v, k)).catch(() => {}),
    token: () => { try { return localStorage.getItem('mbx_token') || ''; } catch { return ''; } },
    entrou: t => localStorage.setItem('mbx_token', t),
    async esquecer() {
      try { localStorage.removeItem('mbx_token'); } catch { /* sem armazenamento */ }
      await Promise.all(['dados', 'fotos'].map(l => pedir(l, 'readwrite', s => s.clear()).catch(() => {})));
    },
    /** Erros: { rede: true } sem conexão ou servidor fora; { login: true } sessão encerrada; { message } para mostrar. */
    async servidor(corpo) {
      let j;
      try {
        // texto simples de propósito: o Apps Script não responde à consulta prévia (CORS) que o tipo JSON exigiria
        const r = await fetch('https://script.google.com/macros/s/' + MBX.api + '/exec', { method: 'POST', body: JSON.stringify({ ...corpo, token: MBX.token() }), credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(90000) });
        j = await r.json();
      } catch { throw Object.assign(new Error('Sem conexão com o servidor.'), { rede: true }); }
      if (j.erro) throw Object.assign(new Error(j.erro), { login: !!j.login });
      return j;
    }
  });
})();
