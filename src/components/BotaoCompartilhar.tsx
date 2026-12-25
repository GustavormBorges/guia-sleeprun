"use client";

import { useState } from "react";

/** Compartilha o estudo: a folha do aparelho quando ele tem uma, senão copia o link. `busca` traz só o recorte. */
export function BotaoCompartilhar({ titulo, busca }: { titulo: string; busca: string }) {
  const [aviso, setAviso] = useState("");

  async function compartilhar() {
    const url = `${location.origin}${location.pathname}${busca}`;
    // No computador a folha de compartilhar atrapalha mais do que ajuda: lá, copia direto.
    if (typeof navigator.share === "function" && matchMedia("(hover: none)").matches) {
      // Fechar a folha sem escolher também rejeita: não é erro.
      await navigator.share({ title: titulo, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setAviso("Link copiado");
    } catch {
      setAviso(`Copie o link: ${url}`);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void compartilhar()}
        className="min-h-11 cursor-pointer font-meta text-sm text-suave underline decoration-suave/40 underline-offset-4 hover:text-foreground"
      >
        Compartilhar
      </button>
      <span role="status" className="text-xs break-all text-suave empty:hidden">
        {aviso}
      </span>
    </>
  );
}
