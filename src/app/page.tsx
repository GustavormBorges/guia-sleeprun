import Link from "next/link";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { CaixaDeBusca } from "@/components/CaixaDeBusca";
import { ComeceAqui } from "@/components/ComeceAqui";
import { carregarTemporadas, contarVideos } from "@/lib/dados";
import { estatisticasPorFamilia, resumoDaSerie, todasAsPartidas } from "@/lib/indice";

function Numero({ valor, rotulo, nota }: { valor: string; rotulo: string; nota?: string }) {
  return (
    <div>
      <dd className="font-display text-3xl font-semibold text-destaque sm:text-4xl">{valor}</dd>
      <dt className="mt-1 text-sm text-suave">{rotulo}</dt>
      {nota && <dd className="mt-1 text-xs text-suave">{nota}</dd>}
    </div>
  );
}

export default function Home() {
  const temporadas = carregarTemporadas();
  const partidas = todasAsPartidas();
  const serie = resumoDaSerie(partidas);
  const familias = estatisticasPorFamilia(partidas);
  const episodios = temporadas.reduce((soma, t) => soma + contarVideos(t.episodios), 0);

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
          nota={`Pontos do Krikor nas ${serie.placar.total} partidas com resultado: vitória vale 1, empate vale meio.`}
        />
      </dl>

      <section className="mt-14" aria-labelledby="comece">
        <h2 id="comece" className="font-display text-3xl font-semibold">
          Comece por aqui
        </h2>
        <ComeceAqui />
      </section>

      <section className="mt-14" aria-labelledby="temporadas">
        <h2 id="temporadas" className="font-display text-3xl font-semibold">
          Temporadas
        </h2>
        <p className="mt-2 text-suave">Escolha uma temporada para ver os episódios, as partidas e os resumos.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {temporadas.map((t) => {
            const maisEnfrentada = estatisticasPorFamilia(
              partidas.filter((p) => p.temporada === t.numero),
            )[0];
            return (
              <li key={t.numero}>
                <Link href={`/temporada/${t.numero}/`} className="cartao block h-full p-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-2xl font-semibold">Temporada {t.numero}</h3>
                    <span className="text-sm text-suave">{contarVideos(t.episodios)} vídeos</span>
                  </div>
                  <p className="mt-1 text-base text-foreground/80">
                    {t.primeiraData} a {t.ultimaData}
                  </p>
                  <p className="mt-4 text-base text-foreground/80">
                    Rating <span className="text-foreground">{t.ratingMin}–{t.ratingMax}</span> ·{" "}
                    {t.totalPartidas} partidas
                  </p>
                  <p className="mt-1 text-sm text-suave tabular-nums">
                    Pico {t.ratingMax ?? "–"}
                    {maisEnfrentada &&
                      ` · ${maisEnfrentada.familia.nome} ${maisEnfrentada.partidas.length}×`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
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
        <p className="mt-2 text-sm text-suave">
          Barra = resultados do Krikor: <span className="text-vitoria">verde vitórias</span>, cinza
          empates, <span className="text-derrota">vermelho derrotas</span>. O % é o aproveitamento.
        </p>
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
