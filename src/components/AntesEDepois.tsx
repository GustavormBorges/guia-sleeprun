import { NOVAS_PARA_COMPARAR, type Comparacao, type Lado } from "@/lib/antesEDepois";
import { NOME_DO_CONCEITO } from "@/lib/explicarErro";
import { plural } from "@/lib/placar";

const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "numeric", year: "numeric" });
const daAbertura = (l: Lado, total: number) =>
  l.partidas === 0 ? `não apareceu em ${plural(total, "partida", "partidas")}` : `${l.partidas} de ${plural(total, "partida", "partidas")}${l.derrotas > 0 ? `, com ${plural(l.derrotas, "derrota", "derrotas")}` : ", sem derrota"}`;

function Linha({ nome, antes, depois }: { nome: string; antes: string; depois: string }) {
  return (
    <li className="py-2.5">
      <p>{nome}</p>
      <p className="font-meta text-sm text-suave">Antes: {antes}.</p>
      <p className="font-meta text-sm text-suave">Depois: {depois}.</p>
    </li>
  );
}

/** O diagnóstico guardado ao lado das partidas jogadas depois dele. Conta o que houve; não diz se a pessoa melhorou. */
export function AntesEDepois({ comparacao: c }: { comparacao: Comparacao | { novas: number } | null }) {
  if (!c) return null;
  return (
    <section aria-labelledby="titulo-antes-e-depois">
      <h3 id="titulo-antes-e-depois" className="mt-10 font-display text-xl">
        Antes e depois
      </h3>
      {"novas" in c ? (
        <p className="mt-2 max-w-2xl text-suave">
          {c.novas === 0
            ? "São as mesmas partidas do diagnóstico guardado, ou mais antigas: ainda não há o que comparar."
            : `Desde o diagnóstico guardado, você tem ${plural(c.novas, "partida nova", "partidas novas")}.`}{" "}
          A comparação aparece com {NOVAS_PARA_COMPARAR} partidas novas ou mais.
        </p>
      ) : (
        <>
          <p className="mt-2 max-w-2xl text-suave">
            De um lado, as {c.antes.partidas} partidas do diagnóstico guardado, até {DATA.format(c.ate * 1000)}. Do outro, as {c.depois.partidas} que você jogou depois. Nenhuma conta duas
            vezes.
          </p>
          <ul className="mt-2 max-w-2xl divide-y divide-borda">
            <Linha nome="Derrotas" antes={`${c.antes.derrotas} em ${c.antes.partidas}`} depois={`${c.depois.derrotas} em ${c.depois.partidas}`} />
            {c.aberturas.map((a) => (
              <Linha key={`${a.nome} ${a.cor}`} nome={`${a.nome} de ${a.cor}`} antes={daAbertura(a.antes, c.antes.partidas)} depois={daAbertura(a.depois, c.depois.partidas)} />
            ))}
            {c.conceitos?.map((k) => (
              <Linha key={k.tatica} nome={`${NOME_DO_CONCEITO[k.tatica]}, nos seus erros`} antes={`em ${k.antes} de ${c.antes.partidas}`} depois={`em ${k.depois} de ${c.depois.partidas}`} />
            ))}
          </ul>
          <p className="mt-2 max-w-2xl text-sm text-suave">
            {c.conceitos === null && "Para comparar conceitos, procure os erros em todas as partidas dos dois diagnósticos. "}
            São poucas partidas, e adversários e aberturas mudam: isto mostra o que aconteceu nelas, não se você melhorou ou piorou.
          </p>
        </>
      )}
    </section>
  );
}
