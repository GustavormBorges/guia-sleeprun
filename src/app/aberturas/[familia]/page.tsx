import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EstudoDaAbertura } from "@/components/EstudoDaAbertura";
import { FaixaDeNumeros } from "@/components/FaixaDeNumeros";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { TituloDePagina } from "@/components/TituloDePagina";
import { imagemDaAbertura } from "@/lib/enderecos";
import { formacoesDaAbertura } from "@/lib/formacoes";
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
  const resumo = resumoDaAbertura(e.partidas);
  return (
    <>
      <TituloDePagina titulo={e.familia.nome} voltar={{ href: "/aberturas/", rotulo: "Todas as aberturas" }} />
      <FaixaDeNumeros
        numeros={[
          ["Partidas", resumo.partidas],
          ["Vídeo", resumo.horas],
          ["Rating", resumo.rating],
        ]}
      >
        <ProgressoDaAbertura ids={resumo.ids} />
      </FaixaDeNumeros>

      <EstudoDaAbertura formacoes={formacoesDaAbertura(e)} variacoes={variacoes} grupos={grupos} itens={e.partidas.map(paraItemDaBusca)} familia={e.familia} />
    </>
  );
}
