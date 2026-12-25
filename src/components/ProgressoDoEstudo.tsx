"use client";

import type { CorCurta } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { BotaoCompartilhar } from "./BotaoCompartilhar";
import { BotaoDoVideo } from "./LinhaDePartida";
import { useVistos } from "./useVistos";

export const DE_QUE_COR = { "": "", b: "Krikor de brancas", p: "Krikor de pretas" } as const;

type Props = {
  nome: string;
  /** "?sistema=alapin&c=b": o endereço deste estudo, para compartilhar. */
  recorte: string;
  cor: CorCurta | "";
  /** As partidas do recorte e da cor que têm vídeo, na ordem da lista. */
  partidas: ItemDaBusca[];
  /** Quantas há da outra cor, para seguir quando esta acabar. */
  daOutraCor: number;
  aoMudarCor: (cor: CorCurta) => void;
  soNaoVistas: boolean;
  aoMudarNaoVistas: (so: boolean) => void;
};

/** Quantas partidas deste estudo a pessoa já viu e qual é a próxima. */
export function ProgressoDoEstudo(props: Props) {
  const { nome, recorte, cor, partidas, daOutraCor, aoMudarCor, soNaoVistas, aoMudarNaoVistas } = props;
  const vistos = useVistos();
  if (partidas.length === 0) return null;
  const total = partidas.length;
  const vistas = partidas.filter((i) => vistos.has(chaveDaPartida(i.lp))).length;
  const proxima = partidas.find((i) => !vistos.has(chaveDaPartida(i.lp)));
  const outra = cor === "b" ? "p" : "b";
  return (
    <section aria-label="Seu progresso nesta abertura" className="mt-5 rounded-sm border border-borda bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p>
          {nome}
          {cor && `, ${DE_QUE_COR[cor]}`}
        </p>
        <p className="font-mono text-sm text-suave">
          <strong className="text-foreground">{vistas}</strong> de {total} vistas
        </p>
      </div>
      {/* A frase acima já diz o número: a barra é só o desenho dele. */}
      <div aria-hidden="true" className="mt-2 h-1.5 bg-borda">
        <div className="h-full bg-destaque transition-[width] duration-500" style={{ width: `${(vistas / total) * 100}%` }} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {proxima ? (
          <>
            <span className="font-mono text-xs">
              <BotaoDoVideo
                linkVideo={`https://www.youtube.com/watch?v=${proxima.vi}`}
                inicio={proxima.ini}
                situacao={proxima.si}
                analise={proxima.an}
              />
            </span>
            <span className="min-w-0 flex-1 basis-48 text-suave">
              {vistas === 0 ? "Comece por esta: " : "Próxima: "}
              <span className="text-foreground">
                {proxima.rk !== null && `rating ${proxima.rk} · `}
                {lancesEmPortugues(proxima.a)} · T{proxima.t}
              </span>
            </span>
          </>
        ) : (
          <span className="flex-1">
            Você viu todas.{" "}
            {cor && daOutraCor > 0 && (
              <button
                type="button"
                onClick={() => aoMudarCor(outra)}
                className="min-h-11 cursor-pointer underline underline-offset-4 hover:text-destaque"
              >
                Ver com {DE_QUE_COR[outra]} ({daOutraCor})
              </button>
            )}
          </span>
        )}
        <button
          type="button"
          onClick={() => aoMudarNaoVistas(!soNaoVistas)}
          aria-pressed={soNaoVistas}
          className="min-h-11 cursor-pointer rounded-sm border border-suave/60 px-3 font-mono text-xs hover:border-suave aria-pressed:border-destaque aria-pressed:text-destaque"
        >
          Só as que não vi
        </button>
        <BotaoCompartilhar key={recorte} titulo={`${nome}: partidas do GM Krikor`} busca={recorte} />
      </div>
    </section>
  );
}
