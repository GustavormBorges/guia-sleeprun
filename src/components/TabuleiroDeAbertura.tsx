"use client";

import { useState, type KeyboardEvent } from "react";
import {
  andar,
  casasDoLance,
  lanceEmPortugues,
  paresDeLances,
  rotuloDoLance,
  type LinhaDeAbertura,
} from "@/lib/tabuleiro";
import { TabuleiroSvg } from "./TabuleiroSvg";

const BOTAO =
  "rounded-lg border border-borda px-3 py-1.5 text-sm text-suave transition-colors hover:border-destaque hover:text-foreground disabled:opacity-40 disabled:hover:border-borda disabled:hover:text-suave";

/**
 * Tabuleiro de uma família de abertura: escolha a linha, ande lance a lance (botões ou setas
 * do teclado), gire com F. Começa na posição final da linha, que é a que mostra o "jeitão" da abertura.
 */
export function TabuleiroDeAbertura({ linhas }: { linhas: LinhaDeAbertura[] }) {
  const [indice, setIndice] = useState(0);
  const [passo, setPasso] = useState(linhas[0]?.lances.length ?? 0);
  const [invertido, setInvertido] = useState(false);
  const linha = linhas[indice];
  if (!linha) return null;
  const total = linha.lances.length;

  const escolher = (i: number) => {
    setIndice(i);
    setPasso(linhas[i].lances.length);
  };
  const ir = (delta: number) => setPasso((p) => andar(p, delta, total));

  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLElement && e.target.tagName === "BUTTON" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.key === "ArrowRight") ir(1);
    else if (e.key === "ArrowLeft") ir(-1);
    else if (e.key === "Home") setPasso(0);
    else if (e.key === "End") setPasso(total);
    else if (e.key === "f" || e.key === "F") setInvertido((v) => !v);
    else return;
    e.preventDefault();
  };

  return (
    <section aria-labelledby="titulo-tabuleiro" className="mt-10">
      <h2 id="titulo-tabuleiro" className="font-display text-2xl font-semibold">
        Como é a posição
      </h2>
      <p className="mt-1 text-sm text-suave">
        Veja os primeiros lances e como as peças ficam. Use as setas do teclado para andar e a tecla F para girar.
      </p>
      {linhas.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Linha da abertura">
          {linhas.map((l, i) => (
            <button
              key={l.nome}
              type="button"
              onClick={() => escolher(i)}
              aria-pressed={i === indice}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                i === indice
                  ? "border-destaque bg-destaque text-sobre-destaque"
                  : "border-borda text-suave hover:border-destaque hover:text-foreground"
              }`}
            >
              {l.nome}
            </button>
          ))}
        </div>
      )}
      <div
        className="cartao mt-4 grid gap-5 p-4 outline-offset-4 sm:grid-cols-[minmax(0,22rem)_1fr] sm:p-5"
        tabIndex={0}
        onKeyDown={aoTeclar}
        aria-label={`Tabuleiro: ${linha.nome}`}
      >
        <div>
          <TabuleiroSvg
            posicao={linha.posicoes[passo]}
            destaque={casasDoLance(linha, passo)}
            invertido={invertido}
            coordenadas
            className="w-full rounded-lg"
            rotulo={`Posição depois de ${rotuloDoLance(linha, passo)}`}
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={BOTAO} onClick={() => setPasso(0)} disabled={passo === 0} aria-label="Ir para o início">
              «
            </button>
            <button type="button" className={BOTAO} onClick={() => ir(-1)} disabled={passo === 0} aria-label="Lance anterior">
              ‹
            </button>
            <button type="button" className={BOTAO} onClick={() => ir(1)} disabled={passo === total} aria-label="Próximo lance">
              ›
            </button>
            <button type="button" className={BOTAO} onClick={() => setPasso(total)} disabled={passo === total} aria-label="Ir para o último lance">
              »
            </button>
            <button type="button" className={`${BOTAO} ml-auto`} onClick={() => setInvertido((v) => !v)} aria-pressed={invertido}>
              Girar (F)
            </button>
          </div>
          <p className="mt-2 text-sm text-suave" aria-live="polite">
            {rotuloDoLance(linha, passo)} · {passo}/{total}
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-semibold">{linha.nome}</h3>
          <p className="mt-1 text-sm text-suave">{linha.descricao}</p>
          <ol className="mt-4 grid w-fit grid-cols-[auto_6rem_6rem] gap-x-3 gap-y-1 text-sm">
            {paresDeLances(linha.lances).map((par) => (
              <li key={par.numero} className="contents">
                <span className="py-1 text-suave">{par.numero}.</span>
                {[par.brancas, par.pretas].map((l, k) =>
                  l ? (
                    <button
                      key={l.passo}
                      type="button"
                      onClick={() => setPasso(l.passo)}
                      aria-current={passo === l.passo ? "step" : undefined}
                      className={`rounded-md px-2 py-1 text-left transition-colors ${
                        passo === l.passo ? "bg-destaque text-sobre-destaque" : "hover:bg-card-alto"
                      }`}
                    >
                      {lanceEmPortugues(l.san)}
                    </button>
                  ) : (
                    <span key={k} />
                  ),
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
