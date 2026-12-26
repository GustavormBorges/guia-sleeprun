# Design: gazeta quieta

O SleepReRun são sete subidas do rating 400 a mais de 2000, e uma oitava em andamento. O site é uma ferramenta de estudo com cara de jornal de xadrez: azul-marinho fosco, creme, mostarda só onde há algo a fazer, manchete serifada na home e metadados discretos. Todo elemento novo tem de passar no teste: "isso ajuda a escolher uma abertura e assistir no minuto certo?"

## Princípios
1. **Um protagonista por tela.** Na home, a manchete; na abertura, o tabuleiro; nas listas, o título do episódio e o play.
2. **Mostarda é ação ou recompensa.** Botão principal, play, progresso feito e o item ativo. Nada mais.
3. **Só um tabuleiro forte.** Azul e creme cheios ficam no tabuleiro jogável da abertura; os ilustrativos usam `.tabuleiro-quieto`.
4. **Detalhe recolhido.** Filtros, variações e explicações longas abrem quando a pessoa pede. Busca e "Só as que não vi" ficam à vista.
5. **Movimento com propósito.** Listas e buscas não esperam animação.
6. **Não parecer oficial.** Sem cavalo dourado, retrato, capa, preço ou frase de venda do Krikor; a home diz que o guia é não oficial.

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
- **Playfair Display**: 900 em caixa alta só na manchete da home (`.manchete`); nas páginas internas, 700 em caixa mista, até 48 px (`ESTILO_TITULO`).
- **Newsreader** (texto): corpo e descrições, 16 px de base.
- **Libre Franklin** (`font-meta`): metadados, contagens, datas, progresso, lances, botões e filtros. Algarismos de largura igual.
- **Special Elite** (`font-mono`, máquina de escrever): só na linha acima do título e no número do episódio, do capítulo e da regra.
- Menor texto: 12 px. Rótulos sem caixa alta e sem letras espaçadas.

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
- Arquivos curtos gerados para o site (`public/sons/`), com versões sintetizadas na Web Audio de reserva. **Começa desligado**; o botão de som liga e a escolha fica salva.
- Peça andando: "tok" de madeira curto, seco e estalado (`public/sons/lance.wav`, gerado para o site); captura: "clack" mais forte e brilhante, com um segundo toque logo depois (`public/sons/captura.wav`).
- Xeque e promoção também têm som próprio (`public/sons/xeque.wav` e `promocao.wav`), escolhidos pela notação do lance ("+", "#" ou "=").
- Interface: teclas de máquina de escrever no clique de links e botões (`datilografia.wav`, `datilografia-2/3/4.wav`, recortadas de um efeito do Pixabay e tocadas em ciclo, para soar como alguém datilografando), sem som no hover; jornal sendo folheado na troca de página pelas abas (`jornal.wav`, recorte de 1,3 s de um efeito do Pixabay, volume baixo e 70 ms depois do clique, para não cobrir a tecla).
- Botão: "Som ligado/desligado" com as barrinhas de equalizador, no cabeçalho do desktop e dentro do menu no celular.
- Volume geral baixo; nunca som em loop nem música; nada toca sem o usuário ligar.

## Componentes-chave
- **Botões.** Principal: mostarda sólido com texto escuro (`PRIMARIO` e o play, pequeno e repetido). Secundário: texto sublinhado ou contorno fino. Alvo de pelo menos 44 px mesmo quando o desenho é menor.
- **Faixa de números** (`FaixaDeNumeros`): partidas, vídeo, rating e progresso numa linha fina sob o título, na home, na abertura e na temporada.
- **Home** (`HeroSpeedrun`): manchete, uma frase, uma ação e a faixa de números. Quem já começou vê "Continue estudando" no lugar da frase. Depois vêm "Comece por uma abertura" e as temporadas (`AsTemporadas`), numa lista que joga no tabuleiro quieto a abertura mais enfrentada, da posição inicial até a formação. Esse movimento é do Guia: não abrir o tabuleiro já pronto.
- **Página da temporada** (`CapaDaTemporada`): título, subida de rating, faixa de números, T1 a T7 em texto e a lista.
- **Filtros.** Recolhidos num botão com a contagem dos ativos; a cor do Krikor fica em abas leves. O indicador de abrir e fechar é sempre o peão do logo (`Peao`): em pé fechado, inclinado aberto.
- **Tabuleiro.** Peças em SVG (não em caracteres de texto) e casas nas cores do tema. Ao avançar um lance, a peça desliza da origem ao destino (0,28 s, `expo.out`). Nomes de linhas e lances nunca em caixa alta (a notação muda de sentido).
- **Página do episódio.** Título, vídeo e partidas lado a lado; regras de ouro abertas; erros, padrões e fases recolhidos. Setas ← → trocam de episódio.
- **Páginas internas.** Topo com `TituloDePagina`; listas em linhas com bordas finas, sem cartões.
- **Logo.** Um peão creme num quadrado azul (`Logo`, `src/app/icon.svg`). O cavalo dourado do canal saiu em 2026-12-25: fazia o guia parecer oficial. Os PNG (`icon.png`, `apple-icon.png`, `public/icone-*.png`, o mascarável com o desenho a 80%) e o peão da imagem de compartilhamento saem desse vetor.

## Acessibilidade (mantém o que já existe)
`lang="pt-BR"`, link "Pular para o conteúdo", foco visível em dourado, rótulos nos campos, `aria-live` nas contagens, contraste AA e `prefers-reduced-motion` respeitado.
- No cabeçalho, a aba da página atual fica clara com sublinhado dourado.
- Página 404: "Lance ilegal." em manchete, com atalhos para início, temporadas e busca.
- **Jornal, sem moldura:** a linha acima do título (`LinhaDeEdicao`) diz o caderno; cabeçalho, rodapé e listas têm uma régua fina. Sem régua dupla.
- **Textura** (`.textura`): quadriculado quase invisível, só no fundo da primeira seção da home.
- **Imagens de compartilhamento por temporada** em `public/og/temporada-N.v2.png` (1200×630, geradas por `scripts/imagens-das-temporadas.mjs`, com os números da capa), usadas também nos episódios da temporada. Cada abertura tem a sua em `public/og/abertura-SLUG.png`, sem números, para não ficar desatualizada; uma família nova precisa da imagem dela. Os números desenhados na imagem da home e nas das temporadas estão em `dados/numeros-das-imagens.json`, escrito pelo mesmo script, e no texto alternativo da home: se os dados mudarem, `pnpm test` falha até a imagem ser refeita. O Next põe no endereço da imagem da home um código que muda com o arquivo, então a rede social baixa a nova; nas das temporadas, gere com a versão seguinte (`v3`) e troque-a em `imagemDaTemporada`.
- **"Já vi"** (`CarimboVisto`): um por partida, em todas as listas. É um estado, não um botão de ação: círculo vazio com "Marcar", círculo mostarda com ✓ e "Visto". O título do vídeo fica apagado quando todas as partidas dele foram vistas. "Continuar: T3 · Ep 43 →" na home; "Só as que não vi" na lista.
- **Revisão** (`useRevisar`, `/revisao/`): ao lado de "Marcar", "Revisar" abre "Fiquei confuso" e "Quero rever"; com a partida na fila, as opções ficam à vista com "Já revisei". Em creme, não em mostarda. A fila usa a lista de sempre, agrupada por abertura, e a página diz que ela fica só neste aparelho.
- **Um só formato de episódio** (`EpisodioDaLista`, dentro de `ListaDeVideos`): número e título; embaixo, rating e data; depois uma linha por partida, com a cor, a abertura, "Chess.com", "Marcar", "Revisar" e o play à direita (a ação principal). Com uma partida só, rating e data vão na linha dela. Temporadas, Aberturas, Busca e Conceitos usam esse componente sem variação; não crie outro.
- **60 episódios de cada vez** (`POR_PAGINA`): a lista abre com 60 e cada clique traz mais 60; o botão diz quantos faltam. Medido em 2026-12-25 na T4, a maior: 60 episódios dão 1612 elementos na página, menos que os 2119 da página da Siciliana antiga com 20 itens misturados. No conceito, cada faixa de rating mostra 3 lições; as outras e a lista de episódios ficam recolhidas.
- **O tabuleiro segue o capítulo:** a troca é um esmaecer de 0,28 s, sem rolar a página. No celular, uma faixa compacta no pé da tela mostra a formação durante a leitura dos capítulos e some nos episódios.
- **Abertura como curso** (`/aberturas/[familia]/`): no topo, partidas, vídeo, rating e quanto já foi estudado. Embaixo, o tabuleiro fixo à esquerda (primeiro, no celular) e, à direita, os capítulos numerados (um por sistema, com partidas e progresso) e os episódios.
- **Catálogo de aberturas** (`/aberturas/`): nome, partidas, rating, vídeo, cor mais jogada pelo Krikor e progresso de quem começou, sempre nas mesmas colunas. Sistema não aparece aqui, só como capítulo.
- **Progresso** (`BarraDeProgresso`): a mesma barra com "X de Y vistas · N%" na abertura, no capítulo e na temporada. "Continue estudando" mostra a próxima partida (`ProximaPartida`: título, rating, quantas faltam no capítulo, play no minuto e "Marcar"). Sem pontos, medalhas nem ranking.
- **Página "Progresso"** (`/progresso/`, Caderno de leitores): barras por temporada, código e QR para levar a outro aparelho, campo para trazer de outro (juntar ou trocar). Quem chega pelo QR vê primeiro o campo com o código já preenchido.

