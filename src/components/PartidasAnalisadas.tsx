"use client";

import { useState } from "react";
import { familiaDaAbertura } from "@/lib/aberturas";
import type { PartidaDaPessoa } from "@/lib/chessCom";
import { resumoDaPartida } from "@/lib/explicarErro";
import { plural } from "@/lib/placar";
import { PRIMARIO } from "./HeroSpeedrun";
import { PartidaAberta } from "./PartidaAberta";
import { Peao } from "./Peao";
import { analiseDe, temLances, type useAnalisador } from "./useAnalisador";

const RESULTADO = { vitoria: "Vitória", derrota: "Derrota", empate: "Empate" } as const;
const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "numeric", year: "numeric" });
const NOTA = "inline-flex min-h-11 cursor-pointer items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground";
/** Com 25, a página ficaria comprida antes das recomendações. */
const A_MOSTRA = 10;

const nomeDaPartida = (p: PartidaDaPessoa) => {
  const f = familiaDaAbertura(p.abertura);
  return f.slug === "outras" ? "Abertura não reconhecida" : f.nome;
};

type Props = { partidas: PartidaDaPessoa[]; analisador: ReturnType<typeof useAnalisador> };

/** As partidas, da mais nova para a mais velha, com a análise lance a lance quando a pessoa pede. Uma aberta por vez. */
export function PartidasAnalisadas({ partidas, analisador: { andamento, analisar, cancelar } }: Props) {
  const [aberta, setAberta] = useState<string | null>(null);
  const [todas, setTodas] = useState(false);
  const comLances = partidas.filter(temLances);
  const feitas = comLances.filter(analiseDe).length;
  const analisando = andamento.fase === "analisando";
  const acabou = feitas === comLances.length;
  const contagem = `${feitas} de ${plural(comLances.length, "partida analisada", "partidas analisadas")}`;
  const estado = analisando
    ? andamento.atual
      ? `Analisando: ${contagem}.`
      : "Preparando o motor de xadrez…"
    : andamento.fase === "falhou"
      ? `O motor de xadrez não funcionou neste navegador agora. ${feitas > 0 ? `Ficou pronto: ${contagem}.` : "As recomendações por abertura continuam valendo."}`
      : andamento.fase === "cancelado" && !acabou
        ? `Análise interrompida: ${contagem}.`
        : feitas > 0
          ? `Análise pronta: ${contagem}.`
          : "";

  return (
    <>
      <p className="mt-2 max-w-2xl text-suave">
        Um motor de xadrez procura, no seu aparelho, onde cada derrota virou e quais foram seus erros. Ele só é baixado se você pedir (cerca de 1,2 MB), e dez
        partidas podem levar alguns minutos no celular.
      </p>
      {comLances.length > 0 && (
        // Um botão só, que troca de função: o foco não se perde.
        <button
          type="button"
          aria-disabled={acabou && !analisando}
          onClick={() => (analisando ? cancelar() : !acabou && analisar(partidas))}
          className={`${PRIMARIO} mt-4 cursor-pointer aria-disabled:cursor-default aria-disabled:opacity-70`}
        >
          {analisando ? "Parar a análise" : acabou ? "Partidas analisadas" : feitas > 0 ? "Analisar as que faltam" : "Procurar meus erros"}
        </button>
      )}
      {analisando && <progress value={feitas} max={comLances.length} aria-label="Partidas analisadas" className="mt-4 block h-1.5 w-full max-w-md accent-destaque" />}
      <p role="status" className="mt-3 font-meta text-sm text-suave empty:hidden">
        {estado}
      </p>
      <ul className="mt-4 divide-y divide-borda border-y border-borda">
        {partidas.slice(0, todas ? undefined : A_MOSTRA).map((p, i) => {
          const estaAberta = aberta === p.link;
          const painel = `partida-${i}`;
          const analise = analiseDe(p);
          const nesta = analisando && andamento.atual === p;
          return (
            <li key={p.link}>
              <button
                type="button"
                onClick={() => setAberta(estaAberta ? null : p.link)}
                aria-expanded={estaAberta}
                aria-controls={painel}
                className="linha-clicavel flex min-h-11 w-full cursor-pointer items-center justify-between gap-x-4 py-2.5 text-left hover:text-destaque focus-visible:-outline-offset-2"
              >
                <span className="min-w-0">
                  <span className="block">{nomeDaPartida(p)}</span>
                  <span className="block font-meta text-[13px] text-suave">
                    Você de {p.cor} · {RESULTADO[p.resultado]}
                    {p.como && ` (${p.como})`} · {DATA.format(p.fim * 1000)}
                  </span>
                  {(analise || nesta) && <span className="block font-meta text-[13px]">{analise ? resumoDaPartida(p, analise) : "Analisando…"}</span>}
                </span>
                <Peao aberto={estaAberta} />
              </button>
              <div id={painel} hidden={!estaAberta} className="pt-2 pb-6">
                {estaAberta && (
                  <>
                    {temLances(p) ? <PartidaAberta partida={p} nome={nomeDaPartida(p)} analise={analise} /> : <p className="text-suave">Esta partida não tem lances para mostrar.</p>}
                    <div className="mt-2 flex flex-wrap gap-x-6">
                      {temLances(p) && !analise && !analisando && (
                        <button type="button" onClick={() => analisar([p])} className={NOTA}>
                          Analisar só esta partida
                        </button>
                      )}
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className={NOTA}>
                        Ver no Chess.com
                      </a>
                    </div>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {partidas.length > A_MOSTRA && (
        <button type="button" onClick={() => setTodas(!todas)} aria-expanded={todas} className={NOTA}>
          {todas ? `Mostrar só as ${A_MOSTRA} mais recentes` : `Ver as outras ${partidas.length - A_MOSTRA} partidas`}
        </button>
      )}
      {feitas > 0 && (
        <details className="mt-3 max-w-2xl text-sm text-suave">
          <summary className="min-h-11 cursor-pointer py-3 font-meta">Como achamos os erros</summary>
          <p>
            O motor compara a sua chance de vencer antes e depois de cada lance seu. Só vira erro o lance que tira 15 pontos ou mais, de 100, em duas contas:
            uma rápida e outra dez vezes mais funda. Não contamos quando a posição já estava perdida ou continuou bem melhor para você. O conceito só aparece
            quando a sequência do motor prova o golpe no tabuleiro. O motor também erra, e isto não é uma nota sobre o seu jogo.
          </p>
        </details>
      )}
    </>
  );
}
