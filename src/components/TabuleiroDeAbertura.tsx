"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Formacao } from "@/lib/formacoes";
import {
  andar,
  somDoLance,
  casasDoLance,
  lanceEmPortugues,
  paresDeLances,
  posicoesDosLances,
  rotuloDoLance,
} from "@/lib/tabuleiro";
import { tocar } from "@/lib/som";
import { Esmaecer } from "./Esmaecer";
import { TabuleiroSvg } from "./TabuleiroSvg";

// aria-disabled, e não disabled: desligar o botão no fim da linha tirava o foco e as setas paravam.
const BOTAO =
  "min-h-11 min-w-11 cursor-pointer rounded-sm px-3 font-meta text-lg text-suave transition-colors hover:bg-card-alto hover:text-foreground aria-disabled:cursor-default aria-disabled:opacity-70 aria-disabled:hover:bg-transparent aria-disabled:hover:text-suave";

/** `limpa`: a pessoa saiu do capítulo, e o tabuleiro volta ao lado das brancas. */
export type Escolha = { id: string; limpa?: boolean };

type Props = {
  formacoes: Formacao[];
  /** A formação no tabuleiro; um objeto novo a cada escolha, mesmo que repita o id. */
  escolha: Escolha;
  /** Formação do capítulo escolhido na lista; vazio sem capítulo. */
  capitulo: string;
  aoTrocar: (id: string) => void;
  aoVerPartidas: () => void;
};

/**
 * Tabuleiro de uma família de abertura: segue o capítulo escolhido (ou a linha do seletor), ande lance a lance (botões ou setas
 * do teclado), gire com F. Começa na posição final da linha, que é a que mostra o "jeitão" da abertura.
 */
export function TabuleiroDeAbertura({ formacoes, escolha, capitulo, aoTrocar, aoVerPartidas }: Props) {
  const formacao = formacoes.find((f) => f.id === escolha.id) ?? formacoes[0];
  const linha = useMemo(() => ({ ...formacao, posicoes: posicoesDosLances(formacao.lances, formacao.movimentos) }), [formacao]);
  const total = linha.lances.length;
  const [passoGuardado, setPasso] = useState(total);
  // Na troca para uma linha mais curta, o passo antigo passaria do fim dela.
  const passo = Math.min(passoGuardado, total);
  const [invertido, setInvertido] = useState(formacao.pretas ?? false);
  // Peça que desliza no último avanço de um lance (recuar ou pular troca a posição direto).
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);
  const [escolhaAnterior, setEscolhaAnterior] = useState(escolha);
  if (escolha !== escolhaAnterior) {
    setEscolhaAnterior(escolha);
    setDeslize(null);
    setPasso(total);
    if (formacao.pretas !== undefined || escolha.limpa) setInvertido(formacao.pretas ?? false);
  }

  const irPara = (novo: number) => {
    const alvo = andar(novo, 0, total);
    const [de, para] = casasDoLance(linha, alvo);
    setDeslize(alvo === passo + 1 && de !== undefined ? { de, para, id: alvo } : null);
    if (alvo !== passo) tocar(alvo > 0 ? somDoLance(linha.lances, linha.posicoes, alvo, para) : "lance");
    setPasso(alvo);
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

  // No celular os lances ficam numa linha que rola de lado. scrollIntoView moveria também a página.
  const lista = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = lista.current;
    const atual = ol?.querySelector("[aria-current=step]")?.getBoundingClientRect();
    if (!ol) return;
    const caixa = ol.getBoundingClientRect();
    if (atual) ol.scrollLeft += atual.left + atual.width / 2 - caixa.left - caixa.width / 2;
    else ol.scrollLeft = 0;
  }, [linha, passo]);

  // As variações só entram no seletor quando escolhidas: a Siciliana tem mais de cem.
  const opcoes = [
    ["Capítulos", formacoes.filter((f) => f.tipo === "capitulo")],
    ["Variação escolhida", formacoes.filter((f) => f.tipo === "variacao" && (f === formacao || f.id === capitulo))],
    ["Linhas clássicas", formacoes.filter((f) => f.tipo === "classica")],
  ] as const;

  return (
    // Um painel só: seletor, tabuleiro, botões e lances. No celular vai de borda a borda; em tela baixa encolhe para os lances caberem.
    <section aria-labelledby="titulo-tabuleiro" className="border-borda max-sm:-mx-4 sm:max-lg:max-w-md sm:border lg:max-w-[max(18rem,calc(100dvh-22.5rem))]">
      <h2 id="titulo-tabuleiro" className="sr-only">
        Tabuleiro
      </h2>
      {/* O seletor fica em cima e serve de título: diz qual formação está no tabuleiro. */}
      <div className="flex items-center gap-3 px-4 sm:px-3">
        <label htmlFor="linha-no-tabuleiro" className="sr-only">
          Linha no tabuleiro
        </label>
        <select id="linha-no-tabuleiro" value={formacao.id} onChange={(e) => aoTrocar(e.target.value)} className="min-h-12 min-w-0 flex-1 cursor-pointer truncate bg-background text-base">
          {opcoes.map(
            ([grupo, lista]) =>
              lista.length > 0 && (
                <optgroup key={grupo} label={grupo}>
                  {lista.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.curto}
                    </option>
                  ))}
                </optgroup>
              ),
          )}
        </select>
        {capitulo && (
          <button type="button" onClick={aoVerPartidas} className="min-h-11 shrink-0 cursor-pointer font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
            Ver partidas ↓
          </button>
        )}
        <p className="sr-only" aria-live="polite">
          No tabuleiro: {formacao.nome}
        </p>
      </div>
      <div
        role="group"
        className="-outline-offset-2 focus-visible:outline-2 focus-visible:outline-destaque"
        tabIndex={0}
        onKeyDown={aoTeclar}
        aria-label={`Tabuleiro: ${linha.nome}`}
      >
        <div>
          <Esmaecer sinal={escolha}>
            <TabuleiroSvg
              posicao={linha.posicoes[passo]}
              destaque={casasDoLance(linha, passo)}
              deslize={deslize}
              invertido={invertido}
              coordenadas
              className="block w-full"
              rotulo={`${formacao.nome}: ${passo === 0 ? "posição inicial" : `posição depois de ${rotuloDoLance(linha, passo)}`}, ${invertido ? "pretas" : "brancas"} embaixo`}
            />
          </Esmaecer>
          {/* Os botões de lance têm o som da peça; o clique genérico fica de fora. */}
          <div data-som-silencio className="flex items-center gap-1 px-2 py-1">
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
            <button type="button" className={`${BOTAO} ml-auto text-sm`} onClick={() => {
                tocar("clique");
                setInvertido((v) => !v);
              }} aria-pressed={invertido} title="Girar o tabuleiro (tecla F)">
              Girar
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {rotuloDoLance(linha, passo)}, {passo} de {total}
          </p>
          <ol data-som-silencio ref={lista} aria-label="Lances" className="flex items-center gap-x-1 border-t border-borda px-3 font-meta text-sm max-lg:overflow-x-auto max-lg:overflow-y-hidden max-lg:overscroll-x-contain lg:flex-wrap lg:py-1">
            {paresDeLances(linha.lances).map((par) => (
              <li key={par.numero} className="flex shrink-0 items-center">
                <span className="text-suave">{par.numero}.</span>
                {[par.brancas, par.pretas].map(
                  (l) =>
                    l && (
                      <button
                        key={l.passo}
                        type="button"
                        onClick={() => irPara(l.passo)}
                        aria-current={passo === l.passo ? "step" : undefined}
                        className="group min-h-11 min-w-11 cursor-pointer lg:min-w-9 px-0.5 focus-visible:-outline-offset-2 lg:min-h-9"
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
    </section>
  );
}
