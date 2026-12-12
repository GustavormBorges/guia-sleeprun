import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { BuscaGeral } from "@/components/BuscaGeral";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "@/lib/indice";

export const dynamicParams = false;

export function generateStaticParams() {
  return estatisticasPorFamilia(todasAsPartidas()).map((e) => ({ familia: e.familia.slug }));
}

function acharFamilia(slug: string) {
  return estatisticasPorFamilia(todasAsPartidas()).find((e) => e.familia.slug === slug);
}

export async function generateMetadata(
  props: PageProps<"/aberturas/[familia]">,
): Promise<Metadata> {
  const { familia } = await props.params;
  const e = acharFamilia(familia);
  return {
    title: e?.familia.nome ?? "Aberturas",
    description: e ? `${e.partidas.length} partidas do GM Krikor na família ${e.familia.nome}.` : undefined,
  };
}

export default async function PaginaDaFamilia(props: PageProps<"/aberturas/[familia]">) {
  const { familia } = await props.params;
  const e = acharFamilia(familia);
  if (!e) notFound();

  const { placar, aproveitamento, variacoes } = e;
  return (
    <>
      <Link href="/aberturas/" className="text-sm text-suave hover:text-foreground">
        ← Todas as aberturas
      </Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">{e.familia.nome}</h1>
      <p className="mt-3 text-suave">
        {e.partidas.length} partidas
        {aproveitamento !== null && (
          <>
            {" "}
            · {placar.vitorias} vitórias, {placar.empates} empates e {placar.derrotas} derrotas
            (aproveitamento de {aproveitamento}%)
          </>
        )}
      </p>
      <div className="mt-3 max-w-md">
        <BarraDoPlacar placar={placar} />
      </div>

      <h2 className="mt-10 font-display text-2xl font-semibold">Variações mais frequentes</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="text-suave">
            <tr>
              <th className="py-2 pr-3 font-normal">Abertura</th>
              <th className="py-2 pr-3 font-normal">Partidas</th>
              <th className="py-2 font-normal">V · E · D</th>
            </tr>
          </thead>
          <tbody>
            {variacoes.slice(0, 12).map((v) => (
              <tr key={v.nome} className="border-t border-borda">
                <td className="py-2 pr-3">{v.nome}</td>
                <td className="py-2 pr-3">{v.partidas}</td>
                <td className="py-2 whitespace-nowrap">
                  {v.placar.total === 0 ? (
                    "–"
                  ) : (
                    <>
                      <span className="text-vitoria">{v.placar.vitorias}</span> ·{" "}
                      <span className="text-empate">{v.placar.empates}</span> ·{" "}
                      <span className="text-derrota">{v.placar.derrotas}</span>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 font-display text-2xl font-semibold">Todas as partidas</h2>
      <div className="mt-4">
        <Suspense fallback={null}>
          <BuscaGeral itens={e.partidas.map(paraItemDaBusca)} familias={[e.familia]} ocultarFamilia />
        </Suspense>
      </div>
    </>
  );
}
