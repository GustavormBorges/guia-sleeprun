import type { Metadata } from "next";
import Link from "next/link";
import { TituloDePagina } from "@/components/TituloDePagina";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };

/** 404 com a cara do site, no lugar da página branca padrão do Next. */
export default function NaoEncontrada() {
  return (
    <>
      <TituloDePagina caderno="erratas" titulo="Lance ilegal.">
        <p>Essa casa não existe no tabuleiro: o endereço mudou ou foi digitado errado.</p>
      </TituloDePagina>
      <ul className="mt-6 flex flex-wrap gap-3 font-meta text-sm">
        <li>
          <Link href="/" className="inline-flex h-11 items-center rounded-sm bg-destaque px-5 font-semibold text-sobre-destaque">
            Voltar ao início
          </Link>
        </li>
        <li>
          <Link href="/temporada/" className="inline-flex h-11 items-center rounded-sm border border-borda px-5">
            Ver as temporadas
          </Link>
        </li>
        <li>
          <Link href="/busca/" className="inline-flex h-11 items-center rounded-sm border border-borda px-5">
            Buscar uma partida
          </Link>
        </li>
      </ul>
    </>
  );
}
