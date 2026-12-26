"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { AnaliseDaPartida, Erro } from "@/lib/analiseDaPartida";
import type { PartidaDaPessoa } from "@/lib/chessCom";
import { PAGINA_DO_CONCEITO } from "@/lib/conceitoDoErro";
import { descreverValor, erroPrincipal, explicarConceito, lanceJogado, lancePorExtenso, NOME_DO_CONCEITO, numeroDoLance, resumoDaPartida } from "@/lib/explicarErro";
import { posicoesDosLances } from "@/lib/tabuleiro";
import { de, para } from "@/lib/taticas";
import { TabuleiroNavegavel, type Escolha, type Marcas } from "./TabuleiroNavegavel";

const ACAO =
  "inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-suave/60 px-4 font-meta text-sm hover:bg-card-alto aria-pressed:border-foreground aria-pressed:bg-card-alto";
const LINK = "underline decoration-suave/40 underline-offset-4 hover:text-destaque";

type Props = { partida: PartidaDaPessoa; nome: string; analise?: AnaliseDaPartida };

/** Uma partida da pessoa no tabuleiro do Guia, com a cor dela embaixo e, depois de analisada, os erros dela. */
export function PartidaAberta({ partida: p, nome, analise }: Props) {
  const linha = useMemo(() => ({ nome: `${nome}, você de ${p.cor}`, lances: p.lances, movimentos: p.movimentos, posicoes: posicoesDosLances(p.lances, p.movimentos) }), [p, nome]);
  const principal = analise && erroPrincipal(analise);
  const [mostrado, setMostrado] = useState<Erro | undefined>(principal);
  const [passo, setPasso] = useState(principal?.passo ?? 0);
  const [escolha, setEscolha] = useState<Escolha>({ id: p.link, passo: principal?.passo ?? 0 });
  // A análise desta partida acabou com ela aberta: vai para o erro.
  const [analiseAnterior, setAnaliseAnterior] = useState(analise);
  const irPara = (erro: Erro | undefined, novo: number) => {
    setMostrado(erro);
    setPasso(novo);
    setEscolha({ id: p.link, passo: novo });
  };
  // No celular os botões ficam abaixo do tabuleiro: a página volta até ele.
  const quadro = useRef<HTMLDivElement>(null);
  const mostrar = (erro: Erro, novo: number) => {
    irPara(erro, novo);
    quadro.current?.scrollIntoView({ block: "nearest" });
  };
  if (analise !== analiseAnterior) {
    setAnaliseAnterior(analise);
    irPara(principal, principal?.passo ?? 0);
  }

  const marcas = useMemo<Marcas>(() => {
    const m: Marcas = { casas: {}, lances: {} };
    for (const e of analise?.erros ?? []) m.lances[e.passo] = { sinal: "?", texto: e.passo === analise?.virada ? "erro seu, onde a partida virou" : "erro seu" };
    // Antes do erro, o tabuleiro destaca o lance melhor no lugar do último lance.
    if (mostrado) m.casas[mostrado.passo - 1] = [de(mostrado.melhor), para(mostrado.melhor)];
    return m;
  }, [analise, mostrado]);
  const outros = analise?.erros.filter((e) => e !== mostrado).sort((a, b) => a.passo - b.passo) ?? [];

  return (
    <div className="gap-x-8 lg:flex">
      <div ref={quadro} className="max-w-md scroll-mt-20 max-sm:-mx-4 sm:border sm:border-borda lg:w-112 lg:shrink-0">
        <TabuleiroNavegavel linha={linha} escolha={escolha} pretas={p.cor === "pretas"} marcas={marcas} numaLinha aoAndar={setPasso} />
      </div>
      {analise && (
        <div className="mt-4 max-w-md min-w-0 lg:mt-0">
          {!mostrado && <p>{resumoDaPartida(p, analise)}.</p>}
          {mostrado && (
            <>
              <h4 className="font-display text-xl">
                {mostrado.passo === analise.virada ? "Aqui a partida virou" : mostrado === analise.erros[0] ? "Seu maior erro" : "Outro erro seu"}: lance {numeroDoLance(mostrado.passo)}
              </h4>
              <dl className="mt-3 space-y-2 [&_dt]:font-meta [&_dt]:text-sm [&_dt]:text-suave">
                <div>
                  <dt>Você jogou</dt>
                  <dd>
                    {lanceJogado(p, mostrado.passo)} ({lancePorExtenso(linha.posicoes[mostrado.passo - 1], p.movimentos[mostrado.passo - 1])})
                  </dd>
                </div>
                <div>
                  <dt>Antes do lance</dt>
                  <dd>{descreverValor(mostrado.antes)}</dd>
                </div>
                <div>
                  <dt>Depois dele</dt>
                  <dd>{descreverValor(mostrado.depois)}</dd>
                </div>
                <div>
                  <dt>Uma opção melhor</dt>
                  <dd>{lancePorExtenso(linha.posicoes[mostrado.passo - 1], mostrado.melhor)}</dd>
                </div>
                <div>
                  <dt>Conceito</dt>
                  <dd>
                    {mostrado.conceito ? (
                      <>
                        <Link href={`/conceitos/${PAGINA_DO_CONCEITO[mostrado.conceito.tatica]}/`} className={LINK}>
                          {NOME_DO_CONCEITO[mostrado.conceito.tatica]}
                        </Link>
                        : {explicarConceito(mostrado.conceito)}.
                      </>
                    ) : (
                      "Não deu para dizer com segurança qual conceito faltou neste lance."
                    )}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={ACAO} aria-pressed={passo === mostrado.passo} onClick={() => mostrar(mostrado, mostrado.passo)}>
                  Ver o seu lance
                </button>
                <button type="button" className={ACAO} aria-pressed={passo === mostrado.passo - 1} onClick={() => mostrar(mostrado, mostrado.passo - 1)}>
                  Ver a opção melhor
                </button>
              </div>
            </>
          )}
          {outros.length > 0 && (
            <div className="mt-5">
              <p className="font-meta text-sm text-suave">Outros erros seus nesta partida</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {outros.map((e) => (
                  <button key={e.passo} type="button" className={ACAO} onClick={() => mostrar(e, e.passo)}>
                    Lance {numeroDoLance(e.passo)}, {lanceJogado(p, e.passo)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
