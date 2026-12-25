import type { Metadata } from "next";
import Link from "next/link";
import { ListaDeItens } from "@/components/ListaDeVideos";
import { TituloDePagina } from "@/components/TituloDePagina";
import { notFound } from "next/navigation";
import { CONCEITOS, FAIXAS, acharConceito } from "@/lib/conceitos";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { chaveDoEpisodio, indiceDeConceitos, type EpisodioDoConceito } from "@/lib/indiceDeConceitos";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONCEITOS.map((c) => ({ conceito: c.slug }));
}

export async function generateMetadata(props: PageProps<"/conceitos/[conceito]">): Promise<Metadata> {
  const c = acharConceito((await props.params).conceito);
  return { title: c ? `${c.nome}: o que o Krikor ensina` : "Conceitos", description: c?.resumo };
}

const href = (e: { temporada: number; episodio: number }) => `/temporada/${e.temporada}/episodio/${e.episodio}/`;
const rotulo = (e: { temporada: number; episodio: number }) => `T${e.temporada} · Ep ${e.episodio}`;

/** As partidas dos episódios dados, para a lista de episódios do site. */
function partidasDe(episodios: EpisodioDoConceito[]) {
  const chaves = new Set(episodios.map(chaveDoEpisodio));
  return todasAsPartidas().filter((p) => chaves.has(chaveDoEpisodio(p))).map(paraItemDaBusca);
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
      <nav aria-label="Faixas de rating" className="mt-10 grid grid-cols-2 border-y border-borda sm:grid-cols-4">
        {FAIXAS.map((f) => (
          <a
            key={f.id}
            href={`#faixa-${f.id}`}
            className="border-r border-b border-borda px-3 py-3.5 text-center font-mono text-xs text-suave transition-colors last:border-r-0 hover:bg-card-alto hover:text-foreground sm:border-b-0 sm:text-sm"
          >
            {f.nome} · {porFaixa?.get(f.id)?.episodios.length ?? 0}
          </a>
        ))}
      </nav>
      {FAIXAS.map((f) => {
        const dados = porFaixa?.get(f.id);
        return (
          <section key={f.id} id={`faixa-${f.id}`} className="mt-16 scroll-mt-24" aria-labelledby={`titulo-${f.id}`}>
            <h2 id={`titulo-${f.id}`} className="font-display text-3xl uppercase sm:text-4xl">
              Rating {f.nome}
            </h2>
            <p className="mt-1 text-suave">{f.resumo}</p>
            {!dados || dados.episodios.length === 0 ? (
              <p className="mt-4 text-suave">Nenhum episódio desta faixa trata disso com destaque.</p>
            ) : (
              <>
                <h3 className="mt-5 text-sm font-medium tracking-widest text-destaque uppercase">Lições em destaque</h3>
                <ul className="mt-3 border-t border-borda">
                  {dados.destaques.map((l) => (
                    <li key={`${l.temporada}-${l.episodio}-${l.texto.slice(0, 20)}`} className="border-b border-borda py-4">
                      <p>{l.texto}</p>
                      <p className="mt-2 font-mono text-xs text-suave">
                        <Link href={href(l)} className="-my-2.5 inline-block py-2.5 text-destaque underline decoration-destaque/40 underline-offset-2 hover:decoration-destaque">
                          {rotulo(l)}
                        </Link>{" "}
                        · {l.titulo} · rating {l.rating}
                      </p>
                    </li>
                  ))}
                </ul>
                <details className="mt-6">
                  <summary className="linha-clicavel flex min-h-11 cursor-pointer items-center border-b border-borda text-sm font-medium tracking-widest text-destaque uppercase">
                    <h3>
                      <span aria-hidden="true">▾ </span>Os {dados.episodios.length} episódios da faixa
                    </h3>
                  </summary>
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
