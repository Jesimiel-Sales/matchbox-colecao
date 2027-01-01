// Quadros e falhas objetivas de uma peça animada. Uso: node conferir.mjs arquivo.html pasta [tempos em ms; em ciclo, cobrir a volta inteira e a emenda]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [arq, pasta = 'quadros', tempos = '0,800,1800,3000,4500,6500'] = process.argv.slice(2); mkdirSync(pasta, { recursive: true });
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 360, height: 760 } }), erros = []; p.on('pageerror', e => erros.push(e.message));
await p.goto('file://' + resolve(arq)); await p.waitForTimeout(400);
const r = await p.evaluate(() => {
  const f = [], anim = document.getAnimations();
  for (const a of anim) {
    const ruins = new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k)).filter(k => !['offset', 'computedOffset', 'easing', 'composite', 'transform', 'opacity', 'translate', 'rotate', 'scale'].includes(k)));
    if (ruins.size) f.push(`animação ${a.animationName}: anima ${[...ruins]}`);
  }
  if (/\p{Extended_Pictographic}/u.test(document.body.innerText)) f.push('há emoji no texto');
  if (document.documentElement.scrollWidth > innerWidth) f.push('passa da largura de 360 px');
  for (const e of document.querySelectorAll('.cena *')) if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15 && !e.closest('svg')) f.push('texto pequeno: ' + e.textContent.trim().slice(0, 30));
  return { f: [...new Set(f)], n: anim.length };
});
// quadros: as animações são pausadas e levadas ao mesmo instante
const cenas = await p.locator('.cena').count();
for (const t of tempos.split(',').map(Number)) {
  await p.evaluate(t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; }), t);
  for (let i = 0; i < cenas; i++) await p.locator('.cena').nth(i).screenshot({ path: `${pasta}/c${String(i + 1).padStart(2, '0')}-${String(t).padStart(4, '0')}.png` });
}
const q = await b.newPage({ viewport: { width: 360, height: 760 }, reducedMotion: 'reduce' }); await q.goto('file://' + resolve(arq)); await q.waitForTimeout(300);
if (await q.evaluate(() => document.getAnimations().length)) r.f.push('não respeita "reduzir movimento"');
console.log(`${cenas} cenas, ${r.n} animações`); [...r.f, ...erros].forEach(x => console.log('FALHA', x)); if (!r.f.length && !erros.length) console.log('Sem falhas objetivas. Falta olhar os quadros.');
await b.close();
