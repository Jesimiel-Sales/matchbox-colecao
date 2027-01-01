---
name: entrega-colecao
description: DevOps do aplicativo da coleção Matchbox. Garante desenvolvimento (SDE), testes (QAE) e publicação com volta. Use ao programar, corrigir defeito, testar, publicar, desfazer uma publicação ou conferir o que está no ar.
---

# Entrega da coleção

Três papéis, um por vez. **Quem programou não aprova olhando só o próprio relato: aprova com o comando e com a tela.** As regras do `AGENTS.md` continuam valendo.

## 1. Programar (SDE)
- Branch `claude/<assunto>` a partir da `main` atual. Uma melhoria por commit, só o trecho necessário.
- Defeito: reproduzir primeiro e achar a causa. Suspeita não é causa.
- Mudou servidor e telas: o servidor novo precisa atender também as telas antigas, porque o celular demora a atualizar.
- Nada de chave, id privado, dado pessoal, dado ou foto da coleção no código. O repositório é público.

## 2. Testar (QAE)
- Todo defeito vira teste que **falha sem a correção** e passa com ela. Conferir as duas coisas.
- `node .claude/skills/entrega-colecao/scripts/entrega.mjs testar` e olhar as telas que ele indica.
- Mudou tela: `revisao-ui-colecao`. Mudou enfeite: `designer-colecao`.
- Desempenho: medir antes e depois, no mesmo cenário, e dizer que é simulação quando for.

| Risco | Exemplo | Exigência a mais |
|---|---|---|
| Baixo | texto, cor, skill | testes |
| Médio | tela, foto, cache | testes, telas olhadas, compatível com a versão anterior |
| Alto | grava na planilha, apaga, permissão, login, rotina | tudo acima, cópia de segurança conferida, plano de volta escrito, publicação separada e ok específico do Je; oferecer revisão por um segundo agente |

## 3. Publicar
Portão: testes certos, PR sem conflito e com conferência verde, volta definida, **ok do Je por botão**. De preferência no sábado; defeito que impede o uso ou ameaça dados pode sair antes, com o mesmo ok.

1. Anotar a versão do servidor no ar: `npx -y @google/clasp@2.4.2 deployments` em `dist/api`.
2. Conferir que o `scriptId` de `dist/api/.clasp.json` é o do servidor novo. Diferente: parar.
3. Servidor: `clasp push -f` e `clasp deploy -i <implantação de app/config.js> -d "<motivo>"`. Conferir se responde.
4. Mesclar o PR. Mudança em `src/` ou `api/` também publica o aplicativo antigo, que só mostra o aviso de mudança.
5. Telas: copiar `dist/app` para `colecao/` no repositório do site, por PR. Mexer só nessa pasta.
6. `entrega.mjs no-ar`, abrir o endereço de verdade e dizer o que não foi visto.

Mudou só tela: pular 1 a 3. Falhou qualquer passo: parar e relatar, sem contornar.

## 4. Voltar
- Servidor: `clasp deploy -i <implantação> -V <versão anotada>`.
- Telas: reverter o PR do site.
- Mudou os dois: voltar as telas primeiro, depois o servidor.
- Voltar primeiro, investigar depois. Dados não voltam sozinhos: usar a cópia de segurança e só com o Je.

## Ambiente
- Navegador de testes: `~/.cache/colecao-testes`. Falta? `npm i playwright-core` nessa pasta.
- Destino do servidor: `~/.config/colecao-entrega/clasp.json`, fora do repositório. `montar.mjs` apaga `dist/api`; o comando `testar` o repõe.
- Nunca usar `sudo`, mostrar credencial nem rodar clasp em outro projeto.

## Registro
No PR: o que muda para o Marco, risco, como voltar, o que não foi testado em celular. Falha que escapou: teste novo e uma linha nesta skill, se a regra faltava.
