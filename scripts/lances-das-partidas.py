# /// script
# requires-python = ">=3.11"
# dependencies = ["chess"]
# ///
"""Grava dados/lances-das-partidas.json: os primeiros 12 lances completos de cada partida da planilha.

Uso: uv run scripts/lances-das-partidas.py
Fonte: a API pública do Chess.com, um arquivo por mês, com cache em node_modules/.cache/minutos/chess.
Cada lance vai como "Nf3:g1f3" (notação e casas). Rode de novo quando entrar partida nova.
"""

import csv
import io
import json
import time
import urllib.request
from pathlib import Path

import chess.pgn

RAIZ = Path(__file__).resolve().parent.parent
CACHE = RAIZ / "node_modules/.cache/minutos/chess"
MEIOS_LANCES = 24


def mes(data: str) -> list[dict]:
    _, m, a = data.split("/")
    arquivo = CACHE / f"{a}-{int(m):02d}.json"
    if not arquivo.exists():
        time.sleep(0.7)
        url = f"https://api.chess.com/pub/player/sleeprerun/games/{a}/{int(m):02d}"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
            arquivo.parent.mkdir(parents=True, exist_ok=True)
            arquivo.write_bytes(r.read())
    return json.loads(arquivo.read_text("utf-8"))["games"]


jogos: dict[str, dict] = {}
saida: dict[str, str] = {}
for planilha in sorted((RAIZ / "dados").glob("temporada_*.csv")):
    for linha in csv.DictReader(planilha.open(encoding="utf-8-sig", newline="")):
        id_ = linha["LINK DA PARTIDA"].rsplit("/", 1)[-1]
        if id_ not in jogos:
            jogos |= {j["url"].rsplit("/", 1)[-1]: j for j in mes(linha["DATA"])}
        pgn = chess.pgn.read_game(io.StringIO(jogos[id_]["pgn"]))
        assert pgn is not None and not pgn.errors, id_
        tabuleiro, lances = pgn.board(), []
        assert tabuleiro.fen() == chess.STARTING_FEN, id_
        for lance in list(pgn.mainline_moves())[:MEIOS_LANCES]:
            lances.append(f"{tabuleiro.san(lance)}:{lance.uci()}")
            tabuleiro.push(lance)
        saida[id_] = " ".join(lances)

corpo = ",\n".join(f"  {json.dumps(k)}: {json.dumps(saida[k])}" for k in sorted(saida, key=int))
(RAIZ / "dados/lances-das-partidas.json").write_text("{\n" + corpo + "\n}\n", "utf-8", newline="\n")
print(len(saida), "partidas; mais curtas:", sorted((len(v.split()), k) for k, v in saida.items())[:8])
