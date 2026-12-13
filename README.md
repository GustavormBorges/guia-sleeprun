# Guia SleepReRun do GM Krikor

Site estático em português com as partidas das temporadas 1 a 7 da série SleepRun do GM Krikor (canal SleepReRun): 1546 partidas, organizadas por temporada e por vídeo, com resultado e cor de cada partida, busca por abertura, adversário ou título (por temporada e nas 7 juntas), famílias de abertura busca nas falas dos vídeos, tema claro e escuro, instalação como app com uso offline e links para o YouTube e para o Chess.com. As temporadas 1 a 7 também têm uma página de resumo e lições para cada episódio (na T2, 4 episódios entram só com título e link, e uma live de outro canal aparece identificada como tal).

Site no ar: https://gustavormborges.github.io/guia-sleeprun/

## Como rodar
```bash
pnpm install
pnpm dev      # desenvolvimento em http://localhost:3000
pnpm check    # lint, tipos, testes e build
pnpm build    # site estático em out/
```

## Dados
Os CSVs em `dados/` vêm da planilha `sleeprerun_games`. Para atualizar, veja `docs/onboarding.md`.

## Documentação
`PRODUCT.md` (o que é e para quem), `docs/architecture.md`, `docs/design.md`, `docs/onboarding.md`, `docs/quality.md` e `docs/setup.md`.

## Créditos
GM Krikor e canal SleepReRun; `lucascmrg`, autor do guia da temporada 7 usado como referência, com permissão; e a planilha original `sleeprerun_games`. Detalhes na página `/creditos/`.

## Licença
O código está sob a licença MIT (ver `LICENSE`). Ela não cobre o conteúdo de terceiros: os dados das partidas (`dados/`), os resumos dos episódios e as falas (`public/transcricoes/`) pertencem aos seus autores (GM Krikor / SleepReRun e `lucascmrg`) e são usados aqui com crédito e, no caso dos resumos, com permissão.
