# Arquitetura

Site 100% estático gerado pelo Next.js (`output: "export"`). Não há banco, API nem servidor em produção.

## Fluxo de dados
1. `dados/temporada_N.csv` (N de 1 a 7) guarda as partidas de cada aba da planilha.
2. `src/lib/dados.ts` lê os CSVs em tempo de build (`process.cwd()/dados`), localiza cada coluna pelo nome do cabeçalho, converte em `Partida` e agrupa por link de vídeo em `Episodio`.
3. As páginas são Server Components e viram HTML no build. Só a busca (`src/components/ListaEpisodios.tsx`) roda no navegador.

## Rotas
| Rota | Arquivo | Conteúdo |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Cartões das temporadas com resumo |
| `/temporada/[n]/` | `src/app/temporada/[n]/page.tsx` | Vídeos e partidas, com busca |
| `/creditos/` | `src/app/creditos/page.tsx` | Créditos |

`/temporada/[n]` usa `generateStaticParams` com `dynamicParams = false`: só existem as temporadas 1 a 7.

## Decisões
- **Sem persistência:** os dados são só leitura e mudam raramente. Banco de dados e ORM foram omitidos de propósito.
- **Sem Cache Components:** o Next gerado vem com `cacheComponents` e `partialPrefetching`, que ainda não funcionam com export estático. Foram removidos do `next.config.ts` (fonte: `node_modules/next/dist/docs/app/guides/static-exports.md`, versão 16.5.1).
- **Busca no cliente:** com 304 partidas na maior temporada, filtrar no navegador é suficiente. `src/lib/busca.ts` ignora acentos, caixa e pontuação ("Caro-Kann" acha "Caro Kann").
- **Colunas por nome:** o CSV vem de uma planilha que pode ter as colunas reordenadas. Ler por posição trocaria dados em silêncio, então o leitor usa o cabeçalho e falha se faltar coluna.
