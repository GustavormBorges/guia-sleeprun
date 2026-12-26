"use client";

import { useEffect, useRef, useState } from "react";
import { analisarPartida, type AnaliseDaPartida } from "@/lib/analiseDaPartida";
import type { PartidaDaPessoa } from "@/lib/chessCom";
import { abrirMotor, type Motor } from "@/lib/motor";

// Só na memória da visita, como a lista de partidas: trocar de 10 para 25 aproveita as 10 já prontas.
const prontas = new Map<string, AnaliseDaPartida>();
/** A mesma partida, vista do outro lado, é outra análise. */
const chave = (p: PartidaDaPessoa) => `${p.link} ${p.cor}`;
export const analiseDe = (p: PartidaDaPessoa) => prontas.get(chave(p));
/** Para "Apagar tudo". */
export const esquecerAnalises = () => prontas.clear();
export const temLances = (p: PartidaDaPessoa) => p.movimentos.length > 0;

export type Andamento =
  | { fase: "parado" | "cancelado" | "falhou" }
  /** `atual`: a partida que está sendo analisada; null enquanto o motor abre. */
  | { fase: "analisando"; atual: PartidaDaPessoa | null };

/** Analisa partidas uma a uma no aparelho da pessoa. O motor só é baixado no primeiro pedido e fecha ao terminar, cancelar ou sair. */
export function useAnalisador() {
  const [andamento, setAndamento] = useState<Andamento>({ fase: "parado" });
  /** O pedido que vale: respostas de um pedido trocado ou cancelado são ignoradas. */
  const pedido = useRef<{ motor?: Motor } | null>(null);

  function largar() {
    pedido.current?.motor?.encerrar();
    pedido.current = null;
  }
  useEffect(() => largar, []);

  async function analisar(partidas: PartidaDaPessoa[]) {
    largar();
    const meu: { motor?: Motor } = {};
    pedido.current = meu;
    const vale = () => pedido.current === meu;
    setAndamento({ fase: "analisando", atual: null });
    try {
      const motor = await abrirMotor();
      if (!vale()) return motor.encerrar();
      meu.motor = motor;
      for (const p of partidas) {
        if (!temLances(p) || analiseDe(p)) continue;
        setAndamento({ fase: "analisando", atual: p });
        const analise = await analisarPartida(p, motor);
        if (!vale()) return;
        prontas.set(chave(p), analise);
      }
      largar();
      setAndamento({ fase: "parado" });
    } catch {
      if (!vale()) return;
      largar();
      setAndamento({ fase: "falhou" });
    }
  }

  return {
    andamento,
    analisar: (partidas: PartidaDaPessoa[]) => void analisar(partidas),
    cancelar: () => {
      largar();
      setAndamento({ fase: "cancelado" });
    },
  };
}
