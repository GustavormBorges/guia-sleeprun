# Design

- Tema escuro único, com cores em variáveis CSS em `src/app/globals.css`: fundo `#0a0d12`, cartão `#121821`, borda `#232c3a`, texto suave `#8f9bad`, destaque dourado `#f0b84a`. Vitória, empate e derrota têm verde `#58c98a`, cinza `#9aa6b5` e vermelho `#ef6b6b`.
- Tipografia: Fraunces (títulos, serifada) e Geist (texto), via `next/font/google`; Geist Mono fica disponível.
- Identidade: lua sobre um tabuleiro (sono + xadrez), em `src/components/Logo.tsx`, `src/app/icon.svg` (ícone da aba) e `src/app/opengraph-image.png` (imagem de compartilhamento, 1200x630).
- Topo da home com padrão de tabuleiro que esmaece (`.tabuleiro`), busca em destaque, atalhos para as famílias mais enfrentadas e quatro números da série.
- Largura máxima de 72rem (`max-w-6xl`), cabeçalho fixo com Temporadas, Aberturas, Busca e Créditos.
- Cartões (`.cartao`) em grade de 1, 2 ou 3 colunas; temporadas mostram a linha do rating (`Sparkline`) e aberturas mostram a barra de vitórias, empates e derrotas (`BarraDoPlacar`).
- Resultado e cor aparecem como selo V/D/E colorido e bolinha clara ou escura (`Selos.tsx`), sempre com texto alternativo.
- Tabelas de partidas rolam na horizontal em telas estreitas; a busca geral usa cartões que empilham no celular.
- Acessibilidade: `lang="pt-BR"`, rótulos associados aos campos, contagem de resultados em `aria-live`, foco visível, `prefers-reduced-motion` respeitado e links externos com `rel="noopener noreferrer"`.
