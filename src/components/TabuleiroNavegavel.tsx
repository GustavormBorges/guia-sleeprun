"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { andar, somDoLance, casasDoLance, lanceEmPortugues, paresDeLances, rotuloDoLance, type LinhaDeAbertura } from "@/lib/tabuleiro";
import { tocar } from "@/lib/som";
import { Esmaecer } from "./Esmaecer";
import { TabuleiroSvg } from "./TabuleiroSvg";

// aria-disabled, e não disabled: desligar o botão no fim da linha tirava o foco e as setas paravam.
const BOTAO =
  "min-h-11 min-w-11 cursor-pointer rounded-sm px-3 font-meta text-lg text-suave transition-colors hover:bg-card-alto hover:text-foreground aria-disabled:cursor-default aria-disabled:opacity-70 aria-disabled:hover:bg-transparent aria-disabled:hover:text-suave";

/** `limpa`: a pessoa saiu do capítulo, e o tabuleiro volta ao lado das brancas. `passo`: onde abrir; sem ele, no último lance. */
export type Escolha = { id: string; limpa?: boolean; passo?: number };

/** O que chama atenção numa partida, por passo: as casas a destacar no lugar das do lance e o sinal do lance ("??"). */
export type Marcas = { casas: Record<number, number[]>; lances: Record<number, { sinal: string; texto: string }> };

type Props = {
  linha: Pick<LinhaDeAbertura, "nome" | "lances" | "movimentos" | "posicoes">;
  /** Um objeto novo volta ao passo pedido, mesmo que repita o id. */
  escolha: Escolha;
  /** Pretas embaixo; sem opinião, o tabuleiro fica como está. */
  pretas?: boolean;
  marcas?: Marcas;
  /** Os lances numa linha só, que rola de lado: para partida inteira. */
  numaLinha?: boolean;
  aoAndar?: (passo: number) => void;
};

/** O tabuleiro com botões, setas do teclado e a lista de lances. */
export function TabuleiroNavegavel({ linha, escolha, pretas, marcas, numaLinha = false, aoAndar }: Props) {
  const total = linha.lances.length;
  const [passoGuardado, setPasso] = useState(escolha.passo ?? total);
  // Na troca para uma linha mais curta, o passo antigo passaria do fim dela.
  const passo = Math.min(passoGuardado, total);
  const [invertido, setInvertido] = useState(pretas ?? false);
  // Peça que desliza no último avanço de um lance (recuar ou pular troca a posição direto).
  const [deslize, setDeslize] = useState<{ de: number; para: number; id: number } | null>(null);
  const [escolhaAnterior, setEscolhaAnterior] = useState(escolha);
  if (escolha !== escolhaAnterior) {
    setEscolhaAnterior(escolha);
    setDeslize(null);
    setPasso(escolha.passo ?? total);
    if (pretas !== undefined || escolha.limpa) setInvertido(pretas ?? false);
  }

  const irPara = (novo: number) => {
    const alvo = andar(novo, 0, total);
    const [de, para] = casasDoLance(linha, alvo);
    setDeslize(alvo === passo + 1 && de !== undefined ? { de, para, id: alvo } : null);
    if (alvo !== passo) tocar(alvo > 0 ? somDoLance(linha.lances, linha.posicoes, alvo, para) : "lance");
    setPasso(alvo);
    aoAndar?.(alvo);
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


  return (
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
            destaque={marcas?.casas[passo] ?? casasDoLance(linha, passo)}
            deslize={deslize}
            invertido={invertido}
            coordenadas
            className="block w-full"
            rotulo={`${linha.nome}: ${passo === 0 ? "posição inicial" : `posição depois de ${rotuloDoLance(linha, passo)}`}, ${invertido ? "pretas" : "brancas"} embaixo`}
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
        <ol data-som-silencio ref={lista} aria-label="Lances" className={`relative flex items-center gap-x-1 border-t border-borda px-3 font-meta text-sm ${numaLinha ? "overflow-x-auto overflow-y-hidden overscroll-x-contain" : "max-lg:overflow-x-auto max-lg:overflow-y-hidden max-lg:overscroll-x-contain lg:flex-wrap lg:py-1"}`}>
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
                        {marcas?.lances[l.passo] && (
                          <>
                            <span aria-hidden="true">{marcas.lances[l.passo].sinal}</span>
                            <span className="sr-only">, {marcas.lances[l.passo].texto}</span>
                          </>
                        )}
                      </span>
                    </button>
                  ),
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
