# Setup

Projeto criado em 2026-12-12 com `create-next-app` (App Router, TypeScript, Tailwind, ESLint, `src/`, alias `@/*`, pnpm).

## Versões
Node 22 ou superior, pnpm 10.28.0, Next 16.5.1, React 19.3.1, Tailwind 4.3.3, ESLint 10, Vitest 5.1.2.

## O que o projeto inclui
- Documentação: README, PRODUCT e `docs/` com architecture, design, onboarding, quality e setup.
- Vitest e scripts `lint`, `typecheck`, `test`, `test:watch`, `build` e `check`.
- Sem hooks de Git e sem bloqueio de push.

## O que foi omitido, com motivo
- Banco de dados, ORM, validação de esquema e logger: o produto é um site estático de leitura, sem servidor.
- Regras de lint personalizadas e auditoria de dependências: ver `docs/quality.md`.

## Rodar
`pnpm install && pnpm dev`

## Publicação
O site é publicado no GitHub Pages pelo workflow `.github/workflows/pages.yml`, a cada push na `main`. O workflow roda `pnpm check` com `GITHUB_PAGES=true`, que aplica o prefixo `/guia-sleeprun` (ver `next.config.ts`), e publica a pasta `out/`.
URL: https://gustavormborges.github.io/guia-sleeprun/
