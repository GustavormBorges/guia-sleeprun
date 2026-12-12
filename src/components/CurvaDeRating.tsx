"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { DadosDaCurva } from "@/lib/curva";
import { GraficoDeRating, TEMPORADAS } from "./GraficoDeRating";
import { useFiltrosNaUrl } from "./useFiltrosNaUrl";

/** Lugar do gráfico enquanto ele carrega: os 1500 pontos ficam fora do HTML gerado, que seria pesado demais. */
export function EsperaDaCurva() {
  return (
    <div className="flex h-[22rem] items-center justify-center rounded-xl border border-borda text-sm text-suave sm:h-[26rem]">
      Carregando a curva…
    </div>
  );
}

/** Pedido único dos dados, reaproveitado entre a home e a página da curva. */
let pedido: Promise<DadosDaCurva> | null = null;

function buscarDados(): Promise<DadosDaCurva> {
  pedido ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/curva/dados.json`).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<DadosDaCurva>;
  });
  pedido.catch(() => (pedido = null)); // sem rede: tenta de novo na próxima vez
  return pedido;
}

/** Curva com a temporada escolhida no endereço (`?t=3`). */
export function CurvaDeRating() {
  const params = useSearchParams();
  const [temporada, setTemporada] = useState(() => {
    const t = params.get("t");
    return t !== null && TEMPORADAS.includes(t) ? t : "";
  });
  const [dados, setDados] = useState<DadosDaCurva | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  useFiltrosNaUrl({ t: temporada });

  useEffect(() => {
    let ativo = true;
    buscarDados().then(
      (d) => ativo && setDados(d),
      () => ativo && setFalhou(true),
    );
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  if (falhou) {
    return (
      <div className="rounded-xl border border-borda p-6 text-sm text-suave">
        <p>Não foi possível carregar a curva agora. Confira a conexão.</p>
        <button
          type="button"
          onClick={() => {
            setFalhou(false);
            setTentativa((n) => n + 1);
          }}
          className="mt-3 cursor-pointer rounded-full border border-borda px-4 py-1.5 text-foreground hover:border-destaque"
        >
          Tentar de novo
        </button>
      </div>
    );
  }
  if (!dados) return <EsperaDaCurva />;
  return <GraficoDeRating dados={dados} temporada={temporada} aoEscolherTemporada={setTemporada} />;
}

