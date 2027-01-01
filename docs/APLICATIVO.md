# Aplicativo instalável

As telas são as de `src/Index.html`. `tools/montar.mjs` gera, a partir delas:

- `dist/app`: o aplicativo, copiado para a pasta `colecao/` do repositório `jesimiel-sales.github.io` (não editar lá).
- `dist/api`: o servidor, um projeto Apps Script **separado** do app antigo. Ele roda como o dono da planilha e aceita pedidos da internet, por isso exige login, confere cada argumento antes de ler ou gravar e não serve página HTML. Nunca publicar `src/` com esse tipo de acesso: o app antigo ficaria aberto sem login.

| Arquivo | Papel |
|---|---|
| `api/Api.gs` | Login, sessões e limites do que pode ser lido e gravado |
| `app/entrada.js` | Login, convite e instalação |
| `app/ponte.js` | Substitui o `google.script`: dados e fotos guardados no aparelho |
| `app/festas.js`, `app/festas.css` | Moldura de aniversário do Carrinho do dia, varal e caminhão dos feriados. Recados: chave `festas` da aba `_Config`, em JSON. Prévia: `app.html?festa=2027-02-09` |
| `app/config.js` | Id da implantação do servidor |

Conferir: `node tools/check.mjs && node tools/montar.mjs && node testes/servidor.mjs && node testes/fotos.mjs && node testes/aplicativo.mjs`

## Etapas
1. **Consulta**: catálogo, fichas e fotos, também sem internet para o que já foi visto.
2. **Cadastro, edição e fotos**, só com internet. Feita em 01/01/2027; o app antigo foi encerrado e mostra só o link do novo.
3. Gravação sem internet, se fizer falta.

## Virada: só um dos dois grava
A trava que evita duas gravações ao mesmo tempo não vale entre projetos diferentes. A chave `gravar_em` da aba `_Config` diz quem grava (vazia = app antigo). Ordem:
1. Publicar o servidor com a etapa 2 e autorizar de novo no editor (`conferir`): a permissão do Drive passa de leitura para leitura e escrita. Ele ainda recusa gravações.
2. Mesclar na `main`: o app antigo passa a respeitar a chave. Antes disso, **não** ligar: os dois gravariam.
3. Fazer uma cópia de segurança da planilha e rodar `ligarGravacao` no editor do servidor.
4. Publicar as telas (`dist/app`) no site.

Voltar atrás: `desligarGravacao` (o app antigo volta a abrir e a gravar).

O projeto ligado à planilha continua existindo só pelo menu **Matchbox App** da planilha, que restaura uma cópia mesmo com o aplicativo fora do ar. Usar com o Marco fora do aplicativo.

## Cópias de segurança
`instalarRotinas`, no editor do servidor, liga a cópia diária (3h) e a conferência semanal (segunda, 4h). Os gatilhos do projeto antigo se apagam sozinhos.
- 7 diárias (uma por dia da semana) e 12 mensais, mais a manual e a "Antes da restauração". Cada uma pesa cerca de 0,65 MB.
- A cópia nova é conferida antes de a anterior ir para a lixeira. Falha manda e-mail ao dono da planilha.
- As **fotos não entram** nessas cópias: ficam só na pasta do Drive. Guardar uma cópia fora do Google de tempos em tempos.
- Busca por foto: criar a propriedade do script `GEMINI_API_KEY` no servidor.

## Ligar o servidor (Je, uma vez)
1. Em https://script.google.com, com a conta dona da planilha: **Novo projeto**, nome `Matchbox - servidor do aplicativo`.
2. Em **Configurações do projeto**, copie o **ID do script** e crie as **Propriedades do script**:
   - `SS_ID`: o id da planilha (trecho do endereço entre `/d/` e `/edit`).
   - `USUARIOS`: e-mails autorizados, separados por vírgula.
   - `CONVITE_PARA`: o e-mail do Marco, se ele for entrar por link em vez de código.
3. No computador, na pasta do repositório:
   ```bash
   node tools/montar.mjs && cd dist/api
   echo '{"scriptId":"ID_DO_SCRIPT","rootDir":"."}' > .clasp.json
   clasp push -f
   ```
4. No editor, rode a função `conferir` e autorize. O registro deve mostrar a quantidade de miniaturas e o tamanho de duas fotos.
5. `clasp deploy -d "servidor"` mostra o id da implantação (começa com `AKfycb`).
6. Coloque esse id em `app/config.js`, monte de novo e copie `dist/app` para `colecao/` no repositório do site.
7. Para publicar o servidor sozinho a cada merge, crie os segredos `API_SCRIPT_ID` e `API_DEPLOYMENT_ID` no GitHub.

Convite: rode `gerarConvite` e envie o link do registro. Vale uma vez, por 24 horas.
Celular perdido: rode `encerrarSessoes`. Tirar alguém de `USUARIOS` corta o acesso na hora.
