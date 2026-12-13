"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { familiaDaAbertura } from "@/lib/aberturas";
import { filtrarPartidas, normalizar } from "@/lib/busca";
import type { Episodio } from "@/lib/dados";
import { placar } from "@/lib/placar";
import {
  Campo,
  ESTILO_CONTROLE,
  SeletorDeOrdem,
  sentidoPadrao,
  type Ordem,
  type Sentido,
} from "./Controles";
import { TabelaPartidas } from "./TabelaPartidas";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";

/**
 * O que a lista precisa de cada episódio. O resumo completo fica só na página do
 * episódio, para não pesar no navegador; aqui vai apenas o título.
 */
export type EpisodioNaLista = Pick<Episodio, "numero" | "linkVideo" | "partidas"> & {
  titulo?: string;
  /** Há página de resumo para este episódio. */
  temResumo: boolean;
  /** Vídeo que não é da série (ex.: live de outro canal). */
  foraDaSerie: boolean;
  faixaRating: string;
};

type Props = { temporada: number; episodios: EpisodioNaLista[] };

const maximo = (valores: Array<number | null>) =>
  Math.max(0, ...valores.filter((v): v is number => v !== null));

export function ListaEpisodios({ temporada, episodios }: Props) {
  const [busca, setBusca] = useState("");
  const [familia, setFamilia] = useState("");
  const [resultado, setResultado] = useState("");
  const [cor, setCor] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("data");
  const [sentido, setSentido] = useState<Sentido>("crescente");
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
    const r = params.get("r") ?? "";
    setResultado(["vitoria", "empate", "derrota"].includes(r) ? r : "");
    const c = params.get("c") ?? "";
    setCor(["brancas", "pretas"].includes(c) ? c : "");
    setOrdem(ordemDoEndereco);
    setSentido(s === "crescente" || s === "decrescente" ? s : sentidoPadrao(ordemDoEndereco));
  }, [episodios]);

  useFiltrosNaUrl({
    q: busca.trim(),
    f: familia,
    r: resultado,
    c: cor,
    o: ordem === "data" ? "" : ordem,
    s: sentido === sentidoPadrao(ordem) ? "" : sentido,
  });

  const familiasDaTemporada = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const ep of episodios)
      for (const p of ep.partidas) {
        const f = familiaDaAbertura(p.abertura);
        mapa.set(f.slug, f.nome);
      }
    return [...mapa.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [episodios]);

  const visiveis = useMemo(() => {
    const lista = episodios
      .map((ep, posicao) => {
        return {
          ...ep,
          posicao,
          partidas: filtrarPartidas(ep.partidas, ep.titulo ?? "", termo, familia, resultado, cor),
        };
      })
      .filter((ep) => ep.partidas.length > 0);
    const chave = (ep: (typeof lista)[number]) =>
      ordem === "data"
        ? ep.posicao
        : maximo(ep.partidas.map((p) => (ordem === "rating" ? p.ratingKrikor : p.precisaoKrikor)));
    const fator = sentido === "crescente" ? 1 : -1;
    return lista.sort((a, b) => fator * (chave(a) - chave(b)) || a.posicao - b.posicao);
  }, [episodios, termo, familia, resultado, cor, ordem, sentido]);

  return (
    <>
      <div className="mt-8 space-y-3">
        <Campo rotulo="Buscar nesta temporada por abertura, adversário ou título">
          <input
            id="busca"
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Ex.: Siciliana, Ruy Lopez, nome do adversário"
            className={ESTILO_CONTROLE}
          />
        </Campo>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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
        <Campo rotulo="Cor do Krikor">
          <select value={cor} onChange={(e) => setCor(e.target.value)} className={ESTILO_CONTROLE}>
            <option value="">Qualquer</option>
            <option value="brancas">Brancas</option>
            <option value="pretas">Pretas</option>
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
      <p className="mt-4 text-sm text-suave" aria-live="polite">
        {visiveis.filter((ep) => ep.linkVideo !== "").length} de{" "}
        {episodios.filter((ep) => ep.linkVideo !== "").length} vídeos
      </p>

      <ol className="mt-4 divide-y divide-borda">
        {visiveis.map((ep) => {
          const pl = placar(ep.partidas);
          const semVideo = ep.linkVideo === "";
          return (
            <li
              key={ep.linkVideo || "sem-video"}
              id={ep.foraDaSerie || semVideo ? undefined : `episodio-${ep.numero}`}
              className="scroll-mt-24 py-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-4">
                  {!ep.foraDaSerie && !semVideo && (
                    <span
                      className="shrink-0 font-display text-4xl leading-none font-semibold text-destaque"
                      style={{ minWidth: `${digitos * 0.65 + 0.35}em` }}
                    >
                      {ep.numero}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-semibold">
                      {semVideo
                        ? "Partidas sem vídeo na série"
                        : ep.foraDaSerie
                          ? `Vídeo de outro canal · ${ep.titulo}`
                          : (ep.titulo ?? `Vídeo ${ep.numero}`)}
                    </h2>
                    <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-suave">
                      {ep.faixaRating && <span>Rating {ep.faixaRating}</span>}
                      {pl.total > 0 && (
                        <span>
                          <span className="text-vitoria">{pl.vitorias}V</span>{" "}
                          {pl.empates > 0 && <span className="text-empate">{pl.empates}E </span>}
                          {pl.derrotas > 0 && <span className="text-derrota">{pl.derrotas}D</span>}
                        </span>
                      )}
                      {ep.partidas[0] && <span>{ep.partidas[0].data}</span>}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 text-sm text-suave">
                  {ep.temResumo && (
                    <Link
                      href={`/temporada/${temporada}/episodio/${ep.numero}/`}
                      className="transition-colors hover:text-destaque"
                    >
                      Resumo
                    </Link>
                  )}
                  {!semVideo && (
                    <a
                      href={ep.linkVideo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-destaque"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              </div>
              <TabelaPartidas partidas={ep.partidas} />
            </li>
          );
        })}
      </ol>
    </>
  );
}
