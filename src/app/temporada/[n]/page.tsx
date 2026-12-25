import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CapaDaTemporada } from "@/components/CapaDaTemporada";
import { ListaEpisodios } from "@/components/ListaEpisodios";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, contarVideos, faixaDeRating } from "@/lib/dados";
import { imagemDaTemporada } from "@/lib/enderecos";
import { duracaoDaTemporada } from "@/lib/duracao";

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPORADAS.map((n) => ({ n: String(n) }));
}

export async function generateMetadata(
  props: PageProps<"/temporada/[n]">,
): Promise<Metadata> {
  const { n } = await props.params;
  const t = carregarTemporada(Number(n));
  const faixa = t.ratingMin !== null && t.ratingMax !== null ? `, do rating ${t.ratingMin} ao ${t.ratingMax}` : "";
  return {
    title: `Temporada ${n}`,
    description: `Temporada ${n} do SleepReRun do GM Krikor: ${t.totalPartidas} partidas em ${contarVideos(t.episodios)} vídeos${faixa}, com abertura, resultado e o minuto de cada partida no vídeo.`,
    openGraph: { locale: "pt_BR", type: "website", images: [imagemDaTemporada(Number(n))] },
  };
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
      <CapaDaTemporada temporada={temporada} segundos={duracaoDaTemporada(numero)} />

      {/* Troca de temporada como a faixa de splits do hero. */}
      <nav aria-label="Trocar de temporada" className="mt-10">
        <ul className="grid grid-cols-7 border-y border-borda font-mono text-sm">
          {TEMPORADAS.map((t) => (
            <li key={t} className="border-r border-borda last:border-r-0">
              <Link
                href={`/temporada/${t}/`}
                aria-current={t === numero ? "page" : undefined}
                className="flex min-h-11 items-center justify-center transition-colors hover:bg-card-alto aria-[current=page]:bg-destaque aria-[current=page]:text-sobre-destaque"
              >
                T{t}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ListaEpisodios
        temporada={numero}
        episodios={temporada.episodios.map((ep) => ({
          temporada: numero,
          numero: ep.numero,
          linkVideo: ep.linkVideo,
          partidas: ep.partidas,
          total: ep.partidas.length,
          data: ep.partidas[0]?.data ?? "",
          titulo: ep.conteudo?.titulo ?? "",
          temResumo: temResumo(ep.conteudo),
          foraDaSerie: ep.conteudo?.foraDaSerie ?? "",
          faixaRating: faixaDeRating(ep),
        }))}
      />

      <nav className="mt-16 flex justify-between border-t border-borda pt-6" aria-label="Temporadas">
        {anterior ? (
          <Link href={`/temporada/${anterior}/`} className="inline-flex min-h-11 items-center font-display text-2xl uppercase hover:text-destaque">
            ← Temporada {anterior}
          </Link>
        ) : (
          <span />
        )}
        {proxima ? (
          <Link href={`/temporada/${proxima}/`} className="inline-flex min-h-11 items-center font-display text-2xl uppercase hover:text-destaque">
            Temporada {proxima} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
