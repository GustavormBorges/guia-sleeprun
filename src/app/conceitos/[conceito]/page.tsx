import type { Metadata } from "next";
import Link from "next/link";
import { ListaDeItens } from "@/components/ListaDeVideos";
import { Peao } from "@/components/Peao";
import { TituloDePagina } from "@/components/TituloDePagina";
import { notFound } from "next/navigation";
import { CONCEITOS, FAIXAS, acharConceito } from "@/lib/conceitos";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { chaveDoEpisodio, indiceDeConceitos, type EpisodioDoConceito, type Licao as LicaoDaFaixa } from "@/lib/indiceDeConceitos";
import { canonico } from "@/lib/enderecos";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONCEITOS.map((c) => ({ conceito: c.slug }));
}

export async function generateMetadata(props: PageProps<"/conceitos/[conceito]">): Promise<Metadata> {
  const c = acharConceito((await props.params).conceito);
  return { title: c ? `${c.nome}: o que o Krikor ensina` : "Conceitos", description: c?.resumo, alternates: c && canonico(`/conceitos/${c.slug}/`) };
}

const href = (e: { temporada: number; episodio: number }) => `/temporada/${e.temporada}/episodio/${e.episodio}/`;
const rotulo = (e: { temporada: number; episodio: number }) => `T${e.temporada} · Ep ${e.episodio}`;

/** As partidas dos episódios dados, para a lista de episódios do site. */
function partidasDe(episodios: EpisodioDoConceito[]) {
  const chaves = new Set(episodios.map(chaveDoEpisodio));
  return todasAsPartidas().filter((p) => chaves.has(chaveDoEpisodio(p))).map(paraItemDaBusca);
}

/** Lições abertas em cada faixa; as outras ficam com a lista de episódios, recolhidas. */
const A_VISTA = 3;

function Licao({ l }: { l: LicaoDaFaixa }) {
  return (
    <li className="border-b border-borda py-3">
      <p>{l.texto}</p>
      <p className="font-meta text-sm text-suave">
        <Link href={href(l)} className="-my-1 inline-flex min-h-11 items-center underline decoration-suave/40 underline-offset-4 hover:text-foreground">
          {rotulo(l)}
        </Link>{" "}
        · {l.titulo} · rating {l.rating}
      </p>
    </li>
  );
}

export default async function PaginaDoConceito(props: PageProps<"/conceitos/[conceito]">) {
  const conceito = acharConceito((await props.params).conceito);
  if (!conceito) notFound();
  const porFaixa = indiceDeConceitos().get(conceito.slug);

  return (
    <>
      <TituloDePagina caderno="conceitos" titulo={conceito.nome} voltar={{ href: "/conceitos/", rotulo: "Todos os conceitos" }}>
        <p>{conceito.resumo}</p>
      </TituloDePagina>
      <nav aria-label="Faixas de rating" className="mt-5 flex flex-wrap gap-x-6 border-b border-borda">
        {FAIXAS.map((f) => (
          <a
            key={f.id}
            href={`#faixa-${f.id}`}
            className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground"
          >
            {f.nome} · {porFaixa?.get(f.id)?.episodios.length ?? 0}
          </a>
        ))}
      </nav>
      {FAIXAS.map((f) => {
        const dados = porFaixa?.get(f.id);
        return (
          <section key={f.id} id={`faixa-${f.id}`} className="mt-12 scroll-mt-24" aria-labelledby={`titulo-${f.id}`}>
            <h2 id={`titulo-${f.id}`} className="font-display text-2xl">
              Rating {f.nome}
            </h2>
            <p className="mt-1 text-suave">{f.resumo}</p>
            {!dados || dados.episodios.length === 0 ? (
              <p className="mt-4 text-suave">Nenhum episódio desta faixa trata disso com destaque.</p>
            ) : (
              <>
                <h3 className="sr-only">Lições em destaque</h3>
                <ul className="mt-3 border-t border-borda">
                  {dados.destaques.slice(0, A_VISTA).map((l) => <Licao key={l.temporada + l.texto} l={l} />)}
                </ul>
                <details className="group/recolhido mt-1" data-sem-revelar>
                  <summary className="linha-clicavel flex min-h-11 cursor-pointer items-center border-b border-borda font-meta text-sm text-suave hover:text-foreground">
                    <h3>
                      <Peao />{" "}
                      {dados.destaques.length > A_VISTA && `Mais ${dados.destaques.length - A_VISTA} lições e os `}
                      {dados.episodios.length} episódios da faixa
                    </h3>
                  </summary>
                  {dados.destaques.length > A_VISTA && (
                    <ul>
                      {dados.destaques.slice(A_VISTA).map((l) => <Licao key={l.temporada + l.texto} l={l} />)}
                    </ul>
                  )}
                  <ListaDeItens itens={partidasDe(dados.episodios)} />
                </details>
              </>
            )}
          </section>
        );
      })}
    </>
  );
}
