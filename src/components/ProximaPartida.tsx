"use client";

import Link from "next/link";
import type { Recomendacao } from "@/lib/recomendacao";
import { plural } from "@/lib/placar";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";
import { chaveDaPartida } from "@/lib/vistos";
import { CarimboVisto } from "./CarimboVisto";
import { BotaoDoVideo } from "./LinhaDePartida";
import { useRevisar } from "./useRevisar";

/** A próxima partida a assistir: título, rating, quantas faltam no capítulo, o play no minuto e o "Marcar". */
export function ProximaPartida({ recomendacao: { proxima: p, capitulo, faltam }, comecou, principal }: { recomendacao: Recomendacao; comecou: boolean; principal?: boolean }) {
  const titulo = p.ti || lancesEmPortugues(p.a);
  const { botao, opcoes } = useRevisar(chaveDaPartida(p.lp));
  return (
    <div data-linha-de-revisao className="min-w-0">
      <p className="leading-snug text-suave">
        {comecou ? "Próxima: " : "Comece por aqui: "}
        {p.rs ? (
          <Link href={`/temporada/${p.t}/episodio/${p.e}/`} className="-my-2.5 inline-block py-2.5 text-foreground hover:text-destaque hover:underline">
            {titulo}
          </Link>
        ) : (
          <span className="text-foreground">{titulo}</span>
        )}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-3 font-meta text-[13px] text-suave">
        {p.rk !== null && <span>Rating {p.rk}</span>}
        <span>
          {capitulo}: {faltam === 1 ? "falta" : "faltam"} {plural(faltam, "partida", "partidas")}
        </span>
      </p>
      <div className={`flex flex-wrap items-center gap-x-5 font-meta text-[13px] ${principal ? "mt-3" : "mt-1"}`}>
        <BotaoDoVideo linkVideo={`https://www.youtube.com/watch?v=${p.vi}`} inicio={p.ini} situacao={p.si} analise={p.an} principal={principal} />
        <CarimboVisto id={chaveDaPartida(p.lp)} />
        {botao}
      </div>
      {opcoes}
    </div>
  );
}
