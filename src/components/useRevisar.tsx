"use client";

import { useId, useState, useSyncExternalStore, type MouseEvent } from "react";
import { MOTIVOS, aoMudarRevisao, marcarRevisao, revisaoAgora, revisaoNoServidor, type Motivo } from "@/lib/revisao";
import { Peao } from "./Peao";

/** A fila de revisão deste navegador (vazia no HTML estático). */
export const useRevisao = () => useSyncExternalStore(aoMudarRevisao, revisaoAgora, revisaoNoServidor);

/** O botão usado some: o foco vai para o "Revisar" da mesma linha ou, na fila, para a próxima partida. */
function tirarDaFila(ev: MouseEvent<HTMLButtonElement>, id: string) {
  const linha = ev.currentTarget.closest("[data-linha-de-revisao]");
  const botoes = () => [...document.querySelectorAll<HTMLElement>("button[data-revisei]")];
  const lugar = botoes().findIndex((b) => linha?.contains(b));
  marcarRevisao(id, null);
  setTimeout(() => {
    const alvo = linha?.isConnected ? linha.querySelector<HTMLElement>("button[data-revisar]") : (botoes()[lugar] ?? botoes().at(-1) ?? document.getElementById("fila"));
    alvo?.focus({ preventScroll: true });
  });
}

/**
 * "Fiquei confuso" e "Quero rever" de uma partida. Devolve as duas partes, que ficam em lugares diferentes da linha:
 * o botão que abre as opções e as opções, sempre à vista quando a partida está na fila.
 */
export function useRevisar(id: string) {
  const motivo = useRevisao().get(id);
  const [aberto, setAberto] = useState(false);
  const painel = useId();
  const visivel = aberto || motivo !== undefined;
  const tirar = (ev: MouseEvent<HTMLButtonElement>) => {
    setAberto(false);
    tirarDaFila(ev, id);
  };
  const botao = motivo === undefined && (
    <button
      type="button"
      data-revisar
      onClick={() => setAberto(!aberto)}
      aria-expanded={aberto}
      aria-controls={painel}
      className="inline-flex min-h-11 cursor-pointer items-center gap-1 text-suave hover:text-foreground"
    >
      Revisar <Peao aberto={aberto} />
    </button>
  );
  const opcoes = (
    <div id={painel} hidden={!visivel}>
      {visivel && (
        <div role="group" aria-label="Revisão desta partida" className="flex flex-wrap items-center gap-x-2 font-meta text-[13px]">
          {(Object.keys(MOTIVOS) as Motivo[]).map((m) => (
            <button key={m} type="button" data-estudo data-motivo aria-pressed={motivo === m} onClick={(ev) => (motivo === m ? tirar(ev) : marcarRevisao(id, m))} className="group/motivo inline-flex min-h-11 cursor-pointer items-center">
              <span className={`inline-flex h-8 items-center rounded-sm border px-2.5 transition-colors ${motivo === m ? "border-foreground bg-card-alto text-foreground" : "border-borda text-suave group-hover/motivo:border-suave"}`}>
                {MOTIVOS[m]}
              </span>
            </button>
          ))}
          {motivo ? (
            <button
              type="button"
              data-revisei
              onClick={tirar}
              className="min-h-11 cursor-pointer px-1 text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground"
            >
              Já revisei
            </button>
          ) : (
            <span className="text-xs text-suave">Fica salvo neste aparelho.</span>
          )}
        </div>
      )}
    </div>
  );
  return { botao, opcoes };
}
