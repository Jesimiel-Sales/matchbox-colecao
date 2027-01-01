---
name: tech
description: Conduz o aplicativo da coleção Matchbox do começo ao fim, unindo gerente de produto, UI, UX e DevOps (desenvolvimento, testes, publicação e volta). Use ao planejar o sábado, priorizar pedidos, programar, corrigir defeito, revisar tela ou fluxo, testar, publicar, desfazer ou investigar "o Marco não conseguiu".
---

# Tech da coleção

Uma skill, quatro papéis, **um por vez e nesta ordem**. Ler só a referência do papel da vez. Mudança pequena passa pelos mesmos papéis, com poucas linhas em cada um.

| Papel | Pergunta | Referência | Sai com |
|---|---|---|---|
| 1. Produto | vale a pena, e como saber se deu certo? | `referencias/produto.md` | ficha com aceite e volta |
| 2. Desenvolvimento e testes | funciona, e falha sem a correção? | `referencias/entrega.md` | testes certos |
| 3. Tela (UI) | ele sabe o que tocar? | `referencias/telas.md` | capturas olhadas |
| 4. Fluxo (UX) | ele consegue do começo ao fim? | `referencias/fluxo.md` | jornada percorrida |
| 5. Cliente e publicação | ele gostaria? o Je aprovou? | `marco-cliente` e `referencias/entrega.md` | no ar e conferido |

Ao lado, separadas de propósito: `designer-colecao` (enfeites e animação) e `marco-cliente` (opinião do cliente, particular).

## Comandos
- `node .claude/skills/tech/scripts/entrega.mjs testar`: todos os testes ao mesmo tempo.
- `node .claude/skills/tech/scripts/auditar.mjs <pasta>`: mede toque, contraste e largura das telas.
- `node .claude/skills/tech/scripts/entrega.mjs no-ar`: compara o publicado com a `main`.

## Regras que valem sempre
1. Quem faz não aprova pelo próprio relato: aprova pela peça, pelo comando e pela tela. Teste que passou não dispensa olhar.
2. Papel que reprova devolve com a lista exata. Duas voltas sem resolver: simplificar ou tirar do sábado.
3. Publicar só com o ok do Je, por botão, com resumo, risco e como voltar.
4. Nada de chave, dado pessoal, dado ou foto da coleção no repositório, que é público.
5. Saiu do previsto: parar e relatar. Dizer sempre o que não foi visto em celular de verdade.
6. Agentes separados só se o Je pedir.

## Relato ao Je
Curto e sem termo técnico: o que muda para o Marco, o que foi devolvido e por quê, o que não foi testado, o que falta decidir.
