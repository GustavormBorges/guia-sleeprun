# Arquitetura

Site 100% estático gerado pelo Next.js (`output: "export"`). Não há banco, API nem servidor em produção.

## Fluxo de dados
1. `dados/temporada_N.csv` (N de 1 a 7) guarda as partidas de cada aba da planilha.
2. `src/lib/dados.ts` lê os CSVs em tempo de build (`process.cwd()/dados`), localiza cada coluna pelo nome do cabeçalho, converte em `Partida` e agrupa por link de vídeo em `Episodio`.
3. `src/lib/conteudo.ts` lê, quando existir, `dados/conteudo/temporada_N.json` (resumos dos episódios) e liga cada resumo ao vídeo pelo id do YouTube. Com resumo, o episódio passa a ter o número do YouTube e a lista fica em ordem de episódio.
4. `src/lib/placar.ts` tem as partes puras do resultado (tipos, placar, aproveitamento), que também rodam no navegador; `src/lib/resultados.ts` lê `dados/resultados.json` (id da partida no Chess.com → código de 2 letras: cor do Krikor B/P e resultado V/D/E) e `dados.ts` acrescenta `cor` e `resultado` a cada `Partida`. O arquivo é gerado por `scripts/montar-resultados.mjs` (ver `docs/setup.md`).
   `src/lib/inicios.ts` lê `dados/inicios-das-partidas.json` (id da partida → segundo do vídeo em que ela começa) e `dados.ts` acrescenta `inicio` às partidas que constam nele; `linkDaPartida` (em `tempoNoVideo.ts`) monta o link do YouTube 5 s antes do primeiro lance. A página do episódio abre o player (`start`) e o link "Abrir no YouTube" nesse mesmo ponto quando a primeira partida tem começo (`segundoDaPartida`).
5. `src/lib/aberturas.ts` agrupa os 1084 nomes de abertura da planilha em famílias com nome em português (regras em ordem, a primeira que combina vale) e tira os lances do fim do nome. `src/lib/traduzirAbertura.ts` traduz o nome para o português só na exibição (variações, linhas de partida e busca): um glossário de termos e nomes consagrados, com o substantivo à frente e os adjetivos concordando com ele ("Alapin Sicilian Defense" vira "Defesa Siciliana Alapin"); palavras fora do glossário, como nomes próprios, ficam como estão. Os dados, os endereços e a classificação em famílias seguem usando o nome original. `src/lib/indice.ts` junta tudo em `PartidaNoGuia` (com temporada, episódio e família), calcula as estatísticas por família e monta o formato enxuto da busca geral.
6. As páginas são Server Components e viram HTML no build. Só as buscas (`ListaEpisodios.tsx`, por temporada, e `BuscaGeral.tsx`, nas 7 temporadas) e a caixa de busca da home rodam no navegador.

## Rotas
| Rota | Arquivo | Conteúdo |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Hero com timer, splits e tabuleiro, e as 7 temporadas em capítulos |
| `/busca/` | `src/app/busca/page.tsx` | Busca nas 7 temporadas com filtros (temporada, família, resultado, cor) e ordenação; aceita `?q=` |
| `/curva/` | `src/app/curva/page.tsx` | Só redireciona para a página inicial (a curva saiu do site; o endereço antigo não dá 404) |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` | Gerados no build a partir de `src/lib/enderecos.ts` (todas as páginas do site) |
| `/conceitos/` | `src/app/conceitos/page.tsx` | Temas que o Krikor ensina, com filtro por faixa de rating (`?faixa=`) |
| `/conceitos/[conceito]/` | `src/app/conceitos/[conceito]/page.tsx` | Por faixa: lições em destaque (no máximo 2 por temporada) e chips de todos os episódios |
| `/aberturas/` | `src/app/aberturas/page.tsx` | Famílias de abertura com contagem, aproveitamento e legenda das barras |
| `/aberturas/[familia]/` | `src/app/aberturas/[familia]/page.tsx` | Tabuleiro com as linhas da família (`TabuleiroDeAbertura`); Variações (as 12 mais frequentes e um botão para ver todas) e todas as partidas da família; clicar numa variação filtra a lista (`?v=`) |
| `/temporada/` | `src/app/temporada/page.tsx` | Cartões das 7 temporadas |
| `/temporada/[n]/` | `src/app/temporada/[n]/page.tsx` | Vídeos e partidas, com busca; o título abre um menu (`<details>`) para trocar de temporada |
| `/temporada/[n]/episodio/[e]/` | `src/app/temporada/[n]/episodio/[e]/page.tsx` | Resumo e lições de um episódio (só temporadas com conteúdo) |
| `/creditos/` | `src/app/creditos/page.tsx` | Créditos |

A página do episódio só é gerada para temporadas com conteúdo (hoje as temporadas 1 a 7) e só para episódios que têm resumo (`temResumo` em `src/lib/conteudo.ts`). Entradas sem resumo (T2: 54, 57, 178, 179) aparecem só na lista; a live de outro canal (`foraDaSerie`) fica logo depois do vídeo anterior na planilha, sem número. Esses itens vêm de `scripts/extras/temporada_2.json`, passado como terceiro argumento do `importar-conteudo.mjs`. `/temporada/[n]` usa `generateStaticParams` com `dynamicParams = false`: só existem as temporadas 1 a 7.

## Tema, som e uso offline
- **Tema:** só escuro. As cores, as fontes (Playfair Display, Newsreader e Special Elite) e o easing são variáveis CSS em `globals.css`, descritas em `docs/design.md`.
- **Hero da home:** `src/lib/splits.ts` (só no build) monta os 7 splits a partir dos CSVs, das linhas de abertura e da duração dos vídeos (`dados/duracao-dos-videos.json`); `HeroSpeedrun` anima com GSAP (`@gsap/react`) e ScrollTrigger. A rolagem suave (Lenis) fica em `RolagemSuave`, no `layout.tsx`, e `src/lib/rolagem.ts` expõe `rolarPara`. Os elementos com `data-intro` ficam escondidos até o JS animar (classe `js` no `<html>`), com uma reserva em CSS que os mostra após 2,5 s.
- **Capítulos da home:** `src/lib/capitulos.ts` (só no build) junta temporada, placar e o split do hero; `CapitulosTemporadas` mostra duas cópias dos painéis num trilho que gira sozinho pelo relógio do GSAP e recomeça sem emenda; um ScrollTrigger prende a seção e soma a rolagem ao giro. A segunda cópia é `aria-hidden` e `inert`.
- **Movimento global:** `TrocaDePagina` (no `layout.tsx`) intercepta cliques em links internos e chama `router.push` dentro de `document.startViewTransition`, liberando a captura da página nova no `useLayoutEffect` da rota; a virada em si é CSS (`::view-transition` em `globals.css`); `MovimentoGlobal` faz as entradas ao rolar (ScrollTrigger.batch em títulos, `.cartao` e `[data-revela]`). Nada roda com `prefers-reduced-motion`.
- **Cabeçalho e rodapé:** no desktop, links e `BuscaDoTopo` (tecla "/"); no celular, `MenuCelular` (tela amarela via portal no `<body>`). O rodapé mostra o tempo total de vídeo (`duracaoTotal` em `src/lib/splits.ts`).
- **Som:** `src/lib/som.ts` guarda o estado (ligado/desligado, salvo no `localStorage`) e toca os sons; `SomGlobal` (no `layout.tsx`) destrava o áudio no primeiro gesto e toca o clique; `BotaoDeSom` fica no cabeçalho; o tabuleiro das aberturas, o hero e a troca de página chamam `tocar()`; lance, captura, xeque, promoção, clique (`datilografia.wav`) e troca de página (`jornal.wav`) são arquivos curtos em `public/sons/`, gerados para o site.
- **Tabuleiro:** `TabuleiroSvg` desenha as casas escuras num caminho só e as peças com `<use>` apontando para `public/pecas.svg` (conjunto cburnett), para as páginas com muitas miniaturas ficarem leves.
- **PWA:** `src/app/manifest.ts` (com o `basePath` do GitHub Pages) e `public/sw.js`. O service worker guarda as páginas principais e seus arquivos na instalação; depois guarda cada página visitada. Arquivos `_next/static/` usam cache primeiro, páginas usam rede primeiro com cópia como reserva, e os demais arquivos (ícones, sons) usam a cópia enquanto atualizam. O registro só acontece no site publicado (`RegistrarServiceWorker`). Para forçar a atualização do cache, mude `VERSAO` em `public/sw.js`.

## Voltar para onde estava
Os filtros da busca (`/busca/`, `/aberturas/[familia]/`), e da lista de cada temporada ficam no endereço (`?f=caro-kann&c=b&o=rating`), via `useFiltrosNaUrl`, sem criar entradas no histórico. `RastreadorDeRota` (no `layout.tsx`, antes de tudo) guarda em `sessionStorage` por quais páginas a pessoa passou e a rolagem de cada uma; `VoltarDoEpisodio` usa isso para mostrar "← Voltar para a busca" (mesmos filtros, mesma rolagem) ao lado de "← Temporada N". Lógica pura e testada em `src/lib/rotas.ts`. Quem chega direto no episódio vê só "← Temporada N".

Na página de cada família, as variações são excludentes: cada partida pertence a uma só, identificada pelo nome em português (`idDaVariacao` em `src/lib/busca.ts`). Nomes originais diferentes que viram o mesmo nome em português formam uma linha só. O filtro `v` compara esse identificador por igualdade exata e combina com os demais filtros; `VariacoesDaFamilia.tsx` liga a tabela à lista e mostra a variação ativa como um chip que limpa só esse filtro.

## Decisões
- **Sem persistência:** os dados são só leitura e mudam raramente. Banco de dados e ORM foram omitidos de propósito.
- **Sem Cache Components:** o Next gerado vem com `cacheComponents` e `partialPrefetching`, que ainda não funcionam com export estático. Foram removidos do `next.config.ts` (fonte: `node_modules/next/dist/docs/app/guides/static-exports.md`, versão 16.5.1).
- **Busca no cliente:** a busca geral envia ao navegador as 1546 partidas em formato enxuto (chaves curtas, cerca de 400 KB só na página `/busca/`) e filtra lá. É suficiente para esse volume e dispensa servidor. `src/lib/busca.ts` ignora acentos, caixa e pontuação ("Caro-Kann" acha "Caro Kann") e aplica a mesma regra nas duas buscas: cada palavra pode estar no título, na abertura, no adversário ou no nome da família em português ("siciliana" acha "Sicilian Defense"); a abertura vale tanto pelo nome original quanto pelo traduzido ("jogo escocês" e "scotch game" acham a mesma partida).
- **Resumo fora da lista:** o texto completo dos resumos fica só na página do episódio. A lista (componente de cliente) recebe apenas título e faixa de rating, para a página da temporada não pesar.
- **Rating da planilha:** o conteúdo importado não guarda rating nem faixa do guia; o site calcula a partir das partidas.
- **Resultado fora da planilha:** a planilha não tem resultado nem cor. Eles vieram do Chess.com, uma vez, e ficam em `dados/resultados.json`, que não muda quando a planilha é reexportada (partidas novas precisam ser coletadas de novo).
- **Começo de cada partida no vídeo:** só para os vídeos com 2 ou mais partidas (os de uma partida só já começam nela). O arquivo guarda apenas os começos achados com segurança (549 das 555 partidas dos vídeos com mais de uma partida); as outras 6 ficam sem o link "No vídeo" e o link do vídeo todo continua valendo (o vídeo já abre com a partida em andamento, ou é o de introdução da T7). Partidas que nenhum vídeo mostra ficam com o link de vídeo vazio, no grupo "Partidas sem vídeo na série". O método e os limites estão em `docs/setup.md`.
- **Tabuleiro sem biblioteca de xadrez:** `dados/linhas-de-abertura.json` guarda, para cada família, de 4 a 9 linhas (as mais jogadas primeiro, e as clássicas sempre presentes) com os lances (SAN), de onde para onde cada um foi e a posição (campo de peças do FEN) depois de cada lance, já calculadas e conferidas lance a lance com python-chess (todos legais). O navegador só desenha: `src/lib/tabuleiro.ts` (leitura da posição, passos, lances em português: C, T, D, R, B) e `TabuleiroSvg` (peças em texto Unicode, sem imagens) + `TabuleiroDeAbertura` (controles). Para mudar uma linha, edite os lances, gere de novo as posições e rode os testes, que checam tamanhos, reis, alternância de cor e se toda família tem linha.
- **Conceitos por palavra-chave:** `src/lib/conceitos.ts` (puro) liga cada regra de ouro a temas por expressões sem acento, olhando só os primeiros 150 caracteres (é onde a regra diz o assunto); uma regra pode ter vários temas e bordões ficam de fora. A faixa de um episódio é a mediana do rating do Krikor nas partidas dele. `src/lib/indiceDeConceitos.ts` (só no build, lê os arquivos) monta o índice tema × faixa.
- **Famílias por regra:** a classificação é uma lista ordenada de expressões em `src/lib/aberturas.ts`; um teste exige que no máximo 3 partidas fiquem em "Outras aberturas".
- **Colunas por nome:** o CSV vem de uma planilha que pode ter as colunas reordenadas. Ler por posição trocaria dados em silêncio, então o leitor usa o cabeçalho e falha se faltar coluna.

## Partidas vistas e código de transferência

- `src/lib/vistos.ts` guarda os ids (do Chess.com) das partidas vistas no `localStorage` (`guia-partidas-vistas`; o antigo `guia-vistos`, por vídeo, é convertido na primeira visita), sem login nem servidor; `useVistos()` (em `src/components/useVistos.ts`) lê com `useSyncExternalStore` e acompanha outras abas.
- `src/app/videos.json/route.ts` gera, no build, `videos.json`: todos os vídeos numa ordem fixa (temporada a temporada, na ordem da planilha), com número do episódio, se há resumo e as partidas de cada um. O navegador busca esse arquivo uma vez por visita (o service worker o guarda, rede primeiro).
- `src/lib/codigoDeProgresso.ts` transforma a lista "visto / não visto" nessa ordem num código curto (trechos alternados, Crockford base32, versão no primeiro caractere) e de volta; testes em `codigoDeProgresso.test.ts`. Vídeos novos no fim da lista não invalidam códigos antigos.
- O QR da página `/progresso/` é gerado no navegador com a biblioteca `uqr`.

