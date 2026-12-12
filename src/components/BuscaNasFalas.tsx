"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buscarNoEpisodio,
  formatarTempo,
  indexar,
  consultaDaBusca,
  linkNoMinuto,
  padraoDeDestaque,
  partirParaDestaque,
  recortar,
  type Achado,
  type EpisodioIndexado,
  type Trecho,
} from "@/lib/falas";
import { Campo, ESTILO_CONTROLE } from "./Controles";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";

/** Dados de cada vídeo que o servidor já conhece (a fala em si vem do arquivo da temporada). */
export type EpisodioParaFalas = {
  /** Temporada. */
  t: number;
  /** Número do episódio. */
  e: number;
  /** Id do vídeo no YouTube. */
  id: string;
  ti: string;
  /** Há página de resumo. */
  rs: boolean;
};

const POR_PAGINA = 25;
const MAX_TRECHOS_POR_EPISODIO = 4;

type Resultado = { ep: EpisodioParaFalas; achados: Achado[] };

export function BuscaNasFalas({ episodios }: { episodios: EpisodioParaFalas[] }) {
  const params = useSearchParams();
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [temporada, setTemporada] = useState(() => {
    const t = params.get("t");
    return t !== null && ["1", "2", "3", "4", "5", "6", "7"].includes(t) ? t : "";
  });
  const [exata, setExata] = useState(() => params.get("e") === "1");
  const [estado, setEstado] = useState<"parado" | "carregando" | "pronto" | "erro">("parado");
  const [progresso, setProgresso] = useState("");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [buscado, setBuscado] = useState("");
  const [palavrasBuscadas, setPalavrasBuscadas] = useState<string[]>([]);
  const [limite, setLimite] = useState(POR_PAGINA);
  // Transcrições por temporada (o download em andamento conta, para não baixar duas vezes);
  // ficam na memória enquanto a página estiver aberta.
  const carregadas = useRef(new Map<number, Promise<Map<string, EpisodioIndexado>>>());
  // Só a busca mais recente mostra resultado: uma anterior que termine depois é descartada.
  const ultimaBusca = useRef(0);

  useFiltrosNaUrl({ q: q.trim(), t: temporada, e: exata ? "1" : "" });

  const porId = useMemo(() => new Map(episodios.map((e) => [e.id, e])), [episodios]);

  function garantir(t: number): Promise<Map<string, EpisodioIndexado>> {
    let carga = carregadas.current.get(t);
    if (!carga) {
      setProgresso(`Baixando as falas da temporada ${t}…`);
      carga = (async () => {
        const resposta = await fetch(`${base}/transcricoes/temporada_${t}.json`);
        if (!resposta.ok) throw new Error(`temporada ${t}`);
        const dados = (await resposta.json()) as Record<string, Trecho[]>;
        return new Map(Object.entries(dados).map(([id, trechos]) => [id, indexar(trechos)]));
      })();
      // Se falhar, a próxima busca tenta baixar de novo.
      carga.catch(() => carregadas.current.delete(t));
      carregadas.current.set(t, carga);
    }
    return carga;
  }

  async function buscar(texto: string) {
    const consulta = consultaDaBusca(texto, exata);
    if (consulta.palavras.length === 0) return;
    const esta = ++ultimaBusca.current;
    setEstado("carregando");
    setLimite(POR_PAGINA);
    try {
      const temporadas = temporada ? [Number(temporada)] : [1, 2, 3, 4, 5, 6, 7];
      const porTemporada = [];
      for (const t of temporadas) porTemporada.push(await garantir(t));
      if (esta !== ultimaBusca.current) return;
      const achados: Resultado[] = [];
      for (const indexados of porTemporada) {
        for (const [id, indexado] of indexados) {
          const ep = porId.get(id);
          if (!ep) continue;
          const lista = buscarNoEpisodio(indexado, consulta);
          if (lista.length > 0) achados.push({ ep, achados: lista });
        }
      }
      achados.sort((a, b) => a.ep.t - b.ep.t || a.ep.e - b.ep.e);
      setResultados(achados);
      setBuscado(texto);
      setPalavrasBuscadas(consulta.palavras);
      setEstado("pronto");
    } catch {
      if (esta === ultimaBusca.current) setEstado("erro");
    }
  }

  // Ao voltar de um episódio (ou abrir um link com ?q=), refaz a busca sozinho.
  const jaIniciou = useRef(false);
  useEffect(() => {
    if (jaIniciou.current) return;
    jaIniciou.current = true;
    // Adiado para depois da primeira pintura, como se a pessoa tivesse apertado "Buscar".
    if (q.trim()) setTimeout(() => void buscar(q), 0);
  });

  const padrao = useMemo(() => padraoDeDestaque(palavrasBuscadas), [palavrasBuscadas]);
  const totalDeTrechos = resultados.reduce((soma, r) => soma + r.achados.length, 0);

  return (
    <section aria-label="Busca nas falas">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          void buscar(q);
        }}
        className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
      >
        <Campo rotulo="O que o Krikor disse (palavras ou trecho de uma frase)">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ex.: garfo de cavalo, mate do pastor, desenvolver as peças"
            className={ESTILO_CONTROLE}
          />
        </Campo>
        <Campo rotulo="Temporada">
          <select value={temporada} onChange={(e) => setTemporada(e.target.value)} className={ESTILO_CONTROLE}>
            <option value="">Todas</option>
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>
                Temporada {n}
              </option>
            ))}
          </select>
        </Campo>
        <button
          type="submit"
          className="rounded-lg bg-destaque px-6 py-2 font-semibold text-sobre-destaque hover:brightness-110"
        >
          Buscar
        </button>
      </form>
      <label className="mt-3 flex items-center gap-2 text-sm text-suave">
        <input type="checkbox" checked={exata} onChange={(e) => setExata(e.target.checked)} />
        Frase exata (as palavras juntas e nessa ordem)
      </label>
      <p className="mt-2 text-sm text-suave">
        Na primeira busca o navegador baixa as falas (cerca de 7 MB comprimidas para todas as
        temporadas, menos se escolher uma). Depois disso as buscas são instantâneas e funcionam offline.
      </p>

      <div aria-live="polite" className="mt-6">
        {estado === "carregando" && <p className="text-suave">{progresso || "Buscando…"}</p>}
        {estado === "erro" && (
          <p className="text-derrota">Não consegui baixar as falas agora. Verifique a conexão e tente de novo.</p>
        )}
        {estado === "pronto" && (
          <p className="text-sm text-suave">
            <strong className="text-foreground">{totalDeTrechos}</strong> trechos em{" "}
            <strong className="text-foreground">{resultados.length}</strong> episódios para “{buscado}”.
          </p>
        )}
      </div>

      {estado === "pronto" && resultados.length === 0 && (
        <p className="mt-4 rounded-xl border border-borda p-6 text-suave">
          Nada encontrado. As legendas são automáticas, então a grafia pode variar: tente menos
          palavras ou uma forma diferente da palavra.
        </p>
      )}

      <ol className="mt-4 space-y-4">
        {resultados.slice(0, limite).map(({ ep, achados }) => (
          <li key={ep.id} className="cartao p-5">
            <h2 className="font-display text-xl font-semibold">
              <span className="text-destaque">
                T{ep.t} · Ep {ep.e}
              </span>{" "}
              {ep.rs ? (
                <Link href={`/temporada/${ep.t}/episodio/${ep.e}/`} className="hover:underline">
                  {ep.ti}
                </Link>
              ) : (
                ep.ti
              )}
            </h2>
            <ul className="mt-3 space-y-3">
              {achados.slice(0, MAX_TRECHOS_POR_EPISODIO).map((a) => (
                <li key={a.segundos} className="flex gap-3 text-sm">
                  <a
                    href={linkNoMinuto(`https://www.youtube.com/watch?v=${ep.id}`, a.segundos)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir o vídeo neste minuto"
                    className="mt-0.5 h-6 shrink-0 rounded-md bg-destaque/15 px-2 font-mono text-xs leading-6 text-destaque hover:bg-destaque/25"
                  >
                    ▶ {formatarTempo(a.segundos)}
                  </a>
                  <p className="text-suave">
                    {partirParaDestaque(recortar(a.texto, padrao), padrao).map((parte, i) =>
                      parte.destaque ? (
                        <mark key={i} className="rounded bg-destaque/25 px-0.5 text-foreground">
                          {parte.texto}
                        </mark>
                      ) : (
                        <span key={i}>{parte.texto}</span>
                      ),
                    )}
                  </p>
                </li>
              ))}
            </ul>
            {achados.length > MAX_TRECHOS_POR_EPISODIO && (
              <p className="mt-3 text-xs text-suave">
                + {achados.length - MAX_TRECHOS_POR_EPISODIO} trechos neste episódio
              </p>
            )}
          </li>
        ))}
      </ol>

      {resultados.length > limite && (
        <button
          type="button"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
          className="mt-6 w-full rounded-xl border border-borda py-3 text-sm hover:border-destaque"
        >
          Mostrar mais ({resultados.length - limite} episódios)
        </button>
      )}
    </section>
  );
}
