import Link from "next/link";
import type { RefObject } from "react";
import type { AberturaJogada, Indicacao } from "@/lib/diagnostico";
import { PAGINA_DO_CONCEITO } from "@/lib/conceitoDoErro";
import { agruparConceitos, combinar, type ConceitoNasPartidas, type IndicacaoPorConceito } from "@/lib/diagnosticoPorConceito";
import { explicarConceito, lanceJogado, NOME_DO_CONCEITO, numeroDoLance } from "@/lib/explicarErro";
import type { MeuCurso } from "@/lib/meuCurso";
import { descreverPlacar, plural } from "@/lib/placar";
import type { Analise } from "./AnaliseDasPartidas";
import { ListaDeItens } from "./ListaDeVideos";
import { MontarCurso } from "./MontarCurso";
import { PartidasAnalisadas } from "./PartidasAnalisadas";
import { analiseDe, useAnalisador } from "./useAnalisador";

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

function motivoDoConceito({ conceito: c, paraRever }: IndicacaoPorConceito, analisadas: number): string {
  const apareceu = `${NOME_DO_CONCEITO[c.tatica]}: apareceu nos seus erros em ${c.partidas} de ${plural(analisadas, "partida analisada", "partidas analisadas")}.`;
  return paraRever ? `${apareceu} Você marcou este episódio para rever.` : apareceu;
}

/** Os conceitos que o motor provou nos erros, com a contagem e onde aconteceram. */
function ConceitosNasPartidas({ conceitos, analisadas, total }: { conceitos: ConceitoNasPartidas[]; analisadas: number; total: number }) {
  return (
    <>
      <h3 className="mt-10 font-display text-xl">Conceitos nos seus erros</h3>
      <p className="mt-2 max-w-2xl text-suave">
        {analisadas < total ? `Com base em ${analisadas} das suas últimas ${total} partidas.` : `Nas suas últimas ${partidas(total)}.`}{" "}
        {conceitos.length === 0
          ? "Nenhum erro teve um conceito que desse para apontar com segurança."
          : "Só contamos os erros em que o conceito ficou provado no tabuleiro."}
      </p>
      <ul className="mt-2 divide-y divide-borda">
        {conceitos.map((c) => (
          <li key={c.tatica} className="py-2.5">
            <Link href={`/conceitos/${PAGINA_DO_CONCEITO[c.tatica]}/`} className={LINK}>
              {NOME_DO_CONCEITO[c.tatica]}
            </Link>
            <span className="font-meta text-sm text-suave"> · {partidas(c.partidas)}</span>
            <p className="text-sm text-suave">
              {c.vezes.slice(0, 3).map(({ partida, erro, conceito }) => `Lance ${numeroDoLance(erro.passo)} (${lanceJogado(partida, erro.passo)}): ${explicarConceito(conceito)}.`).join(" ")}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

type Props = { analise: Analise; titulo: RefObject<HTMLHeadingElement | null>; meu: MeuCurso | null; aoMontar: () => void };

export function ResultadoDaAnalise({ analise: a, titulo, meu, aoMontar }: Props) {
  const analisador = useAnalisador();
  const analisando = analisador.andamento.fase === "analisando";
  const analisadas = a.partidas.filter(analiseDe).length;
  // Durante a análise a recomendação não muda: troca uma vez, quando ela termina ou é interrompida.
  const conceitos = analisando ? [] : agruparConceitos(a.partidas, analiseDe);
  const indicacoes = combinar(a.indicacoes, conceitos, a.indice, a.vistos, a.revisao);
  const semEpisodio = a.jogadas.filter((j) => j.noGuia === 0);
  return (
    <section aria-labelledby="titulo-da-analise" className="mt-12 border-t border-borda pt-8">
      <h2 id="titulo-da-analise" ref={titulo} tabIndex={-1} className="scroll-mt-24 font-display text-2xl wrap-anywhere outline-none sm:text-3xl">
        {a.total === 1 ? "A última partida" : `As últimas ${a.total} partidas`} de {a.nome}
      </h2>
      <p className="mt-2 text-suave">
        {descreverPlacar(a.placar)}.{a.total < a.pedidas && ` Você pediu ${a.pedidas}, e só achamos ${a.total} nos meses mais recentes.`}
      </p>

      <a href="#episodios-da-analise" className="mt-1 inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
        Ir para os episódios ↓
      </a>
      <a href="#montar-curso" className="mt-1 ml-6 inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
        Montar meu curso ↓
      </a>

      <h3 className="mt-6 font-display text-xl">Suas partidas, lance a lance</h3>
      <PartidasAnalisadas partidas={a.partidas} analisador={analisador} />
      {analisadas > 0 && !analisando && <ConceitosNasPartidas conceitos={conceitos} analisadas={analisadas} total={a.total} />}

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

      <h3 id="episodios-da-analise" className="mt-10 scroll-mt-24 font-display text-xl">
        {indicacoes.length > 1 ? `${indicacoes.length} episódios do Krikor para começar` : "Por onde começar"}
      </h3>
      {indicacoes.length === 0 ? (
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
            {indicacoes.some((i) => "licao" in i) && " O conceito que apareceu em mais partidas entra com uma lição sobre ele."}
          </p>
          <ol>
            {indicacoes.map((i) => (
              <li key={i.item.lp} className="mt-8">
                <p>{"licao" in i ? motivoDoConceito(i, analisadas) : motivo(i, a.total)}</p>
                {"licao" in i && <p className="mt-1 max-w-2xl text-sm text-suave">Neste episódio, uma das lições é: {i.licao.texto} O vídeo abre no começo da partida.</p>}
                <ListaDeItens itens={[i.item]} />
                <Link href={i.href} className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
                  {"licao" in i ? "Mais episódios sobre este conceito" : `Continuar em ${i.abertura.familia.nome}, de ${i.abertura.cor}`} →
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
      {semEpisodio.length > 0 && indicacoes.length > 0 && (
        <p className="mt-8 max-w-2xl text-sm text-suave">
          Sem episódio no Guia, por enquanto: {semEpisodio.map((j) => `${nomeDa(j)} de ${j.cor} (${partidas(j.partidas.length)})`).join("; ")}.
        </p>
      )}
      <MontarCurso analise={a} conceitos={conceitos} analisadas={analisadas} analisando={analisando} meu={meu} aoMontar={aoMontar} />
    </section>
  );
}
