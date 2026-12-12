# Qualidade

| Comando | O que faz |
| --- | --- |
| `pnpm lint` | ESLint com os presets do Next (core-web-vitals e TypeScript) |
| `pnpm typecheck` | `next typegen` e `tsc --noEmit` |
| `pnpm test` | Vitest: leitor de CSV, agrupamento, formato das datas e contagem de partidas por temporada |
| `pnpm build` | Build estático em `out/` |
| `pnpm check` | Todos os anteriores, em sequência |

## Verificado na montagem (2026-12-12)
- Lint, typecheck, 17 testes e build passaram.
- Home mostra 1546 partidas, igual à soma das abas 1 a 7.
- Todas as 1546 linhas da planilha têm link de vídeo.

## Ainda não coberto
- Não há teste de interface (navegador). A busca foi só conferida por tipos e lint.
- Auditoria de dependências (`pnpm audit`): não executada.
