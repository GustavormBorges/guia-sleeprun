import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtalhosDeEpisodio } from "@/components/AtalhosDeEpisodio";
import { LinhaDePartida } from "@/components/LinhaDePartida";
import { Peao } from "@/components/Peao";
import { ESTILO_TITULO } from "@/components/TituloDePagina";
import { VideoDoYoutube } from "@/components/VideoDoYoutube";
import { VoltarDoEpisodio } from "@/components/VoltarDoEpisodio";
import { idDoVideo, temResumo } from "@/lib/conteudo";
import { TEMPORADAS, carregarTemporada, faixaDeRating } from "@/lib/dados";
import { segundoDaPartida } from "@/lib/tempoNoVideo";
import { paraItemDaBusca, todasAsPartidas } from "@/lib/indice";
import { partidaDoItem } from "@/lib/videosDaLista";
import { canonico, imagemDaTemporada } from "@/lib/enderecos";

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
  const regra = ep?.conteudo?.regrasDeOuro[0];
  return {
    title: `Episódio ${e} da temporada ${n}: ${ep?.conteudo?.titulo ?? ""}`,
    description: regra
      ? `Resumo do episódio ${e} da temporada ${n} do SleepReRun. Regra de ouro: ${regra}`.slice(0, 158)
      : `Partidas do episódio ${e} da temporada ${n} do SleepReRun do GM Krikor, com abertura, rating e o minuto no vídeo.`,
    alternates: canonico(`/temporada/${n}/episodio/${e}/`),
    openGraph: { locale: "pt_BR", type: "website", images: [imagemDaTemporada(Number(n))] },
  };
}

/** Regras de ouro: a parte do resumo que fica aberta. */
function RegrasDeOuro({ itens }: { itens: string[] }) {
  return (
    <section aria-labelledby="regras" className="mt-12">
      <h2 id="regras" className="font-display text-2xl">
        Regras de ouro
      </h2>
      <ol className="mt-3 border-t border-borda">
        {itens.map((item, i) => (
          <li key={item} data-revela className="grid grid-cols-[2.5rem_1fr] items-baseline gap-2 border-b border-borda py-3.5">
            <span aria-hidden="true" className="font-mono text-sm text-suave">
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="max-w-3xl leading-relaxed">{item}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** O resto do resumo, fechado até a pessoa pedir. */
function Recolhido({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <details className="group/recolhido border-b border-borda">
      <summary className="linha-clicavel flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 hover:text-destaque [&::-webkit-details-marker]:hidden">
        <h2 className="font-display text-xl">{titulo}</h2>
        <span className="shrink-0 text-suave">
          <Peao />
        </span>
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

function ListaDeTopicos({ itens }: { itens: string[] }) {
  return (
    <ul className="max-w-3xl list-disc space-y-2 pl-5 leading-relaxed marker:text-suave">
      {itens.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** As três fases lado a lado: Abertura → Meio-jogo → Final. */
function Fases({ fases }: { fases: { abertura: string; meioJogo: string; final: string } }) {
  const lista = [
    { nome: "Abertura", texto: fases.abertura },
    { nome: "Meio-jogo", texto: fases.meioJogo },
    { nome: "Final", texto: fases.final },
  ];
  return (
    <ol className="grid gap-x-8 gap-y-5 md:grid-cols-3">
      {lista.map((f) => (
        <li key={f.nome}>
          <h3 className="font-meta text-sm font-semibold">{f.nome}</h3>
          <p className="mt-1 leading-relaxed">{f.texto}</p>
        </li>
      ))}
    </ol>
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
  const partidas = todasAsPartidas()
    .filter((p) => p.temporada === Number(n) && p.episodio === ep.numero)
    .map(paraItemDaBusca);
  const idVideo = idDoVideo(ep.linkVideo);
  // Se a primeira partida só começa depois de uma introdução, o vídeo já começa nela.
  const inicioDaPrimeira = ep.partidas[0]?.inicio;

  const hrefAnterior = anterior ? `/temporada/${n}/episodio/${anterior.numero}/` : null;
  const hrefProximo = proximo ? `/temporada/${n}/episodio/${proximo.numero}/` : null;
  const digitos = String(temporada.episodios.length).length;

  return (
    <>
      <AtalhosDeEpisodio anterior={hrefAnterior} proximo={hrefProximo} />
      <VoltarDoEpisodio
        temporada={Number(n)}
        rota={`/temporada/${n}/episodio/${ep.numero}/`}
        hrefDaTemporada={`/temporada/${n}/#episodio-${ep.numero}`}
      />
      <p className="mt-1 font-mono text-sm text-suave">
        T{n} · Ep {String(ep.numero).padStart(Math.max(3, digitos), "0")}
      </p>
      <h1 className={`mt-1 ${ESTILO_TITULO}`}>{c.titulo}</h1>
      <p className="mt-2 flex flex-wrap gap-x-5 font-meta text-sm text-suave">
        {faixa && <span>Rating {faixa}</span>}
        {ep.partidas[0] && <span>{ep.partidas[0].data}</span>}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        {idVideo && (
          <VideoDoYoutube
            id={idVideo}
            titulo={c.titulo}
            inicio={inicioDaPrimeira === undefined ? 0 : segundoDaPartida(inicioDaPrimeira)}
          />
        )}
        <div>
          <ol className="divide-y divide-borda border-y border-borda" aria-label={ep.partidas.length === 1 ? "A partida" : `As ${ep.partidas.length} partidas`}>
            {partidas.map((item) => (
              <LinhaDePartida key={item.lp} partida={partidaDoItem(item)} />
            ))}
          </ol>
          {/* Só quando nenhuma partida tem o botão do minuto. */}
          {ep.partidas.every((p) => p.situacao === "nao-aparece") && (
            <a href={ep.linkVideo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-meta text-xs text-suave hover:text-destaque">
              Abrir no YouTube ↗
            </a>
          )}
        </div>
      </div>

      <RegrasDeOuro itens={c.regrasDeOuro} />
      {/* Fora das entradas ao rolar: um título escondido dentro do que está fechado poderia não voltar. */}
      <div data-sem-revelar className="mt-10 border-t border-borda">
        <Recolhido titulo="Erros comuns do adversário">
          <ListaDeTopicos itens={c.errosDoAdversario} />
        </Recolhido>
        <Recolhido titulo="Padrões táticos e estratégicos">
          <ListaDeTopicos itens={c.padroes} />
        </Recolhido>
        <Recolhido titulo="Fases do jogo">
          <Fases fases={c.fases} />
        </Recolhido>
      </div>

      <p className="mt-8 text-sm text-suave">
        Resumo baseado no guia de lucascmrg, usado com permissão. Veja os{" "}
        <Link href="/creditos/" className="underline">
          créditos
        </Link>
        .
      </p>

      <nav className="mt-12 grid border-y border-borda sm:grid-cols-2" aria-label="Episódios">
        {anterior && hrefAnterior ? (
          <Link href={hrefAnterior} className="linha-clicavel group block py-4 transition-colors hover:bg-card-alto sm:border-r sm:border-borda sm:pr-6">
            <span className="font-meta text-xs text-suave">← Ep {anterior.numero}</span>
            <span className="mt-1 block font-display text-lg group-hover:text-destaque">
              {anterior.conteudo?.titulo}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {proximo && hrefProximo ? (
          <Link href={hrefProximo} className="linha-clicavel group block border-t border-borda py-4 transition-colors hover:bg-card-alto sm:border-t-0 sm:pl-6 sm:text-right">
            <span className="font-meta text-xs text-suave">Ep {proximo.numero} →</span>
            <span className="mt-1 block font-display text-lg group-hover:text-destaque">
              {proximo.conteudo?.titulo}
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
      <p className="mt-3 hidden text-center font-meta text-xs text-suave sm:block">
        Use as setas ← → do teclado para trocar de episódio
      </p>
    </>
  );
}
