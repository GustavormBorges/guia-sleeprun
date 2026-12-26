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
`dados/inicios-das-partidas.json` guarda, por id da partida, o id do vídeo e o segundo em que ela começa (`segundo`), só quando o começo foi achado com segurança; sem minuto, `situacao` diz se o vídeo já abre com a partida (`em-andamento`) ou não a mostra (`nao-aparece`). O teste `src/lib/inicios.test.ts` acusa se uma partida trocar de vídeo na planilha (o site ignora o minuto antigo), confere que toda partida cai em uma só situação e que, no mesmo vídeo, os começos seguem a ordem em que as partidas foram jogadas. Partidas novas precisam ser coletadas de novo (método em `docs/setup.md`).

## Famílias de abertura
As regras ficam em `src/lib/aberturas.ts` (a primeira que combina vale). Se aparecer uma abertura nova em "Outras aberturas", acrescente uma regra; o teste `src/lib/aberturas.test.ts` avisa quando passam de 3 partidas.

## Importar o conteúdo de uma temporada
1. Pegue o `data/sNN/episodes.json` do guia de `lucascmrg` (com a permissão dele).
2. Rode `node scripts/importar-conteudo.mjs N caminho/para/episodes.json`. O script grava `dados/conteudo/temporada_N.json` só com o que o site usa.
3. Rode `pnpm test`: o teste confere que cada vídeo da planilha tem resumo. Adapte `src/lib/conteudo.test.ts` para a nova temporada.

## Manutenção de rotina
- **Vídeo fora do ar:** `node scripts/conferir-links.mjs` confere no YouTube todos os vídeos da planilha (uns 2 minutos) e lista os que saíram do ar. Se um sair, procure outro link do mesmo vídeo; sem outro, apague o LINK DO VÍDEO no CSV e o registro da partida em `dados/inicios-das-partidas.json`.
- **Erro avisado por alguém** (rodapé, "Reportar erro", vira issue no GitHub): minuto errado se corrige em `dados/inicios-das-partidas.json`; abertura errada, em `src/lib/aberturas.ts` (família) ou `src/lib/sistemas.ts` (sistema).
- **Minutos que faltam:** `scripts/minutos/LEIA-ME.md`.
- **Links antigos:** nunca mude o id de um sistema ou de uma variação já publicada; se precisar, registre a mudança em `src/lib/linksAntigos.ts`.
- **Depois de mudar arquivos do site que o celular guarda:** suba o número da versão em `public/sw.js`.
- **Publicação falhou:** veja a aba Actions do repositório. O site no ar continua sendo o último que passou; para desfazer, `git revert` do commit e push.

## Onde mexer
- Dados, leitura do CSV e regras de agrupamento: `src/lib/dados.ts`. Normalização da busca: `src/lib/busca.ts`.
- Visual das listas: `src/components/ListaEpisodios.tsx` (por temporada) e `src/components/BuscaGeral.tsx` (busca em todas as temporadas). Famílias e estatísticas: `src/lib/aberturas.ts` e `src/lib/indice.ts`. Resultados: `src/lib/resultados.ts`.
- Páginas: `src/app/`.
