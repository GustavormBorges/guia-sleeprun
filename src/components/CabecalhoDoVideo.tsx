import type { ReactNode } from "react";

/** Número, título grande e detalhes de um vídeo, acima das partidas dele. */
export function CabecalhoDoVideo({
  numero,
  digitos,
  apagado = false,
  detalhes,
  children,
}: {
  numero: string;
  digitos: number;
  /** Todas as partidas já vistas. */
  apagado?: boolean;
  detalhes: ReactNode;
  /** O título (normalmente um link). */
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr_auto]">
      <span className="font-mono text-sm text-destaque tabular-nums" style={{ minWidth: `${digitos}ch` }}>
        {numero}
      </span>
      <h2 className={`min-w-0 font-display text-xl leading-tight sm:text-2xl ${apagado ? "opacity-55" : ""}`}>
        {children}
      </h2>
      <p className="col-start-2 flex items-center gap-x-3 font-mono text-xs text-suave sm:col-start-auto sm:justify-end">
        {detalhes}
      </p>
    </div>
  );
}
