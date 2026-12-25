/** O carimbo da seção acima do título ("Caderno de aberturas"), em máquina de escrever. */
export function LinhaDeEdicao({ children }: { children: string }) {
  return <p className="mb-2 font-mono text-xs text-suave">{children}</p>;
}
