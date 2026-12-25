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
 * O episódio em qualquer lista do site: número e título; embaixo, rating, data e as partidas.
 * `comTemporada` acrescenta "T3" onde a lista mistura temporadas.
 */
export function EpisodioDaLista({ video: v, comTemporada }: { video: VideoDaLista; comTemporada: boolean }) {
  const vistos = useVistos();
  const semVideo = v.linkVideo === "";
  const visto = !semVideo && v.partidas.length === v.total && v.partidas.every((p) => vistos.has(chaveDaPartida(p.linkPartida)));
  const dados = (
    <span className="inline-flex flex-wrap gap-x-3 font-meta text-[13px] text-suave">
      {visto && v.total > 1 && <span className="text-destaque">✓ Visto</span>}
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
    </span>
  );
  // Com uma partida só, rating e data vão na linha dela: título e mais uma linha.
  const uma = v.partidas.length === 1;
  return (
    <li id={semVideo || comTemporada ? undefined : `episodio-${v.numero}`} className="grid scroll-mt-24 grid-cols-[2rem_1fr] gap-x-2 py-3.5 sm:gap-x-4">
      <span className="pt-1 font-mono text-sm text-suave">{v.foraDaSerie || semVideo ? "—" : String(v.numero).padStart(3, "0")}</span>
      <h3 className={`min-w-0 font-display text-lg leading-snug sm:text-xl ${visto ? "opacity-70" : ""}`}>
        <Titulo video={v} />
      </h3>
      {!uma && <p className="col-start-2">{dados}</p>}
      <ul className="col-start-2 max-sm:col-span-2 max-sm:col-start-1">
        {v.partidas.map((p) => (
          <LinhaDePartida key={p.linkPartida} partida={p} detalhe={uma ? dados : undefined} />
        ))}
      </ul>
    </li>
  );
}
