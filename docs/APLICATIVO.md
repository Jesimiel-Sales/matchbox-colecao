# Aplicativo instalável

As telas são as de `src/Index.html`. `tools/montar.mjs` gera, a partir delas:

- `dist/app`: o aplicativo, copiado para a pasta `colecao/` do repositório `jesimiel-sales.github.io` (não editar lá).
- `dist/api`: o servidor, um projeto Apps Script **separado** do app antigo. Ele roda como o dono da planilha e aceita pedidos da internet, por isso exige login, só tem funções de leitura e não serve página HTML. Nunca publicar `src/` com esse tipo de acesso: o app antigo ficaria aberto sem login.

| Arquivo | Papel |
|---|---|
| `api/Api.gs` | Login, sessões e limites do que pode ser lido |
| `app/entrada.js` | Login, convite e instalação |
| `app/ponte.js` | Substitui o `google.script`: dados e fotos guardados no aparelho |
| `app/config.js` | Id da implantação do servidor |

Conferir: `node tools/check.mjs && node tools/montar.mjs && node testes/servidor.mjs && node testes/fotos.mjs && node testes/aplicativo.mjs`

## Etapas
1. **Consulta** (esta): catálogo, fichas e fotos, também sem internet para o que já foi visto.
2. Cadastro, edição e fotos. Antes, desligar a gravação no app antigo: a trava que evita duas gravações ao mesmo tempo não vale entre projetos diferentes.
3. Gravação sem internet, se fizer falta.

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
