// Conferência rápida antes de publicar: sintaxe de todo o JavaScript do projeto.
// Uso: node tools/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const SRC = new URL('../src/', import.meta.url);
let erros = 0;

function conferir(nome, codigo) {
  try {
    new vm.Script(codigo, { filename: nome });
  } catch (e) {
    erros++;
    console.error(`ERRO em ${nome}: ${e.message}`);
  }
}

for (const arq of readdirSync(SRC)) {
  const texto = readFileSync(new URL(arq, SRC), 'utf8');
  if (arq.endsWith('.gs')) conferir(arq, texto);
  if (arq.endsWith('.html')) {
    // cada <script> sem src vira um bloco conferido à parte
    const blocos = [...texto.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
    blocos.forEach((m, i) => conferir(`${arq} (script ${i + 1})`, m[1]));
  }
  if (arq === 'appsscript.json') {
    try { JSON.parse(texto); } catch (e) { erros++; console.error(`ERRO em ${arq}: ${e.message}`); }
  }
}

if (erros) { console.error(`${erros} erro(s).`); process.exit(1); }
console.log('Sintaxe OK em todos os arquivos de src/.');
