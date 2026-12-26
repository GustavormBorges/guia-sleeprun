import Link from "next/link";
import type { RefObject } from "react";
import type { AberturaJogada, Indicacao } from "@/lib/diagnostico";
import { descreverPlacar, plural } from "@/lib/placar";
import type { Analise } from "./AnaliseDasPartidas";
import { ListaDeItens } from "./ListaDeVideos";
import { PartidasAnalisadas } from "./PartidasAnalisadas";

const LINK = "-my-2.5 inline-block py-2.5 underline decoration-suave/40 underline-offset-4 hover:text-destaque";
const partidas = (n: number) => plural(n, "partida", "partidas");
const derrotas = (n: number) => plural(n, "derrota", "derrotas");
const nomeDa = (a: AberturaJogada) => (a.familia.slug === "outras" ? "Abertura não reconhecida" : a.familia.nome);

function NomeDaAbertura({ abertura: a }: { abertura: AberturaJogada }) {
  if (a.noGuia === 0) return <>{nomeDa(a)}</>;
  return (
    <Link href={`/aberturas/${a.familia.slug}/?c=${a.cor === "brancas" ? "b" : "p"}#partidas`} className={LINK}>
      {nomeDa(a)}
    </Link>
  );
}

function motivo({ abertura: a, paraRever }: Indicacao, total: number): string {
  const perdeu = a.placar.derrotas > 0 ? `, com ${derrotas(a.placar.derrotas)}` : "";
  const jogou = `${a.familia.nome} de ${a.cor}: ${a.partidas.length} das suas últimas ${partidas(total)}${perdeu}.`;
  return paraRever ? `${jogou} Você marcou esta para rever.` : jogou;
}

export function ResultadoDaAnalise({ analise: a, titulo }: { analise: Analise; titulo: RefObject<HTMLHeadingElement | null> }) {
  const semEpisodio = a.jogadas.filter((j) => j.noGuia === 0);
  return (
    <section aria-labelledby="titulo-da-analise" className="mt-12 border-t border-borda pt-8">
      <h2 id="titulo-da-analise" ref={titulo} tabIndex={-1} className="scroll-mt-24 font-display text-2xl wrap-anywhere outline-none sm:text-3xl">
        {a.total === 1 ? "A última partida" : `As últimas ${a.total} partidas`} de {a.nome}
      </h2>
      <p className="mt-2 text-suave">
        {descreverPlacar(a.placar)}.{a.total < a.pedidas && ` Você pediu ${a.pedidas}, e só achamos ${a.total} nos meses mais recentes.`}
      </p>

      <h3 className="mt-10 font-display text-xl">Aberturas que você mais jogou</h3>
      <div className="mt-3 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {(["brancas", "pretas"] as const).map((cor) => {
          const lista = a.jogadas.filter((j) => j.cor === cor);
          return (
            <div key={cor}>
              <h4 className="font-meta text-sm text-suave">Você de {cor}</h4>
              {lista.length === 0 && <p className="mt-2 text-suave">Nenhuma partida.</p>}
              <ul className="mt-2 divide-y divide-borda border-t border-borda">
                {lista.map((j) => (
                  <li key={j.familia.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                    <NomeDaAbertura abertura={j} />
                    <span className="font-meta text-sm text-suave">
                      {partidas(j.partidas.length)}
                      {j.placar.derrotas > 0 && `, ${derrotas(j.placar.derrotas)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <h3 className="mt-10 font-display text-xl">Onde você mais perdeu nestas partidas</h3>
      {a.derrotas.length === 0 ? (
        <p className="mt-2 text-suave">Você não perdeu nenhuma.</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {a.derrotas.slice(0, 3).map((j) => (
            <li key={`${j.familia.slug}-${j.cor}`}>
              {nomeDa(j)}, de {j.cor}: {derrotas(j.placar.derrotas)} em {partidas(j.partidas.length)}
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-10 font-display text-xl">
        {a.indicacoes.length > 1 ? `${a.indicacoes.length} episódios do Krikor para começar` : "Por onde começar"}
      </h3>
      {a.indicacoes.length === 0 ? (
        <p className="mt-2 max-w-2xl text-suave">
          {semEpisodio.length === a.jogadas.length
            ? "O Guia ainda não tem episódios para as aberturas destas partidas."
            : "Você já viu todas as partidas do Krikor nestas aberturas."}{" "}
          <Link href="/aberturas/" className={LINK}>
            Ver todas as aberturas
          </Link>
        </p>
      ) : (
        <>
          <p className="mt-2 max-w-2xl text-suave">
            Cada partida sua conta 1 ponto para a abertura, e cada derrota conta em dobro. As aberturas com mais pontos vêm primeiro, com o Krikor
            jogando da mesma cor que você.
          </p>
          <ol>
            {a.indicacoes.map((i) => (
              <li key={i.item.lp} className="mt-8">
                <p>{motivo(i, a.total)}</p>
                <ListaDeItens itens={[i.item]} />
                <Link href={i.href} className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
                  Continuar em {i.abertura.familia.nome}, de {i.abertura.cor} →
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
      {semEpisodio.length > 0 && a.indicacoes.length > 0 && (
        <p className="mt-8 max-w-2xl text-sm text-suave">
          Sem episódio no Guia, por enquanto: {semEpisodio.map((j) => `${nomeDa(j)} de ${j.cor} (${partidas(j.partidas.length)})`).join("; ")}.
        </p>
      )}

      <h3 className="mt-12 font-display text-xl">Suas partidas, lance a lance</h3>
      <PartidasAnalisadas partidas={a.partidas} />
    </section>
  );
}
