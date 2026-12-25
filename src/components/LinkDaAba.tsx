"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Aba do cabeçalho: marcada (texto claro e sublinhado dourado) quando a página atual é dela ou está dentro dela. */
export function LinkDaAba({ href, children }: { href: string; children: ReactNode }) {
  const rota = usePathname();
  const atual = rota === href || rota.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={atual ? "page" : undefined}
      className="inline-flex min-h-11 items-center underline-offset-8 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-destaque aria-[current=page]:decoration-2"
    >
      {children}
    </Link>
  );
}
