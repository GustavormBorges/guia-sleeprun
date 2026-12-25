import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TituloDePagina } from "@/components/TituloDePagina";
import { VariacaoQueMudou } from "@/components/VariacaoQueMudou";
import { todasAsPartidas } from "@/lib/indice";
import { FAMILIA_DIVIDIDA } from "@/lib/linksAntigos";
import { plural } from "@/lib/placar";

export const metadata: Metadata = {
  title: "Holandesa e gambitos de defesa",
  description: "Esta família foi dividida: veja onde está cada abertura.",
  robots: { index: false },
};

/** Cada abertura que saiu da família antiga e onde vê-la inteira. */
const DESTINOS: Array<{ nome: string; regra: RegExp; familia: string; href: string }> = [
  { nome: "Defesa Holandesa", regra: /^Dutch Defense/, familia: "Defesa Holandesa", href: "/aberturas/holandesa/" },
  { nome: "Gambito Englund", regra: /^Englund Gambit/, familia: "Peão da Dama e aberturas irregulares", href: "/busca/?q=englund" },
  { nome: "Gambito Elefante", regra: /Elephant/, familia: "Peão do Rei (outras)", href: "/busca/?q=elefante" },
  { nome: "Gambito Letão", regra: /Latvian/, familia: "Peão do Rei (outras)", href: "/busca/?q=letão" },
];

/** Endereço da família que foi dividida: link antigo continua abrindo, com o caminho de cada parte. */
export default function FamiliaDividida() {
  const partidas = todasAsPartidas();
  const destinos = DESTINOS.map((d) => ({ ...d, n: partidas.filter((p) => d.regra.test(p.aberturaLimpa)).length }));
  return (
    <>
      <TituloDePagina caderno="aberturas" titulo="Holandesa e gambitos de defesa">
        <p>
          Esta página juntava aberturas sem parentesco e foi dividida. As{" "}
          {plural(destinos.reduce((s, d) => s + d.n, 0), "partida continua", "partidas continuam")} no guia, cada uma na sua família.
        </p>
      </TituloDePagina>
      <Suspense>
        <VariacaoQueMudou familia={FAMILIA_DIVIDIDA} />
      </Suspense>
      <ul className="mt-10 divide-y divide-borda border-y border-borda">
        {destinos.map((d) => (
          <li key={d.nome}>
            <Link href={d.href} className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-6 py-4 hover:text-destaque">
              <span className="font-display text-2xl">{d.nome}</span>
              <span className="font-meta text-sm text-suave">
                {plural(d.n, "partida", "partidas")}
                {d.familia !== d.nome && ` · agora em ${d.familia}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
