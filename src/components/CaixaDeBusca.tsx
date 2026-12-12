"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Campo de busca da home: leva para a busca geral com o termo na URL. */
export function CaixaDeBusca({ sugestoes }: { sugestoes: string[] }) {
  const roteador = useRouter();
  const [termo, setTermo] = useState("");

  function buscar(texto: string) {
    const q = texto.trim();
    roteador.push(q ? `/busca/?q=${encodeURIComponent(q)}` : "/busca/");
  }

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          buscar(termo);
        }}
        className="flex w-full max-w-xl gap-2"
      >
        <label htmlFor="busca-home" className="sr-only">
          Buscar por abertura, adversário ou título
        </label>
        <input
          id="busca-home"
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Busque uma abertura, adversário ou título…"
          className="min-w-0 flex-1 rounded-xl border border-borda bg-card px-4 py-3 text-base placeholder:text-suave"
        />
        <button
          type="submit"
          className="rounded-xl bg-destaque px-5 py-3 font-semibold text-sobre-destaque hover:brightness-110"
        >
          Buscar
        </button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        {sugestoes.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => buscar(s)}
              className="rounded-full border border-borda px-3 py-1 text-suave hover:border-destaque hover:text-foreground"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
