import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CapitulosDaAbertura } from "@/components/CapitulosDaAbertura";
import { LinhaDeEdicao } from "@/components/LinhaDeEdicao";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { TabuleiroDeAbertura } from "@/components/TabuleiroDeAbertura";
import { TituloDasPartidas, VariacoesDaFamilia } from "@/components/VariacoesDaFamilia";
import { imagemDaAbertura } from "@/lib/enderecos";
import { linhasDaFamilia } from "@/lib/linhasDeAbertura";
import { plural } from "@/lib/placar";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { resumoDaAbertura } from "@/lib/resumoDaAbertura";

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

  const { variacoes, grupos } = e;
  const linhas = linhasDaFamilia(familia);
  const resumo = resumoDaAbertura(e.partidas);
  const numeros = [
    ["Partidas", String(resumo.partidas)],
    ["Vídeo", resumo.horas],
    ["Rating", resumo.rating],
  ];
  return (
    <>
      <LinhaDeEdicao esquerda="Guia SleepReRun · Caderno de aberturas" />
      <header>
        <Link href="/aberturas/" className="relative z-10 inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-suave uppercase hover:text-foreground">
          ← Todas as aberturas
        </Link>
        <h1 className="mt-1 font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.9] uppercase">{e.familia.nome}</h1>
        <dl className="mt-5 grid grid-cols-3 border-y-4 border-double border-borda font-mono lg:grid-cols-[repeat(3,1fr)_2fr]">
          {numeros.map(([rotulo, valor]) => (
            <div key={rotulo} className="border-r border-borda py-3 pr-2 pl-3 first:pl-0 max-lg:last-of-type:border-r-0">
              <dt className="text-[11px] tracking-widest text-suave uppercase">{rotulo}</dt>
              <dd className="mt-1 text-base sm:text-2xl">{valor}</dd>
            </div>
          ))}
          <div className="col-span-3 py-3 max-lg:border-t max-lg:border-borda lg:col-span-1 lg:pl-3">
            <dt className="text-[11px] tracking-widest text-suave uppercase">Já estudou</dt>
            <dd className="mt-2">
              <ProgressoDaAbertura ids={resumo.ids} />
            </dd>
          </div>
        </dl>
      </header>

      {/* O tabuleiro é a âncora: no computador fica parado ao lado enquanto capítulos e episódios rolam. */}
      <div className={`mt-8 grid gap-10 ${linhas.length > 0 ? "lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-12" : ""}`}>
        {linhas.length > 0 && (
          <div className="lg:sticky lg:top-24 lg:self-start">
            <TabuleiroDeAbertura linhas={linhas} />
          </div>
        )}
        <div className="min-w-0">
          <Suspense
            fallback={
              <>
                <CapitulosDaAbertura grupos={grupos} variacoes={variacoes} />
                <TituloDasPartidas />
              </>
            }
          >
            <VariacoesDaFamilia variacoes={variacoes} grupos={grupos} itens={e.partidas.map(paraItemDaBusca)} familia={e.familia} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
