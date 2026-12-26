# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow", "chess"]
# ///
"""Procura episódio novo da temporada em andamento e grava só as partidas provadas.

Uso (ver docs/episodio-novo.md):
  uv run scripts/episodio-novo.py                 # mostra o que achou; não grava nada
  uv run scripts/episodio-novo.py --gravar        # grava em dados/ o que passou em todas as provas
  uv run scripts/episodio-novo.py --ver ID=VIDEO  # quadros ao lado das posições, para conferir no olho
  uv run scripts/episodio-novo.py --controle 7    # confere o método nos últimos episódios da T7

Só fontes públicas, sem login: a página da playlist e as miniaturas do YouTube, e a API do Chess.com.
O que não for provado fica fora do site e vai para docs/pendencias-da-temporada.md, com o motivo.
"""

import argparse
import csv
import datetime
import json
import re
import sys
import time
import urllib.error
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "minutos"))
import achar_minutos as am  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

DADOS = am.RAIZ / "dados"
RELATORIO = am.RAIZ / "docs" / "pendencias-da-temporada.md"
# Temporada nova: acrescente aqui, em TEMPORADAS (src/lib/dados.ts) e em public/sw.js.
PLAYLISTS = {8: "PLdR2Mqgu8jbU"}
CANAL = "UCwWm-fABiYbcL7ro8qONd6Q"
ATUAL = max(PLAYLISTS)
CONTA = "sleeprerun"
COLUNAS = ["LINK DA PARTIDA", "LINK DO VÍDEO", "ABERTURA", "NOME ADVERSÁRIO", "RATING KRIKOR", "RATING ADVERSÁRIO", "PRECISÃO KRIKOR", "PRECISÃO ADVERSÁRIO", "DATA"]
# Mais do que os 3 lances do achar_minutos.py: aqui o vídeo da partida também precisa ser provado, e
# partidas da mesma abertura dividem os primeiros lances.
LANCES = 6
MARGEM = 2  # vezes mais lances no vídeo certo do que no segundo colocado


class Erro(RuntimeError):
    """Algo que a pessoa precisa resolver: a mensagem diz o quê."""


def pagina(url: str) -> str:
    """Uma página pública, guardada até o fim do dia para não pedir a mesma coisa duas vezes."""
    nome = re.sub(r"[^\w-]+", "_", url.split("youtube.com/")[1])
    arquivo = am.CACHE / "listas" / datetime.date.today().isoformat() / f"{nome}.txt"
    texto = am.baixar(url, arquivo).decode()
    if "ytInitialData" not in texto and "<feed" not in texto:
        arquivo.unlink()  # guardada, a página errada faria o script falhar até amanhã
        raise Erro(f"O YouTube não mandou a página {url}. Abra-a no navegador: se ele pedir para provar que você não é um robô, espere até amanhã e não insista; se abrir normal, a página mudou e o script precisa de ajuste.")
    return texto


# ---------- os vídeos ----------


def lista_de_videos(html: str) -> dict[str, tuple[str, int]]:
    """Vídeo → título e duração em segundos, de uma página do YouTube com lista de vídeos."""
    achado = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
    if not achado:
        raise Erro("O YouTube mudou a página da lista de vídeos: ajuste a função lista_de_videos().")
    saida: dict[str, tuple[str, int]] = {}

    def andar(o: object) -> None:
        if isinstance(o, dict):
            for chave in ("lockupViewModel", "playlistVideoRenderer", "videoRenderer"):
                if isinstance(v := o.get(chave), dict):
                    texto = json.dumps(v, ensure_ascii=False)
                    titulo = re.search(r'"title": \{"(?:content": |runs": \[\{"text": )("(?:[^"\\]|\\.)*")', texto)
                    tempo = re.search(r'"(?:text|simpleText)": "((?:\d+:)?\d+:\d\d)"', texto)
                    if titulo and tempo and (id_ := v.get("contentId") or v.get("videoId")):
                        segundos = 0
                        for parte in tempo[1].split(":"):
                            segundos = segundos * 60 + int(parte)
                        saida[id_] = (json.loads(titulo[1]), segundos)
            for v in o.values():
                andar(v)
        elif isinstance(o, list):
            for v in o:
                andar(v)

    andar(json.loads(achado[1]))
    return saida


def episodios(t: int) -> dict[int, dict]:
    """Número → {id, titulo, segundos, publicado}, da playlist e, se faltar algum, da lista do canal. Buraco na numeração para tudo."""
    achados: dict[int, dict] = {}

    def anotar(url: str) -> None:
        for v, (titulo, segundos) in lista_de_videos(pagina(url)).items():
            m = re.search(rf"S0*{t}E(\d+)", titulo, re.I)
            if m and achados.setdefault(int(m[1]), {"id": v, "titulo": titulo, "segundos": segundos})["id"] != v:
                raise Erro(f"Dois vídeos dizem ser o episódio {m[1]} da T{t}: {achados[int(m[1])]['id']} e {v}. Veja qual vale.")

    anotar(f"https://www.youtube.com/playlist?hl=pt&list={PLAYLISTS[t]}")
    if not achados:
        raise Erro(f"Nenhum vídeo com S{t:02d}E… no título na playlist {PLAYLISTS[t]}. O endereço ou o padrão do título mudou?")
    # shortcut: a página traz até 100 vídeos; numa temporada maior, é preciso ler as páginas seguintes.
    if set(range(1, max(achados) + 1)) - achados.keys():
        anotar(f"https://www.youtube.com/channel/{CANAL}/videos?hl=pt")
    if faltam := sorted(set(range(1, max(achados) + 1)) - achados.keys()):
        raise Erro(f"Faltam os episódios {faltam} da T{t}: não estão na playlist nem nos últimos vídeos do canal. Ache-os antes de continuar.")
    feed = pagina(f"https://www.youtube.com/feeds/videos.xml?playlist_id={PLAYLISTS[t]}")
    datas = {v: d for v, d in re.findall(r"<yt:videoId>(.*?)</yt:videoId>.*?<published>(.*?)</published>", feed, re.S)}
    # O feed só traz os 15 últimos da playlist: sem a data, vale a do episódio seguinte, que saiu depois.
    limite = time.time()
    for n in sorted(achados, reverse=True):
        if data := datas.get(achados[n]["id"]):
            limite = datetime.datetime.fromisoformat(data).timestamp()
        achados[n]["publicado"] = limite
    return dict(sorted(achados.items()))


# ---------- as partidas ----------


def ler_planilha(t: int) -> list[dict]:
    arquivo = DADOS / f"temporada_{t}.csv"
    if not arquivo.exists():
        return []
    with arquivo.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def id_da_linha(linha: dict) -> str:
    return linha["LINK DA PARTIDA"].rsplit("/", 1)[-1]


def jogos_desde(ano: int, mes: int, renovar: bool) -> dict[str, dict]:
    """Partidas da conta da série desde um mês, pela API pública. `renovar` baixa de novo os meses ainda abertos."""
    hoje, saida = datetime.date.today(), {}
    while (ano, mes) <= (hoje.year, hoje.month):
        arquivo = am.CACHE / "chess" / f"{ano}-{mes:02d}.json"
        fechou = arquivo.exists() and datetime.date.fromtimestamp(arquivo.stat().st_mtime) > datetime.date(ano + mes // 12, mes % 12 + 1, 1)
        if renovar and not fechou:
            arquivo.unlink(missing_ok=True)
        dados = json.loads(am.baixar(f"https://api.chess.com/pub/player/{CONTA}/games/{ano}/{mes:02d}", arquivo))
        saida |= {j["url"].rsplit("/", 1)[-1]: j for j in dados["games"]}
        ano, mes = ano + mes // 12, mes % 12 + 1
    return saida


def descrever(id_: str, j: dict, video: str) -> tuple[dict, str]:
    """A linha da planilha e o código de cor e resultado, como nas temporadas 1 a 7."""
    eu, ele = ("white", "black") if j["white"]["username"].lower() == CONTA else ("black", "white")
    if j[eu]["username"].lower() != CONTA or not j.get("eco") or j.get("rules") != "chess":
        raise Erro(f"A partida {id_} não veio completa do Chess.com (conta, abertura ou regras). Confira {j['url']}.")
    quando = datetime.datetime.fromtimestamp(j["end_time"], datetime.UTC) - datetime.timedelta(hours=3)
    precisao = j.get("accuracies", {})
    valores = [
        f"https://www.chess.com/game/live/{id_}",
        f"https://www.youtube.com/watch?v={video}",
        re.sub(r"\s+", " ", j["eco"].rsplit("/", 1)[-1].replace("-", " ")).strip(),
        j[ele]["username"],
        str(j[eu]["rating"]),
        str(j[ele]["rating"]),
        *(str(int(precisao[k] + 0.5)) if k in precisao else "" for k in (eu, ele)),
        f"{quando.day}/{quando.month}/{quando.year}",
    ]
    resultado = "V" if j[eu]["result"] == "win" else "D" if j[ele]["result"] == "win" else "E"
    return dict(zip(COLUNAS, valores, strict=True)), ("B" if eu == "white" else "P") + resultado


# ---------- a prova ----------


def medir(tarefa: tuple) -> dict[str, dict]:
    """Um vídeo contra todas as partidas: lances reconhecidos e candidato a começo de cada uma."""
    video, partidas = tarefa
    imgs, passo = am.quadros(video)
    terco = max(1, len(imgs) // 3)
    lugares = sorted({am.achar_tabuleiro(x) for x in (imgs, imgs[:terco], imgs[terco : 2 * terco], imgs[2 * terco :])})
    saida = {}
    for id_, data, pretas in partidas:
        posicoes, tempos = am.lances({"id": id_, "data": data})
        mapas = np.stack([am.mapa(p, pretas) for p in posicoes])
        r = max((am.tentar(imgs, passo, o, mapas, tempos) for o in lugares), key=lambda r: (r["lances"], r["concordam"]))
        saida[id_] = {k: r.get(k) for k in ("inicio", "lances", "largura", "antes", "depois")} | {"passo": passo}
    return saida


def provar(id_: str, fim: float, medidas: dict[str, dict], publicado: dict[str, float], conferidas: dict[str, str]) -> tuple[str | None, dict, str]:
    """(vídeo, medida, motivo). Motivo vazio = passou em tudo. Conferida no olho só dispensa a regra dos vídeos parecidos."""
    ordem = sorted(medidas, key=lambda v: medidas[v][id_]["lances"], reverse=True)
    video, m = ordem[0], medidas[ordem[0]][id_]
    segundo = medidas[ordem[1]][id_]["lances"] if len(ordem) > 1 else 0
    if m["inicio"] is None or m["lances"] < LANCES:
        return None, m, f"nenhum vídeo mostra a partida (melhor: {m['lances']} lances reconhecidos; precisa de {LANCES})"
    if m["lances"] < MARGEM * segundo and conferidas.get(id_) != video:
        return None, m, f"dois vídeos parecidos demais: {video} com {m['lances']} lances e {ordem[1]} com {segundo}; confira com --ver {id_}={video} e, se bater, rode com --gravar --conferida {id_}={video}"
    if fim > publicado[video]:
        return video, m, "a partida terminou depois de o vídeo ser publicado"
    if m["largura"] > am.LARGURA_MAXIMA:
        return video, m, f"minuto incerto: {m['largura']} s de folga (máximo {am.LARGURA_MAXIMA})"
    # O relógio só anda depois da primeira resposta. O começo tem de caber entre o último quadro parado e o
    # primeiro com lance; sem quadro parado (corte antes da partida), o primeiro com lance tem de vir logo.
    antes = m["antes"] if m["antes"] is not None else (m["depois"] or 0) - m["passo"]
    if m["depois"] is None or not antes - 1 <= m["inicio"] <= m["depois"] + 1:
        return video, m, f"perto de {m['inicio']} s, mas os quadros não confirmam (parado até {m['antes']}, com lance em {m['depois']}): ler de 1 em 1 segundo"
    return video, m, ""


def em_ordem(registros: list[tuple[int, str, int]]) -> set[str]:
    """Partidas cujo começo quebra a ordem: no mesmo vídeo, quem foi jogada antes aparece antes."""
    ruins = set()
    for a in registros:
        for b in registros:
            if a[1] == b[1] and a[0] < b[0] and a[2] >= b[2]:
                ruins |= {str(a[0]), str(b[0])}
    return ruins


def medir_todos(videos: list[str], jogos: dict[str, dict], ids: list[str]) -> dict[str, dict]:
    for v in videos:
        am.quadros(v)  # baixa um por vez; o cálculo é que vai em paralelo
    partidas = []
    for i in ids:
        dia = datetime.datetime.fromtimestamp(jogos[i]["end_time"], datetime.UTC)
        partidas.append((i, f"{dia.day}/{dia.month}/{dia.year}", jogos[i]["black"]["username"].lower() == CONTA))
    with ProcessPoolExecutor(4) as p:
        return dict(zip(videos, p.map(medir, [(v, partidas) for v in videos]), strict=True))


# ---------- gravar ----------


def ler_json(nome: str) -> dict:
    return json.loads((DADOS / nome).read_text("utf-8"))


def gravar(t: int, eps: dict[int, dict], provadas: list[tuple[dict, str, int]]) -> None:
    """Tudo ou nada: monta os arquivos na memória, confere e só então escreve."""
    linhas = ler_planilha(t) + [p[0] for p in provadas]
    numero, ficha = {e["id"]: n for n, e in eps.items()}, {e["id"]: e for e in eps.values()}
    video = lambda l: l["LINK DO VÍDEO"][-11:]  # noqa: E731
    linhas.sort(key=lambda l: (numero[video(l)], int(id_da_linha(l))))
    if len({id_da_linha(l) for l in linhas}) != len(linhas):
        raise Erro("Partida repetida na planilha: nada foi gravado.")
    resultados, inicios, duracoes, novas = (ler_json(n) for n in ("resultados.json", "inicios-das-partidas.json", "duracao-dos-videos.json", "partidas-novas.json"))
    for linha, codigo, inicio in provadas:
        resultados[id_da_linha(linha)] = codigo
        inicios[id_da_linha(linha)] = {"video": video(linha), "segundo": inicio}
        duracoes[video(linha)] = ficha[video(linha)]["segundos"]
        novas.append(id_da_linha(linha))
    arquivo = DADOS / "conteudo" / f"temporada_{t}.json"
    conteudo = json.loads(arquivo.read_text("utf-8")) if arquivo.exists() else []
    tem = {c["id"] for c in conteudo}
    for v in {video(l) for l in linhas} - tem:
        titulo = re.sub(r"\s*[-–]\s*sleeprun\s*S\d+E\d+\s*$", "", ficha[v]["titulo"], flags=re.I)
        conteudo.append({"regrasDeOuro": [], "errosDoAdversario": [], "padroes": [], "num": numero[v], "id": v, "titulo": titulo})
    conteudo.sort(key=lambda c: c["num"])

    def escrever(destino: Path, texto: str) -> None:
        destino.write_text(texto, "utf-8", newline="\n")

    with (DADOS / f"temporada_{t}.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, COLUNAS, lineterminator="\n")
        w.writeheader()
        w.writerows(linhas)
    escrever(DADOS / "resultados.json", json.dumps(resultados, separators=(",", ":")) + "\n")
    escrever(DADOS / "inicios-das-partidas.json", "{\n" + ",\n".join(f'  "{k}": {json.dumps(v)}' for k, v in inicios.items()) + "\n}\n")
    escrever(DADOS / "duracao-dos-videos.json", json.dumps(duracoes, indent=2) + "\n")
    escrever(DADOS / "partidas-novas.json", json.dumps(novas, indent=1) + "\n")
    escrever(arquivo, json.dumps(conteudo, ensure_ascii=False, indent=1) + "\n")


def relatar(t: int, eps: dict[int, dict], total: int, pendentes: list[str]) -> None:
    hoje = datetime.date.today().isoformat()
    corpo = "\n".join(f"- {p}" for p in pendentes) or "- Nenhuma."
    RELATORIO.write_text(
        f"# Pendências da temporada {t}\n\nEscrito por `scripts/episodio-novo.py` em {hoje}; não edite à mão. São as partidas e os\n"
        f"episódios que ainda não passaram na prova e por isso não estão no site.\n\n"
        f"- Episódios publicados: {len(eps)} (até o {max(eps)}).\n- Partidas no site: {total}.\n\n## Fora do site\n\n{corpo}\n",
        "utf-8",
        newline="\n",
    )


# ---------- comandos ----------


def controle(t: int, quantos: int) -> None:
    """Roda a prova nos últimos episódios de uma temporada pronta e compara com o que está gravado."""
    linhas = [l for l in ler_planilha(t) if l["LINK DO VÍDEO"]]
    videos = list(dict.fromkeys(l["LINK DO VÍDEO"][-11:] for l in linhas))[-quantos:]
    linhas = [l for l in linhas if l["LINK DO VÍDEO"][-11:] in videos]
    _, mes, ano = min((l["DATA"].split("/") for l in linhas), key=lambda d: (int(d[2]), int(d[1])))
    jogos, inicios = jogos_desde(int(ano), int(mes), False), ler_json("inicios-das-partidas.json")
    medidas = medir_todos(videos, jogos, [id_da_linha(l) for l in linhas])
    publicado, erros, ruins = dict.fromkeys(videos, float("inf")), [], 0
    for l in linhas:
        i, certo = id_da_linha(l), l["LINK DO VÍDEO"][-11:]
        video, m, motivo = provar(i, jogos[i]["end_time"], medidas, publicado, {})
        if motivo:
            print(f"  fora  {l['NOME ADVERSÁRIO']}: {motivo}")
            continue
        erro = m["inicio"] - inicios[i]["segundo"] if "segundo" in inicios[i] else None
        erros.append(erro)
        errado = video != certo or erro is None or abs(erro) > 10 or descrever(i, jogos[i], certo)[1] != ler_json("resultados.json")[i]
        ruins += errado
        print(f"  {'ERRADA' if errado else 'certa '} {l['NOME ADVERSÁRIO']}: {m['lances']} lances, erro {erro} s" + ("" if m["antes"] is not None else " (sem quadro parado)"))
    print(f"T{t}: {len(linhas)} partidas em {len(videos)} vídeos; {len(erros)} provadas, {ruins} erradas.")
    if ruins:
        raise Erro("O método errou no controle: não grave nada antes de entender por quê.")


def procurar(t: int, valendo: bool, conferidas: dict[str, str]) -> None:
    antigas = ler_planilha(t)
    ultima = max(int(id_da_linha(l)) for l in ler_planilha(t - 1))
    _, mes, ano = max((l["DATA"].split("/") for l in ler_planilha(t - 1)), key=lambda d: (int(d[2]), int(d[1])))
    eps = episodios(t)
    numero = {e["id"]: n for n, e in eps.items()}
    jogos = {i: j for i, j in jogos_desde(int(ano), int(mes), True).items() if int(i) > ultima}
    ja = {id_da_linha(l) for l in antigas}
    if sumiu := ja - jogos.keys():
        raise Erro(f"Partidas da planilha que a API não devolveu: {', '.join(sorted(sumiu))}. Nada foi gravado.")
    novos = sorted(jogos.keys() - ja, key=int)
    print(f"T{t}: {len(eps)} episódios publicados; {len(ja)} partidas no site e {len(novos)} para provar.")
    provadas, pendentes, registros = [], [], []
    if novos:
        medidas = medir_todos(list(numero), jogos, novos)
        publicado = {e["id"]: e["publicado"] for e in eps.values()}
        inicios = ler_json("inicios-das-partidas.json")
        registros = [(int(i), inicios[i]["video"], inicios[i]["segundo"]) for i in ja if "segundo" in inicios.get(i, {})]
        achadas = {i: provar(i, jogos[i]["end_time"], medidas, publicado, conferidas) for i in novos}
        registros += [(int(i), v, m["inicio"]) for i, (v, m, motivo) in achadas.items() if not motivo]
        fora_de_ordem = em_ordem(registros)
        for i, (video, m, motivo) in achadas.items():
            linha, codigo = descrever(i, jogos[i], video or "")
            motivo = motivo or ("o começo quebra a ordem das partidas no vídeo" if i in fora_de_ordem else "")
            onde = f"ep. {numero[video]}" if video else "sem vídeo"
            nome = f"{linha['NOME ADVERSÁRIO']} ({linha['DATA']}, {onde})"
            if motivo:
                pendentes.append(f"{nome}: {motivo}. {jogos[i]['url']}")
            else:
                provadas.append((linha, codigo, m["inicio"]))
            print(f"  {'FORA  ' if motivo else 'PROVADA'} {nome} {m['inicio']} s, {m['lances']} lances, {m['antes']}–{m['depois']}" + (f": {motivo}" if motivo else f" · {linha['ABERTURA']}"))
    com_partida = {l["LINK DO VÍDEO"][-11:] for l in antigas} | {p[0]["LINK DO VÍDEO"][-11:] for p in provadas}
    # O site numera os episódios de 1 ao último: um buraco no meio esconderia um erro.
    vazios = [n for n, e in eps.items() if e["id"] not in com_partida]
    pendentes += [f"Episódio {n}: nenhuma partida provada. https://youtu.be/{eps[n]['id']}" for n in vazios]
    print(f"{len(provadas)} provadas, {len(pendentes)} pendências.")
    if not valendo:
        print("Nada foi gravado. Para gravar as provadas: --gravar")
        return
    if vazios and min(vazios) < max((numero[v] for v in com_partida), default=0):
        raise Erro(f"O episódio {min(vazios)} ficou sem partida, mas há episódios depois dele. Resolva-o antes de gravar.")
    if provadas:
        gravar(t, eps, provadas)
    relatar(t, eps, len(antigas) + len(provadas), pendentes)
    print(f"Gravado. Pendências em {RELATORIO.relative_to(am.RAIZ)}. Agora siga o passo 3 de docs/episodio-novo.md.")


def ver(id_: str, video: str) -> None:
    """Imagem com o começo da partida no vídeo e três momentos dela ao lado da posição esperada."""
    _, mes, ano = max((l["DATA"].split("/") for l in ler_planilha(ATUAL - 1)), key=lambda d: (int(d[2]), int(d[1])))
    j = jogos_desde(int(ano), int(mes), False)[id_]
    dia, pretas = datetime.datetime.fromtimestamp(j["end_time"], datetime.UTC), j["black"]["username"].lower() == CONTA
    posicoes, tempos = am.lances({"id": id_, "data": f"{dia.day}/{dia.month}/{dia.year}"})
    r = am.achar_inicio({"id": id_, "data": f"{dia.day}/{dia.month}/{dia.year}", "video": video, "pretas": pretas})
    if r["inicio"] is None:
        raise Erro("Nenhum lance desta partida foi reconhecido neste vídeo.")
    imgs, passo = am.quadros(video)
    d = r["desvio"] or 0
    bons = [(q, n) for q, n, *_ in r["votos"] if abs(q * passo - r["inicio"] - d * n - tempos[n]) <= passo + tempos[n + 1] - tempos[n]]
    q0 = int(r["inicio"] // passo)
    quadros = [(q, None) for q in (max(q0 - 1, 0), q0, q0 + 1)] + [bons[0], bons[len(bons) // 2], bons[-1]]
    folha = Image.new("RGB", (1320, 800), "#222")
    lapis = ImageDraw.Draw(folha)
    for k, (q, n) in enumerate(quadros):
        x, y = k % 3 * 440, k // 3 * 270
        folha.paste(Image.fromarray(imgs[q].astype("uint8")).resize((430, 242), Image.Resampling.LANCZOS), (x, y + 22))
        lapis.text((x + 4, y + 4), f"{q * passo:.0f} s" + ("" if n is None else f": deve ser a posição de baixo (meio-lance {n})"), fill="yellow")
        if n is not None:
            for i, peca in enumerate(am.mapa(posicoes[n], pretas)):
                cx, cy = x + 95 + i % 8 * 30, 550 + i // 8 * 30
                lapis.rectangle([cx, cy, cx + 29, cy + 29], fill="#8a6a48" if (i % 8 + i // 8) % 2 else "#d9c9a3")
                if peca:
                    lapis.ellipse([cx + 6, cy + 6, cx + 23, cy + 23], fill="white" if peca == 1 else "black")
    destino = am.CACHE / f"ver-{id_}.png"
    folha.save(destino)
    print(f"Começo em {r['inicio']} s. Abra {destino}\nBrancas e pretas têm de estar nas mesmas casas do quadro acima. Se estiverem, rode com --gravar --conferida {id_}={video}.")


def par(texto: str) -> tuple[str, str]:
    m = re.fullmatch(r"(\d+)=([\w-]{11})", texto)
    if not m:
        raise argparse.ArgumentTypeError("use ID_DA_PARTIDA=ID_DO_VIDEO")
    return m[1], m[2]


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--gravar", action="store_true", help="grava as provadas em dados/ e o relatório de pendências")
    p.add_argument("--ver", type=par, metavar="ID=VIDEO", help="desenha os quadros da partida para conferir no olho")
    p.add_argument("--conferida", type=par, metavar="ID=VIDEO", action="append", default=[], help="partida que você conferiu com --ver (use junto com --gravar)")
    p.add_argument("--controle", type=int, metavar="T", help="confere o método nos últimos episódios de uma temporada pronta")
    p.add_argument("--quantos", type=int, default=12, help="episódios do controle (padrão: 12)")
    a = p.parse_args()
    try:
        if a.ver:
            ver(*a.ver)
        elif a.controle:
            controle(a.controle, a.quantos)
        else:
            procurar(ATUAL, a.gravar, dict(a.conferida))
    except urllib.error.HTTPError as e:
        if e.code == 429:
            sys.exit("PAROU: o YouTube ou o Chess.com pediu para esperar (429, pedidos demais). Rode de novo amanhã; não insista.")
        sys.exit(f"PAROU: {e.url} respondeu {e.code}. Nada foi gravado.")
    except (Erro, RuntimeError, OSError) as e:
        sys.exit(f"PAROU: {e}")


if __name__ == "__main__":
    main()
