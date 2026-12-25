# Design: direção Speedrun

O SleepReRun é um speedrun de xadrez: sete subidas do rating 400 a mais de 2000. O site se veste como um timer de speedrun: azul-marinho fosco, dourado nos destaques e números grandes, com tipografia de jornal antigo (manchete serifada e números de máquina de escrever). Todo elemento novo tem de passar no teste: "isso parece um run sendo cronometrado?"

## Princípios
1. **Números são protagonistas.** Partidas, horas, ratings e splits aparecem grandes, em mono e alinhados.
2. **Uma cor de destaque.** O dourado marca o que importa agora (o ativo, o atual, o clicável). Se tudo é dourado, nada é.
3. **Contraste de escala.** Títulos enormes e condensados contra texto pequeno e calmo. Sem tamanhos médios.
4. **Movimento com propósito.** Tudo que entra, entra rápido e em sequência, como splits aparecendo. Listas e buscas não esperam animação.
5. **O xadrez é o material visual.** Tabuleiro, casas e notação no lugar de ícones genéricos. Nada de "cartão com ícone num quadradinho".

## Regras do projeto (não mudam com o redesign)
- O nome visível é **SleepReRun**. "guia-sleeprun" fica só na URL e no repositório.
- O nome do adversário não aparece na tela (a busca por adversário continua funcionando).
- Nenhuma curva ou gráfico de rating em lugar nenhum. Ratings e splits aparecem só como números.
- Créditos ao GM Krikor / SleepReRun, a `lucascmrg` e à planilha original continuam.

## Cor (só tema escuro)
| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#0b1b32` | fundo: azul-marinho escuro e fosco (sem puxar pro roxo) |
| `--card` | `#12284a` | superfície |
| `--card-alto` | `#183259` | superfície em hover ou ativa |
| `--borda` | `#1f3a62` | linhas e divisórias |
| `--royal` | `#2f5a9e` | azul médio: borda de cartão em hover |
| `--foreground` | `#f3eedf` | texto principal (creme) |
| `--suave` | `#a3b1c8` | texto secundário (contraste de 7,7:1 no fundo) |
| `--destaque` | `#d4af37` | dourado: ativo, atual, CTA, foco |
| `--sobre-destaque` | `#0b1b32` | texto sobre o dourado |
| `--vitoria` | `#3ddc84` | V |
| `--empate` | `#a3b1c8` | E |
| `--derrota` | `#ff6b6b` | D |
| `--casa-clara` / `--casa-escura` | `#e9e1c9` / `#4a74b4` | tabuleiro (creme e azul) |

## Tipografia
Jornal antigo, todas via `next/font/google`:
- **Playfair Display** 900 (manchete): títulos, números das temporadas, nome no cabeçalho. Caixa alta nos títulos grandes, `letter-spacing: -0.01em`, números alinhados (`lining-nums`). É bem mais larga que uma condensada: títulos grandes ficam em `clamp()` com teto menor.
- **Newsreader** (texto): corpo, descrições e links do menu, 16 px de base.
- **Special Elite** (máquina de escrever): timer, ratings, contagens, datas, minutagem, rótulos em caixa alta e notação de lances. Sempre com `font-variant-numeric: tabular-nums`.
- Escala: 12 · 14 · 16 · 20 · 28 · 40 · 64 · 96 · 160 (px). No celular, o display máximo é 64.

## Espaço e grade
- Base de 4 px; seções separadas por 96–160 px no desktop e 64 px no celular.
- Grade de 12 colunas, com largura máxima de 1280 px e margens de 24 px (celular) ou 48 px (desktop).
- Cantos: 0 nos blocos grandes, 4 px em botões e campos. O visual é reto, de placar, não arredondado de app.

## Movimento
Muito movimento na apresentação, nenhum atraso no uso.
- Bibliotecas: **GSAP + ScrollTrigger** (animações e scroll) e **Lenis** (rolagem suave).
- Easing: entradas com `expo.out` (0.6 s) e saídas com `power2.in` (0.3 s). O timer do hero conta em 2,6 s com `power3.out`: rápido no começo e freando suave no fim, sem arrastar os últimos segundos.
- Entradas em sequência (stagger) de 0.04–0.06 s, como splits aparecendo.
- Números contam ao entrar na tela (uma vez só). Títulos e cartões sobem ao descer e somem de novo ao subir de volta.
- Transição entre páginas (`TrocaDePagina`), só nos links das abas (cabeçalho e menu do celular): a própria página vira como folha de livro, presa pela borda esquerda (`rotateY` até -96°, 0,8 s, escurecendo), e a página nova aparece por baixo saindo da sombra. Feita com a View Transitions API (`::view-transition-old/new(root)` em `globals.css`); onde ela não existe, a página troca direto.
- Hover: tudo que é clicável cresce levemente (4%; linhas largas de lista 1,2%) e troca de cor seca, sem sombra difusa. Links de texto corrido não mudam de tamanho.
- **`prefers-reduced-motion`**: sem rolagem suave, sem contagem, sem virada de página; tudo aparece direto.
- Listas, filtros e buscas respondem na hora. Animação nunca bloqueia clique nem rolagem.

## Som
- Arquivos curtos gerados para o site (`public/sons/`), com versões sintetizadas na Web Audio de reserva. **Começa desligado**; o botão "SOM OFF/ON" no cabeçalho liga e a escolha fica salva.
- Peça andando: "tok" de madeira curto, seco e estalado (`public/sons/lance.wav`, gerado para o site); captura: "clack" mais forte e brilhante, com um segundo toque logo depois (`public/sons/captura.wav`).
- Xeque e promoção também têm som próprio (`public/sons/xeque.wav` e `promocao.wav`), escolhidos pela notação do lance ("+", "#" ou "=").
- Interface: teclas de máquina de escrever no clique de links e botões (`datilografia.wav`, `datilografia-2/3/4.wav`, recortadas de um efeito do Pixabay e tocadas em ciclo, para soar como alguém datilografando), sem som no hover; jornal sendo folheado na troca de página pelas abas (`jornal.wav`, recorte de 1,3 s de um efeito do Pixabay, volume baixo e 70 ms depois do clique, para não cobrir a tecla).
- Botão: "SOM ON/OFF" com o "O" desenhado como um peão, em pé com o som ligado e de cabeça para baixo desligado (gira 180° na troca), e as barrinhas de equalizador animadas quando ligado.
- Volume geral baixo; nunca som em loop nem música; nada toca sem o usuário ligar.

## Componentes-chave
- **Hero: timer + tabuleiro.** Um timer gigante conta as horas de vídeo da série (~558 h). Cada temporada é um split (T1 44:44 … T7 57:12) e, a cada split, o tabuleiro joga a abertura mais enfrentada daquela temporada.
- **Split.** Uma linha em mono: temporada, horas, rating inicial→final e partidas. Fica dourada quando ativa.
- **Linha de partida.** Bolinha com a cor do Krikor (sem selo V/E/D), abertura e, à direita, "Rating 1071" (do Krikor, nas buscas e nas páginas de abertura), botão "▶ 1:50" (começo da partida no vídeo) ou "▶ Vídeo" (sem minuto), com borda dourada e Chess.com em mono.
- **Ficha de run.** Rótulo em caixa alta à esquerda e valor em mono à direita, uma linha por dado (`Ficha.tsx`): nos capítulos da home e no topo da temporada.
- **Capítulos da home.** As 7 temporadas (sem painel de busca) numa faixa que a pessoa arrasta para o lado; nunca prende a página nem gira sozinha.
- **Página da temporada.** "T4" gigante (sem "/ 7") com a ficha ao lado; faixa T1…T7 para trocar; filtros recolhidos num botão com a contagem dos ativos e um peão no lugar da setinha (de cabeça para baixo fechado, em pé aberto); episódios como linhas de split.
- **Tabuleiro.** Peças em SVG (não em caracteres de texto) e casas nas cores do tema. Ao avançar um lance, a peça desliza da origem ao destino (0,28 s, `expo.out`). Nomes de linhas e lances nunca em caixa alta (a notação muda de sentido).
- **Aberturas.** Lista como ranking de speedrun (#01…), página da família com nome gigante, ficha e o tabuleiro como protagonista, linhas em abas retas.
- **Página do episódio.** Título enorme em caixa alta, vídeo e ficha lado a lado, regras de ouro com números grandes em mono, fases como três splits; setas ← → trocam de episódio.
- **Páginas internas.** Topo com `TituloDePagina` (título gigante e texto de apoio ao lado); filtros recolhidos atrás da busca; listas em linhas com bordas, sem cartões arredondados; rótulos de campos em mono e caixa alta.
- **Logo.** O cavalo do canal do Krikor, estilizado sem perder a identidade: o mesmo contorno vetorizado, com traço mais encorpado (contorno de 18 unidades na mesma cor), dourado dentro de um selo redondo azul-marinho com anel dourado, como o avatar do canal. O vetor está em `src/app/icon.svg`; os PNG (`icon.png`, `apple-icon.png` com fundo quadrado, `public/icone-*.png`, o mascarável com o selo a 78% para a zona segura, e `logo-dados.ts`) saem dele. A imagem de compartilhamento (`opengraph-image.png`, 1200x630) repete o hero: "SETE SUBIDAS.", o timer e o selo. No cabeçalho, o nome vai em Playfair, caixa alta (só "SleepReRun" no celular e no tablet).

## Acessibilidade (mantém o que já existe)
`lang="pt-BR"`, link "Pular para o conteúdo", foco visível em dourado, rótulos nos campos, `aria-live` nas contagens, contraste AA e `prefers-reduced-motion` respeitado.
- Nos cartões de conceito, cada retângulo de faixa de rating ganha contorno dourado ao passar o mouse (o cartão inteiro cresce, como os outros clicáveis).
- Abertura da home em CSS (`palavra-sobe`, `surgir` em `globals.css`), para aparecer na primeira pintura; o relógio conta com GSAP.
- No cabeçalho, a aba da página atual fica clara com sublinhado dourado.
- Página 404: "Lance ilegal." em manchete, com atalhos para início, temporadas e busca.
- **Conceito: Gazeta do xadrez.** O site é um jornal esportivo antigo sobre a série: cada página abre com uma linha de edição (`LinhaDeEdicao`: régua grossa em cima, fina embaixo, "Guia SleepReRun · Caderno de …"), cartões são boxes de jornal (cantos retos, régua dupla em cima), cabeçalho e rodapé têm régua dupla. O timer e os splits continuam, como placar de primeira página.
- **Página da temporada como capa de jornal** (`CapaDaTemporada`): linha de edição com nº e período, "T3" gigante, manchete com a subida de rating ("De 410 a 2222."), linha fina em duas colunas com capitular dourada e faixa de colunas (tempo de vídeo, partidas, placar, abertura mais jogada).
- **Imagens de compartilhamento por temporada** em `public/og/temporada-N.v2.png` (1200×630, geradas por `scripts/imagens-das-temporadas.mjs`, mesmo visual da capa), usadas também nos episódios da temporada. Cada abertura tem a sua em `public/og/abertura-SLUG.png`, sem números, para não ficar desatualizada; uma família nova precisa da imagem dela. Os números desenhados na imagem da home e nas das temporadas estão escritos em `src/lib/enderecos.imagens.test.ts` e no texto alternativo da home: se os dados mudarem, `pnpm test` falha até a imagem ser refeita. O Next põe no endereço da imagem da home um código que muda com o arquivo, então a rede social baixa a nova; nas das temporadas, gere com a versão seguinte (`v3`) e troque-a em `imagemDaTemporada`.
- **"Já vi" como carimbo** (`CarimboVisto`): um por partida, em todas as listas (temporada, episódio, aberturas e busca). "VISTO" dourado e inclinado quando marcado; "Marcar" tracejado quando não. O título do vídeo fica apagado quando todas as partidas dele foram vistas. Barra "Seu progresso · 42 de 120 partidas vistas" na capa da temporada; "Continuar: T3 · Ep 43 →" na home; botão "Só as que não vi" na lista.
- **Um só formato de episódio** (`EpisodioDaLista`, dentro de `ListaDeVideos`): número e título, rating e data à direita (e "T3" fora da página da temporada); embaixo, recuada, cada partida com a cor, a abertura, o botão do minuto (a ação principal, único com borda dourada), "Chess.com" e "Marcar". Temporadas, Aberturas, Busca e Conceitos usam esse componente sem variação; não crie outro.
- **60 episódios de cada vez** (`POR_PAGINA`): a lista abre com 60 e cada clique traz mais 60; o botão diz quantos faltam. Medido em 2026-12-25 na T4, a maior: 60 episódios dão 1612 elementos na página, menos que os 2119 da página da Siciliana antiga com 20 itens misturados. No conceito, a lista de cada faixa de rating fica recolhida, porque são quatro na mesma página.
- **O tabuleiro segue o capítulo:** a troca é um esmaecer de 0,28 s, sem rolar a página. No celular, uma faixa compacta no pé da tela mostra a formação durante a leitura dos capítulos e some nos episódios.
- **Abertura como curso** (`/aberturas/[familia]/`): no topo, partidas, vídeo, rating e quanto já foi estudado. Embaixo, o tabuleiro fixo à esquerda (primeiro, no celular) e, à direita, os capítulos numerados (um por sistema, com partidas e progresso) e os episódios.
- **Catálogo de aberturas** (`/aberturas/`): nome, partidas, rating, vídeo, cor mais jogada pelo Krikor e progresso de quem começou, sempre nas mesmas colunas. Sistema não aparece aqui, só como capítulo.
- **Progresso** (`BarraDeProgresso`): a mesma barra com "X de Y vistas · N%" na abertura, no capítulo e na temporada. "Continue estudando" leva ao próximo episódio não visto. Sem pontos, medalhas nem ranking.
- **Página "Progresso"** (`/progresso/`, Caderno de leitores): barras por temporada, código e QR para levar a outro aparelho, campo para trazer de outro (juntar ou trocar). Quem chega pelo QR vê primeiro o campo com o código já preenchido.

