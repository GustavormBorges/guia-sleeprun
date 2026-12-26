# Episódio novo da temporada em andamento

Do vídeo publicado ao site no ar. O script acha o episódio, liga cada partida ao vídeo, classifica a
abertura e mede o minuto. **Só grava o que provou**; o resto vai para `docs/pendencias-da-temporada.md`.

## Passo a passo

Rode tudo na pasta do projeto (a que tem o `package.json`). Precisa do [uv](https://docs.astral.sh/uv/), do Node com pnpm e do Chrome (para as imagens).

1. `uv run scripts/episodio-novo.py` mostra o que há de novo. Não grava nada.
2. `uv run scripts/episodio-novo.py --gravar` grava as provadas em `dados/`.
3. `uv run scripts/lances-das-partidas.py` atualiza os 12 primeiros lances (tabuleiro da abertura).
4. `pnpm build && node scripts/imagens-das-temporadas.mjs` refaz as imagens de compartilhamento cujos números mudaram.
5. Veja se cada partida nova caiu na família certa: abra o site com `pnpm dev`, página da temporada, e clique na abertura.
   A família sai do nome do Chess.com pelas regras de `src/lib/aberturas.ts`, e um nome inédito pode enganar a regra. Se estiver errada, não publique: peça o ajuste da regra antes.
6. `pnpm check`. Se algo ficou pela metade, um teste falha e diz qual arquivo e qual script rodar.
7. Commit e push na `main`. Em uns 3 minutos o site muda: abra a home e a página da temporada e veja o total novo. Home, aberturas, busca, temporadas, sitemap e imagens saem dos mesmos dados: mudam juntos.

O resumo do episódio vem depois, quando o guia de referência tiver o episódio. Baixe
`data/s08/episodes.json` de <https://github.com/lucascmrg/guia-sleeprun-xadrez-gm-krikor> e rode
`node scripts/importar-conteudo.mjs 8 <arquivo baixado>`. Até lá ele aparece só com o título, sem página própria.

## O que é "provado"

A partida só entra se passar em tudo:

- **Vídeo certo:** pelo menos 6 lances dela aparecem nos quadros do vídeo, e o segundo vídeo mais parecido
  tem no máximo a metade. Três lances, a regra de `achar_minutos.py`, não bastam: partidas da mesma abertura
  dividem os primeiros.
- **Data:** a partida terminou antes de o vídeo ser publicado.
- **Minuto:** incerteza de até 14 s, e o começo cai entre o último quadro com o tabuleiro parado e o primeiro
  com lance. Se houve corte antes da partida, o primeiro quadro com lance vem logo.
- **Ordem:** no mesmo vídeo, as partidas começam na ordem em que foram jogadas.
- **Dados:** cor, resultado, ratings e abertura vêm da API do Chess.com. A data é a do Brasil.

Controle com partidas já conferidas, em 25/12/2026: 54 partidas em 43 vídeos da T5 e da T7; 48 provadas, nenhuma
no vídeo errado e nenhuma a mais de 5 s do minuto gravado. As outras 6 foram recusadas, o que é o lado seguro.
Para repetir: `uv run scripts/episodio-novo.py --controle 7`.

## Quando uma partida fica de fora

- **"Dois vídeos parecidos demais":** `--ver ID=VIDEO` desenha os quadros ao lado das posições esperadas. Se as
  peças baterem, rode com `--gravar --conferida ID=VIDEO`. Isso dispensa só essa regra; as outras continuam valendo.
- **"Ler de 1 em 1 segundo":** o método está em `scripts/minutos/LEIA-ME.md`.
- **"Nenhum vídeo mostra a partida":** costuma sair no episódio seguinte. Rode de novo quando ele for publicado.

## Quando o script para

Ele para com "PAROU:", o motivo e o que fazer, sem gravar: numeração com buraco, dois vídeos com o mesmo número,
página do YouTube que mudou, partida que sumiu da API, 429 (pedidos demais) ou CAPTCHA ("prove que não é um robô").
Nos dois últimos, espere até o dia seguinte;
não tente contornar. Cada página é pedida uma vez por dia e cada vídeo uma vez só.

## O que não é automático, e por quê

- **Rodar sozinho no GitHub:** o YouTube costuma recusar servidores, e publicar sem ninguém olhar pode pôr número
  errado no ar. A alternativa oficial (YouTube Data API) exige uma chave da conta do dono e não entrega as miniaturas
  que medem o minuto. É decisão do dono.
- **Temporada 9:** acrescente a playlist em `PLAYLISTS` (`scripts/episodio-novo.py`), o número em
  `src/lib/temporadas.ts` e em `public/sw.js`. Um teste avisa se o último ficar para trás.

## Primeira carga (25/12/2026)

16 episódios e 53 partidas na conta: 49 provadas e 4 sem vídeo. Três das 49 foram conferidas a olho pela regra dos
vídeos parecidos: leonk140408 e jarrad2009 (ep. 8) e vin-iow (ep. 11). A planilha pública tem 39 dessas partidas e
bate em tudo, menos no vídeo da 186395944300: ela diz ep. 2, e os quadros mostram o ep. 1.

## O que falta da T8 (conferido em 25/12/2026, sem acessar o YouTube)

**4 partidas de 23/12, fora do site.** Existem na API do Chess.com, e o Krikor venceu as quatro. São posteriores à
última partida que está no site. O episódio 16 saiu em 24/12, e as miniaturas dele, já baixadas, não mostram nenhuma
delas. A planilha pública para em 1/12 e não as lista.

| Adversário | Hora (Brasil) | Krikor | Rating | Abertura no Chess.com | Lances reconhecidos em algum vídeo |
| --- | --- | --- | --- | --- | --- |
| [Andrey6164](https://www.chess.com/game/live/190601651690) | 19:54 | pretas | 793 × 785 | Indian Game, East Indian, Przepiorka | 0 |
| [FranciscoHAS](https://www.chess.com/game/live/190602193990) | 20:06 | pretas | 801 × 773 | Sicilian Defense, French Variation | 1 |
| [bhaswati_cho](https://www.chess.com/game/live/190604286684) | 20:38 | brancas | 809 × 803 | Queens Pawn Opening 1...c6 2.c4 | 2 |
| [Bertie_27](https://www.chess.com/game/live/190605006830) | 20:50 | pretas | 817 × 802 | Sicilian Defense | 1 |

Para entrar, cada uma precisa de um vídeo que mostre pelo menos 6 lances dela. O provável é o episódio 17: quando ele
sair, e o YouTube não estiver mais pedindo CAPTCHA, rode o passo 1.

**Resumo dos episódios 15 e 16.** O site só tem o título, o vídeo e as partidas. Os resumos da T8 vêm todos do guia de
`lucascmrg`, que em 25/12 ainda para no episódio 14 (última mudança em 19/12). Faltam, para cada um: regras de ouro, erros
do adversário e padrões. Escrever sem ter visto o vídeo seria inventar, então fica assim até o guia ter os dois. Depois é só
importar, como está no fim do passo a passo.
