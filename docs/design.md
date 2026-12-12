# Design

- Dois temas, escuro (padrão) e claro, com botão no cabeçalho; a escolha vem do sistema na primeira visita e depois fica salva. O escuro usa a paleta do símbolo do cavalo (azul-petróleo escuro e dourado); o claro usa papel quente (`#f7f4ed`), texto petróleo (`#0f2330`) e o dourado escurecido (`#8a6516`) para ter contraste. Peças brancas e pretas (`--peca-branca`, `--peca-preta`) e o texto sobre o dourado (`--sobre-destaque`) têm variáveis próprias. Cores em variáveis CSS em `src/app/globals.css`: fundo `#08121a`, cartão `#0e202d`, borda `#1d3a4d`, texto suave `#8ea7b6`, destaque dourado `#d5ad54`. Vitória, empate e derrota têm verde `#5fcf9a`, cinza `#9bb0bd` e vermelho `#e8715f`.
- Tipografia: Fraunces (títulos, serifada) e Geist (texto), via `next/font/google`; Geist Mono fica disponível.
- Identidade: o símbolo do cavalo, que o autor do projeto forneceu (imagem recortada, não redesenhada), em `src/components/Logo.tsx` (PNG 64x64 embutido em `logo-dados.ts`, para funcionar com qualquer `basePath`), `src/app/icon.png` (ícone da aba) e `src/app/opengraph-image.png` (imagem de compartilhamento, 1200x630).
- Topo da home com padrão de tabuleiro que esmaece (`.tabuleiro`), busca em destaque, atalhos para as famílias mais enfrentadas e quatro números da série.
- Largura máxima de 72rem (`max-w-6xl`), cabeçalho fixo com Temporadas, Aberturas, Busca e Créditos.
- Cartões (`.cartao`) em grade de 1, 2 ou 3 colunas; temporadas mostram a linha do rating (`Sparkline`) e aberturas mostram a barra de vitórias, empates e derrotas (`BarraDoPlacar`).
- Resultado e cor aparecem como selo V/D/E colorido e bolinha clara ou escura (`Selos.tsx`), sempre com texto alternativo.
- Listas com filtros (família, resultado) e ordenação por critério e por sentido (crescente ou decrescente), em `Controles.tsx`, usadas na busca geral e na lista de cada temporada. Ao trocar o critério, o sentido volta ao mais comum (data crescente; rating e precisão decrescentes).
- Página do episódio: título grande, vídeo do YouTube que só carrega o player depois do clique (`VideoDoYoutube`, `youtube.com/embed`, sem autoplay), partidas em cartões, regras de ouro numeradas, erros e padrões lado a lado, fases do jogo em linha do tempo e navegação com o título do episódio vizinho.
- Tabelas de partidas rolam na horizontal em telas estreitas; a busca geral usa cartões que empilham no celular.
- Acessibilidade: `lang="pt-BR"`, rótulos associados aos campos, contagem de resultados em `aria-live`, foco visível (sem ficar sob o cabeçalho fixo), link "Pular para o conteúdo", `prefers-reduced-motion` respeitado e links externos com `rel="noopener noreferrer"`.

## Logo e ícones
O símbolo é o cavalo dourado da imagem do usuário sobre um círculo azul-petróleo `#0e2634`, refeito a partir de uma imagem pequena (138 px): só o contorno dourado foi aproveitado e o fundo é gerado limpo. Vale trocar por uma versão maior, se existir, em `src/components/logo-dados.ts`, `src/app/icon.png`, `src/app/apple-icon.png` e `public/icone-*.png`.
