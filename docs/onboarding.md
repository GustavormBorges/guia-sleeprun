# Onboarding

1. Requisitos: Node.js 22 ou superior e pnpm.
2. Instalar: `pnpm install`.
3. Desenvolver: `pnpm dev` e abrir http://localhost:3000.
4. Verificar tudo: `pnpm check`.
5. Gerar o site: `pnpm build`. A saída fica em `out/`.

## Atualizar os dados
1. Exporte a aba da temporada em CSV e salve como `dados/temporada_N.csv`. As 9 colunas são lidas pelo nome do cabeçalho (LINK DA PARTIDA, LINK DO VÍDEO, ABERTURA, NOME ADVERSÁRIO, RATING KRIKOR, RATING ADVERSÁRIO, PRECISÃO KRIKOR, PRECISÃO ADVERSÁRIO, DATA), então a ordem delas não importa. Se faltar alguma, o build falha e diz qual.
2. Se o número de partidas mudar, atualize os valores esperados em `src/lib/dados.test.ts`.
3. Rode `pnpm check`.

## Resultados das partidas
`dados/resultados.json` guarda a cor e o resultado de cada partida (código de 2 letras por partida). Ao incluir partidas novas, colete-as no Chess.com e gere o arquivo de novo com `node scripts/montar-resultados.mjs <arquivo-de-codigos>`; o passo a passo está em `docs/setup.md`. O teste `src/lib/resultados.test.ts` exige que toda partida tenha cor e resultado e confere o placar da série; atualize os números dele junto.
`dados/inicios-das-partidas.json` guarda o segundo do vídeo em que cada partida começa (id da partida → segundos), só nos vídeos com 2 ou mais partidas e só quando o começo foi achado com segurança. O teste `src/lib/inicios.test.ts` confere que os ids existem nas planilhas e que, no mesmo vídeo, os começos seguem a ordem em que as partidas foram jogadas. Partidas novas precisam ser coletadas de novo (método em `docs/setup.md`).

## Falas (transcrições)
Depois de importar o conteúdo de uma temporada, rode `node scripts/importar-transcricoes.mjs N caminho/para/transcripts.json` (o `transcripts.json` do guia de `lucascmrg`). O script grava `public/transcricoes/temporada_N.json` com o id do vídeo como chave. `src/lib/transcricoes.test.ts` confere que todo episódio com resumo tem falas.

## Famílias de abertura
As regras ficam em `src/lib/aberturas.ts` (a primeira que combina vale). Se aparecer uma abertura nova em "Outras aberturas", acrescente uma regra; o teste `src/lib/aberturas.test.ts` avisa quando passam de 3 partidas.

## Importar o conteúdo de uma temporada
1. Pegue o `data/sNN/episodes.json` do guia de `lucascmrg` (com a permissão dele).
2. Rode `node scripts/importar-conteudo.mjs N caminho/para/episodes.json`. O script grava `dados/conteudo/temporada_N.json` só com o que o site usa.
3. Rode `pnpm test`: o teste confere que cada vídeo da planilha tem resumo. Adapte `src/lib/conteudo.test.ts` para a nova temporada.

## Onde mexer
- Dados, leitura do CSV e regras de agrupamento: `src/lib/dados.ts`. Normalização da busca: `src/lib/busca.ts`.
- Visual das listas: `src/components/ListaEpisodios.tsx` (por temporada) e `src/components/BuscaGeral.tsx` (busca nas 7 temporadas). Famílias e estatísticas: `src/lib/aberturas.ts` e `src/lib/indice.ts`. Resultados: `src/lib/resultados.ts`.
- Páginas: `src/app/`.
