import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListaEpisodios } from "@/components/ListaEpisodios";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPORADAS.map((n) => ({ n: String(n) }));
}

export async function generateMetadata(
  props: PageProps<"/temporada/[n]">,
): Promise<Metadata> {
  const { n } = await props.params;
  return { title: `Temporada ${n} | Guia SleepRun` };
}

export default async function PaginaTemporada(props: PageProps<"/temporada/[n]">) {
  const { n } = await props.params;
  const numero = Number(n);
  if (!(TEMPORADAS as readonly number[]).includes(numero)) notFound();

  const temporada = carregarTemporada(numero);
  const anterior = numero > 1 ? numero - 1 : null;
  const proxima = numero < TEMPORADAS.length ? numero + 1 : null;

  return (
    <>
      <Link href="/" className="text-sm text-suave hover:text-foreground">
        ← Todas as temporadas
      </Link>
      <h1 className="mt-2 text-3xl font-bold">Temporada {numero}</h1>
      <p className="mt-2 text-suave">
        {temporada.totalPartidas} partidas em {temporada.episodios.length} vídeos, de{" "}
        {temporada.primeiraData} a {temporada.ultimaData}. Rating do Krikor de{" "}
        {temporada.ratingMin} a {temporada.ratingMax}.
      </p>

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
