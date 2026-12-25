# Achar o minuto de cada partida

`achar_minutos.py` procura o segundo do vídeo em que cada partida começa. Ele só imprime candidatos:
quem grava em `dados/inicios-das-partidas.json` é uma pessoa, depois de conferir.

## O que o minuto significa

O segundo do vídeo em que o **primeiro lance** aparece no tabuleiro. O site abre o YouTube
5 segundos antes disso (`FOLGA_DO_INICIO`, em `src/lib/tempoNoVideo.ts`).

## Como usar

Precisa do [uv](https://docs.astral.sh/uv/), que instala as dependências num ambiente à parte.

```
uv run scripts/minutos/achar_minutos.py --abertura alapin --controle   # confere nas que já têm minuto
uv run scripts/minutos/achar_minutos.py --abertura alapin              # candidatos das que não têm
```

`--abertura` é uma expressão sobre a coluna ABERTURA das planilhas; `--temporadas 123` limita as
temporadas; `--json arquivo` grava os detalhes.

## De onde vêm os dados

- **Quadros:** as miniaturas que o player do YouTube mostra na barra de tempo, uma a cada 10 s, em
  160x90. O endereço delas vem na página pública do vídeo. São folhas de 25 quadros, de 5 a 10 por
  vídeo. O vídeo não é baixado e não há login.
- **Lances e relógio:** a API pública do Chess.com, um arquivo por mês.
- Um pedido por vez, com pausa de 0,7 s, e cache em `node_modules/.cache/minutos` (fora do git). Se
  o YouTube não entregar as miniaturas, o script avisa e segue; ele não tenta contornar bloqueio.

## Como funciona

1. Acha o tabuleiro no quadro (o quadrado em que casas claras e escuras melhor se alternam).
2. Lê cada casa: vazia, peça branca ou peça preta.
3. Compara com todas as posições da partida; aceita até 3 casas diferentes de 64.
4. O relógio diz quanto tempo depois do primeiro lance cada posição apareceu. Cada quadro dá um
   intervalo para o começo.
5. Escolhe o segundo em que mais lances diferentes concordam, nos 4 primeiros minutos da partida.
   O tempo real passa um pouco do relógio a cada lance (perto de 0,2 s), e esse desvio entra na conta.

Vale como resolvida com 3 ou mais lances diferentes concordando e incerteza de até 14 s. O relatório
mostra também o último quadro na posição inicial e o primeiro com lance: o começo tem de cair entre eles.
