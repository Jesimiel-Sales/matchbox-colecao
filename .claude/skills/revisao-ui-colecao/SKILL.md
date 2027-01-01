---
name: revisao-ui-colecao
description: Revisa as telas do aplicativo da coleção Matchbox do Marco (entrada, convite, catálogo, ficha, menu, sem internet). Use antes de publicar mudança de tela, ao pedir revisão de UI/UX do aplicativo ou ao investigar "o Marco não conseguiu".
---

# Revisão de UI da coleção

Público: o Marco, 60+ anos, celular Android, pouca intimidade com tecnologia. A pergunta de toda tela é: **ele sabe o que tocar, sem ajuda?**

## Passos
1. Montar: `node tools/montar.mjs`. Ela apaga `dist/api`; guarde antes o que não vier do git.
2. Medir: `node .claude/skills/revisao-ui-colecao/scripts/auditar.mjs <pasta das capturas>`.
   Precisa do Playwright. Com o Chrome da máquina: `CHROME=/usr/bin/google-chrome`. Usa dados fictícios; não toca na planilha.
3. **Olhar cada captura.** O número não mostra texto confuso, botão tapado nem tela vazia.
4. Percorrer as jornadas abaixo e classificar: bloqueia, confunde, cosmético.
5. Corrigir só o necessário, com teste para cada defeito, e repetir a medição. Publicar só com o ok do Je.
6. Conferir a página publicada. Dizer o que não foi visto num celular de verdade.

## Jornadas
- Convite: tocar no link, entrar, instalar, abrir pelo ícone já dentro da coleção.
- Convite vencido ou aberto dentro do WhatsApp; celular perdido.
- Achar uma peça pela busca; busca sem resultado; abrir a ficha e voltar pelo botão do Android.
- Cadastrar pelo +, mandar uma foto, editar, excluir e recuperar da Lixeira; internet que cai ao salvar.
- Abrir sem internet; saber que os dados são antigos.

## Limites
| Item | Mínimo |
|---|---|
| Alvo de toque | 44 x 44 px (ideal 48) |
| Texto de leitura | 16 px; rótulo curto, 13 px |
| Contraste | 4,5:1; texto grande, 3:1 |
| Largura | sem rolagem lateral em 360 px |
| Controles | nome acessível em todos |
| Linguagem | português simples, sem jargão, sem emojis; o erro diz o que fazer |

Identidade: amarelo #F5C400, azul #16348A, vermelho #C8201E; Alfa Slab One, Oswald, Source Sans 3. Não trocar.
De 16/11 a 6/1 entra o tema de Natal: conferir os dois (`?tema=natal` e `?tema=off`).
Cópias de segurança, planilha para baixar e busca por foto não aparecem no aplicativo (ver `app/ponte.css`).

Regras gerais: skill `web-design-guidelines`.
