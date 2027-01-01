// Uso: node tools/montar.mjs && node testes/servidor.mjs
import assert from 'node:assert/strict';
import './copias.mjs';
import { falso, servidor, rodar, codigo } from './google-falso.mjs';
const p = (acao, x) => servidor({ acao, ...x }), DIA = 864e5;
const chamar = (token, fn, ...args) => p('chamar', { token, fn, args });

// sem sessão nada sai
for (const token of [undefined, '', 'x', '0'.repeat(64), {}, '__proto__']) assert.equal(chamar(token, 'getData').login, true);
assert.ok(servidor('isto não é json').erro);
assert.equal(rodar('doGet').t, 'Servidor da coleção: no ar.');

// código por e-mail
assert.deepEqual(p('pedirCodigo', { email: 'estranho@exemplo.com' }), { ok: true });
assert.equal(falso.emails.length, 0, 'estranho não recebe e-mail');
p('pedirCodigo', { email: ' Marco@Exemplo.com ' });
assert.equal(falso.emails[0].para, 'marco@exemplo.com');
const entrar = c => p('entrar', { email: 'marco@exemplo.com', codigo: c });
assert.match(codigo(), /^\d{8}$/);
const certo = codigo(), errado = certo === '00000000' ? '11111111' : '00000000';
assert.ok(p('entrar', { email: 'je@exemplo.com', codigo: certo }).erro, 'código vale só para quem pediu');
const token = entrar(certo.slice(0, 4) + ' ' + certo.slice(4)).token;
assert.match(token, /^[0-9a-f]{64}$/);
assert.ok(entrar(certo).erro, 'código vale uma vez');
assert.ok(!JSON.stringify(falso.props).includes(token), 'o token não fica guardado em claro');
p('pedirCodigo', { email: 'marco@exemplo.com' });
for (let i = 0; i < 5; i++) assert.ok(entrar(errado).erro);
assert.ok(entrar(codigo()).erro, 'cinco erros anulam o código');
p('pedirCodigo', { email: 'marco@exemplo.com' }); p('pedirCodigo', { email: 'marco@exemplo.com' });
assert.equal(falso.emails.length, 3, 'no máximo três envios seguidos');
falso.agora = 11 * 60000; assert.ok(entrar(codigo()).erro, 'código vence'); falso.agora = 0;

// leituras
const d = JSON.parse(chamar(token, 'getData').r);
assert.equal(d.sheets.Lesney.length, 40);
assert.ok(JSON.parse(chamar(token, 'getListaMack').r).modelos['1A']);
assert.ok(JSON.parse(chamar(token, 'getReferenceJson', 'Lesney', { mack: '1A1' }).r).variacoes.length);
const gravadas = falso.gravou;

// nada além das listas de leitura e gravação
for (const fn of ['restaurarBackup', 'instalarRotinas', 'rotinaDiaria', 'trocarFotoFundo', 'ligarGravacao', 'gerarConvite', 'constructor', '__proto__', 'toString', 'fotos_'])
  assert.match(chamar(token, fn, 'Lesney', { nome: 'x' }).erro, /não tem esta função/, fn);
assert.ok(chamar(token, 'getReferenceJson', '__proto__', {}).erro);
assert.equal(falso.gravou, gravadas);

// fotos: só as da coleção
falso.pedidos.length = 0;
for (const id of ['documento-particular', 'planilha', 'constructor', null, { a: 1 }]) {
  assert.equal(p('fotos', { token, ids: [id] }).erro, 'Foto fora da coleção.');
  assert.equal(chamar(token, 'getDrivePhoto', id, 1200).erro, 'Foto fora da coleção.');
}
assert.ok(p('fotos', { token, ids: ['foto1', 'documento-particular'] }).erro);
assert.equal(falso.pedidos.length, 0, 'nem chega ao Drive');
const f = p('fotos', { token, ids: ['foto1', 'foto2', 'fotoS1'] }).r;
assert.ok(Object.values(f).every(x => x.startsWith('data:image/png')), 'foto2 usa o arquivo original quando a miniatura falha');
falso.abas.Lesney.v[3][26] = 'foto1;fotoNova';
assert.ok(p('fotos', { token, ids: ['fotoNova'] }).ok, 'foto nova é aceita mesmo com a lista em cache');
for (const u of ['http://169.254.169.254/', 'https://fcarnahan.com.mal.com/a.jpg', 'https://x@mal.com/', 'https://mal.com/www.bamca.org/']) assert.ok(chamar(token, 'getImageData', u).erro, u);
assert.ok(chamar(token, 'getImageData', 'https://www.fcarnahan.com/a.jpg').ok);

// gravação: só um dos dois aplicativos grava por vez
const num = () => String(++num.n).padStart(36, '0'); num.n = 0;
const gravar = (fn, ...args) => p('chamar', { token, fn, args, pedido: num() });
const abaL = () => falso.abas.Lesney.v, linhaDe = id => abaL().find(r => r[24] === id), JPG = 'data:image/jpeg;base64,/9j/2Q==';
let antes = JSON.stringify(falso.abas);
assert.match(gravar('saveItem', 'Lesney', { nome: 'x' }).erro, /app de antes/);
assert.match(gravar('uploadPhoto', 'Lesney', 'L-00003', JPG).erro, /app de antes/);
assert.equal(JSON.stringify(falso.abas), antes); assert.ok(Object.values(falso.arquivos).every(a => a.lixo), 'foto recusada não fica solta no Drive');
rodar('ligarGravacao'); assert.match(falso.registro.at(-3) + falso.registro.at(-4), /o aplicativo novo/);

// sem sessão ou sem número de pedido, nada muda
antes = JSON.stringify(falso.abas);
assert.equal(p('chamar', { token: '0'.repeat(64), fn: 'deleteItem', args: ['Lesney', 'L-00001'], pedido: num() }).login, true);
assert.ok(chamar(token, 'deleteItem', 'Lesney', 'L-00001').erro);
assert.equal(JSON.stringify(falso.abas), antes);

// cadastrar: entra depois do mesmo número, uma vez só mesmo se o pedido se repetir
const ped = num(), novo = { num: '5', nome: '=IMPORTXML("http://mal.com")', mack: '5A1', cor: 'azul', fotos: 'documento-particular', capa: 'documento-particular', id: '' };
const r1 = p('chamar', { token, fn: 'saveItem', args: ['Lesney', novo], pedido: ped }).r, total = abaL().length;
assert.equal(r1.id, 'L-00041'); assert.equal(abaL().findIndex(r => r[24] === 'L-00041'), abaL().findIndex(r => r[24] === 'L-00005') + 1);
assert.deepEqual(p('chamar', { token, fn: 'saveItem', args: ['Lesney', novo], pedido: ped }).r, r1); assert.equal(abaL().length, total, 'repetido não duplica');
assert.ok(!String(linhaDe('L-00041')[4]).startsWith('='), 'texto não vira fórmula');
assert.equal(linhaDe('L-00041')[26], ''); assert.equal(linhaDe('L-00041')[29], '');
assert.equal(p('fotos', { token, ids: ['documento-particular'] }).erro, 'Foto fora da coleção.', 'o cadastro não abre outros arquivos do Drive');
assert.equal(gravar('saveItem', 'Lesney', { nome: ' ' }).erro, 'Informe o nome do modelo.');
for (const x of [null, 'x', { nome: { a: 1 } }, { nome: 'x'.repeat(1001) }, { nome: 'x', id: 'S-00001' }, { nome: 'x', id: '../1' }]) assert.ok(gravar('saveItem', 'Lesney', x).erro);
assert.equal(abaL().length, total);

// editar: mantém o que não veio e recusa edição sobre dados antigos
const visto = r1.atualizado;
assert.match(gravar('saveItem', 'Lesney', { id: 'L-00041', nome: 'Velho' }, '2001-01-01').erro, /outro aparelho/);
const r2 = gravar('saveItem', 'Lesney', { id: 'L-00041', nome: 'Caminhão' }, visto).r; assert.equal(r2.nome, 'Caminhão'); assert.equal(r2.cor, 'azul');

// fotos: enviar, escolher a principal e remover, só dentro do próprio item
assert.ok(gravar('uploadPhoto', 'Lesney', 'L-99999', JPG).erro);
for (const x of ['data:image/svg+xml;base64,AAAA', 'data:image/jpeg;base64,AAAA', JPG + '"', null]) assert.ok(gravar('uploadPhoto', 'Lesney', 'L-00041', x).erro);
const nova = gravar('uploadPhoto', 'Lesney', 'L-00041', JPG).r; assert.match(nova, /^nova\d+$/); assert.ok(p('fotos', { token, ids: [nova] }).ok);
assert.equal(gravar('setCapa', 'Lesney', 'L-00041', nova + '|0.1,0.1,0.5,0.5').r, nova + '|0.1,0.1,0.5,0.5');
assert.ok(gravar('setCapa', 'Lesney', 'L-00041', 'documento-particular').erro);
for (const x of ['documento-particular', 'foto3', '', null]) assert.match(gravar('removePhoto', 'Lesney', 'L-00041', x).erro, /não está neste item/);
assert.ok(!falso.arquivos['documento-particular'] && !falso.arquivos.foto3, 'não apaga arquivo de fora do item');
assert.equal(gravar('removePhoto', 'Lesney', 'L-00041', nova).r, ''); assert.ok(falso.arquivos[nova].lixo);
assert.ok(gravar('setFotoRef', 'Lesney', 'L-00041', 'https://mal.com/a.jpg', null).erro); assert.ok(gravar('setFotoRef', 'Lesney', 'L-00041', 'https://www.fcarnahan.com/a.jpg', 'abcdefghijkl', true).r.startsWith('var:drive:'));

// excluir e restaurar; lista de procura
assert.equal(gravar('deleteItem', 'Lesney', 'L-00041').r, 'L-00041'); assert.ok(!linhaDe('L-00041'));
const lixo = chamar(token, 'listTrash').r; assert.equal(lixo[0].id, 'L-00041');
for (const x of [1, '2', -1, 2.5]) assert.ok(gravar('restoreItem', x).erro);
assert.equal(gravar('restoreItem', lixo[0].linha).r.item.nome, 'Caminhão'); assert.ok(linhaDe('L-00041'));
assert.equal(JSON.parse(gravar('setProcura', [{ c: '1A2', t: 'red' }, null, 'x']).r).length, 1);
rodar('desligarGravacao'); assert.match(gravar('deleteItem', 'Lesney', 'L-00041').erro, /app de antes/);
abaL().splice(abaL().findIndex(r => r[24] === 'L-00041'), 1);

// convite: uma vez, com prazo
rodar('gerarConvite');
const conv = falso.registro.at(-1).split('#convite=')[1];
assert.ok(p('convite', { convite: '0'.repeat(64) }).erro);
const t2 = p('convite', { convite: conv }).token;
assert.ok(chamar(t2, 'getListaMack').ok); assert.ok(p('convite', { convite: conv }).erro);
rodar('gerarConvite'); falso.agora = 25 * 36e5; assert.ok(p('convite', { convite: falso.registro.at(-1).split('#convite=')[1] }).erro); falso.agora = 0;

// sair, limite de aparelhos, vencimento e corte de acesso
p('sair', { token: t2 }); assert.equal(chamar(t2, 'getData').login, true);
const novos = []; for (let i = 0; i < 6; i++) { falso.agora += 1000; rodar('gerarConvite'); novos.push(p('convite', { convite: falso.registro.at(-1).split('#convite=')[1] }).token); }
assert.equal(chamar(token, 'getListaMack').login, true, 'o aparelho mais antigo sai no sexto');
assert.ok(chamar(novos[5], 'getListaMack').ok);
falso.agora += 100 * DIA; assert.ok(chamar(novos[5], 'getListaMack').ok); falso.agora += 100 * DIA; assert.ok(chamar(novos[5], 'getListaMack').ok, 'uso renova o prazo');
assert.equal(chamar(novos[4], 'getListaMack').login, true, 'sem uso por 180 dias, vence');
// coleção grande: a lista de fotos permitidas passa de 100 KB e mesmo assim fica no cache, em partes que cabem
{
  const t = novos[5]; falso.cache.delete('ids_fotos'); const muitas = Array.from({ length: 4000 }, (_, i) => 'x'.repeat(28) + String(i).padStart(5, '0'));
  const antes = falso.abas.Lesney.v[3][26]; falso.abas.Lesney.v[3][26] = muitas.join(';');
  const mini = p('fotos', { token: t, ids: muitas.slice(-30), mini: true }).r; assert.equal(Object.keys(mini).length, 24, 'miniaturas em grupos de 24'); assert.match(falso.pedidos.at(-1).url, /sz=w400$/);
  for (const [k, v] of falso.cache) if (k.startsWith('ids_fotos')) assert.ok(v.length < 100000, k + ' não cabe no cache');
  falso.abas.Lesney.v[3][26] = ''; assert.ok(p('fotos', { token: t, ids: [muitas[0], muitas[3999]] }).ok, 'não relê a planilha a cada grupo');
  falso.abas.Lesney.v[3][26] = antes;
  assert.equal(p('fotos', { token: t, ids: ['documento-particular'] }).erro, 'Foto fora da coleção.'); assert.equal(p('fotos', { token: t, ids: [''] }).erro, 'Foto fora da coleção.');
}
// recados das datas: vêm da planilha, só texto curto com chave simples; valor estragado não derruba a abertura
{
  const cfg = falso.abas._Config.v, festas = () => JSON.parse(chamar(novos[5], 'getData').r).festas;
  assert.equal(festas(), undefined);
  cfg.push(['festas', JSON.stringify({ namorados: 'x'.repeat(300), 'A<b>': 'não', natal: 5, pascoa: 'Oi "você"' })]);
  assert.deepEqual(festas(), { namorados: 'x'.repeat(120), pascoa: 'Oi "você"' });
  cfg.at(-1)[1] = 'isto não é json'; assert.equal(festas(), undefined); assert.ok(JSON.parse(chamar(novos[5], 'getData').r).sheets.Lesney.length); cfg.pop();
}
falso.props.USUARIOS = 'je@exemplo.com'; assert.equal(chamar(novos[5], 'getListaMack').login, true, 'fora da lista perde o acesso na hora');
falso.props.USUARIOS = 'marco@exemplo.com'; rodar('conferir'); assert.match(falso.registro.at(-4), /40 Lesney, 1 Superfast/);
console.log('Servidor: todos os testes passaram.');
