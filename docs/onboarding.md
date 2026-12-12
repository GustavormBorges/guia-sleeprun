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

## Importar o conteúdo de uma temporada
1. Pegue o `data/sNN/episodes.json` do guia de `lucascmrg` (com a permissão dele).
2. Rode `node scripts/importar-conteudo.mjs N caminho/para/episodes.json`. O script grava `dados/conteudo/temporada_N.json` só com o que o site usa.
3. Rode `pnpm test`: o teste confere que cada vídeo da planilha tem resumo. Adapte `src/lib/conteudo.test.ts` para a nova temporada.

## Onde mexer
- Dados, leitura do CSV e regras de agrupamento: `src/lib/dados.ts`. Normalização da busca: `src/lib/busca.ts`.
- Visual das listas: `src/components/ListaEpisodios.tsx`.
- Páginas: `src/app/`.
