"use client";

import Link from "next/link";
import type { ReactNode } from "react";

function Icone({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex size-11 items-center justify-center rounded-full border border-borda bg-card-alto text-destaque">
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

function Conteudo({ icone, titulo, frase }: { icone: ReactNode; titulo: string; frase: string }) {
  return (
    <>
      {icone}
      <h3 className="mt-4 font-display text-2xl font-semibold">{titulo}</h3>
      <p className="mt-1 text-foreground/80">{frase}</p>
    </>
  );
}

const CARTAO = "cartao block h-full p-6";

/** Três atalhos da home: temporadas, aberturas e a caixa de busca do topo. */
export function ComeceAqui() {
  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-3">
      <li>
        <Link href="/temporada/" className={CARTAO}>
          <Conteudo
            icone={
              <Icone>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </Icone>
            }
            titulo="Por temporada"
            frase="As 7 subidas, episódio por episódio."
          />
        </Link>
      </li>
      <li>
        <Link href="/aberturas/" className={CARTAO}>
          <Conteudo
            icone={
              <Icone>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 12h18M12 3v18" />
                <path d="M3 3h9v9H3zM12 12h9v9h-9z" fill="currentColor" stroke="none" opacity="0.35" />
              </Icone>
            }
            titulo="Por abertura"
            frase="Como o Krikor enfrenta cada família."
          />
        </Link>
      </li>
      <li>
        <a
          href="#busca-home"
          className={CARTAO}
          onClick={(e) => {
            const campo = document.getElementById("busca-home");
            if (!campo) return;
            e.preventDefault();
            campo.focus({ preventScroll: true });
            campo.scrollIntoView({ block: "center" });
          }}
        >
          <Conteudo
            icone={
              <Icone>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </Icone>
            }
            titulo="Buscar uma partida"
            frase="Por abertura, adversário ou título."
          />
        </a>
      </li>
    </ul>
  );
}
