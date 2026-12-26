import Link from "next/link";
import { caminhoDoSistema, sistemasComPagina } from "@/lib/apresentacoes";
import type { EstatisticaDaFamilia } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { dadosEstruturados, type TextoDaAbertura } from "@/lib/textoDaAbertura";

const LINK = "underline decoration-suave/40 underline-offset-4 hover:text-destaque";

/** Fecha a página da abertura ou do sistema: o que há dela no Guia, por rating, e como estudar por ali. */
export function ComoEstudar({ texto, familia: e, sistema }: { texto: TextoDaAbertura; familia: EstatisticaDaFamilia; sistema?: string }) {
  const { slug, nome } = e.familia;
  const paginas = e.grupos.filter((g) => g.id !== sistema && sistemasComPagina(slug).includes(g.id));
  const porRating = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/aberturas/${slug}/?${sistema ? `sistema=${sistema}&` : ""}o=rating&s=crescente#partidas`;
  return (
    <section aria-labelledby="como-estudar" className="mt-16 border-t border-borda pt-8">
      <h2 id="como-estudar" className="max-w-2xl font-display text-2xl">
        Como estudar {texto.comArtigo}
      </h2>
      <div className="mt-3 max-w-2xl space-y-3 text-suave">
        <p>{texto.numeros}</p>
        <p>
          Comece pelas partidas perto do seu rating: os erros são parecidos com os seus.{" "}
          {/* Sem <Link>: na própria página da família, a lista só lê a ordem do endereço ao abrir. */}
          <a href={porRating} className={LINK}>
            Ver do menor para o maior rating
          </a>
          . Marque as que já viu, e o Guia mostra a próxima.
        </p>
        {(sistema === "indio-bf4" || slug === "londres") && (
          <p>
            O Londres está em duas páginas:{" "}
            <Link href={sistema ? "/aberturas/londres/" : caminhoDoSistema("india-do-rei", "indio-bf4")} className={LINK}>
              {sistema ? "Sistema Londres" : "Londres pelo Jogo Índio (Bf4)"}
            </Link>{" "}
            traz as outras partidas.
          </p>
        )}
      </div>
      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 font-meta text-sm">
        {texto.faixas.map((f) => (
          <div key={f.nome} className="flex items-baseline gap-1.5">
            <dt className="text-suave">Rating {f.nome}</dt>
            <dd className="font-semibold">{plural(f.partidas, "partida", "partidas")}</dd>
          </div>
        ))}
      </dl>
      {paginas.length > 0 && (
        <>
          <h3 className="mt-8 font-display text-xl">{sistema ? `Outros sistemas: ${nome}` : "Página de cada sistema"}</h3>
          <ul className="mt-2 grid gap-x-8 font-meta text-sm sm:grid-cols-2 lg:grid-cols-3">
            {paginas.map((g) => (
              <li key={g.id}>
                <Link href={caminhoDoSistema(slug, g.id)} className="flex min-h-11 items-center justify-between gap-4 border-b border-borda py-2 hover:text-destaque">
                  {g.nome}
                  <span className="text-suave">{g.partidas}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export function DadosEstruturados({ texto, partidas, trilha }: { texto: TextoDaAbertura; partidas: number; trilha: Array<[nome: string, caminho: string]> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados(texto, partidas, trilha)).replace(/</g, "\\u003c") }} />;
}
