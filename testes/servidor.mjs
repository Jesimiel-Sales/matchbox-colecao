// Uso: node tools/montar.mjs && node testes/servidor.mjs
import assert from 'node:assert/strict';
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

// nada além da lista de leitura
for (const fn of ['saveItem', 'deleteItem', 'uploadPhoto', 'restaurarBackupApp', 'getSeguranca', 'gerarConvite', 'constructor', '__proto__', 'toString', 'fotos_'])
  assert.match(chamar(token, fn, 'Lesney', { nome: 'x' }).erro, /só para consulta/, fn);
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
falso.props.USUARIOS = 'je@exemplo.com'; assert.equal(chamar(novos[5], 'getListaMack').login, true, 'fora da lista perde o acesso na hora');
falso.props.USUARIOS = 'marco@exemplo.com'; rodar('conferir'); assert.match(falso.registro.at(-3), /40 Lesney, 1 Superfast/);
console.log('Servidor: todos os testes passaram.');
