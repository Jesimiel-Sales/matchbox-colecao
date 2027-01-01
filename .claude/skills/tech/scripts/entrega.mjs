// Qualidade e entrega do aplicativo da coleção. Não publica nada.
//   node entrega.mjs testar   monta e roda todos os testes ao mesmo tempo
//   node entrega.mjs no-ar    compara o que está publicado com a main
import { spawn, execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../../..', import.meta.url)), casa = homedir(), SITE = 'https://jesimiel-sales.github.io/colecao/';
const clasp = join(casa, '.config/colecao-entrega/clasp.json'), modulos = join(casa, '.cache/colecao-testes/node_modules');
const env = { ...process.env, NODE_PATH: process.env.NODE_PATH || modulos, CHROME: process.env.CHROME || '/usr/bin/google-chrome' };
const git = (...a) => execFileSync('git', a, { cwd: R, encoding: 'utf8', maxBuffer: 1e8 }).trim();
const roda = (nome, args, limite = 120e3) => new Promise(ok => {
  const t = Date.now(), p = spawn('node', args, { cwd: R, env }); let s = '';
  p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d);
  const fim = setTimeout(() => { s += '\npassou do tempo'; p.kill(); }, limite);
  p.on('close', c => { clearTimeout(fim); ok({ nome, ok: c === 0, s, t: ((Date.now() - t) / 1000).toFixed(0) }); });
});
let falhas = 0; const diz = (ok, x) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + x); };

async function testar() {
  if (!existsSync(join(env.NODE_PATH, 'playwright-core')) && !existsSync(join(env.NODE_PATH, 'playwright'))) { console.log('FALHA  falta o navegador de testes em ' + modulos); process.exit(1); }
  const m = await roda('montar', ['tools/montar.mjs']);
  if (existsSync(clasp)) copyFileSync(clasp, join(R, 'dist/api/.clasp.json')); // montar apaga dist/api
  diz(m.ok, 'montar'); if (!m.ok) { console.log(m.s); return; }
  const cap = mkdtempSync(join(tmpdir(), 'colecao-telas-'));
  const r = await Promise.all([roda('sintaxe', ['tools/check.mjs']), roda('servidor', ['testes/servidor.mjs']), roda('fotos', ['testes/fotos.mjs']), roda('aplicativo', ['testes/aplicativo.mjs', cap]), roda('enfeites', ['testes/festas.mjs', cap])]);
  for (const x of r) { diz(x.ok, `${x.nome} (${x.t} s)`); if (!x.ok) console.log(x.s.split('\n').slice(-25).join('\n')); }
  console.log('Telas para olhar: ' + cap);
  const sujo = git('status', '--porcelain'); if (sujo) console.log('Aviso: há mudança sem commit; o que passou é o que está na pasta.\n' + sujo);
  const novos = git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean).map(f => readFileSync(join(R, f), 'latin1').replace(/^/gm, '+')).join('\n');
  const seg = (git('diff', 'origin/main') + '\n' + novos).split('\n').filter(l => l.startsWith('+') && /AIza[\w-]{30}|ya29\.[\w-]{20}|"(refresh_token|client_secret)":\s*"\w|-----BEGIN [A-Z ]*KEY|gh[pousr]_\w{30}/.test(l));
  diz(!seg.length, 'nenhuma chave nas linhas novas');
}

async function noAr() {
  git('fetch', '-q', 'origin', 'main');
  const pai = mkdtempSync(join(tmpdir(), 'colecao-main-')), w = join(pai, 'w');
  git('worktree', 'add', '-q', '--detach', w, 'origin/main');
  try {
    execFileSync('node', ['tools/montar.mjs'], { cwd: w });
    const a = join(w, 'dist/app'), arqs = readdirSync(a, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(a.length + 1));
    const r = await Promise.all(arqs.map(async f => { try { const q = await fetch(SITE + f + '?x=' + Date.now(), { signal: AbortSignal.timeout(30e3) }); return q.ok && Buffer.from(await q.arrayBuffer()).equals(readFileSync(join(a, f))); } catch { return false; } }));
    const ruins = arqs.filter((_, i) => !r[i]); diz(!ruins.length, `telas: ${arqs.length - ruins.length} de ${arqs.length} arquivos iguais à main ${git('rev-parse', '--short', 'origin/main')}${ruins.length ? '; diferentes: ' + ruins.join(', ') : ''}`);
    const api = (readFileSync(join(a, 'config.js'), 'utf8').match(/AKfy[\w-]+/) || [])[0], u = `https://script.google.com/macros/s/${api}/exec`;
    try {
      const t = Date.now(), g = await fetch(u, { signal: AbortSignal.timeout(40e3) }), txt = await g.text(); diz(g.ok && txt.includes('no ar'), `servidor responde (${((Date.now() - t) / 1000).toFixed(1)} s)`);
      const p = await (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{"acao":"fotos","ids":["x"]}', signal: AbortSignal.timeout(40e3) })).json(); diz(p.login === true, 'sem login, o servidor recusa');
    } catch (e) { diz(false, 'servidor: ' + e.message); }
  } finally { git('worktree', 'remove', '--force', w); rmSync(pai, { recursive: true, force: true }); }
  console.log('Falta ver à mão: versão do servidor (clasp deployments) e as fotos com login em um celular.');
}
const acao = { testar, 'no-ar': noAr }[process.argv[2]];
if (!acao) { console.log('Uso: node entrega.mjs testar | no-ar'); process.exit(2); }
await acao(); console.log(falhas ? `${falhas} falha(s): não publicar.` : 'Tudo certo.'); process.exit(falhas ? 1 : 0);
