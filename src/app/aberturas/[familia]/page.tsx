import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BarraDoPlacar } from "@/components/BarraDoPlacar";
import { Ficha } from "@/components/Ficha";
import { LinhaDeEdicao } from "@/components/LinhaDeEdicao";
import { TabuleiroDeAbertura } from "@/components/TabuleiroDeAbertura";
import { TabelaDeSistemas } from "@/components/TabelaDeSistemas";
import { TabelaDeVariacoes, TituloDasPartidas, VariacoesDaFamilia } from "@/components/VariacoesDaFamilia";
import { imagemDaAbertura } from "@/lib/enderecos";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { plural } from "@/lib/placar";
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
    openGraph: e && { locale: "pt_BR", type: "website", images: [imagemDaAbertura(familia, e.familia.nome)] },
  };
}

export default async function PaginaDaFamilia(props: PageProps<"/aberturas/[familia]">) {
  const { familia } = await props.params;
  const e = acharFamilia(familia);
  if (!e) notFound();

  const { placar, aproveitamento, variacoes, grupos } = e;
  const temSistemas = grupos.length > 0;
  const linhas = linhasDaFamilia(familia);
  return (
    <>
      <LinhaDeEdicao esquerda="Guia SleepReRun · Caderno de aberturas" direita="Edição especial · 7 temporadas" />
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <div>
          <Link href="/aberturas/" className="relative z-10 inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-suave uppercase hover:text-foreground">
            ← Todas as aberturas
          </Link>
          <h1 className="mt-1 font-display text-[clamp(3rem,8vw,7rem)] leading-[0.85] uppercase">{e.familia.nome}</h1>
        </div>
        <div>
          <dl className="font-mono">
            <Ficha rotulo="Partidas" valor={String(e.partidas.length)} />
            {placar.total > 0 && <Ficha resultado rotulo="Placar" valor={`${placar.vitorias}V ${placar.empates}E ${placar.derrotas}D`} />}
            {aproveitamento !== null && <Ficha resultado rotulo="Aproveitamento" valor={`${aproveitamento}%`} />}
            {variacoes[0] && <Ficha rotulo="Mais frequente" valor={variacoes[0].nome} />}
          </dl>
          <div className="mt-4">
            <BarraDoPlacar placar={placar} />
          </div>
        </div>
      </header>

      {linhas.length > 0 && <TabuleiroDeAbertura linhas={linhas} />}

      <h2 className="mt-16 font-display text-3xl uppercase sm:text-4xl">{temSistemas ? "Sistemas e variações" : "Variações mais frequentes"}</h2>
      <p className="mt-1 text-sm text-suave">
        {temSistemas
          ? "Clique num sistema para ver só as partidas dele, ou no peão para abrir as variações. As cores são as do Krikor."
          : "Clique numa variação para ver só as partidas dela."}
      </p>
      <Suspense
        fallback={
          <>
            {temSistemas ? <TabelaDeSistemas grupos={grupos} /> : <TabelaDeVariacoes variacoes={variacoes} />}
            <TituloDasPartidas temTabuleiro={linhas.length > 0} />
          </>
        }
      >
        <VariacoesDaFamilia variacoes={variacoes} grupos={grupos} itens={e.partidas.map(paraItemDaBusca)} familia={e.familia} temTabuleiro={linhas.length > 0} />
      </Suspense>
    </>
  );
}
