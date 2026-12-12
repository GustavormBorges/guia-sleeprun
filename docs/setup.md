# Setup

Projeto criado em 2026-12-12 com `create-next-app` (App Router, TypeScript, Tailwind, ESLint, `src/`, alias `@/*`, pnpm).

## Versões
Node 22 ou superior, pnpm 10.28.0, Next 16.5.1, React 19.3.1, Tailwind 4.3.5, ESLint 10, Vitest 5.1.2.

## O que o projeto inclui
- Documentação: README, PRODUCT e `docs/` com architecture, design, onboarding, quality e setup.
- Vitest e scripts `lint`, `lint:typed`, `lint:rules`, `typecheck`, `test`, `test:watch`, `build` e `check`.
- Regras de lint locais em `eslint-rules/` (limite de 350 linhas) com autoteste em `scripts/verify-quality-rules.mjs`, e lint com tipos em `eslint.typed.config.mjs`. Detalhes em `docs/quality.md`.
- Sem hooks de Git e sem bloqueio de push.

## O que foi omitido, com motivo
- Banco de dados, ORM, validação de esquema e logger: o produto é um site estático de leitura, sem servidor.
- Regras de console e de acesso a dados: existem em `eslint-rules/`, mas ficam desligadas pelo mesmo motivo.

## Atualizações e revisões
- 2026-12-12: lint com limite de 350 linhas e lint com tipos adotados (zero violações na adoção); Tailwind 4.3.5; auditoria de dependências limpa. Antes e depois: `pnpm check` passou nas duas medições.
- 2026-12-12: conferência manual no navegador com `pnpm dev`: a home mostra 1546 partidas; na temporada 7 a busca filtra por abertura ("Caro Kann": 8 de 104 vídeos) e por adversário, e limpar o campo volta a 104 de 104; links externos em `https` com `noopener`; sem erros no console.
- 2026-12-12: leitura do CSV passou a usar o cabeçalho (ordem das colunas livre) e a busca passou a ignorar pontuação ("Caro-Kann" acha "Caro Kann"). `pnpm check` passou com 31 testes. Conferência dos dados: os CSVs são idênticos às abas 1 a 7 da planilha nesta data.
- 2026-12-12: conteúdo da T6 (169 resumos do guia de `lucascmrg`) e página por episódio. `pnpm check` passou com 39 testes e 181 páginas estáticas. Conferência no navegador (build estático): lista da T6 com título e rating, busca "caro-kann" acha 10 de 169 episódios, busca por título funciona, página do episódio 123 abre sem erro no console. Amostra de qualidade: 8 de 9 citações dos resumos aparecem na transcrição; 152 de 162 episódios citam a família da abertura jogada; os episódios 48 e 49 têm rating errado no guia (por isso o site usa o da planilha).
- 2026-12-12: conteúdo importado também para as temporadas 1, 3, 4, 5 e 7 (total de 1020 resumos). `pnpm check` passou com 59 testes e 1032 páginas estáticas. Conferência no navegador (build estático) das páginas da T1, T3, T4 e T7: listas e episódios abrem sem erro no console. Os ids de vídeo da planilha e do guia coincidem nessas temporadas. Observação: em alguns episódios (T3: 133, 139 e 173) o rating do Krikor varia muito dentro do mesmo vídeo; isso vem da planilha (o título do 133 fala em subir 171 pontos em 5 minutos), não é erro de importação.
- A revisar quando houver motivo: TypeScript 7 e `@types/node` mais novo (versões major), e um teste de interface automatizado se a busca ganhar regras mais complexas.

## Rodar
`pnpm install && pnpm dev`

## Publicação
O site é publicado no GitHub Pages pelo workflow `.github/workflows/pages.yml`, a cada push na `main`. O workflow roda `pnpm check` com `GITHUB_PAGES=true`, que aplica o prefixo `/guia-sleeprun` (ver `next.config.ts`), e publica a pasta `out/`.
URL: https://gustavormborges.github.io/guia-sleeprun/
- 2026-12-12: temporada 2 importada (192 episódios + 1 live de outro canal). O guia de referência não tem os episódios 54, 57, 178 e 179; os títulos foram conferidos no YouTube (oEmbed) e eles entram só com título e link. O vídeo `6Fs-3oSW-CA` não é da série: é uma live do canal de MF Julia Alboredo, e a partida (28/4/2022) fica entre os episódios 181 e 182, marcada como "Vídeo de outro canal". `pnpm check` passou com 65 testes e 1220 páginas estáticas.
- 2026-12-12: resultado e cor de cada partida coletados do Chess.com (`dados/resultados.json`). Como foi feito: com uma aba do Chess.com aberta, o navegador buscou, partida a partida, o endpoint público `/callback/live/game/<id>` (cabeçalhos `White`, `Black` e `Result`); o Krikor é o jogador `SleepReRun` (em 46 partidas o nome do adversário na planilha não bate com o do Chess.com, porque a conta foi renomeada; por isso a cor vem do `SleepReRun`). Cada partida virou um código de 2 letras (cor B/P + resultado V/D/E do ponto de vista dele) e `node scripts/montar-resultados.mjs <codigos>` gerou o JSON, na ordem das planilhas. Placar da série: 1515 vitórias, 9 empates e 22 derrotas. Para partidas novas, repita a coleta e rode o script de novo.
- 2026-12-12: visual novo (home, busca geral, aberturas, logo, ícone e imagem de compartilhamento) e famílias de abertura. `pnpm check` passou.
- 2026-12-12: paleta e símbolo trocados para o cavalo fornecido pelo autor; busca e listas com sentido crescente/decrescente; lista da temporada com filtros por família e resultado; página do episódio com vídeo embutido e fases em linha do tempo. `pnpm check` passou.
- 2026-12-12: tema claro (com botão e sem piscar), PWA (manifest, ícones, service worker) e busca nas falas (25 MB de legendas importadas do guia de `lucascmrg`). Conferência no navegador sobre o build com `GITHUB_PAGES=true` servido em `/guia-sleeprun/`: o tema segue o sistema, muda pelo botão e persiste após recarregar; o service worker ativa e guarda as páginas principais; com a rede desligada, `/`, `/busca/` e `/temporada/3/` abrem; a busca "garfo de cavalo" nas 7 temporadas leva cerca de 2 s na primeira vez e 0,2 s nas seguintes. Limite conhecido: offline, uma página nunca visitada cai na página inicial.
- 2026-12-12: correções da auditoria: a busca da temporada usa a regra da busca geral ("Siciliana" achava 0 das 37 sicilianas da temporada 2); famílias de abertura não confundem "Yugoslav" com Eslava nem "Nimzowitsch" com Nimzo-Índia (22 partidas mudaram de família); filtros da temporada no endereço; a busca nas falas descarta o resultado de uma busca antiga que termine depois da nova e não baixa a mesma temporada duas vezes.
- 2026-12-12: player do YouTube sem `autoplay=1`: com ele o embed ficava preto com qualquer vídeo; sem ele o player carrega e a pessoa toca no play do YouTube (conferido no site publicado).
- 2026-12-12: player do YouTube passou de `youtube-nocookie.com` para `youtube.com/embed` (no site publicado o player ficava preto); logo refeito sobre fundo limpo; filtros da busca no endereço e botão "Voltar para a busca" no episódio. Conferido no navegador (build com `basePath`): filtros, quantidade de itens e rolagem voltam iguais; entrada direta no episódio não mostra o botão; `/falas/?q=...` refaz a busca sozinho. `public/sw.js` foi para `v2` para renovar o cache dos ícones.
- 2026-12-12: página de conceitos por faixa de rating (23 temas, `/conceitos/` e `/conceitos/<tema>/`), link no menu e no cache do app; o menu passou a quebrar linha no celular (antes passava da largura). Conferido no navegador: filtro por faixa no endereço, páginas de tema e celular sem rolagem lateral. `pnpm check` passou.
- 2026-12-12: curva de rating interativa (`/curva/`, seção na home e link no menu), uma partida por ponto, com seletor de temporada no endereço, faixas de rating, tooltip, teclado e toque; dados em `/curva/dados.json` gerado no build; `/curva/` no cache do app (`VERSAO` v5). Conferido no navegador com o prefixo do GitHub Pages: temas claro e escuro, 390 px sem rolagem lateral e desktop. `GITHUB_PAGES=true pnpm check` passou.
- 2026-12-12: tabuleiro nas aberturas (26 famílias, 61 linhas) e miniatura no cartão da lista. As posições vieram de python-chess; o site não usa biblioteca de xadrez. Conferido no navegador: setas, Home/End, F, troca de linha, clique no lance, tema escuro e celular sem rolagem lateral. `pnpm check` passou. Achado na curva de rating: os 4 picos da temporada 3 (1808, 1926, 2014 e 2081) são partidas de 3 minutos; todas as outras são de 10 minutos. Os ratings são de ritmos diferentes no Chess.com, não erro da planilha.
- 2026-12-12: saíram as miniaturas de curva dos cartões da home e da página da temporada. Os cartões das temporadas passaram a escolher a temporada na curva da home (rolagem até ela, ?t= no endereço; tocar de novo volta para "Todas"), com o link "Ver episódios". As faixas da curva ganharam uma cor cada, em vez do degradê dourado. Conferido nos dois temas e no celular. `pnpm check` passou.
- 2026-12-12: curva de rating removida do site (home, página `/curva/`, item do menu, arquivo de dados e cor das faixas), a pedido do autor; os cartões das temporadas voltaram a ser links simples, sem gráfico. `public/sw.js` foi para `v5` para limpar o cache antigo.
