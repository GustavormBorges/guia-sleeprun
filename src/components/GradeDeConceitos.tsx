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
      className={`border-r border-borda min-h-11 px-1 py-2.5 text-center font-mono text-xs transition-colors last:border-r-0 sm:text-sm ${
        ativo ? "bg-destaque text-sobre-destaque" : "text-suave hover:bg-card-alto hover:text-foreground"
      }`}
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
      <div className="mt-10 grid grid-cols-5 border-y border-borda" role="group" aria-label="Faixa de rating">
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
      <ul data-sem-revelar className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visiveis.map((c) => (
          <li key={c.slug}>
            <Link href={`/conceitos/${c.slug}/${faixa ? `#faixa-${faixa}` : ""}`} className="cartao block h-full p-5">
              <h2 className="font-display text-2xl leading-tight uppercase">{c.nome}</h2>
              <p className="mt-2 text-sm text-suave">{c.resumo}</p>
              {faixa ? (
                <p className="mt-4 font-mono text-sm text-destaque">{c.episodios[faixa]} episódios nesta faixa</p>
              ) : (
                <ul className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px]" aria-label="Episódios por faixa">
                  {faixas.map((f) => (
                    <li
                      key={f.id}
                      className="rounded-sm border border-borda px-2 py-1 text-suave transition-[border-color,box-shadow] duration-200 hover:border-destaque hover:shadow-[0_0_0_1px_var(--destaque)]"
                    >
                      {f.nome}: <span className="text-foreground">{c.episodios[f.id]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {visiveis.length === 0 && <p className="mt-6 text-suave">Nenhum conceito nesta faixa.</p>}
    </>
  );
}
