import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { TabuleiroDeAbertura } from "@/components/TabuleiroDeAbertura";
import { TabelaDeVariacoes, TituloDasPartidas, VariacoesDaFamilia } from "@/components/VariacoesDaFamilia";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { descreverPlacar, plural } from "@/lib/placar";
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
    description: e ? `${plural(e.partidas.length, "partida", "partidas")} do GM Krikor na família ${e.familia.nome}.` : undefined,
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
        {plural(e.partidas.length, "partida", "partidas")}
        {aproveitamento !== null && (
          <>
            {" "}
            · {descreverPlacar(placar)} (aproveitamento de {aproveitamento}%)
          </>
        )}
      </p>
      <div className="mt-3 max-w-md">
        <BarraDoPlacar placar={placar} />
      </div>

      {linhasDaFamilia(familia).length > 0 && <TabuleiroDeAbertura linhas={linhasDaFamilia(familia)} />}

      <h2 className="mt-10 font-display text-2xl font-semibold">Variações mais frequentes</h2>
      <p className="mt-1 text-sm text-suave">Clique numa variação para ver só as partidas dela.</p>
      <Suspense
        fallback={
          <>
            <TabelaDeVariacoes variacoes={variacoes} />
            <TituloDasPartidas />
          </>
        }
      >
        <VariacoesDaFamilia variacoes={variacoes} itens={e.partidas.map(paraItemDaBusca)} familia={e.familia} />
      </Suspense>
    </>
  );
}
