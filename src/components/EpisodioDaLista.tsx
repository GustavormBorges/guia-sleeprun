import Link from "next/link";
import type { CSSProperties } from "react";
import type { Episodio } from "@/lib/dados";
import { CabecalhoDoVideo } from "./CabecalhoDoVideo";
import { TabelaPartidas } from "./TabelaPartidas";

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

type Props = { temporada: number; ep: EpisodioNaLista; digitos: number; visto: boolean };

/** Um vídeo da página de temporada, com as partidas que os filtros deixaram. */
export function EpisodioDaLista({ temporada, ep, digitos, visto }: Props) {
  const semVideo = ep.linkVideo === "";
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
}
