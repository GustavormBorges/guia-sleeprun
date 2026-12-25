"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { familiaDaAbertura } from "@/lib/aberturas";
import { FAMILIA_DIVIDIDA } from "@/lib/linksAntigos";
import { corDoEndereco, filtrarPartidas, normalizar, passaNosFiltros, type CorCurta } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import {
  Campo, focarNaBusca,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { chaveDaPartida } from "@/lib/vistos";
import { EpisodioDaLista, type EpisodioNaLista } from "./EpisodioDaLista";
import { CaminhoNaTemporada, NadaNaTemporada, useBuscaDaTemporada } from "./BuscaDaTemporada";
import { ForaDaContagem } from "./ForaDaContagem";
import { SeletorDeCor } from "./SeletorDeCor";
import { AvisoDaFamiliaDividida } from "./VariacaoQueMudou";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";
import { Peao } from "./Peao";
import { useVoltarDaCor } from "./useVoltarDaCor";
import { useVistos } from "./useVistos";

type Props = { temporada: number; episodios: EpisodioNaLista[] };

const POR_PAGINA = 30;

const COR_CURTA = { brancas: "b", pretas: "p" } as const;

const maximo = (valores: Array<number | null>) =>
  Math.max(0, ...valores.filter((v): v is number => v !== null));

export function ListaEpisodios({ temporada, episodios }: Props) {
  const [busca, setBusca] = useState("");
  // "Buscar como texto livre", mesmo quando o termo é uma abertura; volta ao automático num termo novo.
  const [textoLivre, setTextoLivre] = useState(false);
  const [familia, setFamilia] = useState("");
  const [familiaDividida, setFamiliaDividida] = useState(false);
  const [resultado, setResultado] = useState("");
  const [cor, setCor] = useState<CorCurta | "">("");
  const [ordem, setOrdem] = useState<Ordem>("data");
  const [sentido, setSentido] = useState<Sentido>("crescente");
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [soNaoVistos, setSoNaoVistos] = useState(false);
  const vistos = useVistos();
  const [limite, setLimite] = useState(POR_PAGINA);
  const achado = useBuscaDaTemporada(temporada, busca, textoLivre);
  const { daTemporada, resultado: resultadoDaBusca } = achado;
  const termoSemIndice = achado.estado === "erro" ? normalizar(busca) : "";
  // Largura reservada ao número, para os títulos alinharem na coluna.
  const digitos = String(Math.max(...episodios.map((ep) => ep.numero), 1)).length;

  // Filtros vindos do endereço (ao voltar de um episódio). Lidos depois da primeira pintura para a
  // lista completa continuar no HTML estático; antes de useFiltrosNaUrl, que reescreve o endereço.
  // Uma vez só: na segunda execução (modo estrito) o endereço já foi reescrito.
  const jaLeu = useRef(false);
  useEffect(() => {
    if (jaLeu.current) return;
    jaLeu.current = true;
    const params = new URLSearchParams(window.location.search);
    const o = params.get("o");
    const ordemDoEndereco: Ordem = o === "rating" || o === "precisao" ? o : "data";
    const s = params.get("s");
    setBusca(params.get("q") ?? "");
    setTextoLivre(params.get("modo") === "texto");
    const f = params.get("f") ?? "";
    const temFamilia = episodios.some((ep) => ep.partidas.some((x) => familiaDaAbertura(x.abertura).slug === f));
    setFamilia(temFamilia ? f : "");
    setFamiliaDividida(f === FAMILIA_DIVIDIDA);
    const r = params.get("r") ?? "";
    setResultado(["vitoria", "empate", "derrota"].includes(r) ? r : "");
    setCor(corDoEndereco(params));
    setOrdem(ordemDoEndereco);
    setSentido(s === "crescente" || s === "decrescente" ? s : sentidoPadrao(ordemDoEndereco));
    setSoNaoVistos(params.get("nv") === "1");
    // Um link para #episodio-N precisa que o vídeo N esteja na lista antes de rolar até ele.
    const alvo = /^#episodio-(-?\d+)$/.exec(window.location.hash)?.[1];
    const posicao = episodios.findIndex((ep) => String(ep.numero) === alvo);
    setLimite(Math.max(POR_PAGINA, Number(params.get("n")) || 0, posicao + 1));
    if (posicao >= POR_PAGINA)
      requestAnimationFrame(() => document.getElementById(`episodio-${alvo}`)?.scrollIntoView());
  }, [episodios]);

  useFiltrosNaUrl({
    q: busca.trim(),
    modo: busca.trim() && textoLivre ? "texto" : "",
    f: familia,
    r: resultado,
    c: cor,
    o: ordem === "data" ? "" : ordem,
    s: sentido === sentidoPadrao(ordem) ? "" : sentido,
    nv: soNaoVistos ? "1" : "",
    n: limite > POR_PAGINA ? String(limite) : "",
  });

  // Quantos filtros do painel fogem do padrão (a busca e a cor ficam sempre à vista).
  const filtrosAtivos =
    [familia, resultado].filter(Boolean).length +
    (ordem !== "data" ? 1 : 0) +
    (sentido !== sentidoPadrao(ordem) ? 1 : 0);

  const familiasDaTemporada = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const ep of episodios)
      for (const p of ep.partidas) {
        const f = familiaDaAbertura(p.abertura);
        mapa.set(f.slug, f.nome);
      }
    return [...mapa.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [episodios]);

  const { visiveis, porCor } = useMemo(() => {
    const porCor = { "": 0, b: 0, p: 0 };
    const lista = episodios
      .map((ep, posicao) => {
        return {
          ...ep,
          posicao,
          partidas: filtrarPartidas(ep.partidas, ep.titulo ?? "", termoSemIndice, familia, resultado).filter((p) => {
            if (daTemporada && !daTemporada.has(p.linkPartida)) return false;
            if (soNaoVistos && vistos.has(chaveDaPartida(p.linkPartida))) return false;
            // Cada opção de cor conta com todos os filtros, menos o da própria cor.
            const c = p.cor && COR_CURTA[p.cor];
            porCor[""]++;
            if (c) porCor[c]++;
            return !cor || c === cor;
          }),
        };
      })
      .filter((ep) => ep.partidas.length > 0);
    const chave = (ep: (typeof lista)[number]) =>
      ordem === "data"
        ? ep.posicao
        : maximo(ep.partidas.map((p) => (ordem === "rating" ? p.ratingKrikor : p.precisaoKrikor)));
    const fator = sentido === "crescente" ? 1 : -1;
    lista.sort((a, b) => fator * (chave(a) - chave(b)) || a.posicao - b.posicao);
    return { visiveis: lista, porCor };
  }, [episodios, daTemporada, termoSemIndice, familia, resultado, cor, ordem, sentido, soNaoVistos, vistos]);

  const videos = visiveis.filter((ep) => ep.linkVideo !== "").length;
  const partidas = visiveis.reduce((s, ep) => s + ep.partidas.length, 0);
  const daBusca = daTemporada?.size ?? 0;
  const contagem = !daTemporada
    ? `${videos} de ${episodios.filter((ep) => ep.linkVideo !== "").length} vídeos`
    : partidas === daBusca
      ? `${plural(partidas, "partida", "partidas")} em ${plural(videos, "vídeo", "vídeos")}`
      : `${partidas} de ${plural(daBusca, "partida", "partidas")}, em ${plural(videos, "vídeo", "vídeos")}`;

  const fora = useMemo(() => {
    const { fora: grupos } = resultadoDaBusca ?? {};
    if (!grupos) return undefined;
    const filtros = { temporada: String(temporada), familia, variacao: "", resultado: resultado.charAt(0), cor };
    const filtrar = (lista: ItemDaBusca[]) =>
      lista.filter((i) => passaNosFiltros(i, filtros) && !(soNaoVistos && vistos.has(chaveDaPartida(i.lp))));
    return { nome: filtrar(grupos.nome), titulo: filtrar(grupos.titulo), adversario: filtrar(grupos.adversario) };
  }, [resultadoDaBusca, temporada, familia, resultado, cor, soNaoVistos, vistos]);

  function buscar(novo: string) {
    setBusca(novo);
    setTextoLivre(false);
    setLimite(POR_PAGINA);
  }

  function limparFiltros() {
    setFamilia("");
    setResultado("");
    focarNaBusca();
    setSoNaoVistos(false);
    escolherCor("");
  }

  const marcarNoHistorico = useVoltarDaCor(setCor);
  function escolherCor(nova: CorCurta | "") {
    if (nova === cor) return;
    marcarNoHistorico();
    setCor(nova);
  }

  return (
    <>
      <div className="mt-8 space-y-3">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Campo rotulo={`Buscar na temporada ${temporada}`}>
              <input
                id="busca"
                type="search"
                value={busca}
                onChange={(e) => buscar(e.target.value)}
                placeholder="Ex.: Siciliana, Ruy Lopez"
                className={ESTILO_CONTROLE}
              />
            </Campo>
          </div>
          <button
            type="button"
            onClick={() => setFiltrosAbertos((a) => !a)}
            aria-expanded={filtrosAbertos}
            aria-controls="filtros-temporada"
            className={`min-h-11 shrink-0 rounded-sm border px-4 py-2 font-mono text-sm transition-colors ${
              filtrosAbertos || filtrosAtivos > 0 ? "border-destaque text-destaque" : "border-suave/60 hover:border-suave"
            }`}
          >
            Filtros{filtrosAtivos > 0 && ` (${filtrosAtivos})`} <Peao emPe={filtrosAbertos} />
          </button>
        </div>
        <div id="filtros-temporada" hidden={!filtrosAbertos} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Campo rotulo="Família de abertura">
          <select value={familia} onChange={(e) => setFamilia(e.target.value)} className={ESTILO_CONTROLE}>
            <option value="">Todas</option>
            {familiasDaTemporada.map(([slug, nome]) => (
              <option key={slug} value={slug}>
                {nome}
              </option>
            ))}
          </select>
        </Campo>
        <Campo rotulo="Resultado do Krikor">
          <select value={resultado} onChange={(e) => setResultado(e.target.value)} className={ESTILO_CONTROLE}>
            <option value="">Todos</option>
            <option value="vitoria">Vitórias</option>
            <option value="empate">Empates</option>
            <option value="derrota">Derrotas</option>
          </select>
        </Campo>
        <SeletorDeOrdem
          ordem={ordem}
          sentido={sentido}
          rotuloDaData="Ordem do episódio"
          aoMudarOrdem={(o) => {
            setOrdem(o);
            setSentido(sentidoPadrao(o));
          }}
          aoMudarSentido={setSentido}
        />
        </div>
      </div>
      {familiaDividida && <AvisoDaFamiliaDividida />}
      <CaminhoNaTemporada
        busca={busca}
        achado={achado}
        textoLivre={textoLivre}
        aoMudarModo={setTextoLivre}
        aoBuscar={buscar}
      />
      <SeletorDeCor cor={cor} contagem={porCor} aoMudar={escolherCor} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-suave">
        <p aria-live="polite">
          {contagem}
        </p>
        <button
          type="button"
          onClick={() => setSoNaoVistos((v) => !v)}
          aria-pressed={soNaoVistos}
          className="min-h-11 rounded-sm border border-suave/60 px-3 transition-colors hover:border-suave aria-pressed:border-destaque aria-pressed:text-destaque"
        >
          Só as que não vi
        </button>
        <Link href="/busca/" className="inline-flex min-h-11 items-center underline decoration-suave/50 underline-offset-2 hover:text-foreground">
          Filtrar nas 7 temporadas
        </Link>
        <Link href="/progresso/" className="inline-flex min-h-11 items-center underline decoration-suave/50 underline-offset-2 hover:text-foreground">
          Seu progresso
        </Link>
      </div>

      {visiveis.length === 0 && (
        <NadaNaTemporada temporada={temporada} busca={busca} achado={achado} textoLivre={textoLivre} aoLimpar={limparFiltros} />
      )}
      {/* A chave fecha a seção de novo quando o termo muda. */}
      {fora && <ForaDaContagem key={normalizar(busca)} fora={fora} abrirSozinha={false} />}

      {/* Lista que muda com busca, filtros e ordem: fora das entradas ao rolar (ver MovimentoGlobal). */}
      <ol data-sem-revelar className="mt-4 divide-y divide-borda border-t border-borda">
        {visiveis.slice(0, limite).map((ep) => (
          <EpisodioDaLista
            key={ep.linkVideo || "sem-video"}
            temporada={temporada}
            ep={ep}
            digitos={digitos}
            // Sobre o vídeo inteiro, não só sobre as partidas que o filtro deixou.
            visto={ep.linkVideo !== "" && episodios[ep.posicao].partidas.every((p) => vistos.has(chaveDaPartida(p.linkPartida)))}
          />
        ))}
      </ol>
      {visiveis.length > limite && (
        <button
          type="button"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
          className="mt-6 w-full rounded-sm border border-borda py-3 font-mono text-sm hover:border-destaque"
        >
          Mostrar mais ({visiveis.length - limite} vídeos restantes)
        </button>
      )}
    </>
  );
}
