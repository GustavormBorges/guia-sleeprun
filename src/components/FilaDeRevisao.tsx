"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FAMILIAS } from "@/lib/aberturas";
import { agruparPor } from "@/lib/busca";
import type { ItemDaBusca } from "@/lib/indice";
import { carregarIndice } from "@/lib/indiceDaBusca";
import { plural } from "@/lib/placar";
import { chaveDaPartida } from "@/lib/vistos";
import { PRIMARIO } from "./HeroSpeedrun";
import { ListaDeItens } from "./ListaDeVideos";
import { useRevisao } from "./useRevisar";

/** Só as partidas marcadas como confusas ou para rever, agrupadas por abertura, na lista de sempre. */
export function FilaDeRevisao() {
  const revisao = useRevisao();
  const [indice, setIndice] = useState<ItemDaBusca[] | "erro" | null>(null);
  const vazia = revisao.size === 0;
  useEffect(() => {
    if (vazia || Array.isArray(indice)) return;
    let vivo = true;
    carregarIndice().then(
      (itens) => vivo && setIndice(itens),
      () => vivo && setIndice("erro"),
    );
    return () => {
      vivo = false;
    };
  }, [vazia, indice]);

  const itens = Array.isArray(indice) ? indice.filter((i) => !i.sv && revisao.has(chaveDaPartida(i.lp))) : [];
  // Com o índice à mão, conta só o que a lista mostra: um id que não existe mais não vira partida fantasma.
  const total = Array.isArray(indice) ? itens.length : revisao.size;
  const grupos = agruparPor(itens, (i) => i.f).sort((a, b) => b[1].length - a[1].length);
  return (
    <section aria-labelledby="fila" className="mt-8">
      <h2 id="fila" tabIndex={-1} aria-live="polite" className="font-display text-2xl outline-none">
        {total === 0 ? "Nada para revisar" : `${plural(total, "partida", "partidas")} para revisar`}
      </h2>
      {total === 0 && (
        <>
          <p className="mt-2 max-w-xl text-suave">Em qualquer lista, toque em “Revisar” na partida e escolha “Fiquei confuso” ou “Quero rever”. Ela aparece aqui, com o play no minuto certo.</p>
          <Link href="/aberturas/" className={`${PRIMARIO} mt-6`}>
            Escolher uma abertura
          </Link>
        </>
      )}
      {!vazia && indice === null && <p className="mt-4 font-meta text-sm text-suave">Carregando…</p>}
      {!vazia && indice === "erro" && (
        <p role="alert" className="mt-4 text-suave">
          Não deu para carregar as partidas agora. Sua fila continua salva neste aparelho.{" "}
          <button type="button" onClick={() => setIndice(null)} className="min-h-11 cursor-pointer text-foreground underline underline-offset-4 hover:text-destaque">
            Tentar de novo
          </button>
        </p>
      )}
      {grupos.map(([slug, lista]) => (
        <section key={slug} aria-labelledby={`fila-${slug}`} className="mt-10">
          <h2 id={`fila-${slug}`} className="font-display text-xl">
            <Link href={`/aberturas/${slug}/`} className="-my-2.5 inline-block py-2.5 hover:text-destaque hover:underline">
              {FAMILIAS.find((f) => f.slug === slug)?.nome}
            </Link>{" "}
            <span className="font-meta text-sm whitespace-nowrap text-suave">{plural(lista.length, "partida", "partidas")}</span>
          </h2>
          <ListaDeItens itens={lista} />
        </section>
      ))}
    </section>
  );
}

/** "Revisar 3 partidas", só para quem tem algo na fila. */
export function LinkDaRevisao() {
  const n = useRevisao().size;
  if (n === 0) return null;
  return (
    <Link href="/revisao/" className="inline-flex min-h-11 items-center font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground">
      Revisar {plural(n, "partida", "partidas")}
    </Link>
  );
}
