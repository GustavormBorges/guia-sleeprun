"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FAIXAS, type Faixa, type FaixaId } from "@/lib/conceitos";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";

export type ConceitoParaGrade = {
  slug: string;
  nome: string;
  resumo: string;
  /** Episódios com lições do conceito, por faixa de rating. */
  episodios: Record<FaixaId, number>;
};

const FAIXA_VALIDA = new Set<string>(FAIXAS.map((f) => f.id));

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className="-mb-px min-h-11 cursor-pointer border-b-2 border-transparent px-1 font-meta text-sm text-suave transition-colors hover:text-foreground aria-pressed:border-destaque aria-pressed:text-foreground sm:px-4"
    >
      {children}
    </button>
  );
}

/** Cartões dos conceitos, com o filtro por faixa de rating guardado no endereço (`?faixa=`). */
export function GradeDeConceitos({ conceitos, faixas }: { conceitos: ConceitoParaGrade[]; faixas: Faixa[] }) {
  const params = useSearchParams();
  const [faixa, setFaixa] = useState<FaixaId | "">(() => {
    const f = params.get("faixa");
    return f !== null && FAIXA_VALIDA.has(f) ? (f as FaixaId) : "";
  });
  useFiltrosNaUrl({ faixa });

  const atual = faixas.find((f) => f.id === faixa);
  const total = (c: ConceitoParaGrade) => (faixa ? c.episodios[faixa] : Math.max(...Object.values(c.episodios)));
  const visiveis = conceitos
    .filter((c) => total(c) > 0)
    .sort((a, b) => total(b) - total(a) || a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <>
      <div className="mt-5 grid grid-cols-5 border-b border-borda sm:flex" role="group" aria-label="Faixa de rating">
        <Chip ativo={faixa === ""} onClick={() => setFaixa("")}>
          Todas
        </Chip>
        {faixas.map((f) => (
          <Chip key={f.id} ativo={faixa === f.id} onClick={() => setFaixa(f.id)}>
            {f.nome}
          </Chip>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-sm text-suave">
        {atual ? `Rating do Krikor de ${atual.nome}: ${atual.resumo}` : "Escolha uma faixa para ver o que ele ensina em cada fase."}
      </p>
      {/* Muda com o filtro de faixa: fora das entradas ao rolar (ver MovimentoGlobal). */}
      <ul data-sem-revelar className="mt-4 grid border-t border-borda lg:grid-cols-2 lg:gap-x-12">
        {visiveis.map((c) => (
          <li key={c.slug} className="border-b border-borda">
            <Link
              href={`/conceitos/${c.slug}/${faixa ? `#faixa-${faixa}` : ""}`}
              className="linha-clicavel group grid h-full grid-cols-[1fr_auto] items-baseline gap-x-4 py-4"
            >
              <h2 className="font-display text-xl leading-snug group-hover:text-destaque">{c.nome}</h2>
              <span className="font-meta text-sm text-suave">
                {faixa ? c.episodios[faixa] : Object.values(c.episodios).reduce((s, n) => s + n, 0)} episódios
              </span>
              <p className="col-span-2 mt-1 text-suave">{c.resumo}</p>
            </Link>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p className="mt-6 text-suave">Nenhum conceito nesta faixa.</p>}
    </>
  );
}
