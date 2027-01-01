# Fluxo real (UX)

Regra de ouro: nunca afirmar onde está um botão, nem que algo funciona, sem ter visto na tela publicada. Não deu para ver? Dizer isso e pedir um print.

## Antes de testar (parar no primeiro que falhar)
1. Versão no ar: `entrega.mjs no-ar`. A correção ainda não subiu? Não testar no ar.
2. Dependências: planilha, servidor e e-mail respondem. Configuração existe (só os nomes, nunca os valores).
3. O teste grava, apaga ou envia e-mail? Pedir o ok do Je. Nunca dado de teste na coleção real sem ele saber.

## Percorrer como o Marco
Celular de 360 px, sessão nova e sessão antiga. Seguir as jornadas de `telas.md` do começo ao fim, incluindo erro e falta de internet.

## Conferir
- **Retorno:** toda ação mostra na hora que funcionou, e o aviso dura o bastante para ler.
- **Saída:** dá para fechar, voltar e desfazer.
- **Mesmo nome** para a mesma coisa em todas as telas.
- **Prevenir erro:** confirma antes de apagar; o erro diz o que fazer.
- **Reconhecer, não lembrar:** nada importante depende de um aviso que some.
- **Acesso:** foco visível, texto alternativo, teclado, botão principal ao alcance do polegar.

## Relato
Primeiro o que bloqueia, depois o que confunde, depois o cosmético. Para cada um: o que acontece, por que atrapalha, correção. Separar o que foi visto do que não foi.

Base: 10 heurísticas de Nielsen e WCAG 2.2. Resumo para este aplicativo da skill `revisao-ux-testes`, que continua valendo para a loja.
