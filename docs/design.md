# Design: direção Speedrun

O SleepReRun é um speedrun de xadrez: sete subidas do rating 400 a mais de 2000. O site se veste como um timer de speedrun: azul royal escuro e fosco, dourado nos destaques e números grandes, com cortes secos e energia de jogo. Todo elemento novo tem de passar no teste: "isso parece um run sendo cronometrado?"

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
| `--background` | `#0e1a3d` | fundo: azul royal escuro e fosco |
| `--card` | `#16275a` | superfície |
| `--card-alto` | `#1c3170` | superfície em hover ou ativa |
| `--borda` | `#22366f` | linhas e divisórias |
| `--royal` | `#2b4699` | azul royal: borda de cartão em hover |
| `--foreground` | `#f3eedf` | texto principal (creme) |
| `--suave` | `#a3aecb` | texto secundário (contraste de 7,7:1 no fundo) |
| `--destaque` | `#d4af37` | dourado: ativo, atual, CTA, foco, cortina |
| `--sobre-destaque` | `#0e1a3d` | texto sobre o dourado |
| `--vitoria` | `#3ddc84` | V |
| `--empate` | `#a3aecb` | E |
| `--derrota` | `#ff6b6b` | D |
| `--casa-clara` / `--casa-escura` | `#e9e1c9` / `#4762b0` | tabuleiro (creme e royal) |

## Tipografia
- **Archivo** (variável, eixos `wght` e `wdth`), via `next/font/google`.
  - Display: `wdth` 62–75, `wght` 800–900, caixa alta, `letter-spacing: -0.02em`, `line-height: 0.9`.
  - Texto: `wdth` 100, `wght` 400–500, 16 px de base.
- **JetBrains Mono**: timer, ratings, contagens, datas, minutagem e notação de lances. Sempre com `font-variant-numeric: tabular-nums`.
- Escala: 12 · 14 · 16 · 20 · 28 · 40 · 64 · 96 · 160 (px). No celular, o display máximo é 64.

## Espaço e grade
- Base de 4 px; seções separadas por 96–160 px no desktop e 64 px no celular.
- Grade de 12 colunas, com largura máxima de 1280 px e margens de 24 px (celular) ou 48 px (desktop).
- Cantos: 0 nos blocos grandes, 4 px em botões e campos. O visual é reto, de placar, não arredondado de app.

## Movimento
Muito movimento na apresentação, nenhum atraso no uso.
- Bibliotecas: **GSAP + ScrollTrigger** (animações e scroll) e **Lenis** (rolagem suave).
- Easing: entradas com `expo.out` (0.6 s) e saídas com `power2.in` (0.3 s). Cortes secos (`steps`) nos números do timer.
- Entradas em sequência (stagger) de 0.04–0.06 s, como splits aparecendo.
- Números contam ao entrar na tela (uma vez só).
- Transição entre páginas: cortina dourada com o nome do destino em Archivo condensada; o nome sobe, fica à vista um instante e a cortina sobe (~1 s no total).
- Hover: tudo que é clicável cresce levemente (4%; linhas largas de lista 1,2%) e troca de cor seca, sem sombra difusa. Links de texto corrido não mudam de tamanho.
- **`prefers-reduced-motion`**: sem rolagem suave, sem contagem, sem cortina; tudo aparece direto.
- Listas, filtros e buscas respondem na hora. Animação nunca bloqueia clique nem rolagem.

## Som
- Gerado no navegador (Web Audio), sem arquivos. **Começa desligado**; o botão "SOM OFF/ON" no cabeçalho liga e a escolha fica salva.
- Peça andando: "tok" de madeira curto, seco e estalado (`public/sons/lance.wav`, gerado para o site); captura: "clack" mais forte e brilhante, com um segundo toque logo depois (`public/sons/captura.wav`).
- Xeque e promoção também têm som próprio (`public/sons/xeque.wav` e `promocao.wav`), escolhidos pela notação do lance ("+", "#" ou "=").
- Interface: clique curto (onda quadrada filtrada, ~1,1 kHz) em links e botões, sem som no hover; "whoosh" (ruído com filtro varrendo do grave ao agudo) na cortina.
- Botão: "SOM ON/OFF" com o "O" desenhado como um peão, em pé com o som ligado e de cabeça para baixo desligado (gira 180° na troca), e as barrinhas de equalizador animadas quando ligado.
- Volume geral baixo; nunca som em loop nem música; nada toca sem o usuário ligar.

## Componentes-chave
- **Hero: timer + tabuleiro.** Um timer gigante conta as horas de vídeo da série (~546 h). Cada temporada é um split (T1 43:42 … T7 56:54) e, a cada split, o tabuleiro joga a abertura mais enfrentada daquela temporada.
- **Split.** Uma linha em mono: temporada, horas, rating inicial→final e partidas. Fica dourada quando ativa.
- **Linha de partida.** Selo V/E/D quadrado em mono, cor do Krikor, abertura e, à direita, "▶ 1:50" (começo da partida no vídeo) e Chess.com em mono.
- **Ficha de run.** Rótulo em caixa alta à esquerda e valor em mono à direita, uma linha por dado (`Ficha.tsx`): nos capítulos da home e no topo da temporada.
- **Capítulos da home.** As 7 temporadas num carrossel infinito que gira sozinho (pausa com o mouse em cima); quando a seção chega ao topo, ela prende e a rolagem empurra o carrossel.
- **Página da temporada.** "T4" gigante (sem "/ 7") com a ficha ao lado; faixa T1…T7 para trocar; filtros recolhidos num botão com a contagem dos ativos; episódios como linhas de split.
- **Tabuleiro.** Peças em SVG (não em caracteres de texto) e casas nas cores do tema. Ao avançar um lance, a peça desliza da origem ao destino (0,28 s, `expo.out`). Nomes de linhas e lances nunca em caixa alta (a notação muda de sentido).
- **Aberturas.** Lista como ranking de speedrun (#01…), página da família com nome gigante, ficha e o tabuleiro como protagonista, linhas em abas retas.
- **Página do episódio.** Título enorme em caixa alta, vídeo e ficha lado a lado, regras de ouro com números grandes em mono, fases como três splits; setas ← → trocam de episódio.
- **Páginas internas.** Topo com `TituloDePagina` (título gigante e texto de apoio ao lado); filtros recolhidos atrás da busca; listas em linhas com bordas, sem cartões arredondados; rótulos de campos em mono e caixa alta.
- **Logo.** O cavalo do canal do Krikor, estilizado sem perder a identidade: o mesmo contorno vetorizado, com traço mais encorpado (contorno de 18 unidades na mesma cor), dourado dentro de um selo redondo azul royal escuro com anel dourado, como o avatar do canal. O vetor está em `src/app/icon.svg`; os PNG (`icon.png`, `apple-icon.png` com fundo quadrado, `public/icone-*.png`, o mascarável com o selo a 78% para a zona segura, e `logo-dados.ts`) saem dele. A imagem de compartilhamento (`opengraph-image.png`, 1200x630) repete o hero: "SETE SUBIDAS.", o timer e o selo. No cabeçalho, o nome vai em Archivo condensada, caixa alta.

## Acessibilidade (mantém o que já existe)
`lang="pt-BR"`, link "Pular para o conteúdo", foco visível em dourado, rótulos nos campos, `aria-live` nas contagens, contraste AA e `prefers-reduced-motion` respeitado.
