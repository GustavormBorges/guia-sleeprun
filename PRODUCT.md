# Produto: Guia SleepReRun do GM Krikor

## Problema
Quem quer aprender uma abertura com a série SleepReRun do GM Krikor precisa garimpar numa planilha de mais de 1500 partidas: achar as daquela abertura, saber de que cor ele jogou, abrir o vídeo certo e procurar o minuto.

## Objetivo
A pessoa escolhe uma abertura e a cor, assiste a várias partidas do Krikor naquela linha, direto do minuto em que cada uma começa, e volta depois de onde parou. Todo o resto do site (temporadas, episódios, conceitos) apoia isso.

## Público
Alunos de xadrez que querem estudar uma abertura assistindo às partidas do Krikor, e fãs que acompanham a série por temporada. Idioma: português do Brasil.

## O que o site faz
- **Estudar uma abertura:** a página da família separa as partidas por sistema (Alapin, Avanço, Troca...) e pela cor do Krikor; mostra quantas a pessoa já viu, qual é a próxima e um filtro "Só as que não vi". O recorte tem link próprio para compartilhar.
- **Revisão:** partidas marcadas como "Fiquei confuso" ou "Quero rever" ficam numa fila por abertura, só neste aparelho.
- **Continue estudando:** quem já começou uma abertura encontra na home o progresso, a próxima partida e o botão direto para o minuto dela.

- **Direto no minuto:** quando o começo da partida foi medido com segurança, o link do vídeo abre 5 segundos antes do primeiro lance; senão, abre o vídeo.
- Página inicial com hero de speedrun (timer com as horas de vídeo, um split por temporada e tabuleiro jogando a abertura mais enfrentada), as temporadas em capítulos e chamada para a busca; busca no cabeçalho de todas as páginas (tecla "/").
- Página Temporadas com um cartão por temporada (partidas, vídeos, faixa de rating, período, pico de rating e abertura mais enfrentada), que leva à página da temporada.
- Página por temporada com os vídeos em ordem, as partidas de cada vídeo e busca por abertura ou adversário.
- O nome do adversário não aparece nas linhas de partida; ele continua nos dados e serve para a busca.
- Link para o vídeo no YouTube e para a partida no Chess.com.
- Resultado (vitória, empate ou derrota) e cor do Krikor em cada partida, vindos do Chess.com.
- Busca em todas as temporadas ao mesmo tempo, com filtros por temporada, família de abertura, resultado e cor, e ordenação por data, rating ou precisão, em ordem crescente ou decrescente.
- Lista de cada temporada com filtros por família e resultado e a mesma ordenação (por episódio, rating ou precisão, nos dois sentidos).
- Página do episódio com o vídeo do YouTube embutido (carrega só ao clicar), as partidas, as regras de ouro e as fases do jogo em linha do tempo.
- Visual escuro único (direção "Speedrun", ver `docs/design.md`).
- Instalável como app (PWA) e usável offline: as páginas visitadas, e a busca, funcionam sem internet.
- Conceitos por faixa de rating (400–800, 800–1200, 1200–1600, 1600+): as regras de ouro dos resumos agrupadas em 23 temas (roque, trocas, estrutura de peões, finais…), com as lições em destaque e os episódios de cada faixa. O agrupamento é automático, por palavras-chave.
- Tabuleiro nas aberturas: escolher um capítulo mostra a formação tirada das partidas dele; o seletor traz também de 2 a 10 linhas clássicas por família (ex.: Alapin, Dragão e Najdorf na Siciliana), com os lances em português, passo a passo (botões, setas do teclado, tecla F para girar), e uma miniatura da posição no cartão da lista.
- Aberturas agrupadas em 27 famílias em português, cada uma com página própria. A lista mostra quantas partidas são de brancas e de pretas e as horas de vídeo.
- Temporadas 1 a 8 (a 8ª em andamento): título, número do episódio e uma página de resumo e lições para cada episódio (regras de ouro, erros do adversário, padrões e fases do jogo). Na T2, os episódios 54, 57, 178 e 179 e, na T5, o 159 e o 160 (que o guia de referência não tem) aparecem só com título e link, sem página de resumo.
- Página de créditos.

## Fluxos principais
1. Na home, escolher uma abertura; na página dela, escolher o sistema e a cor; assistir à próxima partida e marcar como vista.
2. Voltar outro dia, tocar em "Continue estudando" e seguir da próxima que falta.
3. Buscar direto uma abertura (nome, apelido ou sistema), um adversário ou um título.
4. Seguir a série por temporada e episódio.

## Requisitos e restrições
- Site estático, sem banco de dados e sem servidor (`output: "export"`).
- Fonte da verdade: os CSVs em `dados/`, exportados da planilha `sleeprerun_games` (cópia do autor do projeto, abas Temporada 1 a 7). A T8 vem das fontes públicas, por `scripts/episodio-novo.py`, e só com partida provada. Resultado e cor vêm de `dados/resultados.json`, coletado do Chess.com.
- A temporada 8 fica de fora.
- O site não hospeda vídeos; só organiza links públicos. Os resumos dos episódios vêm do guia de `lucascmrg`, usados com a permissão dele, e aparecem sempre com crédito.
- Créditos obrigatórios: GM Krikor / SleepReRun, `lucascmrg` (guia da temporada 7, usado como referência, com permissão do autor) e a planilha original.

## Premissas (reversíveis)
- Um "vídeo" agrupa as partidas que apontam para o mesmo link de vídeo. Onde há resumo, o número é o do episódio no YouTube; onde não há, segue a ordem da planilha.
- O rating do episódio vem da planilha, nunca do guia de referência (nele os episódios 48 e 49 da T6 têm rating errado).
- Só tema escuro, sem login, sem analytics.
- Hospedagem: GitHub Pages, publicado a cada push na `main` (ver `docs/setup.md`). Qualquer host estático serviria; a pasta é `out/`.

## Pendências externas
- Confirmar por escrito, se o autor do guia de referência quiser, a forma exata do crédito.

- Os resumos foram escritos a partir de legendas automáticas e podem ter erros de transcrição (por exemplo, frases-gatilho com palavras trocadas). Revisar por amostra contra os vídeos.
- Seis episódios não estão no guia de referência (T2: 54, 57, 178 e 179; T5: 159 e 160): os títulos vieram do YouTube e eles não têm resumo. Outro vídeo da T2 (`CXLoeL1XiN8`, numerado #187 no título, como o que já ocupa o 187 da playlist) aparece sem número, como "Fora da playlist".

## Critérios de aceite
- `pnpm check` passa (lint, tipos, testes e build).
- Cada temporada tem o mesmo número de partidas da aba correspondente: 120, 226, 219, 304, 247, 226 e 204 (total 1546). A T8 cresce a cada episódio: 49 partidas em 25/12/2026, total 1595.
- Todo vídeo da lista tem link `https://`.
- Temporadas 1 a 7: episódios numerados de 1 ao total (112, 192, 206, 271, 158, 169 e 104), cada um com resumo (exceto os 4 da T2 acima). Na T6 o episódio 122 vem antes do 123.
