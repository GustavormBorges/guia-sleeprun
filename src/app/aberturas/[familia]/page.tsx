import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComoEstudar, DadosEstruturados } from "@/components/ComoEstudar";
import { EstudoDaAbertura } from "@/components/EstudoDaAbertura";
import { FaixaDeNumeros } from "@/components/FaixaDeNumeros";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { TituloDePagina } from "@/components/TituloDePagina";
import { canonico, imagemDaAbertura } from "@/lib/enderecos";
import { formacoesDaAbertura } from "@/lib/formacoes";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { resumoDaAbertura } from "@/lib/resumoDaAbertura";
import { textoDaFamilia } from "@/lib/textoDaAbertura";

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
  if (!e) return {};
  const texto = textoDaFamilia(familia, e.partidas);
  // Sem apresentação ("Outras aberturas"), a página é só um apanhado: fora do Google.
  if (!texto) return { title: e.familia.nome, robots: { index: false } };
  const alternates = canonico(`/aberturas/${familia}/`);
  return {
    title: texto.titulo,
    description: texto.descricao,
    alternates,
    openGraph: { locale: "pt_BR", type: "website", siteName: "Guia SleepReRun", url: alternates.canonical, images: [imagemDaAbertura(familia, e.familia.nome)] },
  };
}

export default async function PaginaDaFamilia(props: PageProps<"/aberturas/[familia]">) {
  const { familia } = await props.params;
  const e = acharFamilia(familia);
  if (!e) notFound();

  const { variacoes, grupos } = e;
  const resumo = resumoDaAbertura(e.partidas);
  const texto = textoDaFamilia(familia, e.partidas);
  return (
    <>
      <TituloDePagina titulo={e.familia.nome} voltar={{ href: "/aberturas/", rotulo: "Todas as aberturas" }}>
        {texto && <p>{texto.sobre}</p>}
      </TituloDePagina>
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
      {texto && (
        <>
          <ComoEstudar texto={texto} familia={e} />
          <DadosEstruturados texto={texto} partidas={e.partidas.length} trilha={[["Aberturas", "/aberturas/"], [e.familia.nome, `/aberturas/${familia}/`]]} />
        </>
      )}
    </>
  );
}
