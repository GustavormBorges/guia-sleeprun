import Link from "next/link";
import { Suspense } from "react";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { CaixaDeBusca } from "@/components/CaixaDeBusca";
import { CurvaDeRating, EsperaDaCurva } from "@/components/CurvaDeRating";
import { CartoesDeTemporada } from "@/components/CartoesDeTemporada";
import { carregarTemporadas } from "@/lib/dados";
import { estatisticasPorFamilia, resumoDaSerie, todasAsPartidas } from "@/lib/indice";

function Numero({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div>
      <dd className="font-display text-3xl font-semibold text-destaque sm:text-4xl">{valor}</dd>
      <dt className="mt-1 text-sm text-suave">{rotulo}</dt>
    </div>
  );
}

export default function Home() {
  const temporadas = carregarTemporadas();
  const partidas = todasAsPartidas();
  const serie = resumoDaSerie(partidas);
  const familias = estatisticasPorFamilia(partidas);
  const episodios = temporadas.reduce((soma, t) => soma + t.episodios.length, 0);

  return (
    <>
      <section className="relative -mx-4 -mt-10 overflow-hidden px-4 pt-16 pb-12">
        <div className="tabuleiro absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <p className="text-sm font-medium tracking-widest text-destaque uppercase">
            SleepRun · GM Krikor Mekhitarian
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.05] font-semibold sm:text-6xl">
            Sete subidas do rating 400 a mais de 2000, partida por partida.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-suave">
            Todas as partidas das 7 temporadas da série, com o resultado, a abertura e o link do
            vídeo de cada uma, mais um resumo com as lições de cada episódio.
          </p>
          <div className="mt-8">
            <CaixaDeBusca sugestoes={familias.slice(0, 6).map((f) => f.familia.nome)} />
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-6 border-y border-borda py-8 sm:grid-cols-4">
        <Numero valor={String(serie.partidas)} rotulo="partidas" />
        <Numero valor={String(episodios)} rotulo="vídeos" />
        <Numero valor={String(familias.length)} rotulo="famílias de abertura" />
        <Numero
          valor={serie.aproveitamento === null ? "–" : `${serie.aproveitamento}%`}
          rotulo="de aproveitamento"
        />
      </dl>

      <section className="mt-14" aria-labelledby="curva">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="curva" className="font-display text-3xl font-semibold">
            Curva de rating
          </h2>
          <Link href="/curva/" className="text-sm text-destaque underline">
            Abrir em página inteira
          </Link>
        </div>
        <p className="mt-2 text-suave">Uma partida por ponto, com a cor do resultado e as faixas de rating ao fundo.</p>
        <div className="mt-6">
          <Suspense fallback={<EsperaDaCurva />}>
            <CurvaDeRating />
          </Suspense>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="temporadas">
        <h2 id="temporadas" className="font-display text-3xl font-semibold">
          Temporadas
        </h2>
        <p className="mt-2 text-suave">Toque numa temporada para ver a curva dela lá em cima.</p>
        <CartoesDeTemporada
          temporadas={temporadas.map((t) => ({
            numero: t.numero,
            videos: t.episodios.length,
            periodo: `${t.primeiraData} a ${t.ultimaData}`,
            ratingMin: t.ratingMin,
            ratingMax: t.ratingMax,
            partidas: t.totalPartidas,
          }))}
        />
      </section>

      <section className="mt-14" aria-labelledby="aberturas">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="aberturas" className="font-display text-3xl font-semibold">
            Aberturas mais enfrentadas
          </h2>
          <Link href="/aberturas/" className="text-sm text-destaque underline">
            Ver todas as famílias
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {familias.slice(0, 8).map(({ familia, partidas: lista, placar, aproveitamento }) => (
            <li key={familia.slug}>
              <Link href={`/aberturas/${familia.slug}/`} className="cartao block p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-medium">{familia.nome}</h3>
                  <span className="shrink-0 text-sm text-suave">
                    {lista.length} partidas
                    {aproveitamento !== null && ` · ${aproveitamento}%`}
                  </span>
                </div>
                <div className="mt-3">
                  <BarraDoPlacar placar={placar} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
