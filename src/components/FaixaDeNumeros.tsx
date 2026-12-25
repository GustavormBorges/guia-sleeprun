import type { ReactNode } from "react";

/** Os números de uma página numa faixa fina: rótulo discreto e valor na mesma linha. `children` fica à direita (progresso). */
export function FaixaDeNumeros({ numeros, children }: { numeros: Array<[rotulo: string, valor: ReactNode]>; children?: ReactNode }) {
  return (
    <div className="mt-4 flex flex-col gap-x-10 gap-y-3 border-y border-borda py-3 font-meta text-sm lg:flex-row lg:items-center lg:justify-between">
      <dl className="flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-8">
        {numeros.map(([rotulo, valor]) => (
          <div key={rotulo} className="flex items-baseline gap-1.5">
            <dt className="text-suave">{rotulo}</dt>
            <dd className="font-semibold">{valor}</dd>
          </div>
        ))}
      </dl>
      {children && <div className="lg:w-64 lg:shrink-0">{children}</div>}
    </div>
  );
}
