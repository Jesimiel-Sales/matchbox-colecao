# Regras para quem trabalha neste repositório (DeepSeek, Claude ou pessoa)

Fonte única do código: este repositório, branch `main`. O app roda no Apps Script ligado à planilha `Matchbox_Colecao_Marco`, mas **não se edita mais no editor do Apps Script**: cada merge na `main` publica o conteúdo de `src/` por cima do que estiver lá (ver `docs/PUBLICACAO.md`).

O repositório é **público**. Nunca enviar chaves, tokens, IDs de pastas privadas, dados da coleção ou fotos.

## Antes de começar
1. Leia o quadro "Marco Miniaturas" no Trello e os comentários do card.
2. Card em "Em execução" com outro responsável: não mexa nos mesmos arquivos.
3. Mova o card para "Em execução" e diga quem assumiu.
4. `git pull`.

## Durante
- Branch próprio: `deepseek/<assunto>` ou `claude/<assunto>`. Nada direto em `main`.
- Pull request para `main`; quem mescla é o Je. Mesclar = publicar para o Marco.
- Exceção autorizada pelo Je (07/12/2026): o Claude pode mesclar um PR pequeno e de baixo risco, e somente depois de o Je dizer no chat "pode mesclar #N". Condições: conferência verde, teste no navegador simulado feito, PR sem conflito. Depois de mesclar, o Claude confere se a publicação ficou verde e registra a passagem no Trello. Sem esse aviso do Je, ninguém mescla. Mudanças grandes, que mexam em dados ou em permissões, continuam só com o Je. O DeepSeek nunca mescla.
- `node tools/check.mjs` precisa passar (o mesmo teste roda no PR).
- Diga no PR o que não foi testado no app real.
- Mudanças cirúrgicas: `src/Index.html` tem ~190 mil caracteres; edite só o trecho necessário, sem reformatar o arquivo.

## Arquivos
| Arquivo | Papel |
|---|---|
| `src/Codigo.gs` | Servidor: leitura e gravação na planilha (com lock), fotos no Drive, backups, verificação semanal, reconhecimento por foto (Gemini) |
| `src/Referencia.gs` | Base de referência Charlie Mack + BAMCA |
| `src/Index.html` | O app inteiro (HTML, CSS e JS num arquivo só, servido por `doGet`) |
| `src/Styles.html`, `src/App.html` | Sobras de versões antigas, não são incluídos pelo `Index.html` |
| `src/appsscript.json` | Manifesto: executa como o usuário que acessa |
| `app/`, `api/`, `tools/montar.mjs` | Aplicativo instalável e servidor dele, montados a partir de `src/` (ver `docs/APLICATIVO.md`) |

## UI e UX
Comece pela skill `tech`, que conduz o trabalho inteiro (produto, visual, desenvolvimento e testes, tela, fluxo, publicação). Desde 02/01/2027 ela é uma só para todos os projetos e fica na conta do Je no Claude, não neste repositório; o que é só da coleção está em `referencias/colecao.md` dela. Sem acesso a ela, pare e avise o Je.

Use também as skills em `.claude/skills/`:
- `frontend-design`: direção visual. **O briefing já está dado: tema Matchbox Lesney (amarelo #F5C400, azul #16348A, vermelho #C8201E, Alfa Slab One / Oswald / Source Sans 3).** Não troque a identidade; use a skill para dar personalidade às peças novas dentro dela.
- `ui-ux-pro-max`: consulta de regras de UX (`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<consulta>" --domain ux`). Stack: HTML/CSS/JS puro, sem framework.
- `web-design-guidelines`: revisão final de acessibilidade e UX antes do PR.

Público: o Marco, colecionador de 60+ anos, pouca intimidade com tecnologia, usa no celular Android. Botões grandes, texto em português simples, nada de jargão, sem emojis.

## Ao terminar ou pausar
Comentário no card: responsável, último passo, próximo passo, link do PR, o que ficou sem teste.

## Nunca enviar
`.clasprc.json`, `.env`, senhas, tokens, chaves, dados ou fotos da coleção, arquivos gerados.

## Sobre o DeepSeek (desde 30/12/2026)
O ChatGPT saiu do fluxo. O DeepSeek não acessa este repositório nem o Trello: recebe a tarefa e os arquivos colados na mensagem, e o Claude faz o commit no branch `deepseek/<assunto>` e abre o PR. Os branches `chatgpt/` antigos ficam como histórico. Dados da COMP nunca vão para o DeepSeek.
