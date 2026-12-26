# Guia SleepReRun do GM Krikor

Site estático em português com as partidas das temporadas 1 a 8 da série SleepReRun do GM Krikor: 1595 partidas em 25/12/2026, organizadas por temporada e por vídeo, com resultado e cor de cada partida, busca por abertura, adversário ou título (por temporada e em todas juntas), famílias de abertura, som opcional, instalação como app com uso offline e links para o YouTube e para o Chess.com. As temporadas também têm uma página de resumo e lições para cada episódio (os que o guia de referência ainda não cobre entram só com título e link).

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
O código está sob a licença MIT (ver `LICENSE`). Ela não cobre o conteúdo de terceiros: os dados das partidas (`dados/`), e os resumos dos episódios pertencem aos seus autores (GM Krikor / SleepReRun e `lucascmrg`) e são usados aqui com crédito e, no caso dos resumos, com permissão. O motor de xadrez em `public/motor/` é o Stockfish, sob a GNU GPL versão 3, sem modificações: licença, versão e link do código-fonte estão na pasta dele.
