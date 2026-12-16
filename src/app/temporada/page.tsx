import type { Metadata } from "next";
import Link from "next/link";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { TituloDePagina } from "@/components/TituloDePagina";
import { montarCapitulos } from "@/lib/capitulos";
import { montarSplits } from "@/lib/splits";
import { formatarTimer } from "@/lib/timer";

export const metadata: Metadata = {
  title: "Temporadas",
  description: "As 7 temporadas do SleepReRun do GM Krikor, com período, faixa de rating e número de partidas.",
};

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <span className="block">
      <span className="block text-[11px] tracking-widest text-suave uppercase">{rotulo}</span>
      <span className="block text-sm sm:text-base">{valor}</span>
    </span>
  );
}

export default function PaginaDeTemporadas() {
  const capitulos = montarCapitulos(montarSplits());
  return (
    <>
      <TituloDePagina caderno="temporadas" titulo="Temporadas">
        <p>As 7 runs do 400 a mais de 2000. Escolha uma para ver os episódios, as partidas e os resumos.</p>
      </TituloDePagina>
      <ol className="mt-12 border-t border-borda">
        {capitulos.map((c) => (
          <li key={c.temporada} data-revela>
            <Link
              href={`/temporada/${c.temporada}/`}
              className="linha-clicavel group grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 border-b border-borda py-6 transition-colors hover:bg-card-alto sm:grid-cols-[auto_auto_1fr_auto]"
            >
              <span className="font-display text-[clamp(3.5rem,8vw,6rem)] leading-[0.8] uppercase transition-colors group-hover:text-destaque">
                T{c.temporada}
              </span>
              {c.posicao ? (
                <TabuleiroSvg posicao={c.posicao} className="hidden w-20 sm:block" />
              ) : (
                <span className="hidden sm:block" />
              )}
              <span className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-3 font-mono sm:col-span-1 lg:grid-cols-4">
                <Dado rotulo="Período" valor={`${c.primeiraData} → ${c.ultimaData}`} />
                <Dado rotulo="Tempo de vídeo" valor={formatarTimer(c.segundos)} />
                <Dado rotulo="Partidas" valor={`${c.partidas} em ${c.videos} vídeos`} />
                <Dado rotulo="Rating" valor={`${c.ratingMin} → ${c.ratingMax}`} />
              </span>
              <span
                aria-hidden="true"
                className="hidden font-display text-3xl transition-transform duration-300 group-hover:translate-x-1 group-hover:text-destaque sm:block"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
