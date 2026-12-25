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
import { ESTILO_CONTROLE } from "./Controles";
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
    <section aria-labelledby="titulo-tabuleiro" >
      <h2 id="titulo-tabuleiro" className="sr-only">
        Tabuleiro
      </h2>
      <div
        role="group"
        className="outline-offset-4 focus-visible:outline-2 focus-visible:outline-destaque"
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
              }} aria-pressed={invertido} title="Girar o tabuleiro (tecla F)">
              Girar
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {rotuloDoLance(linha, passo)}, {passo} de {total}
          </p>
          <ol data-som-silencio aria-label="Lances" className="mt-3 flex flex-wrap items-center gap-x-1 font-mono text-sm">
            {paresDeLances(linha.lances).map((par) => (
              <li key={par.numero} className="flex items-center">
                <span className="text-suave">{par.numero}.</span>
                {[par.brancas, par.pretas].map(
                  (l) =>
                    l && (
                      <button
                        key={l.passo}
                        type="button"
                        onClick={() => irPara(l.passo)}
                        aria-current={passo === l.passo ? "step" : undefined}
                        className="group min-h-11 min-w-9 cursor-pointer px-0.5"
                      >
                        <span className={`rounded-sm px-1 py-0.5 ${passo === l.passo ? "bg-destaque text-sobre-destaque" : "group-hover:bg-card-alto"}`}>
                          {lanceEmPortugues(l.san)}
                        </span>
                      </button>
                    ),
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {linhas.length > 1 && (
        <label className="mt-3 block font-mono text-xs text-suave">
          Linha no tabuleiro
          <select value={indice} onChange={(e) => escolher(Number(e.target.value))} className={`${ESTILO_CONTROLE} mt-1`}>
            {linhas.map((l, i) => (
              <option key={l.nome} value={i}>
                {l.nome}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}
