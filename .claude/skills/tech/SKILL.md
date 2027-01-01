---
name: tech
description: Conduz o aplicativo da coleção Matchbox do começo ao fim, unindo gerente de produto, designer, UI, UX e DevOps (desenvolvimento, testes, publicação e volta). Use ao planejar o sábado, priorizar pedidos, programar, corrigir defeito, criar enfeite ou animação, revisar tela ou fluxo, testar, publicar, desfazer ou investigar "o Marco não conseguiu".
---

# Tech da coleção

Uma skill, cinco papéis e o cliente, **um por vez e nesta ordem**. Ler só a referência do papel da vez. Mudança pequena passa pelos mesmos papéis, com poucas linhas em cada um.

| Papel | Pergunta | Referência | Sai com |
|---|---|---|---|
| 1. Produto | vale a pena, e como saber se deu certo? | `referencias/produto.md` | ficha com aceite e volta |
| 2. Visual (designer), só se houver peça visual | parece feito para a Matchbox? | `referencias/visual.md` | nota 14 de 16, quadros olhados |
| 3. Desenvolvimento e testes | funciona, e falha sem a correção? | `referencias/entrega.md` | testes certos |
| 4. Tela (UI) | ele sabe o que tocar? | `referencias/telas.md` | capturas olhadas |
| 5. Fluxo (UX) | ele consegue do começo ao fim? | `referencias/fluxo.md` | jornada percorrida |
| 6. Cliente e publicação | ele gostaria? o Je aprovou? | `marco-cliente` e `referencias/entrega.md` | no ar e conferido |

Ao lado: `marco-cliente`, separada porque o perfil é particular e o repositório é público.

## Comandos
- `node .claude/skills/tech/scripts/entrega.mjs testar`: todos os testes ao mesmo tempo.
- `node .claude/skills/tech/scripts/auditar.mjs <pasta>`: mede toque, contraste e largura das telas.
- `node .claude/skills/tech/scripts/conferir.mjs <arquivo.html> <pasta>`: quadros de um enfeite ou animação.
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
