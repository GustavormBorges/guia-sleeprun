import type { Metadata } from "next";
import Link from "next/link";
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
        className="block rounded-lg border border-borda px-2.5 py-1 text-sm text-suave hover:border-destaque hover:text-foreground"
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
      <Link href="/conceitos/" className="text-sm text-suave hover:text-foreground">
        ← Todos os conceitos
      </Link>
      <h1 className="mt-4 font-display text-4xl font-semibold">{conceito.nome}</h1>
      <p className="mt-3 max-w-3xl text-suave">{conceito.resumo}</p>
      <nav aria-label="Faixas de rating" className="mt-6 flex flex-wrap gap-2">
        {FAIXAS.map((f) => (
          <a
            key={f.id}
            href={`#faixa-${f.id}`}
            className="rounded-full border border-borda px-4 py-1.5 text-sm text-suave hover:border-destaque hover:text-foreground"
          >
            {f.nome} · {porFaixa?.get(f.id)?.episodios.length ?? 0}
          </a>
        ))}
      </nav>
      {FAIXAS.map((f) => {
        const dados = porFaixa?.get(f.id);
        return (
          <section key={f.id} id={`faixa-${f.id}`} className="mt-12 scroll-mt-24" aria-labelledby={`titulo-${f.id}`}>
            <h2 id={`titulo-${f.id}`} className="font-display text-2xl font-semibold">
              Rating {f.nome}
            </h2>
            <p className="mt-1 text-suave">{f.resumo}</p>
            {!dados || dados.episodios.length === 0 ? (
              <p className="mt-4 text-suave">Nenhum episódio desta faixa trata disso com destaque.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-suave">
                  {dados.licoes} lições em {dados.episodios.length} episódios.
                </p>
                <h3 className="mt-5 text-sm font-medium tracking-widest text-destaque uppercase">Lições em destaque</h3>
                <ul className="mt-3 grid gap-3">
                  {dados.destaques.map((l) => (
                    <li key={`${l.temporada}-${l.episodio}-${l.texto.slice(0, 20)}`} className="cartao p-4">
                      <p>{l.texto}</p>
                      <p className="mt-2 text-sm text-suave">
                        <Link href={href(l)} className="text-destaque hover:underline">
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
