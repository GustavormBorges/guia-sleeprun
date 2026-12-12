# Design

- Tema escuro único, com a paleta do símbolo do cavalo (azul-petróleo escuro e dourado). Cores em variáveis CSS em `src/app/globals.css`: fundo `#08121a`, cartão `#0e202d`, borda `#1d3a4d`, texto suave `#8ea7b6`, destaque dourado `#d5ad54`. Vitória, empate e derrota têm verde `#5fcf9a`, cinza `#9bb0bd` e vermelho `#e8715f`.
- Tipografia: Fraunces (títulos, serifada) e Geist (texto), via `next/font/google`; Geist Mono fica disponível.
- Identidade: o símbolo do cavalo, que o autor do projeto forneceu (imagem recortada, não redesenhada), em `src/components/Logo.tsx` (PNG 64x64 embutido em `logo-dados.ts`, para funcionar com qualquer `basePath`), `src/app/icon.png` (ícone da aba) e `src/app/opengraph-image.png` (imagem de compartilhamento, 1200x630).
- Topo da home com padrão de tabuleiro que esmaece (`.tabuleiro`), busca em destaque, atalhos para as famílias mais enfrentadas e quatro números da série.
- Largura máxima de 72rem (`max-w-6xl`), cabeçalho fixo com Temporadas, Aberturas, Busca e Créditos.
- Cartões (`.cartao`) em grade de 1, 2 ou 3 colunas; temporadas mostram a linha do rating (`Sparkline`) e aberturas mostram a barra de vitórias, empates e derrotas (`BarraDoPlacar`).
- Resultado e cor aparecem como selo V/D/E colorido e bolinha clara ou escura (`Selos.tsx`), sempre com texto alternativo.
- Listas com filtros (família, resultado) e ordenação por critério e por sentido (crescente ou decrescente), em `Controles.tsx`, usadas na busca geral e na lista de cada temporada. Ao trocar o critério, o sentido volta ao mais comum (data crescente; rating e precisão decrescentes).
- Página do episódio: título grande, vídeo do YouTube que só carrega o player depois do clique (`VideoDoYoutube`, domínio `youtube-nocookie.com`), partidas em cartões, regras de ouro numeradas, erros e padrões lado a lado, fases do jogo em linha do tempo e navegação com o título do episódio vizinho.
- Tabelas de partidas rolam na horizontal em telas estreitas; a busca geral usa cartões que empilham no celular.
- Acessibilidade: `lang="pt-BR"`, rótulos associados aos campos, contagem de resultados em `aria-live`, foco visível, `prefers-reduced-motion` respeitado e links externos com `rel="noopener noreferrer"`.
