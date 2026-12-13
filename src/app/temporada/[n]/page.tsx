import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { ListaEpisodios } from "@/components/ListaEpisodios";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, contarVideos, faixaDeRating } from "@/lib/dados";
import { descreverPlacar, placar } from "@/lib/placar";

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPORADAS.map((n) => ({ n: String(n) }));
}

export async function generateMetadata(
  props: PageProps<"/temporada/[n]">,
): Promise<Metadata> {
  const { n } = await props.params;
  return { title: `Temporada ${n}` };
}

export default async function PaginaTemporada(props: PageProps<"/temporada/[n]">) {
  const { n } = await props.params;
  const numero = Number(n);
  if (!(TEMPORADAS as readonly number[]).includes(numero)) notFound();

  const temporada = carregarTemporada(numero);
  const anterior = numero > 1 ? numero - 1 : null;
  const proxima = numero < TEMPORADAS.length ? numero + 1 : null;
  const todas = temporada.episodios.flatMap((ep) => ep.partidas);
  const pl = placar(todas);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {/* key: ao trocar de temporada o menu volta fechado. */}
        <details key={numero} className="group relative">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg [&::-webkit-details-marker]:hidden">
            <h1 className="font-display text-4xl font-semibold">Temporada {numero}</h1>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-destaque transition-transform group-open:rotate-180 motion-reduce:transition-none"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
            <span className="sr-only">(trocar de temporada)</span>
          </summary>
          <ul className="absolute left-0 z-10 mt-2 w-56 rounded-xl border border-borda bg-card p-2 shadow-lg">
            {TEMPORADAS.map((t) => (
              <li key={t}>
                <Link
                  href={`/temporada/${t}/`}
                  aria-current={t === numero ? "page" : undefined}
                  className="block rounded-lg px-3 py-2 hover:bg-card-alto aria-[current=page]:font-semibold aria-[current=page]:text-destaque"
                >
                  Temporada {t}
                  {t === numero && " (atual)"}
                </Link>
              </li>
            ))}
          </ul>
        </details>
        <Link href="/temporada/" className="text-sm text-suave hover:text-foreground">
          ← Todas as temporadas
        </Link>
      </header>
      <div className="mt-4 space-y-1 text-suave sm:mt-6">
        <p>
          {temporada.totalPartidas} partidas em {contarVideos(temporada.episodios)} vídeos, de{" "}
          {temporada.primeiraData} a {temporada.ultimaData}. Rating do Krikor de{" "}
          {temporada.ratingMin} a {temporada.ratingMax}.
        </p>
        {pl.total > 0 && <p>{descreverPlacar(pl)}.</p>}
      </div>
      <div className="mt-6 max-w-md sm:mt-8">
        <BarraDoPlacar placar={pl} />
      </div>

      <ListaEpisodios
        temporada={numero}
        episodios={temporada.episodios.map((ep) => ({
          numero: ep.numero,
          linkVideo: ep.linkVideo,
          partidas: ep.partidas,
          titulo: ep.conteudo?.titulo,
          temResumo: temResumo(ep.conteudo),
          foraDaSerie: ep.conteudo?.foraDaSerie ?? false,
          faixaRating: faixaDeRating(ep),
        }))}
      />

      <nav className="mt-10 flex justify-between text-sm" aria-label="Temporadas">
        {anterior ? (
          <Link href={`/temporada/${anterior}/`} className="text-destaque underline">
            ← Temporada {anterior}
          </Link>
        ) : (
          <span />
        )}
        {proxima ? (
          <Link href={`/temporada/${proxima}/`} className="text-destaque underline">
            Temporada {proxima} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
