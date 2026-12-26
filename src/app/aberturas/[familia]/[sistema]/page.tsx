import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComoEstudar, DadosEstruturados } from "@/components/ComoEstudar";
import { FaixaDeNumeros } from "@/components/FaixaDeNumeros";
import { PRIMARIO } from "@/components/HeroSpeedrun";
import { ListaDeItens } from "@/components/ListaDeVideos";
import { ProgressoDaAbertura } from "@/components/ProgressoDaAbertura";
import { TabuleiroSvg } from "@/components/TabuleiroSvg";
import { TituloDePagina } from "@/components/TituloDePagina";
import { SISTEMAS_APRESENTADOS, caminhoDoSistema, sistemasComPagina } from "@/lib/apresentacoes";
import { canonico, imagemDaAbertura } from "@/lib/enderecos";
import { formacoesDosCapitulos } from "@/lib/formacoes";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { resumoDaAbertura } from "@/lib/resumoDaAbertura";
import { sistemaDaAbertura } from "@/lib/sistemas";
import { posicoesDosLances } from "@/lib/tabuleiro";
import { textoDaAbertura } from "@/lib/textoDaAbertura";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";

type Props = PageProps<"/aberturas/[familia]/[sistema]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SISTEMAS_APRESENTADOS).flatMap((familia) => sistemasComPagina(familia).map((sistema) => ({ familia, sistema })));
}

function achar(familia: string, sistema: string) {
  const e = estatisticasPorFamilia(todasAsPartidas()).find((x) => x.familia.slug === familia);
  const grupo = e?.grupos.find((g) => g.id === sistema);
  if (!e || !grupo || !sistemasComPagina(familia).includes(sistema)) return null;
  const partidas = e.partidas.filter((p) => sistemaDaAbertura(familia, p.aberturaLimpa)?.id === sistema);
  return { e, grupo, partidas, texto: textoDaAbertura(SISTEMAS_APRESENTADOS[familia][sistema], partidas) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { familia, sistema } = await props.params;
  const s = achar(familia, sistema);
  if (!s) return {};
  const alternates = canonico(caminhoDoSistema(familia, sistema));
  return {
    title: s.texto.titulo,
    description: s.texto.descricao,
    alternates,
    openGraph: { locale: "pt_BR", type: "website", siteName: "Guia SleepReRun", url: alternates.canonical, images: [imagemDaAbertura(familia, s.e.familia.nome)] },
  };
}

/** Um sistema com página própria: o que é, uma posição dele, as variações e todas as partidas. O estudo com tabuleiro fica na família. */
export default async function PaginaDoSistema(props: Props) {
  const { familia, sistema } = await props.params;
  const s = achar(familia, sistema);
  if (!s) notFound();
  const { e, grupo, partidas, texto } = s;
  const resumo = resumoDaAbertura(partidas);
  const nome = SISTEMAS_APRESENTADOS[familia][sistema].nome;
  const formacao = formacoesDosCapitulos(e).find((f) => f.formacao.id === `s:${sistema}`)?.formacao;
  const posicao = formacao && posicoesDosLances(formacao.lances, formacao.movimentos).at(-1);
  return (
    <>
      <TituloDePagina titulo={nome.charAt(0).toUpperCase() + nome.slice(1)} voltar={{ href: `/aberturas/${familia}/`, rotulo: e.familia.nome }}>
        <p>{texto.sobre}</p>
      </TituloDePagina>
      <FaixaDeNumeros
        numeros={[
          ["Partidas", resumo.partidas],
          ["Vídeo", resumo.horas],
          ["Rating", resumo.rating],
          ["Brancas", grupo.brancas],
          ["Pretas", grupo.pretas],
        ]}
      >
        <ProgressoDaAbertura ids={resumo.ids} />
      </FaixaDeNumeros>

      <div className="mt-6 grid gap-6 sm:grid-cols-[14rem_1fr] sm:gap-10">
        {posicao && (
          <figure>
            <TabuleiroSvg posicao={posicao} invertido={formacao.pretas} className="tabuleiro-quieto block w-full max-w-56" />
            <figcaption className="mt-2 text-sm text-suave">Uma posição tirada das partidas deste sistema.</figcaption>
          </figure>
        )}
        <div>
          <Link href={`/aberturas/${familia}/?sistema=${sistema}`} className={PRIMARIO}>
            Estudar no tabuleiro
          </Link>
          {grupo.variacoes.length > 1 && (
            <>
              <h2 className="mt-6 font-display text-xl">Variações nas partidas</h2>
              <ul className="mt-1 text-sm">
                {grupo.variacoes.map((v) => (
                  <li key={v.id} className="border-b border-borda">
                    <Link href={`/aberturas/${familia}/?v=${encodeURIComponent(v.id)}`} className="flex min-h-11 items-center justify-between gap-4 text-suave hover:text-foreground">
                      {lancesEmPortugues(v.nome)}
                      <span className="font-meta text-xs">{v.partidas}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <h2 className="mt-12 font-display text-2xl">Todas as partidas</h2>
      <ListaDeItens itens={partidas.map(paraItemDaBusca)} />
      <ComoEstudar texto={texto} familia={e} sistema={sistema} />
      <DadosEstruturados
        texto={texto}
        partidas={partidas.length}
        trilha={[
          ["Aberturas", "/aberturas/"],
          [e.familia.nome, `/aberturas/${familia}/`],
          [nome, caminhoDoSistema(familia, sistema)],
        ]}
      />
    </>
  );
}
