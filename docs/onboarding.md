# Onboarding

1. Requisitos: Node.js 22 ou superior e pnpm.
2. Instalar: `pnpm install`.
3. Desenvolver: `pnpm dev` e abrir http://localhost:3000.
4. Verificar tudo: `pnpm check`.
5. Gerar o site: `pnpm build`. A saída fica em `out/`.

## Atualizar os dados
1. Exporte a aba da temporada em CSV, com as mesmas 9 colunas, e salve como `dados/temporada_N.csv`.
2. Se o número de partidas mudar, atualize os valores esperados em `src/lib/dados.test.ts`.
3. Rode `pnpm check`.

## Onde mexer
- Dados e regras de agrupamento: `src/lib/dados.ts`.
- Visual das listas: `src/components/ListaEpisodios.tsx`.
- Páginas: `src/app/`.
