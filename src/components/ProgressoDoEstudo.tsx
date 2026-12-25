"use client";

import type { CorCurta } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { BotaoCompartilhar } from "./BotaoCompartilhar";
import { BarraDeProgresso } from "./BarraDeProgresso";
import { BotaoDoVideo } from "./LinhaDePartida";
import { useVistos } from "./useVistos";

export const DE_QUE_COR = { "": "", b: "Krikor de brancas", p: "Krikor de pretas" } as const;

/** Filtro frequente, em texto: não disputa com o play. */
export const SO_NAO_VISTAS =
  "min-h-11 cursor-pointer font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground aria-pressed:text-destaque";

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
    <section aria-label="Continue nesta abertura" className="mt-2 border-y border-borda py-2">
      {/* Sem recorte, a barra seria a mesma do topo da página. */}
      {recorte && <BarraDeProgresso rotulo={cor ? DE_QUE_COR[cor] : undefined} vistas={vistas} total={total} />}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm ${recorte ? "mt-3" : ""}`}>
        {proxima ? (
          <>
            <span className="font-meta text-xs">
              <BotaoDoVideo
                linkVideo={`https://www.youtube.com/watch?v=${proxima.vi}`}
                inicio={proxima.ini}
                situacao={proxima.si}
                analise={proxima.an}
              />
            </span>
            <span className="min-w-0 flex-1 basis-48 text-suave">
              {vistas === 0 ? "Comece por aqui: " : "Próxima: "}
              <span className="text-foreground">{proxima.ti || lancesEmPortugues(proxima.a)}</span>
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
          className={SO_NAO_VISTAS}
        >
          {soNaoVistas && "✓ "}Só as que não vi
        </button>
        <BotaoCompartilhar key={recorte} titulo={`${nome}: partidas do GM Krikor`} busca={recorte} />
      </div>
    </section>
  );
}
