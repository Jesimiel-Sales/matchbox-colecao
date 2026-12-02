# Publicação automática (GitHub -> Apps Script)

Cada merge na `main` que mexe em `src/` roda o workflow **Conferir e publicar**:

1. `node tools/check.mjs` confere a sintaxe de todo o JavaScript.
2. `clasp push -f` envia `src/` para o projeto do Apps Script (substitui o que estiver no editor).
3. `clasp deploy -i <implantação principal>` cria uma versão nova e aponta o link do Marco para ela. O link não muda.

Pull requests só rodam o passo 1.

## Configuração única (Je)

1. **Ligar a API do Apps Script** na conta dona da planilha: https://script.google.com/home/usersettings -> "API do Google Apps Script" -> Ativada.
2. **Gerar a credencial** no computador:
   ```bash
   npm install -g @google/clasp@2.4.2
   clasp login          # abre o navegador; entrar com a conta dona da planilha
   ```
   Isso cria o arquivo `~/.clasprc.json`. Ele dá acesso aos seus projetos do Apps Script: não envie a ninguém.
3. **Guardar como segredo no GitHub** (o valor nunca aparece nos logs nem em PRs de terceiros):
   ```bash
   gh secret set CLASPRC_JSON --repo Jesimiel-Sales/matchbox-colecao < ~/.clasprc.json
   gh secret set DEPLOYMENT_ID --repo Jesimiel-Sales/matchbox-colecao --body "<id da implantação principal, começa com AKfycb>"
   ```
   O id está em Implementar -> Gerir implementações (é o mesmo que aparece no link do app). Fica como segredo porque o repositório é público.
   Pelo site: Settings -> Secrets and variables -> Actions -> New repository secret, um segredo `CLASPRC_JSON` (conteúdo do arquivo) e outro `DEPLOYMENT_ID`.
4. Para testar sem esperar um merge: aba Actions -> "Conferir e publicar" -> Run workflow.

## Regras
- Não editar mais no editor do Apps Script: a próxima publicação apaga a mudança.
- Os nomes dos arquivos no editor passam a ser `Codigo` e `Referencia` (sem acento), como no repositório.
- Para voltar a uma versão anterior: reverter o commit na `main` (o workflow republica) ou, em emergência, em Implementar -> Gerir implementações escolher a versão antiga.
