/** Uma linha da ficha de run: rótulo em caixa alta à esquerda, valor em mono à direita. */
export function Ficha({ rotulo, valor, resultado = false }: { rotulo: string; valor: string; resultado?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-borda py-1.5 lg:py-2">
      <dt className="text-[11px] tracking-widest text-suave uppercase">{rotulo}</dt>
      <dd data-resultado={resultado || undefined} className="text-right text-sm sm:text-base">{valor}</dd>
    </div>
  );
}
