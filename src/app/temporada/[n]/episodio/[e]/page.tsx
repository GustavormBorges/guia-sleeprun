import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TabelaPartidas } from "@/components/TabelaPartidas";
import { temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";

export const dynamicParams = false;

/** Só as temporadas que já têm conteúdo geram páginas de episódio. */
export function generateStaticParams() {
  return TEMPORADAS.flatMap((n) =>
    carregarTemporada(n)
      .episodios.filter((ep) => temResumo(ep.conteudo))
      .map((ep) => ({ n: String(n), e: String(ep.numero) })),
  );
}

export async function generateMetadata(
  props: PageProps<"/temporada/[n]/episodio/[e]">,
): Promise<Metadata> {
  const { n, e } = await props.params;
  const ep = carregarTemporada(Number(n)).episodios.find((x) => String(x.numero) === e);
  return { title: `Episódio ${e} da temporada ${n}: ${ep?.conteudo?.titulo ?? ""}` };
}

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl font-semibold">{titulo}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function PaginaEpisodio(props: PageProps<"/temporada/[n]/episodio/[e]">) {
  const { n, e } = await props.params;
  const temporada = carregarTemporada(Number(n));
  const indice = temporada.episodios.findIndex((x) => String(x.numero) === e);
  const ep = temporada.episodios[indice];
  const c = ep?.conteudo;
  if (!ep || !temResumo(c)) notFound();

  const anterior = [...temporada.episodios.slice(0, indice)].reverse().find((x) => temResumo(x.conteudo)) ?? null;
  const proximo = temporada.episodios.slice(indice + 1).find((x) => temResumo(x.conteudo)) ?? null;
  const faixa = faixaDeRating(ep);

  return (
    <>
      <Link href={`/temporada/${n}/#episodio-${ep.numero}`} className="text-sm text-suave hover:text-foreground">
        ← Temporada {n}
      </Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">
        Episódio {ep.numero}: {c.titulo}
      </h1>
      <p className="mt-2 text-suave">
        {faixa && <>Rating do Krikor: {faixa}. </>}
        <a
          href={ep.linkVideo}
          target="_blank"
          rel="noopener noreferrer"
          className="text-destaque underline"
        >
          Assistir no YouTube
        </a>
      </p>

      <TabelaPartidas partidas={ep.partidas} />

      <Lista titulo="Regras de ouro" itens={c.regrasDeOuro} />
      <Lista titulo="Erros comuns do adversário" itens={c.errosDoAdversario} />
      <Lista titulo="Padrões táticos e estratégicos" itens={c.padroes} />

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold">Fases do jogo</h2>
        <dl className="mt-3 space-y-4">
          <div>
            <dt className="font-medium">Abertura</dt>
            <dd className="text-suave">{c.fases.abertura}</dd>
          </div>
          <div>
            <dt className="font-medium">Meio-jogo</dt>
            <dd className="text-suave">{c.fases.meioJogo}</dd>
          </div>
          <div>
            <dt className="font-medium">Final</dt>
            <dd className="text-suave">{c.fases.final}</dd>
          </div>
        </dl>
      </section>

      <p className="mt-8 text-sm text-suave">
        Resumo baseado no guia de lucascmrg, usado com permissão. Veja os{" "}
        <Link href="/creditos/" className="underline">
          créditos
        </Link>
        .
      </p>

      <nav className="mt-10 flex justify-between text-sm" aria-label="Episódios">
        {anterior ? (
          <Link href={`/temporada/${n}/episodio/${anterior.numero}/`} className="text-destaque underline">
            ← Episódio {anterior.numero}
          </Link>
        ) : (
          <span />
        )}
        {proximo ? (
          <Link href={`/temporada/${n}/episodio/${proximo.numero}/`} className="text-destaque underline">
            Episódio {proximo.numero} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
