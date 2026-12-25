"use client";

import { useState } from "react";
import { FAMILIAS } from "@/lib/aberturas";
import { agruparPor } from "@/lib/busca";
import type { ForaDaContagem as Grupos } from "@/lib/buscaPorAbertura";
import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { ListaDeItens } from "./ListaDeVideos";
import { Seta } from "./Seta";

const MOTIVOS: Array<[keyof Grupos, string]> = [
  ["nome", "Outras aberturas com esse nome"],
  ["titulo", "Citam no título do vídeo"],
  ["adversario", "Adversário com esse nome"],
];
const FAMILIAS_A_VISTA = 5;

/** "Gambito da Dama e Eslava 12, Defesa Siciliana 8 e mais 20 em outras famílias". */
function porFamilia(itens: ItemDaBusca[]): string {
  const grupos = agruparPor(itens, (i) => i.f).sort((a, b) => b[1].length - a[1].length);
  const resto = grupos.slice(FAMILIAS_A_VISTA).reduce((s, [, l]) => s + l.length, 0);
  const aVista = grupos
    .slice(0, FAMILIAS_A_VISTA)
    .map(([slug, l]) => `${FAMILIAS.find((f) => f.slug === slug)?.nome} ${l.length}`)
    .join(" · ");
  return resto > 0 ? `${aVista} · outras famílias ${resto}` : aVista;
}

/** Partidas que citam o termo sem ser da abertura: fora da conta, por motivo. Os números aparecem antes de abrir. */
export function ForaDaContagem({ fora, abrirSozinha }: { fora: Grupos; abrirSozinha: boolean }) {
  const [escolha, setEscolha] = useState<boolean | null>(null);
  const aberta = escolha ?? abrirSozinha;
  const grupos = MOTIVOS.filter(([motivo]) => fora[motivo].length > 0);
  if (grupos.length === 0) return null;
  const total = grupos.reduce((s, [motivo]) => s + fora[motivo].length, 0);
  return (
    <div className="mt-3 border-y border-borda">
      <button
        type="button"
        onClick={() => setEscolha(!aberta)}
        aria-expanded={aberta}
        aria-controls="fora-da-contagem"
        className="min-h-11 w-full cursor-pointer text-left font-meta text-sm text-suave hover:text-foreground"
      >
        <Seta aberta={aberta} /> Fora da contagem: {plural(total, "partida", "partidas")}
      </button>
      <div id="fora-da-contagem" hidden={!aberta} className="pb-4">
      <ul className="mt-2 space-y-1 text-sm text-suave">
        {grupos.map(([motivo, rotulo]) => (
          <li key={motivo}>
            {rotulo}: {fora[motivo].length}
            {motivo === "nome" && <span className="block text-xs">{porFamilia(fora.nome)}</span>}
          </li>
        ))}
      </ul>
        {aberta &&
          grupos.map(([motivo, rotulo]) => (
            <section key={motivo} aria-label={rotulo} className="mt-8">
              <h3 className="font-meta text-xs text-suave">
                {rotulo} ({fora[motivo].length})
              </h3>
              <ListaDeItens itens={fora[motivo]} />
            </section>
          ))}
      </div>
    </div>
  );
}
