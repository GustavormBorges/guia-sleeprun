"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Campo de busca do cabeçalho: leva à busca geral; a tecla "/" põe o foco nele (se `atalho`). */
export function BuscaDoTopo({ atalho = true }: { atalho?: boolean }) {
  const roteador = useRouter();
  const naBusca = usePathname().startsWith("/busca");
  const campo = useRef<HTMLInputElement>(null);
  const id = useId();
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
        const destino = q ? `/busca/?q=${encodeURIComponent(q)}` : "/busca/";
        // Já na busca, a página não remonta ao navegar e ficaria com o termo antigo: recarrega.
        if (naBusca) window.location.assign(BASE + destino);
        else roteador.push(destino);
        campo.current?.blur();
      }}
      className="relative w-full md:w-56 lg:w-44 xl:w-64"
    >
      <label htmlFor={id} className="sr-only">
        Buscar abertura, adversário ou título
      </label>
      <input
        ref={campo}
        id={id}
        type="search"
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        placeholder="Buscar partida"
        className="min-h-11 w-full rounded-sm border border-suave/60 bg-card py-1.5 pr-8 pl-3 text-sm placeholder:text-suave focus:border-destaque"
      />
      <kbd
        aria-hidden="true"
        hidden={!atalho}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-borda px-1.5 font-meta text-[11px] text-suave"
      >
        /
      </kbd>
    </form>
  );
}
