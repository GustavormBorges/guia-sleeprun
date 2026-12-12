import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { ListaEpisodios } from "@/components/ListaEpisodios";
import { Sparkline } from "@/components/Sparkline";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";
import { placar } from "@/lib/resultados";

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
  const ratings = todas.map((p) => p.ratingKrikor).filter((r): r is number => r !== null);

  return (
    <>
      <Link href="/" className="text-sm text-suave hover:text-foreground">
        ← Todas as temporadas
      </Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">Temporada {numero}</h1>
      <p className="mt-2 text-suave">
        {temporada.totalPartidas} partidas em {temporada.episodios.length} vídeos, de{" "}
        {temporada.primeiraData} a {temporada.ultimaData}. Rating do Krikor de{" "}
        {temporada.ratingMin} a {temporada.ratingMax}
        {pl.total > 0 && (
          <>
            ; {pl.vitorias} vitórias, {pl.empates} empates e {pl.derrotas} derrotas
          </>
        )}
        .
      </p>
      <div className="mt-4 grid max-w-xl items-center gap-4 sm:grid-cols-2">
        <Sparkline valores={ratings} rotulo={`Rating do Krikor ao longo da temporada ${numero}`} />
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
