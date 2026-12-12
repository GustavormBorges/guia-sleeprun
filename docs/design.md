# Design

- Tema escuro único. Cores em variáveis CSS em `src/app/globals.css`: fundo `#0e1116`, cartão `#161b22`, borda `#262d38`, texto suave `#9aa6b5`, destaque `#f2b134`.
- Tipografia: Geist (sans) e Geist Mono, via `next/font/google`.
- Largura máxima de 64rem (`max-w-5xl`), cabeçalho com link para a página inicial e para os créditos.
- Cartões de temporada em grade de 1, 2 ou 3 colunas conforme a largura.
- Tabelas de partidas rolam na horizontal em telas estreitas.
- Acessibilidade: `lang="pt-BR"`, rótulo associado ao campo de busca, contagem de resultados em `aria-live`, foco visível em links e campos, links externos com `rel="noopener noreferrer"`.
