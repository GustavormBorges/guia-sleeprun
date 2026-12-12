# Qualidade

| Comando | O que faz |
| --- | --- |
| `pnpm lint` | ESLint com os presets do Next (core-web-vitals e TypeScript) e o limite de 350 linhas por arquivo |
| `pnpm lint:typed` | ESLint com tipos: `no-floating-promises` e `no-misused-promises` em `src/` |
| `pnpm lint:rules` | Autoteste das regras locais em `eslint-rules/` (RuleTester do ESLint) |
| `pnpm typecheck` | `next typegen` e `tsc --noEmit` |
| `pnpm test` | Vitest: leitor de CSV (por cabeçalho), busca, agrupamento, formato das datas, partidas sem repetição, contagem por temporada e conteúdo das temporadas 1 a 7 (um resumo por vídeo, episódios de 1 ao total; na T2, os 4 sem resumo e a live de outro canal no lugar certo), famílias de abertura (no máximo 3 partidas em "Outras aberturas") resultados (as 1546 partidas com cor e resultado, placar da série), conceitos (faixa pelo rating, mediana, palavras-chave, bordões, escolha dos destaques) tabuleiro (leitura da posição, passos, lances em português, e os dados das linhas: toda família tem linha, posições com 64 casas e os dois reis, origem esvaziada e destino ocupado, cores alternadas) endereços do site (sem repetição, todos com barra final, sem a curva) falas (busca por palavra e frase, destaque, link do minuto, e as falas de todo episódio com resumo) e começo das partidas no vídeo (junção com as partidas, link 5 s antes, só ids que existem nas planilhas, só vídeos com mais de uma partida e começos na ordem em que as partidas foram jogadas) |
| `pnpm build` | Build estático em `out/` |
| `pnpm check` | Todos os anteriores, em sequência. É o mesmo comando que o deploy roda |

Rode `pnpm test` durante o trabalho e `pnpm check` antes de enviar uma mudança.

## Regras de lint
- **Limite de 350 linhas** (`quality/max-lines`, severidade `error`): vale para código de produção. Testes, arquivos `*.config.*` e pastas geradas ficam de fora. Ao passar do limite, divida o arquivo por responsabilidade.
- **Promessas** (`lint:typed`, severidade `error`): nenhuma promessa solta ou passada onde se espera função síncrona. Roda à parte porque precisa do TypeScript (cerca de 4,5 s localmente).
- As regras em `eslint-rules/` incluem também `no-direct-console` e `no-direct-data-access`, que ficam desligadas: o site não tem servidor nem banco. O autoteste cobre as três.
- Pastas ocultas na raiz (`.*/`) ficam fora do lint.
- Medição na adoção (2026-12-12): zero violações das três regras ligadas, por isso todas entraram como `error`.

## Verificado na montagem (2026-12-12)
- Lint, typecheck, 17 testes e build passaram.
- Home mostra 1546 partidas, igual à soma das abas 1 a 7.
- Todas as 1546 linhas da planilha têm link de vídeo.

## Dependências
- `pnpm audit` e `pnpm audit --prod` (2026-12-12): nenhuma vulnerabilidade conhecida.
- Tailwind atualizado de 4.3.3 para 4.3.5 (correção, compatível).
- Ficaram de fora, por serem versões major: TypeScript 7 e `@types/node` 26. O runtime do deploy é o Node 22.
- Lint e build passando não significa auditoria limpa: rode `pnpm audit` ao atualizar dependências.

## Ainda não coberto
- Não há teste de interface automatizado. A busca foi conferida manualmente no navegador (ver `docs/setup.md`).
