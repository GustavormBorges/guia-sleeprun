# Produto: Guia SleepRun do GM Krikor

## Problema
As partidas da série SleepRun do GM Krikor (canal SleepReRun) ficam numa planilha grande. Navegar por temporada, achar uma abertura ou um adversário e abrir o vídeo certo é lento.

## Público
Fãs e alunos de xadrez que assistem à série e querem localizar partidas e vídeos rapidamente. Idioma: português do Brasil.

## MVP (feito)
- Página inicial com as temporadas 1 a 7 e um resumo de cada (partidas, vídeos, faixa de rating, período).
- Página por temporada com os vídeos em ordem, as partidas de cada vídeo e busca por abertura ou adversário.
- Link para o vídeo no YouTube e para a partida no Chess.com.
- Página de créditos.

## Fluxos principais
1. Abrir a página inicial e escolher uma temporada.
2. Buscar uma abertura ou adversário dentro da temporada.
3. Abrir o vídeo ou a partida em uma nova aba.

## Requisitos e restrições
- Site estático, sem banco de dados e sem servidor (`output: "export"`).
- Fonte da verdade: os CSVs em `dados/`, exportados da planilha `sleeprerun_games` (cópia do autor do projeto, abas Temporada 1 a 7).
- A temporada 8 fica de fora.
- O site não hospeda vídeos nem copia conteúdo do guia de referência; só organiza links públicos.
- Créditos obrigatórios: GM Krikor / SleepReRun, `lucascmrg` (guia da temporada 7, usado como referência, com permissão do autor) e a planilha original.

## Premissas (reversíveis)
- Um "vídeo" agrupa as partidas que apontam para o mesmo link de vídeo; a numeração segue a ordem da planilha.
- Tema escuro, sem login, sem analytics.
- Hospedagem ainda não escolhida (qualquer host estático serve, a pasta é `out/`).

## Pendências externas
- Escolher onde publicar (GitHub Pages, Vercel, Netlify etc.).
- Confirmar por escrito, se o autor do guia de referência quiser, a forma exata do crédito.

## Critérios de aceite
- `pnpm check` passa (lint, tipos, testes e build).
- Cada temporada tem o mesmo número de partidas da aba correspondente: 120, 226, 219, 304, 247, 226 e 204 (total 1546).
- Todo vídeo da lista tem link `https://`.
