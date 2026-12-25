import Link from "next/link";
import type { VideoDaLista } from "@/lib/videosDaLista";
import { chaveDaPartida } from "@/lib/vistos";
import { LinhaDePartida } from "./LinhaDePartida";
import { useVistos } from "./useVistos";

/** O título leva ao resumo do episódio; sem resumo, abre o vídeo; sem vídeo, é só texto. */
function Titulo({ video: v }: { video: VideoDaLista }) {
  // O espaço em volta dá os 44 px de toque sem afastar as linhas.
  const estilo = "-my-2.5 inline-block py-2.5 transition-colors hover:text-destaque hover:underline";
  if (v.linkVideo === "") return <>Partidas sem vídeo na série</>;
  const texto = `${v.foraDaSerie ? `${v.foraDaSerie} · ` : ""}${v.titulo || `Vídeo ${v.numero}`}`;
  if (v.temResumo)
    return (
      <Link href={`/temporada/${v.temporada}/episodio/${v.numero}/`} className={estilo}>
        {texto}
      </Link>
    );
  return (
    <a href={v.linkVideo} target="_blank" rel="noopener noreferrer" className={estilo}>
      {texto}
    </a>
  );
}

/**
 * O episódio em qualquer lista do site: número, título, rating e data; embaixo, recuadas, as partidas.
 * `comTemporada` acrescenta "T3" onde a lista mistura temporadas.
 */
export function EpisodioDaLista({ video: v, comTemporada }: { video: VideoDaLista; comTemporada: boolean }) {
  const vistos = useVistos();
  const semVideo = v.linkVideo === "";
  const visto = !semVideo && v.partidas.length === v.total && v.partidas.every((p) => vistos.has(chaveDaPartida(p.linkPartida)));
  return (
    <li id={semVideo || comTemporada ? undefined : `episodio-${v.numero}`} className="scroll-mt-24 py-5">
      <div className="grid grid-cols-[3ch_1fr] items-baseline gap-x-4 gap-y-1 sm:grid-cols-[3ch_1fr_auto]">
        <span className="font-mono text-sm text-destaque">{v.foraDaSerie || semVideo ? "—" : String(v.numero).padStart(3, "0")}</span>
        <h3 className={`min-w-0 font-display text-xl leading-tight sm:text-2xl ${visto ? "opacity-55" : ""}`}>
          <Titulo video={v} />
        </h3>
        <p className="col-start-2 flex items-center gap-x-3 font-mono text-xs text-suave sm:col-start-auto sm:justify-end">
          {visto && <span className="text-destaque">✓ Visto</span>}
          {comTemporada && (
            <span>
              <span aria-hidden="true">T{v.temporada}</span>
              <span className="sr-only">Temporada {v.temporada}</span>
            </span>
          )}
          {!semVideo && v.faixaRating && (
            <span title="Rating do Krikor">
              <span className="sr-only">Rating do Krikor: </span>
              {v.faixaRating}
            </span>
          )}
          {!semVideo && v.data && <span>{v.data}</span>}
        </p>
      </div>
      <ul className="mt-3 divide-y divide-borda/60 font-sans sm:pl-[calc(3ch+1rem)]">
        {v.partidas.map((p) => (
          <LinhaDePartida key={p.linkPartida} partida={p} />
        ))}
      </ul>
    </li>
  );
}
