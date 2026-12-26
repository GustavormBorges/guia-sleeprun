# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow", "chess"]
# ///
"""Acha o segundo do vídeo em que cada partida começa (o primeiro lance), sem baixar o vídeo.

Como usar e como funciona: ver LEIA-ME.md nesta pasta. O script só imprime candidatos; não grava
nada em dados/.
"""

import argparse
import csv
import io
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

import chess
import chess.pgn
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
# Dentro de node_modules, que o git já ignora.
CACHE = RAIZ / "node_modules" / ".cache" / "minutos"
PAUSA = 0.7  # segundos entre um pedido e outro
ALTURA = "90"  # nível das miniaturas: 160x90 existe em todas as temporadas
CASAS_ERRADAS = 3  # de 64, para aceitar que o quadro mostra a posição
QUADROS_MINIMOS = 3  # de lances diferentes
LARGURA_MAXIMA = 14  # segundos de incerteza
JANELA = 240  # só os primeiros minutos da partida: depois podem vir cortes, e o desvio cresce
TOLERANCIA = 1  # segundo
# O tempo real passa um pouco do relógio do Chess.com (atraso de rede devolvido), a cada lance.
DESVIOS = np.arange(0, 0.55, 0.05)


def baixar(url: str, arquivo: Path) -> bytes:
    if not arquivo.exists():
        time.sleep(PAUSA)
        pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "pt-BR"})
        with urllib.request.urlopen(pedido, timeout=30) as r:
            dados = r.read()
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_bytes(dados)
    return arquivo.read_bytes()


# ---------- a partida, pelo Chess.com ----------


def lances(partida: dict) -> tuple[list[chess.Board], list[float]]:
    """Posições (0 = inicial) e em que segundo, contado do primeiro lance, cada uma apareceu."""
    dia, mes, ano = partida["data"].split("/")
    url = f"https://api.chess.com/pub/player/sleeprerun/games/{ano}/{int(mes):02d}"
    jogos = json.loads(baixar(url, CACHE / "chess" / f"{ano}-{int(mes):02d}.json"))["games"]
    jogo = next(j for j in jogos if j["url"].endswith("/" + partida["id"]))
    pgn = chess.pgn.read_game(io.StringIO(jogo["pgn"]))
    base, _, inc = pgn.headers["TimeControl"].partition("+")
    relogio = {chess.WHITE: float(base), chess.BLACK: float(base)}
    tabuleiro, posicoes, tempos, gasto = chess.Board(), [chess.Board()], [0.0], 0.0
    for no in pgn.mainline():
        vez = tabuleiro.turn
        agora = no.clock()
        gasto += relogio[vez] - agora + float(inc or 0)
        relogio[vez] = agora
        tabuleiro.push(no.move)
        posicoes.append(tabuleiro.copy(stack=False))
        tempos.append(gasto)
    primeiro = tempos[1]
    return posicoes, [0.0] + [t - primeiro for t in tempos[1:]]


def mapa(tabuleiro: chess.Board, pretas_embaixo: bool) -> np.ndarray:
    """64 casas na ordem da tela: 0 vazia, 1 peça branca, 2 peça preta."""
    m = np.zeros(64, int)
    for casa, peca in tabuleiro.piece_map().items():
        i = (7 - chess.square_rank(casa)) * 8 + chess.square_file(casa)
        m[63 - i if pretas_embaixo else i] = 1 if peca.color else 2
    return m


# ---------- os quadros, pelas miniaturas da barra de tempo do YouTube ----------


def quadros(video: str) -> tuple[np.ndarray, float]:
    """Todos os quadros (n, 90, 160, 3) e o intervalo entre eles, em segundos."""
    pasta = CACHE / "quadros" / video
    pronto = pasta / "spec.txt"
    if not pronto.exists():
        pagina = baixar(f"https://www.youtube.com/watch?v={video}&hl=pt", pasta / "pagina.html").decode()
        achado = re.search(r'"playerStoryboardSpecRenderer":\{"spec":"([^"]+)"', pagina)
        (pasta / "pagina.html").unlink()
        if not achado:
            raise RuntimeError("o YouTube não entregou as miniaturas deste vídeo (se ele estiver pedindo CAPTCHA no navegador, espere até amanhã e não insista)")
        pronto.write_text(achado[1].replace("\\u0026", "&"))
    base, *niveis = pronto.read_text().split("|")
    k, nivel = next((k, n.split("#")) for k, n in enumerate(niveis) if n.split("#")[1] == ALTURA)
    w, h, total, colunas, linhas, ms = map(int, nivel[:6])
    folhas = []
    for f in range(-(-total // (colunas * linhas))):
        url = base.replace("$L", str(k)).replace("$N", nivel[6]).replace("$M", str(f)) + "&sigh=" + nivel[7]
        img = np.asarray(Image.open(io.BytesIO(baixar(url, pasta / f"{f}.jpg"))).convert("RGB"), float)
        for i in range(colunas * linhas):
            y, x = i // colunas * h, i % colunas * w
            if y + h <= img.shape[0] and x + w <= img.shape[1]:
                folhas.append(img[y : y + h, x : x + w])
    return np.stack(folhas[:total]), ms / 1000


def recortes(imgs: np.ndarray, x: float, y: float, lado: float, folga: float) -> np.ndarray:
    """Miolo das 64 casas, (n, 64, amostras, 3)."""
    c = lado / 8
    d = np.linspace(folga, 1 - folga, 6) * c
    ys = np.clip(np.round(y + np.arange(8)[:, None] * c + d - 0.5).astype(int), 0, imgs.shape[1] - 1)
    xs = np.clip(np.round(x + np.arange(8)[:, None] * c + d - 0.5).astype(int), 0, imgs.shape[2] - 1)
    r = imgs[:, ys[:, None, :, None], xs[None, :, None, :]]
    return r.reshape(len(imgs), 64, 36, 3)


def achar_tabuleiro(imgs: np.ndarray) -> tuple[float, float, float]:
    """O tabuleiro fica parado: é o quadrado em que casas claras e escuras melhor se alternam."""
    media = np.median(imgs, axis=0)[None]
    par = np.add.outer(np.arange(8), np.arange(8)).ravel() % 2 == 0

    def nota(x: float, y: float, lado: float) -> float:
        # Só as 4 fileiras do meio, quase sempre vazias.
        r = recortes(media, x, y, lado, 0.12)[0, 16:48].mean(-1)
        claras, escuras = r[par[16:48]], r[~par[16:48]]
        return (claras.mean() - escuras.mean()) / (claras.std() + escuras.std() + 4)

    def melhor(xs, ys, lados) -> tuple[float, float, float]:
        return max(((x, y, l) for l in lados for y in ys for x in xs if y + l <= 91), key=lambda o: nota(*o))

    # Primeiro de 1 em 1 pixel, depois de meio em meio em volta do melhor.
    x, y, lado = melhor(np.arange(0, 28), np.arange(-1, 28), np.arange(64, 91))
    perto = np.arange(-1, 1.5, 0.5)
    return tuple(float(v) for v in melhor(x + perto, y + perto, lado + perto))


def ler_casas(imgs: np.ndarray, onde: tuple[float, float, float]) -> np.ndarray:
    """Por quadro, o que há em cada casa: 0 vazia, 1 branca, 2 preta."""
    r = recortes(imgs, *onde, 0.18).mean(-1)
    detalhe = r.std(-1)
    par = np.add.outer(np.arange(8), np.arange(8)).ravel() % 2 == 0
    saida = np.zeros((len(imgs), 64), int)
    for cor in (par, ~par):
        vazio = np.median(r[:, cor][:, 8:24])
        d = detalhe[:, cor]
        # Peça preta puxa a casa para baixo; a branca clareia ou só contorna, com contraste bem menor.
        # Por isso o corte entre branca e vazia é calculado sem as pretas.
        preta = r[:, cor].min(-1) < vazio * 0.45
        saida[:, cor] = np.where(preta, 2, np.where(d < otsu(d[~preta]), 0, 1))
    return saida


def otsu(v: np.ndarray) -> float:
    h, b = np.histogram(v, 128)
    p, m = h.cumsum(), (h * b[:-1]).cumsum()
    with np.errstate(all="ignore"):
        s = (m[-1] * p / p[-1] - m) ** 2 / (p * (p[-1] - p))
    return float(b[np.nanargmax(s[:-1]) + 1])


# ---------- o começo ----------


def achar_inicio(partida: dict) -> dict:
    posicoes, tempos = lances(partida)
    imgs, passo = quadros(partida["video"])
    mapas = np.stack([mapa(p, partida["pretas"]) for p in posicoes])
    # O tabuleiro pode mudar de lugar no meio do vídeo: tenta o vídeo todo e cada terço.
    terco = max(1, len(imgs) // 3)
    lugares = {achar_tabuleiro(t) for t in (imgs, imgs[:terco], imgs[terco : 2 * terco], imgs[2 * terco :])}
    return max(
        (tentar(imgs, passo, onde, mapas, tempos) for onde in sorted(lugares)),
        key=lambda r: (r["lances"], r["concordam"]),
    )


def tentar(imgs: np.ndarray, passo: float, onde: tuple, mapas: np.ndarray, tempos: list[float]) -> dict:
    lido = ler_casas(imgs, onde)
    erros = (lido[:, None] != mapas[None]).sum(-1)
    votos = []  # (quadro, lance, mínimo, máximo, segundo do quadro); mínimo e máximo do começo
    for q, e in enumerate(erros):
        n = int(e.argmin())
        # Sem o último lance (a posição final fica na tela) e só se for a única posição tão parecida.
        if e[n] > CASAS_ERRADAS or n == 0 or n == len(tempos) - 1 or (e == e[n]).sum() > 1:
            continue
        votos.append((q, n, q * passo - tempos[n + 1], q * passo - tempos[n], q * passo))
    r = {"onde": onde, "quadros": len(imgs), "lidos": len(votos), "votos": votos}
    r |= escolher(votos)
    if r["inicio"] is not None:
        # Prova independente do relógio: último quadro ainda na posição inicial e primeiro com lance.
        perto = [q for q in range(len(erros)) if abs(q * passo - r["inicio"]) <= 60]
        com_lance = [q for q, n, *_ in votos if q in perto and q * passo >= r["inicio"] - 10]
        r["depois"] = com_lance[0] * passo if com_lance else None
        # Antes de a partida abrir, o tabuleiro parado costuma estar com as brancas embaixo.
        parado = np.minimum(erros[:, 0], (lido != mapas[0][::-1]).sum(-1))
        inicial = [q for q in perto if parado[q] <= 1 and (not com_lance or q < com_lance[0])]
        r["antes"] = inicial[-1] * passo if inicial else None
    return r


def escolher(votos: list) -> dict:
    """O segundo do primeiro lance em que mais lances diferentes concordam, com o desvio por lance."""
    vazio = {"inicio": None, "concordam": 0, "largura": None, "lances": 0, "desvio": None}
    if not votos:
        return vazio
    _, n, de, ate, t = np.array(votos, float).T
    segundos = np.arange(-5, ate.max() + 5, 0.5)
    placar = []
    for desvio in DESVIOS:
        baixo, alto = de - desvio * (n + 1) - TOLERANCIA, ate - desvio * n + TOLERANCIA
        serve = (baixo <= segundos[:, None]) & (segundos[:, None] <= alto) & (t <= segundos[:, None] + JANELA)
        for k in np.flatnonzero(serve.any(1)):
            placar.append((len(set(n[serve[k]])), int(serve[k].sum()), segundos[k], desvio))
    if not placar:
        return vazio
    topo = max(p[:2] for p in placar)
    empate = [p for p in placar if p[:2] == topo]
    ss = [p[2] for p in empate]
    return {
        "inicio": round(max(0.0, float(np.median(ss)))),
        "concordam": topo[1],
        "largura": round(max(ss) - min(ss), 1),
        "lances": topo[0],
        "desvio": round(float(np.median([p[3] for p in empate])), 2),
    }


def carregar(filtro: str) -> list[dict]:
    minutos = json.loads((RAIZ / "dados" / "inicios-das-partidas.json").read_text("utf-8"))
    cores = json.loads((RAIZ / "dados" / "resultados.json").read_text("utf-8"))
    saida = []
    for t in sorted(int(f.stem.rsplit("_", 1)[1]) for f in (RAIZ / "dados").glob("temporada_*.csv")):
        with open(RAIZ / "dados" / f"temporada_{t}.csv", encoding="utf-8-sig", newline="") as f:
            for c in csv.DictReader(f):
                if not c["LINK DO VÍDEO"] or not re.search(filtro, c["ABERTURA"], re.I):
                    continue
                id_ = c["LINK DA PARTIDA"].rsplit("/", 1)[-1]
                saida.append(
                    {
                        "id": id_,
                        "t": t,
                        "video": c["LINK DO VÍDEO"][-11:],
                        "adversario": c["NOME ADVERSÁRIO"],
                        "data": c["DATA"],
                        "pretas": cores[id_][0] == "P",
                        "registro": minutos.get(id_),
                    }
                )
    return saida


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--abertura", required=True, help='expressão sobre a coluna ABERTURA, ex.: "alapin"')
    p.add_argument("--temporadas", default="12345678", help="ex.: 123")
    p.add_argument("--controle", action="store_true", help="roda nas que já têm minuto e mostra o erro")
    p.add_argument("--json", type=Path, help="grava os detalhes neste arquivo")
    a = p.parse_args()
    partidas = [x for x in carregar(a.abertura) if str(x["t"]) in a.temporadas]
    if a.controle:
        partidas = [x for x in partidas if "segundo" in (x["registro"] or {})]
    else:
        partidas = [x for x in partidas if not x["registro"]]
    detalhes = []
    for x in partidas:
        try:
            r = achar_inicio(x)
        except (RuntimeError, OSError) as e:
            print(f"T{x['t']} {x['adversario']:<22} {x['video']} FALHOU: {e}", flush=True)
            continue
        ok = r["inicio"] is not None and r["lances"] >= QUADROS_MINIMOS and r["largura"] <= LARGURA_MAXIMA
        linha = f"T{x['t']} {x['adversario']:<22} {x['video']} {str(r['inicio']):>5}s  {r['concordam']} quadros, {r['lances']} lances, incerteza {r['largura']}s, inicial até {r.get('antes')}s, com lance em {r.get('depois')}s"
        if a.controle:
            linha += f"  conhecido {x['registro']['segundo']}s"
            if r["inicio"] is not None:
                linha += f"  erro {r['inicio'] - x['registro']['segundo']:+d}s"
        print(linha + ("" if ok else "  NÃO RESOLVIDA"), flush=True)
        detalhes.append(x | r)
    if a.json:
        a.json.write_text(json.dumps(detalhes, ensure_ascii=False, default=float), "utf-8")


if __name__ == "__main__":
    main()
