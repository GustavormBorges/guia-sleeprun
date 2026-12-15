import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { Ficha } from "@/components/Ficha";
import { ListaEpisodios } from "@/components/ListaEpisodios";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, contarVideos, faixaDeRating } from "@/lib/dados";
import { placar, plural } from "@/lib/placar";
import { duracaoDaTemporada } from "@/lib/splits";
import { formatarTimer } from "@/lib/timer";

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
      <header className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-16">
        <div>
          <Link href="/temporada/" className="font-mono text-xs tracking-widest text-suave uppercase hover:text-foreground">
            ← Todas as temporadas
          </Link>
          <h1 className="mt-4 font-display text-[clamp(6rem,22vw,14rem)] leading-[0.78] uppercase">
            <span className="sr-only">Temporada </span>
            <span aria-hidden="true">T</span>
            {numero}
            <span className="ml-3 align-top font-mono text-base font-normal tracking-widest text-suave">/ 7</span>
          </h1>
        </div>
        <div>
          <dl className="font-mono">
            <Ficha rotulo="Período" valor={`${temporada.primeiraData} → ${temporada.ultimaData}`} />
            <Ficha rotulo="Tempo de vídeo" valor={formatarTimer(duracaoDaTemporada(numero))} />
            <Ficha
              rotulo="Partidas"
              valor={`${plural(temporada.totalPartidas, "partida", "partidas")} em ${contarVideos(temporada.episodios)} vídeos`}
            />
            <Ficha rotulo="Rating" valor={`${temporada.ratingMin} → ${temporada.ratingMax}`} />
            {pl.total > 0 && <Ficha rotulo="Placar" valor={`${pl.vitorias}V ${pl.empates}E ${pl.derrotas}D`} />}
          </dl>
          <div className="mt-4">
            <BarraDoPlacar placar={pl} />
          </div>
        </div>
      </header>

      {/* Troca de temporada como a faixa de splits do hero. */}
      <nav aria-label="Trocar de temporada" className="mt-10">
        <ul className="grid grid-cols-7 border-y border-borda font-mono text-sm">
          {TEMPORADAS.map((t) => (
            <li key={t} className="border-r border-borda last:border-r-0">
              <Link
                href={`/temporada/${t}/`}
                aria-current={t === numero ? "page" : undefined}
                className="block py-2.5 text-center transition-colors hover:bg-card-alto aria-[current=page]:bg-destaque aria-[current=page]:text-sobre-destaque"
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
          numero: ep.numero,
          linkVideo: ep.linkVideo,
          partidas: ep.partidas,
          titulo: ep.conteudo?.titulo,
          temResumo: temResumo(ep.conteudo),
          foraDaSerie: ep.conteudo?.foraDaSerie ?? false,
          faixaRating: faixaDeRating(ep),
        }))}
      />

      <nav className="mt-16 flex justify-between border-t border-borda pt-6" aria-label="Temporadas">
        {anterior ? (
          <Link href={`/temporada/${anterior}/`} className="font-display text-2xl uppercase hover:text-destaque">
            ← Temporada {anterior}
          </Link>
        ) : (
          <span />
        )}
        {proxima ? (
          <Link href={`/temporada/${proxima}/`} className="font-display text-2xl uppercase hover:text-destaque">
            Temporada {proxima} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
