import Link from "next/link";
import { FAMILIAS } from "@/lib/aberturas";
import { agruparPor, idDaVariacao } from "@/lib/busca";
import { aberturaSugerida, reconhecerAbertura, type Reconhecida } from "@/lib/buscaPorAbertura";
import type { ItemDaBusca } from "@/lib/indice";
import { plural } from "@/lib/placar";
import { sistemaDaAbertura, SISTEMAS } from "@/lib/sistemas";
import { lancesEmPortugues } from "@/lib/traduzirAbertura";

const nomeDaFamilia = (slug = "") => FAMILIAS.find((f) => f.slug === slug)?.nome ?? "";
const nomeDoSistema = (familia: string, id: string) => SISTEMAS[familia].find(([, s]) => s.id === id)?.[1].nome ?? "";

/** O nome da abertura reconhecida, para usar no meio de uma frase. */
export function nomeDaAbertura(busca: string, r: Reconhecida): string {
  if (r.nivel === "familia") return nomeDaFamilia(r.familia);
  if (r.sistemas?.length === 1) return nomeDoSistema(r.familia!, r.sistemas[0]);
  return r.nivel === "variacao" ? lancesEmPortugues(r.itens[0].a) : `“${busca.trim()}”`;
}

type Parte = { familia: string; href: string; nome: string; numero: string };

/** As páginas que somam a contagem, com o número de cada uma. */
function partes(r: Reconhecida, itens: ItemDaBusca[]): Parte[] {
  const { familia, sistemas } = r;
  const numero = (n: number) => (n > 0 ? String(n) : "");
  if (familia && sistemas) {
    return sistemas
      .map((id) => ({ id, n: r.itens.filter((i) => sistemaDaAbertura(i.f, i.ao)?.id === id).length }))
      .sort((a, b) => b.n - a.n)
      .map(({ id, n }) => ({
        familia,
        href: `/aberturas/${familia}/?sistema=${id}`,
        nome: nomeDoSistema(familia, id),
        numero: numero(n),
      }));
  }
  if (familia) {
    return [{ familia, href: `/aberturas/${familia}/`, nome: nomeDaFamilia(familia), numero: numero(r.itens.length) }];
  }
  return agruparPor(r.itens, (i) => i.f)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([slug, l]) => ({
      familia: slug,
      href: r.nivel === "variacao" ? `/aberturas/${slug}/?v=${idDaVariacao(l[0].a)}` : `/aberturas/${slug}/`,
      nome: nomeDaFamilia(slug),
      numero: r.nivel === "variacao" ? String(l.length) : `${l.length} de ${itens.filter((i) => i.f === slug).length}`,
    }));
}

const ESTILO_LINK = "-my-3 inline-block cursor-pointer py-3 text-foreground underline underline-offset-4 hover:text-destaque";

type Props = {
  busca: string;
  itens: ItemDaBusca[];
  reconhecida?: Reconhecida;
  textoLivre: boolean;
  /** Na página de uma família: não leva a pessoa para onde ela já está. */
  familiaDaPagina?: string;
  aoMudarModo: (textoLivre: boolean) => void;
  aoBuscar: (termo: string) => void;
  /** Só na página de uma família. */
  aoVerVariacao?: (id: string) => void;
};

/** Diz se a busca contou pela abertura ou pelo texto, e deixa trocar. */
export function CaminhoDaBusca(props: Props) {
  const { busca, itens, reconhecida, textoLivre, familiaDaPagina, aoMudarModo, aoBuscar, aoVerVariacao } = props;

  if (!reconhecida || textoLivre) {
    const sugestao = reconhecida ? undefined : aberturaSugerida(busca);
    const daSugestao = sugestao ? (reconhecerAbertura(sugestao, itens)?.itens.length ?? 0) : 0;
    return (
      <p className="mt-5 text-sm text-suave">
        {!reconhecida && !sugestao && "Nenhuma abertura com esse nome. "}
        Busca por texto: título, adversário e abertura.{" "}
        {reconhecida && (
          <button type="button" onClick={() => aoMudarModo(false)} className={ESTILO_LINK}>
            Contar pela abertura ({plural(reconhecida.itens.length, "partida", "partidas")})
          </button>
        )}
        {sugestao && daSugestao > 0 && (
          <button type="button" onClick={() => aoBuscar(sugestao)} className={ESTILO_LINK}>
            Procurava {sugestao}? {plural(daSugestao, "partida", "partidas")}
          </button>
        )}
      </p>
    );
  }

  const { nivel, familia, sistemas, variacaoExata } = reconhecida;
  const tipo =
    nivel === "familia"
      ? "família"
      : nivel === "sistema"
        ? `${sistemas!.length > 1 ? `${sistemas!.length} sistemas` : "sistema"} da ${nomeDaFamilia(familia)}`
        : nivel === "variacao"
          ? "variação"
          : "nome de abertura";
  const paginas = partes(reconhecida, itens);
  const linhaExata = variacaoExata && `ver só esta variação (${variacaoExata.itens})`;
  return (
    <div className="mt-5 space-y-2 text-sm text-suave">
      <p>
        Abertura reconhecida: <strong className="text-foreground">{nomeDaAbertura(busca, reconhecida)}</strong>, {tipo}.{" "}
        <button type="button" onClick={() => aoMudarModo(true)} className={ESTILO_LINK}>
          Buscar como texto livre
        </button>
      </p>
      {variacaoExata && (
        <p>
          {lancesEmPortugues(variacaoExata.nome)}:{" "}
          {familiaDaPagina ? (
            <button type="button" onClick={() => aoVerVariacao?.(idDaVariacao(variacaoExata.nome))} className={ESTILO_LINK}>
              {linhaExata}
            </button>
          ) : (
            <Link href={`/aberturas/${variacaoExata.familia}/?v=${idDaVariacao(variacaoExata.nome)}`} className={ESTILO_LINK}>
              {linhaExata}
            </Link>
          )}
        </p>
      )}
      {(paginas.length > 1 || paginas[0]?.familia !== familiaDaPagina) && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {paginas.map((p) => (
            <li key={p.href}>
              {p.familia === familiaDaPagina ? (
                p.nome
              ) : (
                <Link href={p.href} className={ESTILO_LINK}>
                  {p.nome}
                </Link>
              )}
              {p.numero && `: ${p.numero}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
