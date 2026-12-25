/** O progresso do site inteiro tem esta cara: "12 de 47 vistas", a porcentagem e a barra. */
export function BarraDeProgresso({ vistas, total, rotulo }: { vistas: number; total: number; rotulo?: string }) {
  // 100% só quando acabou de verdade.
  const pct = total === 0 ? 0 : Math.floor((vistas / total) * 100);
  return (
    <div className="font-mono text-xs text-suave">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        {rotulo && <span className="tracking-widest uppercase">{rotulo}</span>}
        <span>
          <strong className={vistas > 0 ? "text-destaque" : "text-foreground"}>{vistas}</strong> de {total} vistas · {pct}%
        </span>
      </p>
      {/* A frase acima já diz o número: a barra é só o desenho dele. */}
      <Trilho pct={(vistas / Math.max(total, 1)) * 100} className="mt-2 h-1.5" />
    </div>
  );
}

export function Trilho({ pct, className }: { pct: number; className: string }) {
  return (
    <span aria-hidden="true" className={`block bg-borda ${className}`}>
      <span className="block h-full bg-destaque transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </span>
  );
}
