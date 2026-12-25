"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { FAMILIA_DIVIDIDA, familiaAtualDaVariacao } from "@/lib/linksAntigos";

/** Link antigo de variação que trocou de família vai para a família atual, com os mesmos filtros; senão, mostra `children`. */
export function VariacaoQueMudou({ familia, children }: { familia: string; children?: ReactNode }) {
  const params = useSearchParams();
  const roteador = useRouter();
  const destino = familiaAtualDaVariacao(familia, params.get("v"));
  const endereco = destino && `/aberturas/${destino}/?${params}`;
  useEffect(() => {
    if (endereco) roteador.replace(endereco);
  }, [endereco, roteador]);

  // Sem a lista durante a troca: ela reescreveria o endereço da família antiga.
  if (endereco) return <p className="mt-4 text-suave">Esta variação mudou de família. Abrindo…</p>;
  return children;
}

/** O filtro de família de um link salvo pode ser o da família que foi dividida. */
export function AvisoDaFamiliaDividida() {
  return (
    <p className="mt-4 rounded-sm border border-destaque p-4">
      A família &quot;Holandesa e gambitos de defesa&quot; foi dividida, e o filtro deste link não vale mais.{" "}
      <Link href={`/aberturas/${FAMILIA_DIVIDIDA}/`} className="underline underline-offset-4 hover:text-destaque">
        Ver onde está cada abertura
      </Link>
    </p>
  );
}
