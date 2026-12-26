import type { Metadata } from "next";
import Link from "next/link";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { TituloDePagina } from "@/components/TituloDePagina";
import { montarCapitulos } from "@/lib/capitulos";
import { montarSplits } from "@/lib/splits";
import { formatarTimer } from "@/lib/timer";
import { TEMPORADAS } from "@/lib/temporadas";
import { canonico } from "@/lib/enderecos";

export const metadata: Metadata = {
  title: "Temporadas",
  description: `As ${TEMPORADAS.length} temporadas do SleepReRun do GM Krikor, com período, faixa de rating e número de partidas.`,
  alternates: canonico("/temporada/"),
};

export default function PaginaDeTemporadas() {
  const capitulos = montarCapitulos(montarSplits());
  return (
    <>
      <TituloDePagina caderno="temporadas" titulo="Temporadas">
        <p>Sete subidas do 400 a mais de 2000, e a {TEMPORADAS.length}ª em andamento. Escolha uma para ver os episódios e os resumos.</p>
      </TituloDePagina>
      <ol className="mt-8 border-t border-borda">
        {capitulos.map((c) => (
          <li key={c.temporada} data-revela>
            <Link
              href={`/temporada/${c.temporada}/`}
              className="linha-clicavel group grid grid-cols-[3.5rem_1fr] items-center gap-x-5 border-b border-borda py-4 transition-colors hover:bg-card"
            >
              {c.posicao ? <TabuleiroSvg posicao={c.posicao} className="tabuleiro-quieto w-14" /> : <span />}
              <span className="grid gap-x-6 gap-y-1 lg:grid-cols-[12rem_1fr] lg:items-baseline">
                <span className="font-display text-xl group-hover:text-destaque">Temporada {c.temporada}</span>
                <span className="flex flex-wrap gap-x-6 gap-y-0.5 font-meta text-sm text-suave lg:grid lg:grid-cols-[12rem_7rem_6rem_1fr]">
                  <span className="text-foreground">
                    {c.partidas} partidas em {c.videos} vídeos
                  </span>
                  <span>
                    <span className="sr-only">Rating </span>
                    {c.ratingMin}–{c.ratingMax}
                  </span>
                  <span>
                    <span className="sr-only">Tempo de vídeo </span>
                    {formatarTimer(c.segundos)}
                  </span>
                  <span>
                    {c.primeiraData} a {c.ultimaData}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
