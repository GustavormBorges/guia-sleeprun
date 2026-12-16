import type { Metadata } from "next";
import Link from "next/link";
import { TituloDePagina } from "@/components/TituloDePagina";
import { notFound } from "next/navigation";
import { CONCEITOS, FAIXAS, acharConceito } from "@/lib/conceitos";
import { indiceDeConceitos, type EpisodioDoConceito } from "@/lib/indiceDeConceitos";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONCEITOS.map((c) => ({ conceito: c.slug }));
}

export async function generateMetadata(props: PageProps<"/conceitos/[conceito]">): Promise<Metadata> {
  const c = acharConceito((await props.params).conceito);
  return { title: c ? `${c.nome}: o que o Krikor ensina` : "Conceitos", description: c?.resumo };
}

const CHIPS_VISIVEIS = 24;

const href = (e: { temporada: number; episodio: number }) => `/temporada/${e.temporada}/episodio/${e.episodio}/`;
const rotulo = (e: { temporada: number; episodio: number }) => `T${e.temporada} · Ep ${e.episodio}`;

function Episodios({ lista }: { lista: EpisodioDoConceito[] }) {
  const chip = (e: EpisodioDoConceito) => (
    <li key={`${e.temporada}-${e.episodio}`}>
      <Link
        href={href(e)}
        title={`${e.titulo} (rating ${e.rating})`}
        className="block rounded-sm border border-borda px-2.5 py-1 font-mono text-xs text-suave hover:border-destaque hover:text-foreground"
      >
        {rotulo(e)}
      </Link>
    </li>
  );
  const resto = lista.slice(CHIPS_VISIVEIS);
  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2">{lista.slice(0, CHIPS_VISIVEIS).map(chip)}</ul>
      {resto.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-destaque">Mostrar os outros {resto.length} episódios</summary>
          <ul className="mt-3 flex flex-wrap gap-2">{resto.map(chip)}</ul>
        </details>
      )}
    </>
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
      <nav aria-label="Faixas de rating" className="mt-10 grid grid-cols-2 border-y border-borda sm:grid-cols-4">
        {FAIXAS.map((f) => (
          <a
            key={f.id}
            href={`#faixa-${f.id}`}
            className="border-r border-b border-borda px-3 py-2.5 text-center font-mono text-xs text-suave transition-colors last:border-r-0 hover:bg-card-alto hover:text-foreground sm:border-b-0 sm:text-sm"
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
                <p className="mt-1 font-mono text-xs text-suave">
                  {dados.licoes} lições em {dados.episodios.length} episódios.
                </p>
                <h3 className="mt-5 text-sm font-medium tracking-widest text-destaque uppercase">Lições em destaque</h3>
                <ul className="mt-3 border-t border-borda">
                  {dados.destaques.map((l) => (
                    <li key={`${l.temporada}-${l.episodio}-${l.texto.slice(0, 20)}`} className="border-b border-borda py-4">
                      <p>{l.texto}</p>
                      <p className="mt-2 font-mono text-xs text-suave">
                        <Link href={href(l)} className="text-destaque underline decoration-destaque/40 underline-offset-2 hover:decoration-destaque">
                          {rotulo(l)}
                        </Link>{" "}
                        · {l.titulo} · rating {l.rating}
                      </p>
                    </li>
                  ))}
                </ul>
                <h3 className="mt-6 text-sm font-medium tracking-widest text-destaque uppercase">
                  Todos os episódios
                </h3>
                <Episodios lista={dados.episodios} />
              </>
            )}
          </section>
        );
      })}
    </>
  );
}
