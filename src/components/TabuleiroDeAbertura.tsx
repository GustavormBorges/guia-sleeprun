"use client";

import { useState, type KeyboardEvent } from "react";
import {
  andar,
  somDoLance,
  casasDoLance,
  lanceEmPortugues,
  paresDeLances,
  rotuloDoLance,
  type LinhaDeAbertura,
} from "@/lib/tabuleiro";
import { tocar } from "@/lib/som";
import { TabuleiroSvg } from "./TabuleiroSvg";

// aria-disabled, e não disabled: desligar o botão no fim da linha tirava o foco e as setas paravam.
const BOTAO =
  "min-h-11 min-w-11 rounded-sm border border-suave/60 px-3 font-mono text-sm text-suave transition-colors hover:border-destaque hover:text-foreground aria-disabled:opacity-40 aria-disabled:hover:border-borda aria-disabled:hover:text-suave";

/**
 * Tabuleiro de uma família de abertura: escolha a linha, ande lance a lance (botões ou setas
 * do teclado), gire com F. Começa na posição final da linha, que é a que mostra o "jeitão" da abertura.
 */
export function TabuleiroDeAbertura({ linhas }: { linhas: LinhaDeAbertura[] }) {
  const [indice, setIndice] = useState(0);
  const [passo, setPasso] = useState(linhas[0]?.lances.length ?? 0);
  const [invertido, setInvertido] = useState(false);
  // Peça que desliza no último avanço de um lance (recuar ou pular troca a posição direto).
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);
  const linha = linhas[indice];
  if (!linha) return null;
  const total = linha.lances.length;

  const irPara = (novo: number) => {
    const alvo = andar(novo, 0, total);
    const [de, para] = casasDoLance(linha, alvo);
    setDeslize(alvo === passo + 1 && de !== undefined ? { de, para, id: alvo } : null);
    if (alvo !== passo) tocar(alvo > 0 ? somDoLance(linha.lances, linha.posicoes, alvo, para) : "lance");
    setPasso(alvo);
  };
  const escolher = (i: number) => {
    setIndice(i);
    setDeslize(null);
    setPasso(linhas[i].lances.length);
  };
  const ir = (delta: number) => irPara(passo + delta);

  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    // Ctrl+F, Alt+← e companhia são do navegador.
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.target instanceof HTMLElement && e.target.tagName === "BUTTON" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.key === "ArrowRight") ir(1);
    else if (e.key === "ArrowLeft") ir(-1);
    else if (e.key === "Home") irPara(0);
    else if (e.key === "End") irPara(total);
    else if (e.key === "f" || e.key === "F") setInvertido((v) => !v);
    else return;
    e.preventDefault();
  };

  return (
    <section aria-labelledby="titulo-tabuleiro" className="mt-10">
      <h2 id="titulo-tabuleiro" className="font-display text-3xl uppercase sm:text-4xl">
        Como é a posição
      </h2>
      <p className="mt-1 text-sm text-suave">
        Veja os primeiros lances e como as peças ficam.{" "}
        <span className="[@media(hover:none)]:hidden">Use as setas do teclado para andar e a tecla F para girar.</span>
        <span className="hidden [@media(hover:none)]:inline">Toque nos lances para andar.</span>
      </p>
      {linhas.length > 1 && (
        <div className="mt-4 flex flex-wrap border-b border-borda" role="group" aria-label="Linha da abertura">
          {linhas.map((l, i) => (
            <button
              key={l.nome}
              type="button"
              onClick={() => escolher(i)}
              aria-pressed={i === indice}
              className={`-mb-px min-h-11 border-b-2 px-4 font-mono text-xs transition-colors ${
                i === indice
                  ? "border-destaque text-destaque"
                  : "border-transparent text-suave hover:text-foreground"
              }`}
            >
              {l.nome}
            </button>
          ))}
        </div>
      )}
      <div
        className="mt-6 grid gap-8 outline-offset-4 md:grid-cols-[minmax(0,32rem)_1fr]"
        tabIndex={0}
        onKeyDown={aoTeclar}
        aria-label={`Tabuleiro: ${linha.nome}`}
      >
        <div>
          <TabuleiroSvg
            posicao={linha.posicoes[passo]}
            destaque={casasDoLance(linha, passo)}
            deslize={deslize}
            invertido={invertido}
            coordenadas
            className="w-full"
            rotulo={`Posição depois de ${rotuloDoLance(linha, passo)}`}
          />
          {/* Os botões de lance têm o som da peça; o clique genérico fica de fora. */}
          <div data-som-silencio className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={BOTAO} onClick={() => irPara(0)} aria-disabled={passo === 0} aria-label="Ir para o início">
              «
            </button>
            <button type="button" className={BOTAO} onClick={() => ir(-1)} aria-disabled={passo === 0} aria-label="Lance anterior">
              ‹
            </button>
            <button type="button" className={BOTAO} onClick={() => ir(1)} aria-disabled={passo === total} aria-label="Próximo lance">
              ›
            </button>
            <button type="button" className={BOTAO} onClick={() => irPara(total)} aria-disabled={passo === total} aria-label="Ir para o último lance">
              »
            </button>
            <button type="button" className={`${BOTAO} ml-auto`} onClick={() => {
                tocar("clique");
                setInvertido((v) => !v);
              }} aria-pressed={invertido}>
              Girar<span className="[@media(hover:none)]:hidden"> (F)</span>
            </button>
          </div>
          <p className="mt-2 font-mono text-xs text-suave" aria-live="polite">
            {rotuloDoLance(linha, passo)} · {passo}/{total}
          </p>
        </div>
        <div>
          {/* Sem caixa alta: a notação dos lances ("2.c3", "3.Bc4") muda de sentido em maiúsculas. */}
          <h3 className="font-display text-3xl">{linha.nome}</h3>
          <p className="mt-1 text-sm text-suave">{linha.descricao}</p>
          <ol data-som-silencio className="mt-6 grid w-fit grid-cols-[auto_6rem_6rem] gap-x-3 gap-y-1 font-mono text-sm">
            {paresDeLances(linha.lances).map((par) => (
              <li key={par.numero} className="contents">
                <span className="self-center py-1 text-suave">{par.numero}.</span>
                {[par.brancas, par.pretas].map((l, k) =>
                  l ? (
                    <button
                      key={l.passo}
                      type="button"
                      onClick={() => irPara(l.passo)}
                      aria-current={passo === l.passo ? "step" : undefined}
                      className={`min-h-11 rounded-sm px-2 py-1 text-left transition-colors sm:min-h-8 ${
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
