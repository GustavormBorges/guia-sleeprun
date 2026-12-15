"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Campo de busca do cabeçalho: leva à busca geral; a tecla "/" põe o foco nele (se `atalho`). */
export function BuscaDoTopo({ atalho = true }: { atalho?: boolean }) {
  const roteador = useRouter();
  const campo = useRef<HTMLInputElement>(null);
  const [termo, setTermo] = useState("");

  useEffect(() => {
    if (!atalho) return;
    function aoTeclar(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      campo.current?.focus();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [atalho]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = termo.trim();
        roteador.push(q ? `/busca/?q=${encodeURIComponent(q)}` : "/busca/");
        campo.current?.blur();
      }}
      className="relative w-full md:w-56 lg:w-64"
    >
      <label htmlFor="busca-topo" className="sr-only">
        Buscar abertura, adversário ou título
      </label>
      <input
        ref={campo}
        id="busca-topo"
        type="search"
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        placeholder="Buscar partida"
        className="w-full rounded border border-borda bg-card py-1.5 pr-8 pl-3 text-sm placeholder:text-suave focus:border-destaque"
      />
      <kbd
        aria-hidden="true"
        hidden={!atalho}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-borda px-1.5 font-mono text-[11px] text-suave"
      >
        /
      </kbd>
    </form>
  );
}
