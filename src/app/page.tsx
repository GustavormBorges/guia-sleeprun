import { CaixaDeBusca } from "@/components/CaixaDeBusca";
import { ComeceAqui } from "@/components/ComeceAqui";
import { carregarTemporadas, contarVideos } from "@/lib/dados";
import { estatisticasPorFamilia, todasAsPartidas } from "@/lib/indice";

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
  const familias = estatisticasPorFamilia(partidas);
  const episodios = temporadas.reduce((soma, t) => soma + contarVideos(t.episodios), 0);

  return (
    <>
      <section className="relative -mx-4 -mt-10 overflow-hidden px-4 pt-16 pb-12">
        <div className="tabuleiro absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <p className="text-sm font-medium tracking-widest text-destaque uppercase">
            SleepReRun · GM Krikor Mekhitarian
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

      <dl className="grid grid-cols-3 gap-6 border-y border-borda py-8">
        <Numero valor={String(partidas.length)} rotulo="partidas" />
        <Numero valor={String(episodios)} rotulo="vídeos" />
        <Numero valor={String(familias.length)} rotulo="famílias de abertura" />
      </dl>

      <section className="mt-14" aria-labelledby="comece">
        <h2 id="comece" className="font-display text-3xl font-semibold">
          Comece por aqui
        </h2>
        <ComeceAqui />
      </section>

    </>
  );
}
