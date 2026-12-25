"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { familiaDaAbertura } from "@/lib/aberturas";
import { FAMILIA_DIVIDIDA } from "@/lib/linksAntigos";
import { corDoEndereco, filtrarPartidas, normalizar, type CorCurta } from "@/lib/busca";
import type { Episodio } from "@/lib/dados";
import {
  Campo,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { chaveDaPartida } from "@/lib/vistos";
import { CabecalhoDoVideo } from "./CabecalhoDoVideo";
import { SeletorDeCor } from "./SeletorDeCor";
import { TabelaPartidas } from "./TabelaPartidas";
import { AvisoDaFamiliaDividida } from "./VariacaoQueMudou";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";
import { Peao } from "./Peao";
import { useVoltarDaCor } from "./useVoltarDaCor";
import { useVistos } from "./useVistos";

/**
 * O que a lista precisa de cada episódio. O resumo completo fica só na página do
 * episódio, para não pesar no navegador; aqui vai apenas o título.
 */
export type EpisodioNaLista = Pick<Episodio, "numero" | "linkVideo" | "partidas"> & {
  titulo?: string;
  /** Há página de resumo para este episódio. */
  temResumo: boolean;
  /** Vídeo que não é da série (ex.: live de outro canal). */
  foraDaSerie: string;
  faixaRating: string;
};

type Props = { temporada: number; episodios: EpisodioNaLista[] };

const POR_PAGINA = 30;

/** O título leva ao resumo do episódio; sem resumo, abre o vídeo no YouTube. */
function TituloDoEpisodio({
  texto,
  href,
  externo,
}: {
  texto: string;
  href: string | null;
  externo: boolean;
}) {
  const estilo = "transition-colors hover:text-destaque hover:underline";
  if (href === null) return <>{texto}</>;
  if (externo)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={estilo}>
        {texto}
      </a>
    );
  return (
    <Link href={href} className={estilo}>
      {texto}
    </Link>
  );
}

const COR_CURTA = { brancas: "b", pretas: "p" } as const;

const maximo = (valores: Array<number | null>) =>
  Math.max(0, ...valores.filter((v): v is number => v !== null));

export function ListaEpisodios({ temporada, episodios }: Props) {
  const [busca, setBusca] = useState("");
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
  const viu = (link: string) => vistos.has(chaveDaPartida(link));
  const termo = normalizar(busca.trim());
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
          partidas: filtrarPartidas(ep.partidas, ep.titulo ?? "", termo, familia, resultado).filter((p) => {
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
  }, [episodios, termo, familia, resultado, cor, ordem, sentido, soNaoVistos, vistos]);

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
            <Campo rotulo="Buscar uma partida">
              <input
                id="busca"
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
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
            className={`shrink-0 rounded border px-4 py-2 font-mono text-sm transition-colors ${
              filtrosAbertos || filtrosAtivos > 0 ? "border-destaque text-destaque" : "border-borda hover:border-suave"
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
      <SeletorDeCor cor={cor} contagem={porCor} aoMudar={escolherCor} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-suave">
        <p aria-live="polite">
          {visiveis.filter((ep) => ep.linkVideo !== "").length} de{" "}
          {episodios.filter((ep) => ep.linkVideo !== "").length} vídeos
        </p>
        <button
          type="button"
          onClick={() => setSoNaoVistos((v) => !v)}
          aria-pressed={soNaoVistos}
          className="border border-borda px-2.5 py-1 transition-colors hover:border-suave aria-pressed:border-destaque aria-pressed:text-destaque"
        >
          Só as que não vi
        </button>
        <Link href="/busca/" className="underline decoration-suave/50 underline-offset-2 hover:text-foreground">
          Filtrar nas 7 temporadas
        </Link>
        <Link href="/progresso/" className="underline decoration-suave/50 underline-offset-2 hover:text-foreground">
          Seu progresso
        </Link>
      </div>

      {/* Lista que muda com busca, filtros e ordem: fora das entradas ao rolar (ver MovimentoGlobal). */}
      <ol data-sem-revelar className="mt-4 divide-y divide-borda border-t border-borda">
        {visiveis.slice(0, limite).map((ep) => {
          const semVideo = ep.linkVideo === "";
          // Sobre o vídeo inteiro, não só sobre as partidas que o filtro deixou.
          const todas = episodios[ep.posicao].partidas;
          const visto = !semVideo && todas.every((p) => viu(p.linkPartida));
          const titulo = semVideo
            ? "Partidas sem vídeo na série"
            : ep.foraDaSerie
              ? `${ep.foraDaSerie} · ${ep.titulo}`
              : (ep.titulo ?? `Vídeo ${ep.numero}`);
          const hrefDoTitulo = ep.temResumo
            ? `/temporada/${temporada}/episodio/${ep.numero}/`
            : semVideo
              ? null
              : ep.linkVideo;
          return (
            <li
              key={ep.linkVideo || "sem-video"}
              id={semVideo ? undefined : `episodio-${ep.numero}`}
              className="scroll-mt-24 py-5"
            >
              <CabecalhoDoVideo
                numero={!ep.foraDaSerie && !semVideo ? String(ep.numero).padStart(digitos, "0") : "—"}
                digitos={digitos}
                apagado={visto}
                detalhes={
                  <>
                    {ep.faixaRating && <span>{ep.faixaRating}</span>}
                    {ep.partidas[0] && <span>{ep.partidas[0].data}</span>}
                  </>
                }
              >
                <TituloDoEpisodio texto={titulo} href={hrefDoTitulo} externo={!ep.temResumo} />
              </CabecalhoDoVideo>
              <div className="sm:pl-[calc(var(--digitos)*1ch+1rem)]" style={{ "--digitos": digitos } as CSSProperties}>
                <TabelaPartidas partidas={ep.partidas} />
              </div>
            </li>
          );
        })}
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
