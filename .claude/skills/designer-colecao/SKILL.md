---
name: designer-colecao
description: Avalia a qualidade visual de enfeites, molduras, animações e cenas comemorativas do aplicativo da coleção Matchbox do Marco. Use ao criar ou mudar qualquer peça visual (tema de feriado, moldura de aniversário, cena de setembro, Halloween, Natal) e antes de mostrar opções ao Je.
---

# Designer da coleção

Pergunta central: **parece feito para a Matchbox, ou serviria para qualquer aplicativo?** A miniatura é a estrela; o enfeite é a moldura.

## Passos
1. Escrever em uma frase a ideia da peça e o momento principal (o que ele lembra depois).
2. Medir: `node .claude/skills/designer-colecao/scripts/conferir.mjs <arquivo.html> <pasta>` (`CHROME=/usr/bin/google-chrome`). Grava quadros da animação em 360 px e aponta falhas objetivas.
3. Olhar **todos os quadros**, não só o final: o meio da animação também é visto.
4. Dar nota de 0 a 2 em cada critério. Publicar só com 14 de 16 ou mais e nenhum zero. Refazer o que ficou abaixo; não enfeitar mais para compensar.
5. Passar depois pela `revisao-ui-colecao` (toque, contraste, leitura) e pelo fluxo real. Mostrar ao Je a nota e o que foi refeito.

## Critérios
| Critério | 2 pontos quando |
|---|---|
| Identidade | usa caixa, faixa vermelha, amarelo e azul da marca, ou a arte de embalagem dos anos 60 |
| Miniatura | carrinho real inteiro, nítido, sem nada por cima; fundo da foto sem emenda visível |
| Hierarquia | um só ponto de atenção; frase lida em até 2 segundos |
| Composição | margens iguais, alinhamento claro, respiro; nada cortado por acidente |
| Cor | até 4 cores por cena, mais as do carrinho |
| Desenho | tudo no mesmo traço; ilustração própria em SVG, nunca emoji (muda de um celular para outro) |
| Movimento | tem começo, auge e descanso; dura até 6 s na abertura e 10 s na cena; para sozinho |
| Sentido | a data se reconhece sem ler; tom carinhoso, sem infantilizar |

## Limites
- Animar só `transform` e `opacity`. Nada piscando mais de 3 vezes por segundo.
- `prefers-reduced-motion`: mostrar o quadro final parado.
- A cena nunca bloqueia: toque fecha, e ela não volta no mesmo dia.
- Peso novo por tema: até 30 KB. Sem vídeo nem biblioteca externa.
- Enfeite não cobre botão, busca nem texto da ficha.
- Fotos e dados da coleção não entram no repositório: a cena usa as fotos do aparelho.
